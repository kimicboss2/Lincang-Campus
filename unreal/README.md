# 临沧一中 UE 5.9 校园漫游

## C 栋八人间

双击 Dorm504.cmd 从门内面向阳台，或用 Wash504.cmd 查看右侧的一体长槽和三个水龙头。两个入口都使用 UE 5.9 预览地图。第一次启动会生成缓存。

房间位于三食堂西侧三栋中靠近行政楼的一栋（定位图 C，地图键 roof-37，C 不代表实际楼号）。五层从西数第四个开间为暂定位置。沿中间走道向前，左右各有两架灰色上下铺和一个五层半幅门木柜。左侧两间卫浴均有蹲厕和淋浴，门朝右侧长台，无镜子。尽头为玻璃窗封闭阳台。

双击 ChooseDorm.cmd 输入房号。按现有楼宽估算，每层从西向东 8 间，共 5 层，西端设折返楼梯。偶数间沿用 504，奇数间左右镜像，门牌保持正向。在 PowerShell 7 中运行 `./unreal/Play.ps1 -StartPoint Wash504 -Dorm 505` 可查看 505 的左侧长台。

门保持打开，水龙头与淋浴为静态模型。层数、编号、开间、楼梯位置、床品、柜门左右和长台槽型待实拍核对。东侧旧底图的建筑分类仍需校对。

双击 Classroom.cmd 从 1 号教学楼一层样板教室后排开始，Rear.cmd 从讲台前回看后墙，Dome.cmd 直达教室后角看摄像头。参考 prototype/src/classrooms.ts 和 roomDetails.ts 的普通教室，六排各四组双桌。走廊侧有前后两个常开门。教室具体位置、层高和家具比例为样板间设定。前墙为西沃屏和两侧绿板，电子钟从模拟早上 08:00 起走，距高考天数沿用网页 6 月 7 日设定，按生成地图时的北京时间计算，缓存地图不会每日更新。后墙采用网页励志文案，待实拍替换。地面用 40 厘米见方的米色拼花砖，48 张桌子铺有绿褐色迷彩桌布，花色及尺寸为暂定。靠窗一侧后角设半球摄像头，镜头用材质顶点偏移模拟 16 秒往返巡航，电视下方放清洁柜。摄像头、电视、空调和风扇均为场景模型，无录制、播放或遥控功能。

## 普通教室

双击 ChooseRoom.cmd 选择教室。按网页版的班级表，1 至 4 号楼各四层，每层四间，从西到东编号 1 至 4。输入 4-4-4 可进入 4 号楼四层高一 16 班。按回车取消。室内布置统一使用样板间，班牌按网页编号生成，楼梯和开间按现有建筑外形估算。

也可以在仓库根目录通过 PowerShell 7 运行下面的命令。StartPoint 可选 Classroom、Rear、Dome 或 Door，依次从后排、讲台前、摄像头附近或走廊进入。

~~~powershell
./unreal/Play.ps1 -StartPoint Classroom -Room 4-4-4
$project = ./unreal/Play.ps1 -PrepareOnly | Select-Object -Last 1
node --experimental-strip-types unreal/tools/check-rooms.mjs (Join-Path (Split-Path $project) 'rooms.json')
~~~

首次生成需要等待 UE 编译材质。教室采用共享网格，室内细节和点光源按距离隐藏。外廊通向两端的折返楼梯。门洞检查只覆盖门中心和廊柱的距离，完整步行、灯光及性能还需实机抽查。

照片校对可用 Flag.cmd 直达升旗台前，Statue.cmd 直达孔子像前。两者共用步行地图，可继续自由走动。升旗台保留红花与白色栏杆，活动讲台不常设。孔子像题字暂用「至圣先师」。植物、栏杆开间、台阶高度、艺体楼和墨香斋立面比例均按照片估算。

2026 年全校布局草模。先运行 git lfs pull 取得校名墙五件及孔子像一件 FBX。双击 Overview.cmd 查看固定俯瞰，双击 Preview.cmd 从南门开始步行。两种模式分别缓存，首次打开各需生成一次地图。网页与原生 C++ 场景保持原样。

南门到红柱的中轴约 233 米。由南向北，广场西侧楼号为 4、5、6，东侧为 1、2、3。东侧宿舍由南向北为 1 至 5 号，墨香斋开口朝西。西侧运动区包括看台、田径场和八块篮球场，人工湖在北边。

位置沿用 prototype/campus-layout.inferred.json 的估读坐标，南门中心为原点，X 向北，Y 向东。移动中轴时需同步检查 Plaza.inl。楼高、北区部分用途和湖岸待实测。普通教室覆盖 1 至 4 号楼。5、6 号楼保留实验室用途，尚未制作实验室内部。

蓝图预览通过 Geometry Scripting 生成三种树形、绿篱、教学楼外廊、门口宣传栏和石像底座。新增外观细节沿用原路线的基础碰撞，未逐件增加碰撞。山形、石像姿态、门廊和铺装均按视觉估算。原生 C++ 目标仍保留简化模型。

