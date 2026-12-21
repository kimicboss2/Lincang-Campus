// Offline audit of the phase-one snapshot. No network or runtime packages needed.
import { readFileSync, writeFileSync } from 'node:fs'

const data = JSON.parse(readFileSync(new URL('../campus-layout.json', import.meta.url), 'utf8'))
const features = data.features
if (data.type !== 'FeatureCollection' || !Array.isArray(features)) throw Error('缺少 FeatureCollection 或 features 数组')

const sources = data.sources ?? {}
const [west, south, east, north] = data.osmQuery.boundsWSEN
const errors = [], outsideEnds = [], ids = new Set(), nodes = new Map()
const kinds = new Map(), nullGroups = new Map(), pitches = []
const confidence = ['verified', 'inferred', 'placeholder']
const expected = { campus_outline: 1, pitch: 13, road: 10 }
const formats = { campus_outline: 'Polygon', pitch: 'Polygon', road: 'LineString' }
const validUrl = value => /^https?:\/\//.test(value) && URL.canParse(value)
const text = value => typeof value === 'string' && value.trim().length > 0
const list = items => [...items].map(id => '`' + id + '`').join('、') || '无'
const check = (id, ok, message) => { if (!ok) errors.push(`- \`${id}\`　${message}`) }
const count = fn => features.filter(fn).length
const validRefs = refs => Array.isArray(refs) && refs.length && refs.every(key => validUrl(sources[key]?.url))
const equal = (a, b) => a[0] === b[0] && a[1] === b[1]
const validXY = p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) && Math.abs(p[0]) <= 180 && Math.abs(p[1]) <= 90
const inBox = ([x, y]) => x >= west && x <= east && y >= south && y <= north

// All polygons in this snapshot are simple exterior rings. Work in WGS84
// longitude/latitude for topology, then convert the signed area to m².
const cross = ([x, y], [a, b], [c, d]) => (a - x) * (d - y) - (c - x) * (b - y)
const signedArea = ring => ring.slice(1).reduce((sum, p, i) => sum + cross(ring[0], ring[i], p), 0) / 2
function intersects(a, b, c, d) {
  const overlap = axis => Math.max(Math.min(a[axis], b[axis]), Math.min(c[axis], d[axis]))
                     <= Math.min(Math.max(a[axis], b[axis]), Math.max(c[axis], d[axis]))
  return overlap(0) && overlap(1) && cross(a, b, c) * cross(a, b, d) <= 0 && cross(c, d, a) * cross(c, d, b) <= 0
}
function selfCrosses(ring) {
  for (let i = 1; i < ring.length; i++) {
    for (let j = i + 2; j < ring.length; j++) {
      if (i === 1 && j === ring.length - 1) continue
      if (intersects(ring[i - 1], ring[i], ring[j - 1], ring[j])) return true
    }
  }
  return false
}
function contains(ring, [x, y]) {
  let inside = false
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = ring[i - 1], [c, d] = ring[i]
    if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) inside = !inside
  }
  return inside
}

let campus
for (const [index, f] of features.entries()) {
  const id = text(f?.id) ? f.id : 'features[' + index + ']'
  check(id, f?.type === 'Feature' && text(f.id) && !ids.has(id), 'Feature 类型或 ID 缺失、重复')
  ids.add(id)
  const p = f?.properties ?? {}, g = f?.geometry
  kinds.set(p.kind, (kinds.get(p.kind) ?? 0) + 1)
  check(id, text(p.kind) && text(p.description), '缺少 kind 或 description')
  check(id, confidence.includes(p.confidence), 'confidence 缺失或无效')
  check(id, validUrl(p.source) && validRefs(p.sourceIds), '缺少来源或引用无效')
  check(id, p.name === null || text(p.name), 'name 缺失或格式错误')
  check(id, p.heightM === null || (Number.isFinite(p.heightM) && p.heightM > 0), 'heightM 缺失或格式错误')
  check(id, p.levels === null || (Number.isInteger(p.levels) && p.levels > 0 && validRefs([p.levelsSourceId])), 'levels 缺失、格式错误或缺少层数来源')
  if (id === 'library') check(id, p.levels === 2, '墨香斋与已核实层数不一致')
  const fields = { geometry: g, geometryConfidence: p.geometryConfidence, name: p.name, levels: p.levels, heightM: p.heightM }
  const key = Object.keys(fields).filter(k => fields[k] === null).join('、')
  if (!nullGroups.has(key)) nullGroups.set(key, [])
  nullGroups.get(key).push(id)
  if (!g) {
    check(id, g === null && !Object.hasOwn(formats, p.kind), '缺少必需的 geometry')
    check(id, p.geometryConfidence === null, '无几何时 geometryConfidence 应为 null')
    check(id, text(p.label), '未定位条目缺少 label')
    continue
  }
  check(id, confidence.includes(p.geometryConfidence), '缺少几何置信度或无效')
  check(id, g.type === formats[p.kind], 'geometry.type 与类型不符')
  const polygon = g.type === 'Polygon'
  const points = polygon ? g.coordinates?.[0] : g.coordinates
  if (!Array.isArray(points) || points.length < (polygon ? 4 : 2) || !points.every(validXY)) {
    check(id, false, '顶点不足或 WGS84 坐标格式、范围异常')
    continue
  }
  const refs = p.osmNodeIds
  check(id, Array.isArray(refs) && refs.length === points.length && refs.every(Number.isSafeInteger), 'OSM 节点编号与顶点不匹配')
  check(id, points.some(inBox), '全部顶点在查询框外')
  for (const [i, point] of points.entries()) {
    if (i) check(id, !equal(point, points[i - 1]), '存在零长度边')
    const node = refs?.[i]
    if (nodes.has(node)) check(id, equal(nodes.get(node), point), '相同 OSM 节点坐标不一致')
    if (node !== undefined) nodes.set(node, point)
    if (inBox(point)) continue
    const [x, y] = point
    // The source retains one adjacent road node per end. Flag distant outliers
    // even at an endpoint when it is farther than a whole query span away.
    const near = x >= west - (east - west) && x <= east + (east - west)
              && y >= south - (north - south) && y <= north + (north - south)
    if (p.kind === 'road' && (i === 0 || i === points.length - 1) && near) outsideEnds.push(id)
    else check(id, false, '异常框外顶点 ' + i)
  }
  if (polygon) {
    check(id, g.coordinates.length === 1 && equal(points[0], points.at(-1)), '外环未闭合或含不支持的内环')
    check(id, signedArea(points) > 0 && !selfCrosses(points), '外环退化、自交或方向异常')
    if (p.kind === 'campus_outline') campus = points
    if (p.kind === 'pitch') pitches.push({ id, points })
  }
}

