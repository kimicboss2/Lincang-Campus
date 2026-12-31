@echo off
setlocal
chcp 65001 >nul
echo 临沧一中 UE5 校园漫游
echo 1  普通教室
echo 2  生物实验室
echo 3  化学实验室
echo 4  教学楼庭院
echo 5  人工湖
echo 6  南门
echo 7  在 UE 编辑器中打开生成的地图
echo 8  科技楼圆顶
echo 9  田径场
echo A  艺体楼集会场
echo B  篮球场林荫道
echo C  2 号教学楼入口
echo D  运动场西看台后排
choice /c 123456789ABCD /n /m "选择起点 [1-9 / A / B / C / D] "
set n=%errorlevel%
if "%n%"=="1" set point=Classroom
if "%n%"=="2" set point=Bio
if "%n%"=="3" set point=Chem
if "%n%"=="4" set point=Facade
if "%n%"=="5" set point=Lake
if "%n%"=="6" set point=Gate
if "%n%"=="8" set point=TechRoof
if "%n%"=="9" set point=Track
if "%n%"=="10" set point=Hall
if "%n%"=="11" set point=Courts
if "%n%"=="12" set point=Wing
if "%n%"=="13" set point=Deck
if "%n%"=="7" (
  pwsh.exe -NoProfile -File "%~dp0Play.ps1" -OpenEditor
) else (
  pwsh.exe -NoProfile -File "%~dp0Play.ps1" -StartPoint %point%
)
if errorlevel 1 pause
