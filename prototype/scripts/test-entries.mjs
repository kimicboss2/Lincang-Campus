import assert from 'node:assert/strict'
import {build} from 'esbuild'
import * as T from 'three'
const result=await build({stdin:{contents:`
 export {pillarText} from './src/outdoor'
 export {scenario,parts} from './src/scenario'
 export {towerArrival} from './src/tower'
 export {wallRuns} from './src/perimeter'
 export {campus,pixel,xyz} from './src/data'
 export {Walker} from './src/walk'
 export {tvCorner,culture} from './src/roomDetails'
 export {examReading} from './src/examClock'
 export {className} from './src/classes'
 export {arrival} from './src/arrival'
 export {roomCount,roomSpec} from './src/dorm'
`,resolveDir:process.cwd()},bundle:true,write:false,format:'esm',platform:'node'})
const ctx=new Proxy({createLinearGradient:()=>ctx,getImageData:()=>({data:[]})},{get:(o,k)=>o[k]??(()=>{})})
globalThis.document=Object.assign(new EventTarget(),{createElement:()=>({getContext:()=>ctx})})
globalThis.window=new EventTarget()
globalThis.HTMLElement=class {}
const {pillarText,scenario,parts,campus,pixel,xyz,wallRuns,towerArrival,Walker,arrival,examReading,className,tvCorner,culture,roomCount,roomSpec}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
const scene=new T.Scene(),models=scenario(scene,[])
assert.equal(pillarText,'党的光辉照边疆边疆人民心向党')
const landmark=name=>scene.getObjectByName(name).getWorldPosition(new T.Vector3())
const flag=landmark('flagpole'),stone=landmark('motto-stone')
assert.equal(flag.x,stone.x)
assert(stone.z<flag.z && stone.z>parts.find(p=>p.id==='path-49').z)
const plaque=scene.getObjectByName('south-plaque')
let plaques=0
scene.traverse(o=>{if(o.material===plaque.material)plaques++})
assert.equal(plaques,1)
const statue=landmark('confucius')
assert(statue.z<landmark('south-plaque').z && statue.z>parts.find(p=>p.id==='path-57').z+14)
const pond=parts.find(p=>p.kind==='pond')
assert(models.blocks(pond.x,pond.z),'pond interior must block walking')
assert(!models.blocks(pond.x,pond.z+22),'pond shore approach must stay walkable')
const cam=new T.PerspectiveCamera()
const walker=new Walker(cam,Object.assign(new EventTarget(),{style:{}}),campus.points)
walker.blocks=models.blocks
walker.ground=models.sample
// Walking straight at the lake from the shore must stop at the waterline.
const lakeCam=new T.PerspectiveCamera()
const lakeWalker=new Walker(lakeCam,Object.assign(new EventTarget(),{style:{}}),campus.points)
lakeWalker.blocks=models.blocks
lakeWalker.ground=models.sample
lakeWalker.enter(new T.Vector3(pond.x,1.7,pond.z+22),new T.Vector3(pond.x,.5,pond.z))
lakeWalker.setStick(0,1)
for(let i=0;i<160;i++)lakeWalker.update(.05)
assert(!models.blocks(lakeCam.position.x,lakeCam.position.z),'lake walker must remain outside water')
assert(lakeCam.position.z<pond.z+21.3,'lake walker must reach the shore and stop')
let entries=0,rooms=0
for(const p of parts){
  const m=models.building(p)
  if(!m)continue
  const {start,target}=arrival(m)
  if(p.kind==='library'){
    const road=parts.find(q=>q.id==='path-51')
    assert(Math.abs(start.x-road.x)<.01&&start.z===p.z)
    assert(target.x>start.x&&target.z===start.z)
  }
  walker.enter(start,target)
  walker.setStick(0,1)
  const frames=Math.round((start.distanceTo(target)+1.3)*20/5)
  for(let i=0;i<frames;i++)walker.update(.05)
  const expected=target.clone().add(target.clone().sub(start).setLength(1.3))
  expected.y+=m.floors[0].y
  assert(cam.position.distanceTo(expected)<.2,p.id+' stopped at '+cam.position.toArray()+' expected '+expected.toArray())
  entries++
  if(p.kind==='dorm'){
    const ri=Math.min(4,roomCount(m.w)-1)
    const wash=arrival(m,true,0,false,4,ri)
    walker.enter(wash.start,wash.target)
    assert(Math.abs(cam.position.y-(1.7+m.floors[4].y))<.02,'505 wash on the fifth floor')
    assert(!models.blocks(cam.position.x,cam.position.z))
    const dir=wash.target.clone().sub(wash.start).setY(0).normalize()
    assert(cam.getWorldDirection(new T.Vector3()).setY(0).normalize().dot(dir)>.9)
  }
  if(p.kind==='wing'){
    const span=(m.w-10)/4
    for(let j=0;j<4;j++){
      const {start,target}=arrival(m,true,j)
      for(const floor of m.floors)for(let k=-38;k<=42;k++)
        assert.equal(models.sample(start.x-4.2+k/10,target.z,floor.y),floor.y,p.id+' aisle '+j)
    }
    const room=arrival(m,true)
    walker.enter(room.start,room.target)
    assert(Math.abs(cam.position.y-1.84)<.01)
    for(const f of m.floors){
      f.detail(true)
      const devices=f.furniture.group.children.filter(o=>o.name==='classroom-dome')
      assert.equal(devices.length,4)
      assert.equal(f.furniture.group.children.filter(o=>o.name==='exam-clock').length,4)
      assert.equal(f.doors.length,8)
      for(const door of f.doors){
        for(let i=-10;i<=10;i++)
          assert.equal(models.sample(p.x+door.x,p.z+door.z+i*.1,f.y),f.y,p.id+' door '+door.x)
      }
      rooms+=devices.length
    }
  }
}
assert.equal(entries,29)
assert.equal(rooms,96)
console.log(entries+' 栋从室外步行进门、'+rooms+' 间教室前后门及球机检查通过')

