param([string]$EngineRoot, [switch]$CheckOnly, [switch]$Native, [switch]$BuildGame, [switch]$PrepareOnly, [switch]$Overview,
      [ValidateSet('Gate','Flag','Statue','Classroom','Rear','Dome','Door','Dorm504','Wash504')][string]$StartPoint='Gate',
      [ValidatePattern('^[1-4]-[1-4]-[1-4]$')][string]$Room='1-1-1',
      [ValidatePattern('^[1-5]0[1-8]$')][string]$Dorm='504')
$ErrorActionPreference = 'Stop'
if (!$EngineRoot) {
    $key = Get-ItemProperty 'HKLM:\SOFTWARE\EpicGames\Unreal Engine\5.9' -ErrorAction SilentlyContinue
    $EngineRoot = $key.InstalledDirectory
    if (!$EngineRoot) {
        $builds = Get-Item 'HKCU:\Software\Epic Games\Unreal Engine\Builds' -ErrorAction SilentlyContinue
        if ($builds) {
            foreach ($name in $builds.GetValueNames()) {
                $candidate = $builds.GetValue($name)
                $metadata = Join-Path $candidate 'Engine\Build\Build.version'
                if (!(Test-Path -LiteralPath $metadata)) { continue }
                $v = Get-Content -Raw $metadata | ConvertFrom-Json
                if ($v.MajorVersion -eq 5 -and $v.MinorVersion -eq 9) {
                    $EngineRoot = $candidate
                    break
                }
            }
        }
    }
}
if (!$EngineRoot -and (Test-Path 'E:\UE_5.9\Engine\Binaries\Win64\UnrealEditor.exe')) { $EngineRoot = 'E:\UE_5.9' }
if (!$EngineRoot) { throw 'UE 5.9 missing. Set -EngineRoot to the UE_5.9 folder.' }
$build = Join-Path $EngineRoot 'Engine\Build\BatchFiles\Build.bat'
$editor = Join-Path $EngineRoot 'Engine\Binaries\Win64\UnrealEditor.exe'
$project = Join-Path $PSScriptRoot 'Lincang.uproject'
foreach ($path in @($build,$editor,$project)) {
    if (!(Test-Path -LiteralPath $path -PathType Leaf)) { throw "Missing $path" }
}
$version = Get-Content -Raw (Join-Path $EngineRoot 'Engine\Build\Build.version') | ConvertFrom-Json
if ($version.MajorVersion -ne 5 -or $version.MinorVersion -ne 9) { throw 'Expected UE 5.9.x' }
if ($CheckOnly) { Write-Output 'UE 5.9 paths OK'; return }
if ($Native -or $BuildGame) {
    $dir = Join-Path $env:LOCALAPPDATA 'LincangBuild59'
    New-Item -ItemType Directory -Path $dir -Force | Out-Null
    foreach ($name in 'Config','Content','Source','Lincang.uproject') {
        Copy-Item -LiteralPath (Join-Path $PSScriptRoot $name) -Destination $dir -Recurse -Force
    }
    $project = Join-Path $dir 'Lincang.uproject'
    $target = if ($BuildGame) { 'Lincang' } else { 'LincangEditor' }
    & $build $target Win64 Development "-Project=$project" -WaitMutex -NoHotReloadFromIDE -NoUBA
    if ($LASTEXITCODE -ne 0) { throw "Build failed ($LASTEXITCODE)" }
    if ($BuildGame -or $PrepareOnly) { return }
    $map = '/Engine/Maps/Entry'
} else {
    $template = Join-Path $EngineRoot 'Templates\TP_FirstPersonBP'
    $shared = Join-Path $EngineRoot 'Templates\TemplateResources\High'
    $sources = @('tools\preview.py','tools\campus.py','tools\dorm.py','tools\classroom.py','tools\teaching.py','..\prototype\campus-layout.inferred.json','tools\southgate.py','tools\Lettering.ps1','tools\gardens.py','Textures\RoadDiffuse.jpg','Textures\Roadnor_dx.jpg','Textures\RoadRough.jpg','Textures\Diffuse.jpg','Textures\nor_dx.jpg','Textures\Rough.jpg','Source\Lincang\Plaza.inl') | ForEach-Object { Join-Path $PSScriptRoot $_ }
    $meshDir = Join-Path $PSScriptRoot '..\assets\Architecture\SouthGate\FBX'
    foreach ($part in 'NameWall','SchoolName','Planter','LEDFrame','LEDMessage','Sage') {
        $mesh = Join-Path $meshDir "SM_SG_$part.fbx"
        if (!(Test-Path -LiteralPath $mesh) -or (Get-Item -LiteralPath $mesh).Length -lt 1024) {
            throw "Missing FBX data. Run git lfs pull. Asset: $mesh"
        }
        $sources += $mesh
    }
    $fingerprint = (($sources | Get-FileHash).Hash -join '')
    if ($Overview) { $fingerprint += 'overview' }
    $hash = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData(
        [Text.Encoding]::ASCII.GetBytes($fingerprint))).Substring(0,24)
    $dir = Join-Path $env:LOCALAPPDATA "LincangPreview59-$hash"
    $project = Join-Path $dir 'LincangPreview.uproject'
    $ready = Join-Path $dir 'ready.txt'
    if (!(Test-Path -LiteralPath $ready)) {
        if (Test-Path -LiteralPath $dir) { throw "Incomplete preview. Rename this folder before retrying: $dir" }
        New-Item -ItemType Directory -Path $dir | Out-Null
        foreach ($name in 'Config','Content') {
            Copy-Item -LiteralPath (Join-Path $template $name) -Destination $dir -Recurse
        }
        foreach ($name in 'Input','Characters','LevelPrototyping') {
            Copy-Item -LiteralPath "$shared\$name\Content" -Destination "$dir\Content\$name" -Recurse
        }
        $settings = Get-Content "$template\TP_FirstPersonBP.uproject" -Raw | ConvertFrom-Json
        $settings.Plugins += @{Name='PythonScriptPlugin';Enabled=$true}
        $settings.Plugins += @{Name='GeometryScripting';Enabled=$true}
        $settings | ConvertTo-Json -Depth 6 | Set-Content $project -Encoding ascii
        Copy-Item -LiteralPath $sources -Destination $dir
        & "$dir\Lettering.ps1" -OutputFile "$dir\southletters.json"
        $cmd = Join-Path $EngineRoot 'Engine\Binaries\Win64\UnrealEditor-Cmd.exe'
        if ($Overview) { Set-Content (Join-Path $dir 'overview.txt') 'fixed' }
        & $cmd $project -run=pythonscript "-script=$dir\preview.py" -AllowCommandletRendering -DisablePlugins=ModelContextProtocol -unattended -nosplash -nop4
        $log = Join-Path $dir 'Saved\Logs\LincangPreview.log'
        if ($LASTEXITCODE -ne 0 -or !(Select-String -Path $log -SimpleMatch 'LINCANG_PREVIEW_READY' -Quiet)) {
            throw "Map generation failed. See $log"
        }
        if (Select-String -Path $log -SimpleMatch 'Failed to compile Material /Game/CampusMaterials/' -Quiet) {
            throw "Campus material compilation failed. See $log"
        }
        $ini = Join-Path $dir 'Config\DefaultEngine.ini'
        (Get-Content $ini -Raw).Replace('/Game/FirstPerson/Lvl_FirstPerson.Lvl_FirstPerson','/Game/Campus.Campus') | Set-Content $ini -NoNewline -Encoding utf8
        Set-Content $ready $hash
    }
    Write-Output $project
    if ($PrepareOnly) { return }
    $map = '/Game/Campus'
}
$commands = if ($Overview) { 't.MaxFPS 45' } else { 't.MaxFPS 60,r.MotionBlurQuality 0' }
if (!$Overview -and !$Native) {
    if ($StartPoint -in 'Dorm504','Wash504') {
        $x,$y,$z = (Get-Content -Raw (Join-Path $dir 'dorms.json') | ConvertFrom-Json -AsHashtable)[$Dorm]
        if ($null -eq $z) { throw "Dormitory unavailable: $Dorm" }
        $side = if ([int]$Dorm % 2) { -1 } else { 1 }
        $dx,$dy,$pitch,$yaw = if ($StartPoint -eq 'Wash504') { 670,(-20*$side),-18,(60*$side) } else { 54,0,-8,0 }
        $commands += ',BugItGo {0} {1} {2} {3} {4} 0' -f [math]::Round($x+$dx),[math]::Round($y+$dy),($z+108),$pitch,$yaw
    }
    if ($StartPoint -eq 'Flag') { $commands += ',BugItGo 13850 165 110 0 0 0' }
    if ($StartPoint -in 'Classroom','Dome','Rear','Door') {
        $entry = (Get-Content -Raw -Encoding utf8 (Join-Path $dir 'rooms.json') | ConvertFrom-Json -AsHashtable)[$Room]
        if (!$entry) { throw "Classroom unavailable: $Room" }
        $x,$y,$z = $entry.origin
        $dx,$dy,$pitch,$yaw = switch ($StartPoint) {
            'Classroom' { 0,530,0,-90 }
            'Dome' { 300,454,22,31 }
            'Rear' { 0,-405,0,90 }
            'Door' { -695,-430,0,0 }
        }
        Write-Host "$Room  $($entry.label)"
        $commands += ',BugItGo {0} {1} {2} {3} {4} 0' -f [math]::Round($x+$dx),[math]::Round($y+$dy),($z+108),$pitch,$yaw
    }
    if ($StartPoint -eq 'Statue') { $commands += ',BugItGo 1620 117 110 0 0 0' }
}
Start-Process -FilePath $editor -ArgumentList ('"{0}" {1} -game -windowed -ResX=1600 -ResY=900 -nosplash -nop4 -DisablePlugins=ModelContextProtocol -ExecCmds="{2}"' -f $project,$map,$commands)
