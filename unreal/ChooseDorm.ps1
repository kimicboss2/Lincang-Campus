$ErrorActionPreference = 'Stop'
do {
    $number = (Read-Host 'C 栋宿舍（101–108、201–208、301–308、401–408、501–508，回车退出）').Trim()
    if (!$number) { return }
} until ($number -match '^[1-5]0[1-8]$')
& "$PSScriptRoot/Play.ps1" -StartPoint Dorm504 -Dorm $number