广场使用 [Poly Haven Granite Tile](https://polyhaven.com/a/granite_tile) 的 2K JPG 贴图，采用 [CC0 许可](https://polyhaven.com/license)。Textures 下的 Diffuse、nor_dx、Rough 分别是底色、DirectX 法线和粗糙度。材质在世界坐标中铺设并调亮，现场石材与尺寸待核。玻璃为有反射的不透明近似。棕榈和花池的位置按照片估计。

![南门实机预览](SouthGate.png)

![从右侧斑马线看校名墙与通道](GateCrossing.png)

![路线俯视图](Route.svg)

## 打开第一人称预览

在 Windows 双击 Preview.cmd。需要 PowerShell 7、UE 5.9.x、随引擎安装的第一人称蓝图模板、High 共享模板资源和 PythonScriptPlugin。首次启动会在本机生成地图与材质并编译着色器，后续启动复用缓存。模板内容只从本机引擎读取，无需上传。引擎未登记时请给 Play.ps1 传入 -EngineRoot 参数。

从仓库根目录可分别运行以下命令。

```powershell
.\unreal\Play.ps1 -CheckOnly
.\unreal\Play.ps1 -PrepareOnly
.\unreal\Play.ps1
```

预览由 tools/preview.py 读取 Plaza.inl 生成 /Game/Campus。运行 -PrepareOnly 会输出预览工程路径。修改生成器或几何后会新建一个带哈希的缓存目录。若要手动编辑请另存副本。预览采用蓝图角色、静态五星红旗、程序铺装、天空大气和体积云。旗帜与铺装尺寸为试验值。

## C++ 目标

- Play.ps1 -BuildGame 编译 Windows Development 游戏目标。只有编译产物，运行独立发行版还需要烘焙和打包。
- Play.ps1 -Native 编译 LincangEditor 并通过 Entry 运行 C++ 角色。需要 VS 的 C++ 工具、Windows SDK 和 .NET Framework SDK。工程副本位于 %LOCALAPPDATA%\LincangBuild59，修改源文件请在仓库内进行。
- 原生场景由 PlazaMode 在游戏启动时生成。编辑器打开 Entry 为空属于预期。预览和原生共享布局与出生点，角色控制、材质和云层仍有差异。预览生成成功不代表原生编辑器已编译。

### 南门还原依据

参考 2024 年 10 月 14 日[校门正面](https://commons.wikimedia.org/wiki/File:临沧市第一中学_-_南门_-_2024-10-14_01.jpg)和[右侧斑马线](https://commons.wikimedia.org/wiki/File:临沧市第一中学_-_南门_-_2024-10-14_02.jpg)，结合网页 gate.ts 与航拍。门墙外侧三片错层浅灰石材，双车道中间是一面朝街的浅石校名墙，上方电子屏显示拍摄当日的“爱国 敬业 诚信 友善”。屏幕内容、门卫室布置、灯具和实景尺寸待核。伸缩门按收起状态制作，便于步行，无开合动画。

街道路面使用 [Poly Haven Asphalt 02](https://polyhaven.com/a/asphalt_02) 的 1K 底色、法线与粗糙度贴图，采用 [CC0 许可](https://polyhaven.com/license)。街道宽度、路面材质及对街绿化是预览估计。

校名轮廓由本机 Windows 楷体生成，未附字体文件。详细模型仅用于蓝图预览。plaza.mjs 负责两侧通行检查与基础碰撞，southgate.py 生成外观。新增物体不包含完整街区或可进门卫室。

## 路线复测

1. 出生点在南门南侧 35 米，面向北。鼠标环视，WASD 移动，C++ 版左 Shift 加速。沿右前方的斑马线穿过护栏缺口，从校名墙右侧进门。左侧也保留步行通道。进校后回头检查校名墙背面，背面应无字。
2. 面向北时从右侧绕开孔子像和后方树池。向北行走时左侧依次为 4、5、6 号楼，右侧依次为 1、2、3 号楼。当前建筑无标牌，位置见上图。
3. 从旗台东侧通过，再向左前方走到连廊红柱前。分别撞向门墙、旗台、红柱确认阻挡。用 Alt+F4 退出。
4. 请在任务 #1、#2 附引擎补丁版本、编译结果、南门及旗台截图与碰撞异常。若无法启动，附 Saved/Logs 中脱敏后的首条错误。#3 再记录三次同路线的帧时间、显存和画质设置。

## 坐标与修改方法

以原型 [手绘布局](../prototype/campus-layout.inferred.json) 的南门矩形中心 (715,739) 为原点，像素 u 向右、v 向下。UE 坐标 X 向北、Y 向东、Z 向上。当前旋转角 0°，换算为厘米 X=(739−v)×47，Y=(u−715)×47。脚本用 [要素表](../prototype/campus-layout.json) 检查关联 ID。两个文件不是实测坐标，比例待以现场已知长度校准。

| 参照点 | 北向米 | 东向米 | 取值依据 |
| --- | ---: | ---: | --- |
| 南门 | 0 | 0 | southGate-47 |
| 孔子像 | 27.835 | 1.175 | path-57 中心向南 16.58 米 |
| 旗杆 | 150.165 | 1.645 | path-55 的北向与 path-56 的东向 |
| 红柱 | 192.70 | -5.085 | bridge-18 中心向西 7.2 米 |

在仓库根目录用 Node.js 24 运行下列命令。只检查时直接运行第二行。不要手改生成的 Plaza.inl 或 Route.svg。

```sh
node unreal/tools/plaza.mjs
node unreal/tools/plaza.mjs --check
```

蓝线为建议步行路径，脚本每隔不超过 10 厘米检查一次平面障碍物，预留 45 厘米中心距余量。连廊下方可通行。此检查不能覆盖引擎物理、光照或真实尺寸。
