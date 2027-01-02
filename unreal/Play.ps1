param([string]$EngineRoot, [switch]$CheckOnly, [switch]$OpenEditor, [switch]$Native, [switch]$BuildGame, [switch]$PrepareOnly, [switch]$Overview, [switch]$ProxyWing,
      [ValidateSet('Gate','Flag','Statue','Classroom','Rear','Dome','Bio','Chem','Lake','Facade','TechRoof','Track','Hall','Courts','Wing','WingEast','Deck')][string]$StartPoint='Gate')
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
if (!$EngineRoot -and (Test-Path 'C:/ProgramData/Epic/UnrealEngineLauncher/LauncherInstalled.dat')) {
    $installs = Get-Content 'C:/ProgramData/Epic/UnrealEngineLauncher/LauncherInstalled.dat' -Raw | ConvertFrom-Json
    $EngineRoot = ($installs.InstallationList | Where-Object AppName -eq 'UE_5.9' | Select-Object -First 1).InstallLocation
}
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
    $sources = @('tools/turnstairs.py','tools/wings.py','tools/field.py','tools/arts.py','tools/campus_splats.py','tools/labs.py','tools/lake.py','tools/BankShrub.ply','tools/Swan.json','tools/preview.py','tools\campus.py','tools\classroom.py','..\prototype\campus-layout.inferred.json','tools\southgate.py','tools\Lettering.ps1','tools\gardens.py','Textures\RoadDiffuse.jpg','Textures\Roadnor_dx.jpg','Textures\RoadRough.jpg','Textures\Diffuse.jpg','Textures\nor_dx.jpg','Textures\Rough.jpg','Source\Lincang\Plaza.inl') | ForEach-Object { Join-Path $PSScriptRoot $_ }
    if (!$ProxyWing) {
        $wingDir = Join-Path $PSScriptRoot 'Wing02/CornerExport'
        $manifest = Join-Path $wingDir 'Wing02.json'
        if (!(Test-Path -LiteralPath $manifest)) {
            $blender = @($env:BLENDER_EXE,'D:/blender.exe',(Get-Command blender.exe -ErrorAction SilentlyContinue).Source) |
                Where-Object { $_ -and (Test-Path -LiteralPath $_ -PathType Leaf) } | Select-Object -First 1
            if (!$blender) { throw 'Wing02 needs Blender 5.3 for first build. Set BLENDER_EXE or use -ProxyWing.' }
            & $blender -b --python-exit-code 1 -P "$PSScriptRoot/Wing02/build.py" -- $wingDir 3
            if ($LASTEXITCODE -ne 0) { throw 'Blender Wing02 generation failed' }
        }
        $sources += "$PSScriptRoot/tools/wing02.py",$manifest
        foreach ($section in 'Gallery','North','Ends','Roof') {
            $mesh = Join-Path $wingDir "SM_LC_W05_$section.fbx"
            if ((Get-Item -LiteralPath $mesh).Length -lt 1024) { throw "Invalid $mesh" }
            $sources += $mesh
        }
    }
    $meshDir = Join-Path $PSScriptRoot '..\assets\Architecture\SouthGate\FBX'
    foreach ($part in 'NameWall','SchoolName','Planter','LEDFrame','LEDMessage','Sage') {
        $mesh = Join-Path $meshDir "SM_SG_$part.fbx"
        if (!(Test-Path -LiteralPath $mesh) -or (Get-Item -LiteralPath $mesh).Length -lt 1024) {
            throw "Missing FBX data. Run git lfs pull. Asset: $mesh"
        }
        $sources += $mesh
    }
    # Optional Blender-edited Gaussian sources participate in the cache key.
    foreach ($name in 'SilverDome','PineCrown','PitchGrass') {
        $override = Join-Path $PSScriptRoot "GaussianOverrides/$name.ply"
        if (Test-Path -LiteralPath $override -PathType Leaf) { $sources += $override }
    }
    $fingerprint = (($sources | Get-FileHash).Hash -join '')
    $fingerprint += ($sources | ForEach-Object { [IO.Path]::GetFileName($_) }) -join '|'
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
        $settings.Plugins += @{Name='GaussianSplat';Enabled=$true}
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
if ($OpenEditor) {
    Start-Process -FilePath $editor -ArgumentList ('"{0}" {1} -nosplash -nop4 -DisablePlugins=ModelContextProtocol' -f $project,$map)
    return
}
$commands = if ($Overview) { 't.MaxFPS 45' } else { 't.MaxFPS 60,r.MotionBlurQuality 0' }
if (!$Overview -and !$Native) {
    if ($StartPoint -eq 'Bio') { $commands += ',BugItGo 8531 -4315 138 0 -90 0' }
    if ($StartPoint -eq 'Chem') { $commands += ',BugItGo 8531 -7158 138 0 -90 0' }
    if ($StartPoint -eq 'TechRoof') { $commands += ',BugItGo 14100 -5030 105 21 -1 0' }
    if ($StartPoint -eq 'Hall') { $commands += ',BugItGo 27800 -29610 265 7 0 0' }
    if ($StartPoint -eq 'Courts') { $commands += ',BugItGo 6200 -17890 107 2 13 0' }
    if ($StartPoint -eq 'Wing') { $commands += ',BugItGo 7390 3788 105 4 0 0' }
    if ($StartPoint -eq 'WingEast') { $commands += ',BugItGo 7875 9582 135 6 180 0' }
    if ($StartPoint -eq 'Deck') { $commands += ',BugItGo 9353 -29410 537 -6 90 0' }
    if ($StartPoint -eq 'Track') { $commands += ',BugItGo 9588 -20140 112 1 -90 0' }
    if ($StartPoint -eq 'Lake') { $commands += ',BugItGo 18988 -18900 105 -5 0 0' }
    if ($StartPoint -eq 'Facade') { $commands += ',BugItGo 6460 4330 105 9 86 0' }
    if ($StartPoint -eq 'Flag') { $commands += ',BugItGo 13850 165 110 0 0 0' }
    if ($StartPoint -eq 'Dome') { $commands += ',BugItGo 5258 5304 138 22 31 0' }
    if ($StartPoint -eq 'Rear') { $commands += ',BugItGo 4958 4445 138 0 90 0' }
    if ($StartPoint -eq 'Classroom') { $commands += ',BugItGo 4958 5380 138 0 -90 0' }
    if ($StartPoint -eq 'Statue') { $commands += ',BugItGo 1620 117 110 0 0 0' }
    # BugItGo ends in Ghost mode, so restore collision and gravity before input.
    if ($commands.Contains(',BugItGo ')) { $commands += ',Walk' }
}
Start-Process -FilePath $editor -ArgumentList ('"{0}" {1} -game -windowed -ResX=1600 -ResY=900 -nosplash -nop4 -DisablePlugins=ModelContextProtocol -ExecCmds="{2}"' -f $project,$map,$commands)