const walls=new Set()
for(let id=0;id<64;id++){
  const labels=[]
  culture({box(){},sign(t){labels.push(t)}},0,0,12,9,id)
  walls.add(labels.join('|'))
}
assert.equal(walls.size,64)
const boxes=[]
tvCorner({box(...args){boxes.push(args)},rod(){}},0,0,9,-6)
const [x,y,z,width,height,depth,color,shape,q]=boxes.find(a=>a[6]==='#22374a')
const normal=new T.Vector3(1,0,0).applyQuaternion(q)
assert(normal.dot(new T.Vector3(-x,-y,-z).normalize())>.999999)
console.log('64 套文化墙内容、屏幕朝向与全部教室中间走道检查通过')

const labels=new Set()
for(let w=1;w<=4;w++)for(let i=0;i<4;i++)for(let j=0;j<4;j++)labels.add(className(w,i,j))
assert.equal(labels.size,64)
for(const [grade,n] of [['高一',21],['高二',21],['高三',22]])
  for(let i=1;i<=n;i++)assert(labels.has(grade+i+'班'))
assert.equal(className(3,3,2),'高三1班')
const wing=n=>parts.find(p=>p.kind==='wing'&&p.number===n)
const senior=arrival(models.building(wing(3)),true,2,true)
walker.enter(senior.start,senior.target)
assert(Math.abs(cam.position.y-14.74)<.01)
walker.setStick(0,1)
for(let i=0;i<12;i++)walker.update(.05)
assert(cam.position.z<senior.target.z-.7)
let junctions=0
for(const g of parts.filter(p=>p.kind==='gallery')){
  const s=g.x>0?1:-1
  for(const n of s>0?[3,2]:[6,5]){
    const a=wing(n),b=wing(n-1)
    const from=a.z+a.size_m[1]/2,to=b.z-b.size_m[1]/2
    for(let i=0;i<4;i++){
      const y=.14+i*4.3
      for(let z=from-.7;z<to+.7;z+=.09){
        const x=g.x+s*1.73
        assert(!models.blocks(x,z),'blocked '+n+' '+z)
        assert(Math.abs((models.sample(x,z,y)??-1)-y)<.01,'gap '+n+' '+z)
      }
      const mid=(from+to)/2
      assert(models.blocks(g.x+s*4,mid))
      assert(!models.blocks(g.x-s,mid))
      assert(models.blocks(g.x-3*s,mid))
      junctions++
    }
  }
}
assert.equal(junctions,16)
console.log('64 个班牌、3 栋四楼高三1班入口及 16 处连廊设施检查通过')
const stands=parts.find(p=>p.kind==='stands')
const gate=parts.find(p=>p.kind==='southGate')
for(const side of [-1,1])for(let z=-4;z<=5;z+=.1)
  assert(!models.blocks(gate.x+side*13,gate.z+z),'gate lane')
