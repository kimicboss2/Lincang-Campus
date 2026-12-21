# 临沧市第一中学校园底图校验

数据来自 [campus-layout.json](campus-layout.json)，核查批次 2026-12-20。运行 `node scripts/validate.mjs` 可离线重新生成本报告。

**校验通过**　共 54 / 54 条，其中校区轮廓 1 / 1、球场 13 / 13（篮球 10，足球 3）、道路 10 / 10。数量按记录计算，不能当作楼栋数。

## 要素分布

| kind | 记录 | 有几何 | 无几何 |
|---|---:|---:|---:|
| campus_outline | 1 | 1 | 0 |
| pitch | 13 | 13 | 0 |
| road | 10 | 10 | 0 |
| project_record | 1 | 0 | 1 |
| landmark | 2 | 0 | 2 |
| gate | 4 | 0 | 4 |
| area | 4 | 0 | 4 |
| building_group | 2 | 0 | 2 |
| function | 11 | 0 | 11 |
| building | 3 | 0 | 3 |
| landscape | 3 | 0 | 3 |
| **总计** | **54** | **24** | **30** |

verified 24、inferred 29、placeholder 1。Polygon 14、LineString 10。来源目录 28 项、关系 5 条，校验链接格式及引用完整性，未联网检查。

## 缺失字段与异常记录

必需字段缺失、重复 ID、无效引用或坐标异常的记录 ID 均为 **无**。

以下按显式空值组合列出全部 ID。空值应保留。道路、球场等不涉及楼层或楼高，OSM 线面可省略展示用的 label。只有 `library` 有两层文字依据，未提供真实足迹或高度。无几何的条目不能据此定位，即使存在性已核实。

| null 字段 | 条数 | 记录 ID |
|---|---:|---|
| levels、heightM | 4 | `osm-way-1095446860`、`osm-way-251121735`、`osm-way-384654590`、`osm-way-384654591` |
| name、levels、heightM | 20 | `osm-way-841200984`、`osm-way-841200985`、`osm-way-841200986`、`osm-way-841200987`、`osm-way-841200988`、`osm-way-841200989`、`osm-way-841200990`、`osm-way-841200991`、`osm-way-841200992`、`osm-way-841200993`、`osm-way-841200994`、`osm-way-841200995`、`osm-way-841200996`、`osm-way-804727243`、`osm-way-804727244`、`osm-way-804727245`、`osm-way-804727246`、`osm-way-804727247`、`osm-way-804727248`、`osm-way-804727249` |
| geometry、geometryConfidence、name、levels、heightM | 26 | `project`、`globe`、`stone`、`ne`、`nw`、`parking`、`wings`、`teaching`、`teaching_candidate`、`labs`、`lab_unknown`、`dorm`、`canteen`、`field`、`courts`、`water`、`banks`、`green`、`plaza`、`science`、`development`、`media`、`hall`、`station`、`honors`、`law` |
| geometry、geometryConfidence、levels、heightM | 3 | `south`、`west`、`arts` |
| geometry、geometryConfidence、heightM | 1 | `library` |

## 空间复核

- 校验 WGS84 经纬度顺序、数值范围、局部检索框、节点编号对应关系、零长度边、外环闭合与自交、球场包含关系。
- 检索框为 [100.1, 23.876, 100.109, 23.883]（西、南、东、北）。按原数据道路截取规则保留 8 个框外相邻端点，涉及 `osm-way-251121735`、`osm-way-384654590`、`osm-way-384654591`、`osm-way-804727244`、`osm-way-804727248`、`osm-way-804727249`。这些端点不作异常处理。
- OSM 参考面约 243122 m²，校方 300 亩约合 200000 m²，相差约 21.6%，待核界。按查询框中纬度的 WGS84 局部尺度计算，保留原始坐标。
