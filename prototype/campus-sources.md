# 临沧市第一中学高中部｜3D 校园地图资料核查

核查日期 2026-12-20 · 云南省临沧市临翔区 · 范围为校方正阳路 1 号对应的市一中高中部校园。配套数据见 [campus-layout.json](campus-layout.json)。

**目前可以画出周边道路、校区参考轮廓和部分运动场地。** 校方照片能支持建筑外观和若干相邻关系，但还缺可配准的楼栋平面图。仅墨香斋有总层数的文字依据。没有把相机位置、地图检索点、剪影或面积换算成建筑坐标。

![临沧市第一中学公开几何核对图。浅绿表示待核边界内的区域，橙色为篮球场候选，蓝色为足球场候选，灰线为周边道路。](campus-reference.png)

*图源 © OpenStreetMap contributors，按 [ODbL 1.0](https://www.openstreetmap.org/copyright) 使用。图中数量统计的是 OSM 要素。浅绿底不代表草坪，留白不代表空地。图内未加载任何商业底图。*

## 1　先核对校址与年代

| 核查项 | 可追溯的结论 | 地图处理 |
|---|---|---|
| 校方地址 | [联系我们](http://www.lcyzh.com/ygfw/lxwm.htm)与[校方简介](http://www.lcyzh.com/zjyz/xxjj.htm)所列地址均为**云南省临沧市临翔区正阳路 1 号**。 | 用于学校身份、联系地址。联系地址不代表校门坐标。 |
| 地图异名 | [高德学校条目](https://www.amap.com/place/B037300OE9)列**灵山路 1 号**，[艺体楼条目](https://www.amap.com/place/B0G25ZTMBO)也采用灵山路。地点页显示“精度已脱敏”。 | 保留两条记录。未证实改名或门牌变更，不把两路合并，不把正阳路强行写入 OSM 无名道路。 |
| 同名排除 | [临翔区第一中学](https://www.amap.com/place/B0373000IO)列南天路 1424 号。 | 该校与天有实验学校均不并入本图。 |
| 时间界线 | [学校简介](http://www.lcyzh.com/zjyz/xxjj.htm)记载 1930 年秋创办、2000 年 3 月晋升省一级二等完中、2014 年 3 月晋升省一级一等高中。[2014 年校方简介存档](https://web.archive.org/web/20160305165114/http://www.lcyzh.com/newsInfo.aspx?pkId=13420)原文“2009 年 3 月，学校异地新建完成整体搬迁”。 | 创校年份不能用作建筑年代。搬迁前影像不套用。存档如乱码可选 GB18030。 |
| 面积 | 校方简介公布占地 **300 亩**、建筑面积 **83,750 m²**、绿化 **84,000 m²（43%）**。[2012 年中国广播网资料](http://edu.cnr.cn/voe2012/xuexiao/201203/t20120309_509266069.html)另载 96 亩、35,257 m²，口径未明。 | 不混用旧数字。300 亩约 20 万 m²，绿化折算约 42%，与原文差 1 个百分点。建筑面积不能当建筑基底面积。 |

**范围偏差值得优先复核。** [OSM 学校面 1095446860](https://www.openstreetmap.org/way/1095446860)含学校全名和 Wikidata Q20062563。按 WGS84 在参考纬度 23.8795° 处将经纬差换成米，以鞋带公式求得约 **243,122 m²**，比 300 亩折合的面积大约 **21.6%**。参考纬度取自[中文维基条目](https://zh.wikipedia.org/wiki/临沧市第一中学)，不用作中心点。OSM 外环含 19 个不同顶点，未经地籍或校方核界。暂不裁掉某一片区，也不按比例缩小。

校方网站本次通过 **HTTP** 可读，HTTPS 尝试未成功。校网文章日期是发布日期，除非另有摄影元数据，不当作拍摄日期。

## 2　道路与校门

- **西侧**有[团结路](https://www.openstreetmap.org/way/384654591)。**南侧**[灵山路](https://www.openstreetmap.org/way/384654590)接[环形道路](https://www.openstreetmap.org/way/804727243)，**东南侧**有[祥临公路 G214](https://www.openstreetmap.org/way/251121735)。学校北、东、南侧另有未命名线段。方位依据 OSM 几何，路名尚未与现场路牌逐一核对。
- 高德东北门条目提到**京桥路与团结路交叉口**，不能以此给北侧无名线段命名。[南侧向北短路](https://www.openstreetmap.org/way/804727246)穿过参考外环，未标注入口，不能以交点代替门心。

| 地点 | 证据与可见特征 | 判断 |
|---|---|---|
| 南门 | 2024-10-14 [正面](https://commons.wikimedia.org/wiki/File:临沧市第一中学_-_南门_-_2024-10-14_01.jpg)、[斜侧](https://commons.wikimedia.org/wiki/File:临沧市第一中学_-_南门_-_2024-10-14_02.jpg)与[校方正面照](http://www.lcyzh.com/info/1057/1030.htm)。可见浅灰方格门墙、金色校名、电子屏、树列和过街斑马线。 | **verified**，可确认拍摄时存在。[高德南1门](https://www.amap.com/place/B0FFLHNJ00)作名称线索，不据此增加第二座南门。 |
| 西门 | 2024-10-14 [实景](https://commons.wikimedia.org/wiki/File:临沧市第一中学_-_西门_-_2024-10-14.jpg)与[高德地点](https://www.amap.com/place/B0IDZZ6NMZ)。红褐色低矮门房、浅色窗框、深色校名牌，面向校内左侧可读“艺体楼”。 | **verified**，可确认拍摄时存在。与艺体楼的位置关系仅作视角约束。 |
| 东北门、西北门 | 高德有[东北门](https://www.amap.com/place/B0FFLHNJTX)、[西北门](https://www.amap.com/place/B0KUKM4PP5)。 | **inferred**，仅列为本校区候选，缺门牌影像或校方确认，不作为导航点。 |
| 停车区域 | [高德停车场](https://www.amap.com/place/B0L39GRFTU)和下文校方全景中的停放车辆。 | **inferred** 尚不能确认照片与条目所指范围一致。 |

[Commons 分类](https://commons.wikimedia.org/wiki/Category:Lincang_No.1_Middle_School)中 2024 年三张照片的中文摘要写作“临翔区第一中学”，与文件名冲突。放大原图可读“临沧市第一中学”，并可对照校名墙和艺体楼，故限于可见内容采信。作者为瑞丽江的河水。[2016 年照片](https://commons.wikimedia.org/wiki/File:临沧市第一中学.jpg)作者 Kcx36，可对照早期灰墙、外廊与白柱。四图均标注 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)，复用须署名、链接原作与许可、注明改动，改编遵守相同方式共享要求。**相机 EXIF 位置仅代表拍摄点。所有门点坐标、当前开放状态均未确认。**

## 3　建筑、景观与视觉线索

以下类别用于索引。除有署名的设施外，描述词不当作正式地名。建议先看[校方学校环境图集](http://www.lcyzh.com/zjyz/xxhj1.htm)，再按下表查原图。

| 对象 | 来源及可用信息 | 未解决的问题 |
|---|---|---|
| 教学用房与多翼楼群 | [校方全景两图](http://www.lcyzh.com/info/1057/1029.htm)显示浅灰、米白立面，平行楼翼、重复窗格和外廊，局部有银色圆顶。校方简介列多媒体、录播、云语言和音美专业教室。 | 教学功能 **verified**。具体楼翼用途 **inferred**。楼牌被遮挡，不补读楼名，不凭窗排数楼层。 |
| 实验与科技 | [教育设施](http://www.lcyzh.com/zjyz/jyss1.htm)列生物实验室、人工智能实验室、中学科技馆。简介另列创新实验室。 | 房间或设施 **verified**。独立实验楼 **placeholder**，无独栋证据。圆顶不能据外形命名为天文台。 |
| 墨香斋图书馆 | [中国全民阅读网 2024-04-16](https://www.nationalreading.gov.cn/ydkj/dmsg/202404/t20240416_842977.html)明载“共两层，占地面积1500平方米”。一楼为实体书吧，二楼为图书馆。校方有[书吧](http://www.lcyzh.com/info/1057/1031.htm)和[二楼](http://www.lcyzh.com/info/1057/1130.htm)照片。[外观旁证](https://q5.itc.cn/q_70/images03/20250629/a7cef62aea6a490b9d591a0d38b06415.jpeg)可见木色竖格栅、白色题字、玻璃侧面及台阶。 | **verified** 只给墨香斋填两层。占地口径不推导基底边长、层高或外壳是否与其他空间相连。 |
| 艺体楼 | [校方照片](http://www.lcyzh.com/info/1057/1028.htm)显示浅色矩形外框、红色横带、大片玻璃，画面前方有树带和水面。西门照片可从另一角度交叉核对。 | **verified** 名称与外观。[施工企业“音艺教学楼建设项目”](http://ynjhjs.com/snewsdetail_176.htm)只有项目题名与工地照。无法判断是否对应艺体楼，不另建一栋。 |
| 宿舍、食堂 | [后勤工作](http://www.lcyzh.com/ygfw/hqgz.htm)有 2020-06-03 学生宿舍热水改造验收标题。[2025-12-27 巡察整改通报](http://www.lcyzh.com/info/1078/1425.htm)提到“重新对食堂进行招标”。[2025 高中招生简章转载](https://m.sohu.com/a/908973927_121123842)配有上下铺和蓝色圆凳长桌的内景。 | 食宿功能 **verified**，无楼座、总层数或室外定位。转载仅为旁证。 |
| 运动场与球场 | 学校简介有“标准运动场”。[全景图一](http://www.lcyzh.com/__local/5/A9/83/35249E092301CDCF419AD7FFB3E_32E3E765_36CA1.jpg)可见红色弧形跑道、灰绿色场地和多组篮球架。[图二](http://www.lcyzh.com/__local/1/1E/72/BB4B41014706EF2742776E58C7A_98435E07_4076D.jpg)可见球场、道路及楼翼。 | 类型 **verified**。OSM 球场面均为 **inferred**，不当作校方数量。跑道周长、道数、足球场与跑道对应关系未核。 |
| 绿化与水景 | 图一可见成排乔木、水面、岸边小亭和小桥，艺体楼照片也有水面。 | 景物 **verified**，水体是否连通、岸线、树种与名称未核。 |
| 门内开敞地 | [校方 2021-08-31 正面照](http://www.lcyzh.com/info/1057/1030.htm)可见规则铺装、中央雕像、树列、红色展板、旗杆和远端连廊。招生转载另有地球造型雕塑与“诚则成”景石。 | 可见物 **verified**。和南门的对应关系为照片比对推断。未确认广场名称或雕塑现址。 |
| 其他功能 | 校方简介和教育设施页列学生发展中心、融媒体中心、演播厅、校园电视台、师生荣誉展室、临沧市青少年法治警示教育基地等。 | 设施 **verified**，不作为独立建筑计数。 |

**校徽与色彩。** [官网](http://www.lcyzh.com/)的[页首图](http://www.lcyzh.com/images/logo2.png)可见橙色环、灰白内景、红色“诚则成”和黑色“1930”，与简介校训一致。可用浅灰白建筑、暗红点缀、深绿树带、木色格栅建立材质参考。校网横幅有蓝、橙滤镜，不适合取色。未找到标准色值或校徽使用授权，公开可见的图像仅作为考证资料。

## 4　程序化数据源实测

### OSM 与 Overpass

[学校 way 完整节点](https://api.openstreetmap.org/api/0.6/way/1095446860/full.json)和[小范围地图 API](https://api.openstreetmap.org/api/0.6/map.json?bbox=100.100,23.876,100.109,23.883)取得有效 JSON。[Overpass API](https://overpass-api.de/api/interpreter)首次校名查询遇 502，改用下列范围查询成功。可直接粘到 [Overpass Turbo](https://overpass-turbo.eu/) 复查，或将查询作为参数 `data` 发给 interpreter。快照基准时间为 2026-12-20T08:32:58Z。两接口使用同一数据库，不构成独立佐证。

```overpass
[out:json][timeout:25];
nwr(23.876,100.100,23.883,100.109);
out geom;
```

- 查询框为检索窗口，Overpass 顺序是南、西、北、东。地图 API 的 bbox 是西、南、东、北。GeoJSON 采用 WGS84 **[经度, 纬度]**。包含跨区关系时返回数据会超出窗口，先按对象类型与 ID 筛选。
- 保留学校面 v1（2022-09-17）、球场 way 841200984 至 841200996 共 13 个（2020-08-27，10 个 basketball、3 个 soccer），以及 10 条道路折线。所有球场顶点在参考面内，边线未穿越外环。西南侧与北部均有分布，缺少逐场现状核验。数量代表标签，不能理解为三个标准足球场。
- 与原始节点逐点核对。面外环统一逆时针，线保留框内连续节点及两端相邻的一个原节点（若有），超框部分仅在出图时裁剪。每个要素都有 OSM 链接、版本、时间戳、节点 ID 和原标签。**这次查询未见 building、building:part、entrance 或 barrier 标签**，不能推断地面没有这些设施。
- 建议定期复查，按版本导出静态数据。避免游戏客户端持续调用公共查询端点。数据署名 **© OpenStreetMap contributors**，链接[版权说明](https://www.openstreetmap.org/copyright)。公开分发衍生数据库需遵守 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)，并保留来源和许可。

### 建筑轮廓的补充检索

[GlobalBuildingAtlas 项目](https://github.com/zhu-xlab/GlobalBuildingAtlas)按项目说明以 EPSG:3857 读取。已取 [GBA.ODbLPolygon 对应分块](https://huggingface.co/datasets/zhu-xlab/GBA.ODbLPolygon/resolve/main/asiawest/e100_n25_e105_n20.geojson)，把检索框投影到同一坐标系，与 102,960 个要素的包围盒相交测试，**命中 0**。该版本含 OSM 等来源，不是独立地面核查。[Microsoft 全球足迹索引](https://minedbuildings.z5.web.core.windows.net/global-buildings/dataset-links.csv)也未找到本区域的九级 QuadKey `132023312`。

[GBA 另一套 Polygon 分块](https://huggingface.co/datasets/zhu-xlab/GBA.LoD1/blob/main/Polygon/asiawest/e100_n25_e105_n20.geojson)约 2.72 GB，仅核对目录，校内覆盖未知。该组 Polygon、LoD1 和 Height 标示 CC BY-NC 4.0，商业使用需另行解决授权。项目限定网页查看器仅供交互查看，不对其 WFS 自动抓取。机器推断的高度不能直接折算楼层。

### 高程与背景地形

[Copernicus DEM GLO-30 数据说明](https://registry.opendata.aws/copernicus-dem/)及[本区 N23 E100 GeoTIFF](https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N23_00_E100_00_DEM/Copernicus_DSM_COG_10_N23_00_E100_00_DEM.tif)可匿名读取。本次下载 43,416,146 字节，3600 × 3600、Float32、1 角秒采样。AWS 说明为 2021 版，主采集期 2011—2015 年。水平 WGS84，垂直 EGM2008（EPSG:3855）。

以西北采样点 100°E、24°N 为起点，列向东、行向南按 1/3600° 递进，筛选参考环内 279 个样点，DSM 数值约 **1460.2–1475.7 m**。数值包含树冠、屋顶等地表物，不能相减当校园地面落差。推荐用 GDAL 或 GeoTIFF.js 按窗口读取、处理 NoData、投影到米制网格并平滑，仅作远山和区域地形。入口台阶、坡道、道路纵坡与实际楼高另需资料。

按[官方许可与署名说明](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM)，本处衍生统计署名如下。分发未改动的原始数据时另按该页原始产品条款处理。

> produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

### 瓦片和静态参考

| 方案 | 可用条件与处理 |
|---|---|
| 本地静态图 | 随附 PNG 直接由 JSON 中的 OSM 线面投影绘制，无需密钥。可作美术核对图。若用于引擎，应从 JSON 重绘，避免把标题和图例贴到地面。 |
| OSM 标准栅格 | [使用政策](https://operations.osmfoundation.org/policies/tiles/)载明 `https://tile.openstreetmap.org/{z}/{x}/{y}.png`。适合合规轻量在线浏览，按服务要求提供有效 Referer 或应用标识、可见署名和 HTTP 缓存。禁止批量预取、离线打包该公共瓦片。离线游戏建议用授权矢量数据自渲染。未做批量瓦片测试。 |
| 高德静态图 | [Web 服务文档](https://lbs.amap.com/api/webservice/guide/api/staticmaps)可读。端点 `https://restapi.amap.com/v3/staticmap` 需自己的 Web 服务 Key，配置 location、zoom、size 等。未携带密钥调用。上线前核对配额、嵌入、存储与再分发条款，不将受限底图烘焙成游戏纹理。 |
| 坐标与使用范围 | 高德常用 GCJ-02，百度常用 BD-09，须以具体产品说明为准。记录原始坐标系，未知时隔离，使用服务商允许的转换方式并复核控制点。禁止把脱敏值或像素坐标直接拼入 WGS84。面向公众发布前核对地图展示、审图、版权与学校标识使用要求。 |

## 5　需人工补充

| 优先级与入口 | 现状 | 建议取得的材料 |
|---|---|---|
| P0 校方总平面或导览图 | 已读图集中没有带比例、北向和逐栋名称的现状总图。 | 优先取得获准使用的 PDF、SVG、GeoJSON 或带坐标系的 CAD 导出，保留版本日期、图例、指北针、比例尺和使用许可。无地理基准的导览图只提取相邻关系。 |
| P0 [百度地图](https://map.baidu.com/)全景、[高德地图](https://www.amap.com/search?query=临沧市第一中学)实景 | 百度检索返回 `need_recaptcha:true`。高德地点页文字可读，未获得可复用全景或经过核准的 POI 坐标。**需人工补充**，尚未确认当地街景覆盖。 | 在客户端限定临翔区，分别按校名、校方地址和灵山路检索，核对校名墙与艺体楼。若可用且条款允许，保留带路牌、方向和拍摄年月的整幅截图与分享链接。重点澄清地址和候选门，不抓取全景切片。 |
| P0 正射影像或获授权的航拍 | 校方全景两图可读，均为 900 × 506 斜视图，不具正射尺度。[Google Earth](https://earth.google.com/web/)入口可达，未取得该校可复用正射成果。**需人工补充**。 | 仅在[许可](https://www.google.com/permissions/geoguidelines/)允许范围内查看或使用内置导出。优先向权利方取得已有正射 GeoTIFF 或带世界文件和投影说明的图像。核对用截图应正北向上、俯视、保留比例尺、影像日期和署名。无权描摹的影像不矢量化。 |
| P1 [校园电视台](http://www.lcyzh.com/xyxw/xydst.htm)与[招生信息](http://www.lcyzh.com/tzgg/zsxx.htm) | 校网列表可读。[招生简章](https://mp.weixin.qq.com/s/HSuLmo9eCYY_lofGsQtSnw)和宿舍文章的微信链接在本次环境连接阶段返回 403。**需人工补充**，未核视频正文。 | 从校网进入《“绿美校园”建设专题片》（2022-12-02）和“墨香斋”阅读空间视频（2024-05-02）。如获准，按时间码记录楼牌、全立面、建筑同框关系，保留原链接。 |
| P1 路名与入口 | [临翔区政府页面一](https://www.ynlx.gov.cn/artview/592/323387.html)、[页面二](https://www.ynlx.gov.cn/artview/592/352226.html)仅检索到索引，正文超时。**需人工补充**。 | 核读通告日期、考点全名、涉及路段。临时交通安排不能作为日常通行依据。 |

建议每份新资料记录来源 URL、作者或提供方、拍摄日期与导出日期、校区、视角、坐标系、尺度、许可和对应 feature ID。保留署名与水印，公开版本避开或打码未成年人面部、车牌及个人信息。不要绕过验证码、登录或下载限制。若无法取得几何授权，留在参考资料层。

## 6　数据交付与核查结论

`campus-layout.json` 是含扩展元数据的 GeoJSON FeatureCollection。共 **54 条记录**，其中 24 条为 `verified`、29 条为 `inferred`、1 条为 `placeholder`。有几何的 24 条全是 OSM 参考对象，另外 30 条 `geometry: null`。记录同时包含功能、景物、项目线索和几何，不能相加当作楼栋数。

| 字段 | 使用原则 |
|---|---|
| `Feature.id`、`properties.kind` | 用稳定 ID 关联来源与关系。以类型区分道路、球场、建筑、功能和查证线索。 |
| `properties.name`、`label` | 前者只放有依据的名称，后者是阅读提示。没有名称时显示类型或描述，不生成楼号。 |
| `properties.confidence` | `verified` 有直接证据，仅核实所述事实。 `inferred` 为推断、地图候选或未经实测的几何。 `placeholder` 为尚无实证的待查项。 |
| `geometry`、`properties.geometryConfidence` | 几何单独判断。无几何不渲染、不参与寻路。置信度不能从存在性继承。 |
| `properties.levels`、`heightM` | 只录来源明确的数值。墨香斋有层数但无米制高度。未知为 null，不填默认值。 |
| `properties.sourceIds`、`source`、`description` | ID 对应顶层 `sources`，另有直接 URL 和逐项说明。顶层 `relationships` 是照片或功能线索，不是定位坐标。 |

**核查结论**　可先做带证据开关的平面交互底图和独立外观参考卡。楼栋足迹、门点、可走路径和高度尚未就绪，不适合声称已还原实景校园。

## 7　Three.js / WebGL 实现方案

1. **读取与分层。** 加载 JSON 后校验 ID、来源、坐标顺序与闭环。按 `kind` 分成校界、路网、运动场、建筑与景观。初始显示明确标注为“OSM 参考”的 24 个对象，支持关闭推断层。无几何条目进入资料侧栏，点击可看证据和缺项，禁止在原点堆叠。
2. **建立局部米制空间。** 用 proj4 将 WGS84 投影到 UTM 47N（EPSG:32647），用参考外环包围盒中心作纯计算原点。Three.js 取 X 向东、Y 向上、Z 向南，单位米。地形与矢量用同一水平原点，垂直数据统一基准再用。不要把计算原点写回学校坐标。
3. **先画可验证的几何。** 以 ShapeGeometry 绘制参考面，虚线显示校界，球场用分类填色，道路先画中心线。线宽只作屏幕符号，避免推断路宽。未定高程的平面模式与 DSM 背景明确区分。禁止用等高挤出、随机位置或默认层高补楼。
4. **交互与考证。** 正交俯视起步，OrbitControls 在有立体资料后切换透视。Raycaster 按 ID 打开证据卡，显示名称、核实范围、日期、限制和原始链接。提供图层显隐、来源筛选与南门、西门、墨香斋、艺体楼的外观对照。校方或转载照片未获授权时仅放链接。
5. **补图后再建模。** 使用获准配准的平面资料，选分布在校区各侧的稳定地物，保留独立检查点。记录投影、变换方法、残差与来源日期。先核校界面积差，再逐栋匹配楼牌、轮廓和高度。只有验证过的足迹与高度才启用 ExtrudeGeometry 或按实测尺度放置 glTF。照片同框线索用于检查朝向，不能替代测量。
6. **验收与后续。** 检查切换投影后方向和尺度、几何与源节点的一致性、无坐标对象不落图、未授权影像不打包。取得可通行区域依据后，再开发寻路、碰撞和第一人称漫游。本阶段不编写游戏主循环。
