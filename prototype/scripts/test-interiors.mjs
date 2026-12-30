// Run with Node and Vite's TS loader via the local build toolchain.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import * as T from 'three'
import {readFileSync} from 'node:fs'
const result=await build({entryPoints:['src/explore.ts'],bundle:true,write:false,format:'esm',platform:'node'})
const {explore}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
const canvas={getContext:()=>({fillRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},ellipse(){},fill(){},getImageData:()=>({data:[]}),putImageData(){}})}
globalThis.document={createElement:()=>canvas}
const plan=JSON.parse(readFileSync('campus-layout.inferred.json'))
const models=explore()
const dormBundle=await build({stdin:{contents:"export {roomCount,roomSpec} from './src/dorm'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm',platform:'node'})
const {roomCount,roomSpec}=await import('data:text/javascript;base64,'+Buffer.from(dormBundle.outputFiles[0].contents).toString('base64'))
let count=0
for(const source of plan.features){
  const [a,b,w,d]=source.rect_px
  // The handoff (D10) asks for real-world walking tests on rotated dorms too:
  // roof-29 is rotated +90 degrees and roof-03 -90 degrees in scenario.parts.
  const yaw=source.kind==='dorm'&&source.id==='roof-29'?Math.PI/2:source.kind==='dorm'&&source.id==='roof-03'?-Math.PI/2:0
  const p={...source,cos:Math.cos(yaw),sin:Math.sin(yaw),x:(a+w/2)*plan.scale,z:(b+d/2)*plan.scale,size_m:source.kind==="dorm"?[Math.max(w,d)*plan.scale,Math.min(w,d)*plan.scale]:[w*plan.scale,d*plan.scale]}
  const g=new T.Group()
  if(!models.build(p,g,()=>{}))continue
  count++
  const m=models.building(p)
  const L=m.w/2,D=m.d/2
  let x=m.entrance,z=D+3,y=0
  const modelAt=(u,v,h)=>models.sample(p.x+p.cos*u-p.sin*v,p.z+p.sin*u+p.cos*v,h)
  if(p.kind==='arts'){
    assert.equal(modelAt(15,7,0),null)
    models.setAssembly(true)
    assert.ok(Math.abs(modelAt(0,-12.45,4.44)-4.44)<1e-6)
    for(let i=-10;i<=18;i++)assert.equal(modelAt(0,i,0),.14)
    assert.equal(modelAt(2,-7,0),null)
    assert.equal(modelAt(0,22,0),null)
    assert.equal(modelAt(0,27,0),.14)
    models.setAssembly(false)
    assert.equal(modelAt(0,22,0),.14)
    assert.equal(modelAt(2,-7,0),.14)
  }
  function move(u,v){
    const n=Math.ceil(Math.hypot(u-x,v-z)/.16)
    for(let j=n;j>0;j--){
      x+=(u-x)/j;z+=(v-z)/j
      const next=modelAt(x,z,y)
      assert.notEqual(next,null,p.id+' blocked at '+[x,y,z].join())
      y=next
    }
  }
  if(p.kind==='auditorium'){
    const f=m.floors[0],door=f.doors[0]
    assert(door.west&&door.z>0)
    x=-L-6;z=door.z
    assert.equal(models.sample(p.x-L+.1,p.z,0),null)
    move(-L+2,z)
    assert.equal(y,f.y)
    assert(f.fixtures[0][1]>door.z,'stage on right when entering from the west')
    move(x,4.82);move(0,z)
    assert.equal(y,f.y)
    assert.equal(models.sample(p.x,p.z+6,y),null)
    move(8,z);move(8,6.4);assert(Math.abs(y-f.y-.495)<.01);move(8,4.82);move(0,z)
    const heights=[]
    for(let i=0;i<11;i++){
      move(0,3.65-i)
      heights.push(y)
      assert.equal(models.sample(p.x+4,p.z+z,y),null)
    }
    assert(heights.every((h,i)=>i===0||h>heights[i-1]))
    move(0,-D+.72);move(-L+2,z);move(x,door.z)
    assert.equal(y,f.y)
    move(-L-6,z)
    assert.equal(y,0)
    models.inspect(p,1,true)
    assert(!m.roof.group.visible&&f.root.visible)
    models.inspect()
    assert(m.roof.group.visible)
    g.visible=false
    continue
  }
  const landing=D-1.28
  function turn(side,up){
    const w=p.kind==='wing'?3.12:4.86,a=side*(L-w/2),offset=side*(up?1:-1)*w/4
    const low=y
    move(a+offset,landing);move(x,-2.25)
    assert(Math.abs(y-low-(up?1:-1)*m.rise/2)<.01)
    assert.equal(modelAt(a,0,y),null)
    move(a-offset,z);move(x,landing)
    assert(Math.abs(y-low-(up?1:-1)*m.rise)<.01)
  }
  if(p.kind==='library'){
    assert.equal(models.sample(p.x,p.z+D-.53,0),null,'former south door must be closed')
    x=-L-12.69;z=0
    move(0,0)
  }else move(x,landing)
  assert.equal(y,.14)
  if(p.kind==='wing'){
    const door=m.floors[0].doors[2].x
    move(door,z);move(x,0);move(x,landing)
    assert.equal(models.sample(p.x,p.z+D-.2,y),null)
    for(const side of [-1,1]){
      for(let i=0;i<3;i++)turn(side,true)
      for(let i=0;i<3;i++)turn(side,false)
      // Keep the bypass to the north gallery clear on both ends.
      move(side*(L-3.72),landing);move(x,-D+1);move(x,landing)
    }
  }else if(p.kind==='dorm'){
    assert.equal(m.floors.length,5)
    const cnt=roomCount(m.w)
    const specs=Array.from({length:cnt},(_,j)=>roomSpec(m.w,m.d,j))
    assert(specs.every(s=>s.faucets===3&&s.mirror===false),'three faucets and no mirror in every room')
    assert(specs.every(s=>s.cabinetLayers===5),'five-layer cabinet between the bunks')
    assert(specs.every(s=>s.pans===s.cubicles&&s.showers===s.cubicles),'each WC has a squat pan and a shower')
    assert(specs.every(s=>s.cubicles===(s.compact?1:2)))
    assert(specs.every((s,j)=>j===0||s.sgn!==specs[j-1].sgn),'adjacent rooms mirror the wet band (D02)')
    if(cnt>4)assert.equal(specs[4].sgn,1,'505 is odd: WCs left, wash counter right')
    if(p.id==='roof-32'){
      assert(specs.every(s=>s.compact&&s.cubicles===1),'shallow roof-32 uses the marked compact variant')
    }else{
      assert(specs.every(s=>!s.compact&&s.cubicles===2),'standard rooms have two independent WCs (D03)')
    }
    for(const f of m.floors){
      assert.equal(f.doors.length,cnt)
      f.detail(true)
      let mattresses=0
      const matrix=new T.Matrix4()
      f.furniture.group.traverse(o=>{
        if(!o.isInstancedMesh)return
        for(let i=0;i<o.count;i++){
          o.getMatrixAt(i,matrix)
          if(Math.abs(matrix.elements[0]-.966)<.001&&Math.abs(matrix.elements[10]-1.96)<.001)mattresses++
        }
      })
      assert.equal(mattresses,8*cnt)
      for(let j=0;j<cnt;j++){
        const spec=specs[j],door=f.doors[j]
        assert(Math.abs(door.x-spec.cx)<1e-9,'door centre matches room centre')
        // Teleport to the corridor, then walk through the room door, the
        // bedroom and its centre aisle into the wet band (D05/D08).
        x=door.x;z=D-1.28;y=f.y
        move(door.x,spec.zB1+.7)
        move(door.x,spec.mid)
        assert.equal(y,f.y)
        // The closed balcony remains reachable through the centre screen opening.
        if(!spec.compact){
          move(door.x,spec.outerGlassZ+.45)
          assert.equal(modelAt(door.x,spec.outerGlassZ+.1,y),null,'outer glazing must block')
          move(door.x,spec.mid)
        }
        // Two independent WCs, each with its own passable door facing the
        // wash counter, squat pan, shower and drain (D03).
        for(let k=0;k<spec.cubicles;k++){
          const zc=spec.doorsZ[k]
          move(door.x,zc)
          move(spec.partitionX-spec.sgn*.42,zc)
          assert.notEqual(modelAt(spec.partitionX-spec.sgn*.42,zc,y),null,'WC door must be passable')
          move(door.x,zc)
        }
        // Squat pan, continuous wash counter and the five-layer timber cabinet
        // between the bunks are all solid (D04/D07).
        assert.equal(modelAt(spec.panX,spec.doorsZ[0],y),null,'squat pan fixture')
        assert.equal(modelAt(spec.vanityX,spec.mid,y),null,'wash counter fixture')
        for(const s of [-1,1])assert.equal(modelAt(spec.cx+s*(spec.span/2-.69),spec.cabinetZ,y),null,'cabinet between bunks')
        // Return to the corridor for the stair test.
        move(door.x,spec.zB1+.7)
        move(door.x,D-1.28)
      }
      if(f!==m.floors[4])turn(-1,true)
    }
    for(let j=4;j>0;j--)turn(-1,false)
    console.log(p.id,'五层八床、奇偶镜像、双卫三龙头无镜、五层木柜、封闭阳台及楼梯往返通过'+(specs[0].compact?'（浅进深紧凑型）':''))
  }else if(p.kind==='dining'){
    const f=m.floors[0]
    f.detail(true)
    for(const door of f.doors){
      x=door.x;z=D+2;y=0
      move(x,-D+6.5);move(x,D-2)
    }
  }else if(p.kind==='library'){
    const [lobby,upper]=m.floors
    const screens=upper.shell.group.getObjectsByProperty('name','Moxiang screen')
    assert.equal(screens.reduce((sum,o)=>sum+o.count,0),469)
    assert(lobby.doors[0].west)
    lobby.slide(-L,0)
    assert.equal(lobby.doorTrim.position.x,-lobby.doors[0].w)
    lobby.slide(0,0)
    assert.equal(lobby.doorTrim.position.x,0)
    move(0,12);move(L-3,12);move(x,-6)
    assert.equal(y,.14+m.rise)
    move(17,-6);move(17,-.5);move(-16,-.5);move(-16,-6);move(-16,-.5);move(17,-.5);move(17,-6);move(L-3,-6);move(x,6)
    move(0,6);move(0,0);move(-L-12.69,0)
    assert.equal(y,0)
    move(-L+2,0)
  }else{
    move(0,24);move(36,24);move(36,-12);move(7.3,-12);move(7.3,-26)
    assert(y>9)
    move(7.3,-12);move(36,-12);move(36,24)
  }
  assert.equal(y,.14)
  models.inspect(p,1,true)
  assert(!m.roof.group.visible&&m.floors[0].root.visible&&!m.floors[1]?.root.visible)
  models.inspect()
  assert(m.roof.group.visible&&m.floors.every(f=>f.root.visible))
  g.visible=false
}
assert.equal(count,29)
console.log('29 栋入口（含报告厅小台阶）、室内路线、上下楼、掀盖与恢复检查通过')
const facade=await build({entryPoints:['src/portico.ts'],bundle:true,write:false,format:'esm',platform:'node'})
const {porticoBlocks,entranceHeight}=await import('data:text/javascript;base64,'+Buffer.from(facade.outputFiles[0].contents).toString('base64'))
for(const [kind,side] of [['technology',1],['administration',-1]]){
  const p={kind,size_m:plan.features.find(p=>p.kind===kind).rect_px.slice(2).map(x=>x*plan.scale)}
  const edge=p.size_m[0]/2
  if(side<0){
    const along=(i,z)=>entranceHeight(p,-edge-2.87+i/100,z)
    const profile=Array.from({length:287},(_,i)=>along(i,1.8))
    assert.equal(entranceHeight(p,-edge-2.9,1.8),undefined)
    assert.equal(entranceHeight(p,-edge+1.7,1.8),profile.at(-1))
    assert.equal(entranceHeight(p,-edge-.1,1.8),profile.at(-1))
    assert.equal(new Set(profile).size,8)
    assert.deepEqual(profile,profile.slice().sort((a,b)=>a-b))
    assert.deepEqual(profile,profile.map((_,i)=>along(i,-6)))
  }
  assert(!porticoBlocks(p,side*(edge-1.4),-2,.6))
  assert(porticoBlocks(p,side*(edge-2.65),-2,.6))
  assert(porticoBlocks(p,side*(edge-.3),0,.6))
}
console.log('科技楼东侧与行政楼西侧首层柱廊通行、柱体与玻璃门碰撞通过')
