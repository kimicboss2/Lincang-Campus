param([string]$Blender='blender')
$ErrorActionPreference='Stop'
& "$PSScriptRoot/../../../unreal/tools/Lettering.ps1" -OutputFile "$PSScriptRoot/generated.local"
& $Blender -b --factory-startup --python-exit-code 1 --python "$PSScriptRoot/model.py"
if ($LASTEXITCODE -ne 0) { throw 'Blender build failed' }
