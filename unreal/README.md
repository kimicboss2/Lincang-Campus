# 临沧一中 UE 5.9 校园漫游

## 2 号楼 · 两侧楼梯

用户确认两侧都是半层平台折返梯，东梯位于连接处的角落。工程将东梯放在 gallery-11 与 2 号楼外廊交接处，替换原 stair-15 实心体块，并打开四层外廊的转角护栏。西梯留在楼内。两座楼梯的净宽、进深、每段级数、精确位置及中段用途 [待核实: 需补图/实测]。其他楼栋未套用此布局。

每层按两段各 10 级、高 18 cm、进深 34 cm 估算。第一段上到半层平台，转 180° 后沿相邻梯段继续上楼。东梯与西梯朝向相反。tools/turnstairs.py 为 UE 与 Blender 灰盒共用的坐标源，调整东梯时须同步复核连接处的栏杆开口和楼板边界。Wing02/CornerExport 单独存放本版导出件。

## 2 号楼 · Blender 外立面

双击 Wing.cmd 或在 Campus.cmd 按 C，从工程西端楼梯入口往前走。双击 WingEast.cmd 从东侧转角面向楼梯开始。此功能在蓝图预览地图生效。原生 C++ 版本仍采用简化模型。

- 工程对应 wing-05。B02-009 用于参考立柱、栏板、栏杆和窗格，B02-011 用于端墙和屋面轮廓。照片中单体楼号、四层假设、64.86 m × 12.22 m 主体、15 m 体块高、材料、管线与设备位置 [待核实: 需补图/实测]。无实测依据的校徽和题字未添加。
- Blender 物件为 Gallery、North、Ends 和 Roof，共用主体中心地坪原点。源坐标沿用 SouthGate 的局部 X 北、Y 西、Z 上，以米为单位。FBX 采用 -Y Forward、Z Up、FBX_SCALE_UNITS，导入后定位到 UE 厘米坐标 (8601,6815,0)。UV0 为重复表面投影，非唯一光照贴图。封闭开间的玻璃为反光代理，开放教室使用 UE 原窗洞。
- Wing02/build.py 是可复现的几何源。Git 仓库首次启动需 Blender 5.3，可设置 BLENDER_EXE。带 CornerExport 的本地压缩包能直接使用预导出的 FBX。如果修改脚本，请将新版本生成到单独目录，检查后替换 CornerExport 中的四个 FBX 和 Wing02.json。手改 Blender 时先另存，保留原点、物件名、材质槽和轴向。不要导出 REF 集合。
- 第 1 轮重做外廊和基础窗格。第 2 轮校正明度，加入退窗侧壁、板缝、栏板压顶、走廊灯和地面分格。第 3 轮拆分超长构件，校验 UV 切线，补充设备、屋面管线、柱脚、端墙与背窗细节。设备按参考照片中同类构件估放。新增网格不承担通行碰撞，原有楼板、外廊和房间由 tools/wings.py 保留，端墙附加简碰撞。
- 蓝图启动器把导出件计入指纹。用 ./Play.ps1 -ProxyWing -StartPoint Wing 可切回简化立面。可在 UE 编辑器 Python 中运行 tools/check_map.py 复测。

在 unreal 目录下，用以下命令在新目录制作一套资产，其中最后一条命令为 Blender 查看副本补充室内灰盒，不改变 UE 的内部模型。

```powershell
blender -b --python-exit-code 1 -P Wing02/build.py -- Wing02/Review 3
blender -b Wing02/Review/Wing02.blend --python-exit-code 1 -P Wing02/context.py -- Wing02/Review/Review.blend
```

## 教学楼和运动区

在 Campus.cmd 选择起点。以下内容在 UE 5.9 蓝图预览地图中生成。

| 按键 | 单独启动 | 漫游路线 |
| --- | --- | --- |
| C | Wing.cmd | 从 2 号楼一端往前走，在半层平台折返，走完第二段台阶回到外廊。 |
| A | Hall.cmd | 从艺体楼中央过道走向舞台，转身看后排看台，经南门台阶可回到室外。 |
| B | Courts.cmd | 沿篮球场边走，树池旁设置绿篱和长椅。 |
| D | Deck.cmd | 从西看台后排俯瞰足球场，沿横向通道找到五条楼梯，向下走到跑道。 |
| 9 | Track.cmd | 从足球场走向东侧直道看分道号，沿球场两端可看球网、角旗和看台。 |