assert(models.blocks(gate.x,gate.z))
let stepY=0
for(let i=0;i<2;i++){
  for(let k=0;k<=110;k++){
    const x=stands.x+stands.size_m[0]/2+.5-(i?110-k:k)*.1
    assert(!models.blocks(x,stands.z))
    const next=models.sample(x,stands.z,stepY)
    assert(next!==null&&Math.abs(next-stepY)<.21)
    stepY=next
  }
  assert.equal(stepY,i?0:4)
}
console.log('南门双通道与看台中央台阶往返通过')
assert.deepEqual(examReading(Date.parse('2027-06-06T15:59:59Z')),{time:'23:59:59',days:1,targetYear:2027})
assert.deepEqual(examReading(Date.parse('2027-06-06T16:00:00Z')),{time:'00:00:00',days:0,targetYear:2027})
assert.deepEqual(examReading(Date.parse('2027-06-07T16:00:00Z')),{time:'00:00:00',days:365,targetYear:2028})
assert.equal(models.offices.length,16)
for(let w=1;w<=4;w++)for(let i=1;i<=4;i++){
  const {center,desks}=models.offices.find(o=>o.wing===w&&o.level===i)
  let computers=0
  const matrix=new T.Matrix4()
  desks.traverse(o=>{
    if(!o.isInstancedMesh)return
    for(let j=0;j<o.count;j++){
      o.getMatrixAt(j,matrix)
      if(Math.abs(matrix.elements[0]-.055)<.001&&Math.abs(matrix.elements[10]-.52)<.001)computers++
    }
  })
  assert.equal(computers,16)
  const {x,y,z}=center
  const check=(u,v)=>{
    assert(!models.blocks(u,v),'office blocked '+[w,i,u,v])
    assert(Math.abs((models.sample(u,v,y-1.7)??-1)-y+1.7)<.01)
  }
  for(let k=-32;k<=32;k++)check(x,z+k/10)
  for(let k=0;k<=41;k++)check(x+Math.sign(x)*k/10,z)
}
console.log('16 间办公室各 16 台电脑、过道与入口、96 块时钟及北京时间跨日、闰年检查通过')

const runs=wallRuns(campus.points,parts)
assert.equal(runs.length,campus.points.length+1)
for(const p of parts.filter(p=>p.kind.endsWith('Gate'))){
  const center=new T.Vector2(...p.uv)
  for(const [a,b] of runs){
    const v=b.clone().sub(a)
    const t=T.MathUtils.clamp(center.clone().sub(a).dot(v)/v.lengthSq(),0,1)
    assert(a.clone().addScaledVector(v,t).distanceTo(center)>=p.size_m[0]/2-.01,p.id)
  }
}
for(const [start,to] of [[[728,620],[728,360]],[[218,590],[218,430]],[[72,220],[250,220]],[[741,715],[741,420]]]){
  const pos=xyz(pixel(start),1.7)
  walker.enter(pos,xyz(pixel(to),1.7))
  window.dispatchEvent(Object.assign(new Event('keydown'),{code:'ArrowUp'}))
  for(let i=0;i<40;i++)walker.update(.05)
  assert(cam.position.distanceTo(pos)>9.9,'outdoor route '+start)
}
assert.equal(parts.filter(p=>p.kind==='dorm').length,17)
console.log('围墙两处校门留口、四个室外起点连续步行十米通过')

