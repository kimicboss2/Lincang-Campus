param([string]$EngineRoot, [switch]$CheckOnly)
$ErrorActionPreference = 'Stop'
if (!$EngineRoot) {
    $key = Get-ItemProperty 'HKLM:\SOFTWARE\EpicGames\Unreal Engine\5.6' -ErrorAction SilentlyContinue
    $EngineRoot = $key.InstalledDirectory
}
if (!$EngineRoot) { throw 'UE 5.6 missing. Set -EngineRoot to the UE_5.6 folder.' }
$build = Join-Path $EngineRoot 'Engine\Build\BatchFiles\Build.bat'
$editor = Join-Path $EngineRoot 'Engine\Binaries\Win64\UnrealEditor.exe'
$project = Join-Path $PSScriptRoot 'Lincang.uproject'
foreach ($path in @($build,$editor,$project)) {
    if (!(Test-Path -LiteralPath $path -PathType Leaf)) { throw "Missing $path" }
}
$version = Get-Content -Raw (Join-Path $EngineRoot 'Engine\Build\Build.version') | ConvertFrom-Json
if ($version.MajorVersion -ne 5 -or $version.MinorVersion -ne 6) { throw 'Expected UE 5.6.x' }
if ($CheckOnly) { Write-Output 'UE 5.6 paths OK'; return }
& $build LincangEditor Win64 Development "-Project=$project" -WaitMutex
if ($LASTEXITCODE -ne 0) { throw "Build failed ($LASTEXITCODE)" }
& $editor $project /Engine/Maps/Entry -game -windowed -ResX=1920 -ResY=1080 -log