1 至 6 号楼每栋四层，每层两间可进入，共 48 间。1 号楼一层保留原有样板教室，5 号楼一层保留生物和化学实验室。其余房间按普通教室和实验室两种布局重复布置，未开放的开间仍有实墙。楼梯位置、门牌和室内尺寸按漫游需要估算。艺体楼参考集会照片布置，屏幕文字为示意，看台和座椅区采用简化碰撞。

西看台参考 A01-005 的蓝色座椅和浅色挑檐布置。原估读轮廓压到最外侧跑道，这版将看台向西移约 3.55 米。九排座椅、五处楼梯和后排横廊均按可步行尺度推算，座位区采用整排碰撞。场地使用八道环形跑道，足球场增加点球点、罚球弧和角球弧。草皮用 70 块程序化高斯资产拼接，共 505,120 个高斯点。

## 高斯渲染版

双击 Campus.cmd，按 8 看科技楼圆顶，按 5 看湖岸，按 9 到田径场。7 可以打开蓝图地图编辑器。科技楼圆顶和教室里的半球摄像头使用不同入口，后者沿用 Dome.cmd。快捷传送后启动器会恢复步行和碰撞。

UE 5.9 的 Gaussian Splat 插件绘制以下四种资产。楼体、树干、地面、球场标线和天鹅为网格，湖面仍使用波纹着色器。高斯点不承担碰撞。地图由 Play.ps1 在本地构建，首次构建会生成 PLY 并导入 /Game/Detail。

