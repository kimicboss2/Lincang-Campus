import raw from '../campus-layout.json'
import plan from '../campus-layout.inferred.json'
import { Box2, Vector2, Vector3 } from 'three'

export const data = raw
export const confidence = {verified:'已核实',inferred:'推断',placeholder:'占位'}
export type Certainty = keyof typeof confidence
export const kinds = {
  campus_outline:'校区轮廓', pitch:'运动场地', road:'周边道路', gate:'出入口',
  project_record:'项目记录', landmark:'景观标志', building:'建筑', building_group:'建筑群',
  function:'功能设施', landscape:'景观', area:'区域'
}
export type Kind = keyof typeof kinds
export const groups = [
  ['campus_outline','校区轮廓','boundary'],['pitch','运动场地','ball'],
  ['road','周边道路','road'],['gate','出入口','gate'],['other','建筑与设施','building']
] as const
export type Group = typeof groups[number][0]

interface RecordData {
  id: string
  properties: {
    name: string|null; label?: string; kind: Kind; confidence: Certainty
    sourceIds: (keyof typeof data.sources)[]; source: string; description: string
    geometryConfidence: Certainty|null; heightM: number|null; levels: number|null
    tags?: {sport?: string; ref?: string}; osmTimestamp?: string
  }
  geometry: {type:'Polygon',coordinates:number[][][]}|{type:'LineString',coordinates:number[][]}|null
}

// The reference PNG uses a local WGS84 linearization at the query midpoint.
// Keeping the same projection allows direct registration without resampling.
export const [west,south,east,north] = data.osmQuery.boundsWSEN
const long0=(west+east)/2, lat0=(south+north)/2
const phi=lat0*Math.PI/180, a=6378137, e2=0.00669437999014
const v=1-e2*Math.sin(phi)**2
const kx=Math.PI/180*a*Math.cos(phi)/Math.sqrt(v)
const kz=Math.PI/180*a*(1-e2)/Math.pow(v,1.5)
export const extent = [(east-west)*kx,(north-south)*kz]
export const local = ([lon,lat]:number[])=> new Vector2((lon-long0)*kx,(lat0-lat)*kz)
export function xyz(p:Vector2,y=0){return new Vector3(p.x,y,p.y)}
export const pixel=([x,y]:number[])=>new Vector2((x-plan.image_px[0]/2)*plan.scale,(y-plan.image_px[1]/2)*plan.scale)
function satellitePoints(id:string,points:Vector2[]){
  if(id==='osm-way-1095446860')return plan.outline_px.map(pixel)
  const box=(plan.pitchRects as Record<string,number[]>)[id]
  if(!box)return points
  const [x,y,w,h]=box
  return [[x,y],[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(pixel)
}
const counters:Record<string,number>={}
// User-supplied records live outside the source GeoJSON and have no public URL.
const supplemental:RecordData[]=plan.supplementalRecords.map(({id,label,description})=>({
  id, geometry:null, properties:{
    name:label,kind:'building',confidence:'inferred',description,
    sourceIds:[],source:'',geometryConfidence:null,heightM:null,levels:null
  }
}))
export const features = [...raw.features as RecordData[],...supplemental].map(({id,geometry,properties:p})=>{
  const original = !geometry?[]:(geometry.type==='Polygon'?geometry.coordinates[0]:geometry.coordinates).map(local)
  const points=satellitePoints(id,original)
  const group:Group = p.kind==='campus_outline'||p.kind==='road'||p.kind==='pitch'||p.kind==='gate'?p.kind:'other'
  const sport = p.tags?.sport
  const type = sport ? (sport==='basketball'?'篮球场':'足球场') : kinds[p.kind]
  const label = p.label || p.name || (p.kind==='road'?'未命名道路':type)
  counters[label]=(counters[label]||0)+1
  const title = !p.name&&!p.label?label+' · '+String(counters[label]).padStart(2,'0'):label
  const middle = points.length ? new Box2().setFromPoints(points).getCenter(new Vector2()) : null
  const search=[id,type,title,p.name,id==='library'?'新华书店 二楼藏书 阅览区 会议室':'',kinds[p.kind],p.tags?.ref,confidence[p.confidence],!geometry?'待定位 占位':'',group==='gate'&&p.confidence==='inferred'?'待核实':''].join(' ').toLowerCase()
  return {id,p,original,points,group,middle,title,type,sport,search}
})
export type Feature=typeof features[number]
export const osm=(f:Feature):Feature=>({...f,points:f.original,middle:f.original.length?new Box2().setFromPoints(f.original).getCenter(new Vector2()):null})
export const get=(id:string)=>features.find(f=>f.id===id)!
export const campus=features.find(f=>f.group==='campus_outline')!
export const pitches=features.filter(f=>f.group==='pitch')
export const roads=features.filter(f=>f.group==='road')
export const keyPitch = pitches.filter(p=>p.sport==='soccer').sort((a,b)=>b.points[0].distanceTo(b.points[1])-a.points[0].distanceTo(a.points[1]))[0]
export function missing(f:Feature){
  const fields:string[]=[]
  if(!f.points.length) fields.push(f.group==='gate'?'校门坐标':'位置与轮廓')
  if(!f.p.name && (f.group==='road'|| f.group==='pitch'||f.group==='other')) fields.push('正式名称')
  if(f.group==='gate')fields.push('通行状态')
  if(['building','building_group','function'].includes(f.p.kind)){
    if(f.p.levels==null)fields.push('楼层数')
    if(f.p.heightM==null)fields.push('楼高')
    if(f.p.kind==='function')fields.push('所属楼栋')
  }
  if(f.group==='campus_outline')fields.push('实测边界')
  if(f.group==='road')fields.push('路宽')
  if(f.group==='pitch')fields.push('现状及归属')
  return fields
}
