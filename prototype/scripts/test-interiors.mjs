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
let count=0
for(const source of plan.features){
  const [a,b,w,d]=source.rect_px
  const p={...source,cos:1,sin:0,x:(a+w/2)*plan.scale,z:(b+d/2)*plan.scale,size_m:source.kind==="dorm"?[Math.max(w,d)*plan.scale,Math.min(w,d)*plan.scale]:[w*plan.scale,d*plan.scale]}
  const g=new T.Group()
  if(!models.build(p,g,()=>{}))continue
  count++
  const m=models.building(p)
  const L=m.w/2,D=m.d/2
  let x=m.entrance,z=D+3,y=0
  function move(u,v){
    const n=Math.ceil(Math.hypot(u-x,v-z)/.16)
    for(let j=n;j>0;j--){
      x+=(u-x)/j;z+=(v-z)/j
      const next=models.sample(x+p.x,z+p.z,y)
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
    assert.equal(models.sample(p.x+a,p.z,y),null)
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
    for(const f of m.floors){
      assert.equal(f.doors.length,p.number?8:Math.floor((m.w-5)/5.25))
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
      assert.equal(mattresses,8*f.doors.length)
      for(const door of f.doors){
        move(door.x,landing);move(x,-D+1.02)
        move(door.x+1.28,z)
        assert.equal(models.sample(p.x+door.x+(m.w-5)/(2*f.doors.length)-.5,p.z+z,y),null)
        move(door.x-1.42,z)
        assert.equal(models.sample(p.x+door.x-(m.w-5)/(2*f.doors.length)+.55,p.z+z,y),null)
        assert.equal(models.sample(p.x+door.x,p.z-D+.2,y),null)
        move(door.x,z);move(x,landing)
      }
      if(f!==m.floors[4])turn(-1,true)
    }
    for(let j=4;j>0;j--)turn(-1,false)
    console.log(p.id,'五层、每间八床、右侧洗漱台、左厕、封闭阳台及楼梯往返通过')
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
