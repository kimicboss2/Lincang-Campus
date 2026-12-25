$ErrorActionPreference = 'Stop'
$project = & "$PSScriptRoot\Play.ps1" -PrepareOnly | Select-Object -Last 1
$rooms = Get-Content -Raw -Encoding utf8 (Join-Path (Split-Path $project) 'rooms.json') | ConvertFrom-Json -AsHashtable
foreach ($wing in 1..4) {
    Write-Host "`n$wing 号楼    从西到东"
    foreach ($floor in 4..1) {
        $names = foreach ($bay in 1..4) {
            $key = "$wing-$floor-$bay"
            "$key $($rooms[$key].label)"
        }
        Write-Host ($names -join '    ')
    }
}
do {
    $room = Read-Host '输入楼号-楼层-教室序号，例如 2-3-1，按回车取消'
    if (!$room) { return }
} until ($rooms.ContainsKey($room))
& "$PSScriptRoot\Play.ps1" -StartPoint Classroom -Room $room