| 资产 | 每份点数 | 放置次数 | 参考依据 |
| --- | ---: | ---: | --- |
| SilverDome | 22,498 | 1 | [旧航拍 02:16](https://www.bilibili.com/video/BV1cJ411z7Hg/?t=136) 和网页原型里的圆顶中心与半径 |
| PineCrown | 12,875 | 24 | B02-006 和 B01-006 的湖岸松树 |
| BankShrub | 3,610 | 64 | 湖岸 24 处，篮球场两侧 40 处 |
| PitchGrass | 7,216 | 70 | A01-005、027 草地与[运动区俯视 01:45](https://www.bilibili.com/video/BV1PfzZBiE9i/?t=105) |

以上是按参考图和公开视频预览帧设计的程序化三维高斯点。没有用视频原片做相机标定或多视角训练。圆顶分缝、开窗和楼梯间尺寸待现场核实，未推定建筑功能。运动场按既有地图轮廓布置，草皮在跑道内居中，球场尺寸仅供漫游参考。

### 编辑和复查

在 unreal 目录运行下列命令。Blender 5.3 通过顶点和点属性保存位置、颜色、尺度、旋转、不透明度。视口显示点位，使用编辑模式移动顶点。三个对象在场景中的整体偏移仅用于分开显示。请保留对象名称、点属性和原始网格，避免应用点预览修改器。若已有 CampusGaussians.blend，可跳过 build 步骤。

```powershell
python -B tools/check_splats.py
python -B tools/campus_splats.py GaussianExport
blender -b --python-exit-code 1 -P tools/splat_blender.py -- build CampusGaussians.blend
blender -b CampusGaussians.blend --python-exit-code 1 -P tools/splat_blender.py -- export GaussianOverrides
./Play.ps1 -PrepareOnly
```

GaussianOverrides 下与以上三种新资产同名的 PLY 会覆盖默认生成结果。移动这些文件到其他目录可恢复默认版本。可在编辑器 Python 控制台运行 tools/check_map.py，检查高斯资产计数、六个起点、湖岸阻挡、球场横穿、八条跑道中心线、看台通道和台阶、实验室通道、教室门、楼梯和艺体楼中间过道。

## 新照片对应的 UE 预览

双击 Campus.cmd 选择起点。选 7 打开编辑器，需要保留手工修改时请另存地图。

本轮改动作用于 Play.ps1 生成的蓝图地图。使用 UE 5.9.0、PowerShell 7，启用引擎自带的实验性 Gaussian Splat 插件。可从 Epic 安装清单定位引擎。首次运行需要等待生成地图，后续入口共用同一份步行缓存。

| 启动文件 | 位置 | 参考照片与推断范围 |
| --- | --- | --- |
| Classroom.cmd | 1 号楼一层 | B01-026 的窗栏、顶梁、灯格和黑板灯。座位和迷彩桌布沿用前版 |
| Bio.cmd | 5 号楼生物实验室 | B01-021 的蓝灰桌面、显微镜、屏幕、黑色水槽和圆凳 |
| Chem.cmd | 5 号楼化学实验室 | B01-015、016 及 B02-015 的吊装排风臂、器材箱和水槽 |
| Facade.cmd | 教学楼之间 | B02-009、011 的深色立柱、浅色外廊、深色屋顶栏杆和窗式分格 |
| Lake.cmd | 人工湖南岸 | B01-006、007 及 B02-006、010 的岸石、树丛和水色。两只天鹅沿用既有设定 |

B 区图仅能确认招生简章发布年份。两间实验室所在楼层、尺寸、设备数量和排布都是样板间设计。两间均保留通往外廊的两个门洞，中央过道通往讲台。湖面有静态波纹，岸边碰撞延用估读轮廓。尚未实现全楼可进入或逐件交互。

### Blender 与高斯资产

仓库含可直接导入的 Swan.json 和 BankShrub.ply，游玩无需打开 Blender。前者是黑天鹅四边面网格，后者为用固定随机种子设计的 3610 个高斯点，沿湖岸重复放置。照片间的连续视角不足，本轮未用照片训练 3DGS。若要实景训练，优先采集有连续重叠视角的静态建筑外墙，避开行人、反光水面和移动枝叶。

在 unreal 目录运行以下命令可用 Blender 5.3 重建这两个资产并保存可编辑的本地场景。重建将覆盖 tools 中的同名导出。脚本把 Blender 厘米坐标转成 PLY 的右、下、前米制坐标，UE 导入时换回厘米。改动导出后重新运行 Play.ps1，缓存键包含两个文件。

```powershell
blender -b --python-exit-code 1 -P tools/shore_blender.py -- "$PWD/Lake.local.blend"
python tools/check_shore.py
node tools/plaza.mjs --check
./Play.ps1 -PrepareOnly
```

要从已有 Blender 文件回导天鹅，在对象上保留 tint 自定义属性和四边面网格，应用修改器后保存，再运行以下命令。回导仅更新天鹅，不修改程序生成的灌木。

```powershell
blender -b Lake.local.blend --python-exit-code 1 -P tools/shore_blender.py -- --export-edited
python tools/check_shore.py
./Play.ps1 -PrepareOnly
```

## 原有教室与漫游说明

双击 Classroom.cmd 从 1 号教学楼一层样板教室后排开始，Rear.cmd 从讲台前回看后墙，Dome.cmd 直达教室后角看摄像头。参考 prototype/src/classrooms.ts 和 roomDetails.ts 的普通教室，六排各四组双桌。走廊侧有前后两个常开门。教室具体位置、层高和家具比例为样板间设定。前墙为西沃屏和两侧绿板，电子钟从模拟早上 08:00 起走，距高考天数沿用网页 6 月 7 日设定，按生成地图时的北京时间计算，缓存地图不会每日更新。后墙采用网页励志文案，待实拍替换。地面用 40 厘米见方的米色拼花砖，48 张桌子铺有绿褐色迷彩桌布，花色及尺寸为暂定。靠窗一侧后角设半球摄像头，镜头用材质顶点偏移模拟 16 秒往返巡航，电视下方放清洁柜。摄像头、电视、空调和风扇均为场景模型，无录制、播放或遥控功能。

照片校对可用 Flag.cmd 直达升旗台前，Statue.cmd 直达孔子像前。两者共用步行地图，可继续自由走动。升旗台保留红花与白色栏杆，活动讲台不常设。孔子像题字暂用「至圣先师」。植物、栏杆开间、台阶高度、艺体楼和墨香斋立面比例均按照片估算。

2026 年全校布局草模。先运行 git lfs pull 取得校名墙五件及孔子像一件 FBX。双击 Overview.cmd 查看固定俯瞰，双击 Preview.cmd 从南门开始步行。两种模式分别缓存，首次打开各需生成一次地图。网页与原生 C++ 场景保持原样。

南门到红柱的中轴约 233 米。由南向北，广场西侧楼号为 4、5、6，东侧为 1、2、3。东侧宿舍由南向北为 1 至 5 号，墨香斋开口朝西。西侧运动区包括看台、田径场和八块篮球场，人工湖在北边。

位置沿用 prototype/campus-layout.inferred.json 的估读坐标，南门中心为原点，X 向北，Y 向东。移动中轴时需同步检查 Plaza.inl。楼高、北区部分用途和湖岸待实测。开放范围见上方漫游路线。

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
