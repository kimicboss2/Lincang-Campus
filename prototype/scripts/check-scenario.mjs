import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=name=>JSON.parse(readFileSync(name,'utf8'))
const base=read('campus-layout.json').features
const {features:parts,referenceOnlyPitchIds,supplementalRecords,image_px:[width,height],pitchRects,scale}=read('campus-layout.inferred.json')
const sources=[...base,...supplementalRecords]
const count=values=>values.reduce((a,b)=>({...a,[b]:(a[b]||0)+1}),{})
const kinds=count(base.map(f=>f.properties.kind))
assert.deepEqual([base.length,kinds.campus_outline,kinds.pitch,kinds.road],[54,1,13,10])
assert.equal(new Set(sources.map(p=>p.id)).size,sources.length)
assert.equal(new Set(parts.map(p=>p.id)).size,parts.length)
function checkRect([x,y,w,h],id){
  assert([x,y,w,h].every(Number.isFinite)&&x>=0&&y>=0&&w>0&&h>0&&x+w<=width&&y+h<=height,id)
}
for(const p of parts){
  assert(sources.some(f=>f.id===p.featureId),p.id)
  checkRect(p.rect_px,p.id)
  assert(['inferred','placeholder'].includes(p.confidence)&&p.inference_basis&&p.alternative,p.id)
}
for(const [id,box] of Object.entries(pitchRects))checkRect(box,id)
const shown=base.filter(f=>f.properties.kind==='pitch'&&!referenceOnlyPitchIds.includes(f.id))
assert.deepEqual(shown.map(f=>f.id).sort(),Object.keys(pitchRects).sort())
assert.deepEqual(count(shown.map(f=>f.properties.tags.sport)),{soccer:1,basketball:8})
const of=k=>parts.filter(p=>p.kind===k)
const one=k=>{const ps=of(k);assert.equal(ps.length,1,k);return ps[0]}
const left=p=>p.rect_px[0],top=p=>p.rect_px[1],right=p=>left(p)+p.rect_px[2],bottom=p=>top(p)+p.rect_px[3]
const rows=of('wing').sort((a,b)=>top(a)-top(b))
for(const west of [true,false]){
  assert.deepEqual(rows.filter(p=>(left(p)<700)===west).map(p=>p.number),west?[6,5,4]:[3,2,1])
}
assert.deepEqual(of('dining').sort((a,b)=>left(a)-left(b)).map(p=>p.label),['三食堂','二食堂','一食堂'])
assert(top(one('arts'))<top(one('multiHall')))
const library=one('library')
assert.deepEqual(library.floors_range,[2,2])
assert.equal(of('dorm').filter(p=>left(p)>965&&top(p)>bottom(library)).length,5)
const tech=one('technology'),admin=one('administration'),bridge=one('bridge')
assert.equal(right(tech),left(bridge))
assert.equal(left(admin),right(bridge))
assert(of('gallery').every(p=>top(p)>bottom(tech)&&top(p)>bottom(admin)))
assert(bridge.pier.offset_u_m<0&&bridge.pier.radius_m*2>bridge.rect_px[3]*scale)
assert(left(one('stands'))<left(one('track')))
assert(top(one('southGate'))>bottom(rows.at(-1)))
assert(top(one('westGate'))>bottom(one('arts'))&&bottom(one('westGate'))<top(one('multiHall')))
console.log('卫星图核对通过 · 西列 6/5/4，东列 3/2/1，三个食堂、墨香斋（原图蓝顶定位）、南门与西门。')
console.log('原始记录',base.length,'补充',supplementalRecords.length,'场景部件',parts.length,count(parts.map(p=>p.confidence)))
console.log('默认场地',count(shown.map(f=>f.properties.tags.sport)),'仅供对照',referenceOnlyPitchIds)
const [first,second]=of('dining').sort((a,b)=>a.number-b.number)
const barber=one('barber'),laundry=one('laundry'),beds=of('grove')
assert(right(second)<left(barber)&&right(barber)<left(laundry))
assert(top(first)>bottom(laundry)&&left(first)>right(second))
assert.equal(beds.length,4)
for(const bed of beds)assert(left(first)>right(bed)&&top(bed)>bottom(second))
const [nw,ne,sw,se]=beds
assert(Math.min(left(ne),left(se))-Math.max(right(nw),right(sw))>=12)
assert(Math.min(top(sw),top(se))-Math.max(bottom(nw),bottom(ne))>=12)
assert.equal(one('westRoom').label,'教材室')
assert.equal(one('auditorium').label,'报告厅')
assert(bottom(one('westRoom'))<=top(tech)&&bottom(one('auditorium'))<=top(admin))
assert(left(one('westRoom'))<left(bridge)&&left(one('auditorium'))>=right(bridge))
assert(top(one('domeWing'))>top(tech))
for(const p of parts.filter(p=>p.footprint_px)){
  assert(p.footprint_px.length>=4)
  for(const [x,y] of p.footprint_px)assert(left(p)<=x&&x<=right(p)&&top(p)<=y&&y<=bottom(p),p.id)
}
console.log('局部图核对通过 · 食堂区两间服务用房、四片树林与十字步道，北排两侧附楼和西南圆顶。')