for (const [key, source] of Object.entries(sources)) check(key, text(source?.title) && validUrl(source?.url), '来源缺少标题或有效链接')
for (const r of data.relationships) {
  check(r.fromId, ids.has(r.fromId) && ids.has(r.toId) && validRefs(r.sourceIds), '关系端点或来源引用无效')
}
for (const [kind, n] of Object.entries(expected)) check(kind, kinds.get(kind) === n, '期望 ' + n + ' 条')
check('features', features.length === 54, '期望 54 条')
const sports = sport => count(f => f?.properties?.kind === 'pitch' && f.properties.tags?.sport === sport)
check('pitch', sports('soccer') === 3 && sports('basketball') === 10, '运动类型数量异常')
check('library', ids.has('library'), '缺少墨香斋条目')
let areaNote = '校界缺失，无法估算面积。'
if (campus) {
  for (const { id, points } of pitches) {
    const inside = points.every(p => contains(campus, p))
    const crosses = points.slice(1).some((b, i) => campus.slice(1).some((d, j) => intersects(points[i], b, campus[j], d)))
    check(id, inside && !crosses, '球场超出或接触参考校界')
  }
  const rad = Math.PI / 180, lat = (south + north) * rad / 2
  const e2 = 0.00669437999014, v = 1 - e2 * Math.sin(lat) ** 2
  const area = signedArea(campus) * (6378137 * rad) ** 2 * Math.cos(lat) * (1 - e2) / v ** 2
  const official = data.school.reportedAreas.landMu * 2000 / 3
  areaNote = `OSM 参考面约 ${Math.round(area)} m²，校方 ${data.school.reportedAreas.landMu} 亩约合 ${official} m²，相差约 ${((area / official - 1) * 100).toFixed(1)}%，待核界。按查询框中纬度的 WGS84 局部尺度计算，保留原始坐标。`
}

const report = `# 临沧市第一中学校园底图校验

数据来自 [campus-layout.json](campus-layout.json)，核查批次 ${data.checkedOn}。运行 \`node scripts/validate.mjs\` 可离线重新生成本报告。

**${errors.length ? '校验发现 ' + errors.length + ' 项错误' : '校验通过'}**　共 ${features.length} / 54 条，其中校区轮廓 ${kinds.get('campus_outline')} / 1、球场 ${kinds.get('pitch')} / 13（篮球 ${sports('basketball')}，足球 ${sports('soccer')}）、道路 ${kinds.get('road')} / 10。数量按记录计算，不能当作楼栋数。

## 要素分布

| kind | 记录 | 有几何 | 无几何 |
|---|---:|---:|---:|
${[...kinds].map(([k, n]) => {
  const m = count(f => f?.properties?.kind === k && f.geometry)
  return `| ${k} | ${n} | ${m} | ${n - m} |`
}).join('\n')}
| **总计** | **${features.length}** | **${count(f => f?.geometry)}** | **${count(f => !f?.geometry)}** |

${confidence.map(c => c + ' ' + count(f => f?.properties?.confidence === c)).join('、')}。Polygon ${count(f => f?.geometry?.type === 'Polygon')}、LineString ${count(f => f?.geometry?.type === 'LineString')}。来源目录 ${Object.keys(sources).length} 项、关系 ${data.relationships.length} 条，校验链接格式及引用完整性，未联网检查。

## 缺失字段与异常记录

${errors.join('\n') || '必需字段缺失、重复 ID、无效引用或坐标异常的记录 ID 均为 **无**。'}

以下按显式空值组合列出全部 ID。空值应保留。道路、球场等不涉及楼层或楼高，OSM 线面可省略展示用的 label。只有 \`library\` 有两层文字依据，未提供真实足迹或高度。无几何的条目不能据此定位，即使存在性已核实。

| null 字段 | 条数 | 记录 ID |
|---|---:|---|
${[...nullGroups].map(([key, grouped]) => `| ${key || '无'} | ${grouped.length} | ${list(grouped)} |`).join('\n')}

## 空间复核

- 校验 WGS84 经纬度顺序、数值范围、局部检索框、节点编号对应关系、零长度边、外环闭合与自交、球场包含关系。
- 检索框为 [${data.osmQuery.boundsWSEN.join(', ')}]（西、南、东、北）。按原数据道路截取规则保留 ${outsideEnds.length} 个框外相邻端点，涉及 ${list(new Set(outsideEnds))}。这些端点不作异常处理。
- ${areaNote}
`
writeFileSync(new URL('../validation-report.md', import.meta.url), report)
console.log(report.split('\n')[4])
if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
}