const bridge=parts.find(p=>p.kind==='bridge')
const {start,target}=towerArrival(bridge)
const cx=bridge.x+bridge.pier.offset_u_m,cz=bridge.z
walker.enter(start,target)
walker.setStick(0,1)
for(let j=0;j<13;j++)walker.update(.05)
assert(cam.position.distanceTo(target.clone().setY(1.84))<.25)
let towerY=cam.position.y-1.7
function towerStep(x,z){
  assert(!models.blocks(cx+x,cz+z,towerY),'blocked landing '+[x,z])
  const next=models.sample(cx+x,cz+z,towerY)
  assert(next!==null&&Math.abs(next-towerY)<.24,'stair discontinuity '+[x,z,towerY])
  towerY=next
}
for(const sign of [1,-1]){
  for(let floor=1;floor<=4;floor++){
    const flight=sign===1?floor-1:4-floor
    const startAngle=flight===3?Math.PI:0,span=flight>=2?Math.PI:2*Math.PI
    if(flight===3&&sign===1||flight===2&&sign===-1){
      for(let k=0;k<=47;k++)towerStep(-2.35+.1*k,0)
    }
    for(let j=0;j<=160;j++){
      const angle=startAngle+span*(sign===1?j/160:1-j/160)
      towerStep(-2.35*Math.cos(angle),2.35*Math.sin(angle))
    }
    assert(Math.abs(towerY-.14-3.6*(sign===1?floor:4-floor))<.001)
    if(Math.abs(towerY-10.94)<.01){
      for(let j=0;j<=225;j++)towerStep(2.35+.1*j,0)
      for(let j=225;j>=-47;j--)towerStep(2.35+.1*j,0)
    }
    if(Math.abs(towerY-3.74)<.01){
      for(let j=0;j<145;j++)towerStep(-2.35-.1*j,0)
      for(let j=144;j>=0;j--)towerStep(-2.35-.1*j,0)
    }
    for(let j=0;j<=38;j++)towerStep(-2.35-.1*j,.3)
    for(let j=38;j>=0;j--)towerStep(-2.35-.1*j,.3)
  }
}
assert.equal(models.sample(cx,cz,.14),null)
assert.equal(models.sample(cx+3.6,cz,.14),null)
const shop=parts.find(p=>p.kind==='dining'&&p.number===3)
const market=arrival(models.building(shop),true)
walker.enter(market.start,market.target)
walker.setStick(0,1)
for(let i=0;i<72;i++)walker.update(.05)
assert(cam.position.z<shop.z,'market aisle')
console.log('红柱西门、旋梯五层双向通行、科技楼平台、校园超市入口和主通道通过')
const dorm=parts.find(p=>p.kind==='dorm'&&p.number===1)
const lod=models.building(dorm)
// D01/D02/D04: 505 is the fifth room on the fifth floor of the illustration
// building, its plan is mirrored relative to 504, and it is a two-cubicle,
// three-faucet, mirror-free wet band. The building number stays unconfirmed.
assert.equal(lod.floors.length,5)
assert.equal(dorm.number,1)
const spec505=roomSpec(lod.w,lod.d,4),spec504=roomSpec(lod.w,lod.d,3)
assert.equal(spec505.cubicles,2)
assert.equal(spec505.faucets,3)
assert.equal(spec505.mirror,false)
assert.equal(spec505.sgn,1,'505 is odd: WCs left, wash counter right')
assert.equal(spec504.sgn,-1,'504 is even: WCs right, wash counter left')
assert.notEqual(spec505.panX,spec504.panX)
const start505=arrival(lod,true,2,false,4,4)
assert(Math.abs(start505.start.y-(lod.floors[4].y+1.7))<.01)
assert(!models.blocks(start505.start.x,start505.start.z))
cam.position.set(0,1.7,0)
models.update(cam,true)
assert(lod.floors.every(f=>!f.root.visible))
cam.position.set(dorm.x,1.7,dorm.z)
models.update(cam,true)
assert(lod.floors.every(f=>f.root.visible))
models.update(cam,false)
console.log('远处合批与近处室内恢复通过')
const tech=parts.find(p=>p.kind==='technology'),admin=parts.find(p=>p.kind==='administration')
const foot=10.94
const from=new T.Vector3(tech.x+21,foot+1.7,bridge.z)
const to=new T.Vector3(admin.x-admin.size_m[0]/2+5,foot+1.7,bridge.z)
for(const [start,end] of [[from,to],[to,from]]){
  walker.enter(start,end)
  walker.setStick(0,1)
  for(let i=0;i<Math.round(start.distanceTo(end)*4);i++)walker.update(.05)
  assert(cam.position.distanceTo(end)<.2,'crossing '+cam.position.toArray())
}
assert.equal(models.sample(tech.x,tech.z,foot),null)
assert.equal(models.sample(tech.x+14,tech.z-3.1,3.74),null)
let birds=0
scene.traverse(o=>{if(o.name==='black-swan')birds++})
assert.equal(birds,2)
console.log('科技楼中庭、录播室、四楼天桥步行往返和两只黑天鹅通过')

// Walk the complete route with actual substeps, including each landing.
for(const p of [wing(1),dorm]){
  const m=models.building(p),s=p.kind==='wing'?1:-1
  const bay=s===1?3.12:4.86
  const edge=p.x+s*m.w/2,a=edge-s*bay*.25,b=edge-s*bay*.75
  const start=new T.Vector3(a,1.84,p.z+3.75)
  walker.enter(start,start.clone().add(new T.Vector3(0,0,-1)))
  function walk(dx,dz){
    const n=Math.ceil(Math.hypot(dx,dz)/.25)
    const target=cam.position.clone().add(new T.Vector3(dx,0,dz))
    walker.setStick(dx,-dz)
    for(let i=0;i<n;i++)walker.update(Math.hypot(dx,dz)/(5*n))
    assert(Math.hypot(target.x-cam.position.x,target.z-cam.position.z)<.02,p.id+' landing')
  }
  walk(0,-6)
  assert(Math.abs(cam.position.y-1.84-m.rise/2)<.01)
  walk(b-a,0);walk(0,6)
  assert(Math.abs(cam.position.y-1.84-m.rise)<.01)
  walk(0,-6);walk(a-b,0);walk(0,6)
  assert(cam.position.distanceTo(start)<.01)
}
const flagX=parts.find(p=>p.id==='path-56').x,flagZ=parts.find(p=>p.id==='path-55').z
let flagY=0
for(let j=-32;j<=32;j++){
  const z=flagZ+j/10
  const h=models.sample(flagX+1.4,z,flagY)
  assert(!models.blocks(flagX+1.4,z,flagY)&&h!==null&&Math.abs(h-flagY)<.29)
  if(!j)assert(Math.abs(h-.63)<.01)
  flagY=h
}
assert.equal(flagY,0)
console.log('摇杆折返上下楼和升旗台三阶往返通过')
