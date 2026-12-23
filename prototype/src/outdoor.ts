import {contacts,plazaStone} from './paving'
import {canopy} from './canopy'
import {sage} from './sage'
import * as T from 'three'
import type {Part} from './scenario'
import {grain,Batch,surface} from './materials'

export function paving(p:Part,add:(mesh:T.Mesh)=>void){
  const [w,d]=p.size_m
  const road=['path-49','path-50','path-51','path-52'].includes(p.id)
  const across=w>d
  const y=road?(across?.066:.058):p.id==='path-53'?.081:.084
  // Anchor UVs to the campus, then restore the group-local mesh origin.
  const slab=surface(road?'asphalt':'stone',p.x,y,p.z,w,d)
  if(['path-53','path-54','path-55','path-56','path-57','path-58'].includes(p.id))slab.material=plazaStone()
  slab.position.set(0,y,0)
  add(slab)
  if(!road)return
  for(const s of [-1,1]){
    const m=new T.Mesh(new T.PlaneGeometry(across?w:.14,across?.14:d),new T.MeshBasicMaterial({color:'#f1eee2'}))
    m.rotation.x=-Math.PI/2;m.position.set(across?0:s*(w/2-.45),y+.003,across?s*(d/2-.45):0);add(m)
  }
}
function flag(b:Batch,x:number,y:number,z:number){
  const geo=new T.PlaneGeometry(3,2,22,4),pos=geo.getAttribute('position')
  for(let i=0;i<pos.count;i++){
    const u=pos.getX(i)+1.5
    pos.setXYZ(i,u,pos.getY(i)-u*.12,.15*Math.sin(4*u))
  }
  const canvas=document.createElement('canvas');canvas.width=480;canvas.height=320
  const c=canvas.getContext('2d')!
  c.fillStyle='#df1523';c.fillRect(0,0,480,320)

  c.fillStyle='#ffe23e'
  for(const [u,v,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
    c.beginPath()
    for(let j=0;j<5;j++){
      const a=(r===3?-Math.PI/2:Math.atan2(5-v,5-u))+j*4*Math.PI/5
      c.lineTo((u+Math.cos(a)*r)*16,(v+Math.sin(a)*r)*16)
    }
    c.fill()
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide}))
  m.position.set(x,y-1.4,z);b.group.add(m)
}
export function grounds(root:T.Group,parts:Part[]){
  const b=new Batch(root),box=b.box
  const obstacles:number[][]=[]
  const find=(id:string)=>parts.find(p=>p.id===id)!
  const rows=canopy(268)
  let seed=914
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const litter=new T.InstancedMesh(new T.CircleGeometry(1,6),new T.MeshLambertMaterial({side:T.DoubleSide}),1024)
  const fallen=new T.Object3D()
  let count=0
  function tree(x:number,z:number,h:number){
    box(x,.105,z,1.75,.075,1.75,'#54402c')
    for(const sign of [-1,1]){
      box(x+sign*.89,.136,z,.12,.12,1.9,'#978e7d')
      box(x,.136,z+sign*.89,1.69,.12,.12,'#978e7d')
    }
    for(let i=0;i<18;i++){
      const a=random()*Math.PI*2,r=1.35+random()**2*3.8
      fallen.position.set(x+Math.cos(a)*r,.094,z+Math.sin(a)*r)
      fallen.rotation.set(-Math.PI/2+.05*random(),0,random()*6)
      fallen.scale.set(.034+random()*.06,.018+random()*.017,1)
      fallen.updateMatrix()
      litter.setMatrixAt(count,fallen.matrix)
      litter.setColorAt(count++,new T.Color().setHSL(.075+random()*.13,.42,.25+random()*.18))
    }
    rows.tree(x,z,h*(1+.16*Math.sin(x*7.3+z*13.9)))
    obstacles.push([x,z,.7,.7])
  }
  for(const side of [-1,1])for(let i=0;i<5;i++){
    const x=find('path-56').x+side*(16+i*4.6),z=find('path-55').z-6
    rows.fan(x,z,5.3+.5*Math.sin(i))
    box(x,.16,z,1.65,.24,1.65,'#756650')
    for(let j=0;j<9;j++){
      const a=j*2.4
      box(x+.57*Math.sin(a),.39,z+.57*Math.cos(a),.66,.48,.68,j%2?'#487038':'#61732b','crown')
    }
    obstacles.push([x,z,.34,.34])
  }
  function hedge(x:number,z:number,w:number,d:number){
    box(x,.2,z,w,.4,d,'#938a77')
    box(x,.46,z,w-.15,.36,d-.15,'#453d28')
    rows.shrubs(x,z,w,d)
    obstacles.push([x,z,w,d])
  }

  const axis=find('path-56'),x=axis.x
  const z=find('path-55').z
  const marble='#eeeae1'
  for(let i=0;i<3;i++)box(x,.175+i*.18,z,12-i*.56,.19,5.6-i*.55,'#c2c1bc')
  const platform=(u:number,v:number)=>{
    const edge=Math.min((6-Math.abs(u-x))/.28,(2.8-Math.abs(v-z))/.275)
    if(edge<0)return undefined
    return .27+.18*Math.min(2,Math.floor(edge))
  }
  for(let j=0;j<3;j++)for(const s of [-1,1]){
    box(x,.274+j*.18,z+s*(2.745-j*.275),11.92-j*.56,.008,.045,'#665d50')
    box(x+s*(5.94-j*.28),.274+j*.18,z,.045,.008,5.48-j*.55,'#665d50')
  }
  obstacles.push([x,z,1.3,1.3])
  for(const s of [-1,1]){
    const a=x+s*5.17
    obstacles.push([a,z,.28,4.4])
    box(a,1.59,z,.22,.14,4.4,marble)
    for(let i=-6;i<=6;i++){
      box(a,1.07,z+i*.34,.16,.98,.16,marble,'rod')
      box(a,1.19,z+i*.34,.26,.32,.26,marble,'ball')
      if(i%3===0)box(a,1.74,z+i*.34,.29,.34,.29,marble,'ball')
    }
    hedge(x+s*4,z+3.4,3.75,1.2)
    for(let i=0;i<25;i++)box(x+s*4+1.7*Math.sin(32*i),.99,z+3.4+.32*Math.cos(i),.2,.18,.2,i%2?'#cd3636':'#ffb139','ball')
  }
  const steel=new T.MeshStandardMaterial({color:'#bdcbd6',metalness:.36,roughness:.25})
  const mast=new T.Mesh(new T.CylinderGeometry(.058,.114,14.25,24),steel)
  mast.name="flagpole"
  mast.position.set(x,7.755,z);b.group.add(mast)
  box(x+.15,7.85,z,.023,14.23,.023,'#eef0ed','rod')
  box(x,15,z,.32,.32,.32,'#ddc27d','ball')
  flag(b,x,15,z)
  for(const id of ['path-56','path-57']){
    const p=find(id),[w,d]=p.size_m
    for(const s of [-1,1]){
      const a=p.x+s*(w/2-.9)
      for(let j=4;j<d;j+=6)tree(a,p.z-d/2+j,8+j%3)
      // Red, double-sided display cases along the classroom edges of the plaza.
      // The count is schematic. Leave breaks for cross-campus pedestrian routes.
      const stations=id==='path-56'?[-.39,-.15,.13,.39]:[-.25,.25]
      for(const t of stations){
        const v=p.z+d*t,u=a-s*2.6
        const red='#bd1d23'
        box(u,1.94,v,.35,2.37,6.5,red)
        box(u,3.23,v,.86,.22,6.96,'#97171c')
        for(const side of [-1,1]){
          const face=u+side*.19
          b.sign('校 园 宣 传 栏',face,2.76,v,5.5,.59,'#b5141a','#ffdf98',side*Math.PI/2)
          for(let j=-1;j<=1;j++){
            const z=v+j*2
            box(face,1.71,z,.04,1.49,1.87,'#f7e4bc')
            box(face+side*.035,2.26,z,.025,.13,1.57,'#b71721')
            for(let k=0;k<5;k++)box(face+side*.035,2.02-k*.17,z,.02,.046,k===4?.95:1.5,'#995342')
          }
          box(u,1.52,v+side*3.15,.24,3.04,.23,'#93181b')
          box(u,.21,v+side*3.15,.55,.29,.55,'#aa9b89')
        }
        obstacles.push([u,v,.4,6.56])
      }
    }
  }
  const south=find('path-57')
  const treeZ=south.z+14
  hedge(south.x,treeZ,5,4)
  // Offset the tree so its trunk no longer rises directly behind the statue's head.
  const treeX=south.x+2.2
  tree(treeX,treeZ,11.2)
  box(treeX,2.25,treeZ,.68,4.5,.68,'#624530','rod')
  sage(b.group,south.x,treeZ+2.58)
  obstacles.push([south.x,treeZ+2.58,1.54,1.34])
  const road=find('path-49')
  const sx=x,sz=road.z+road.size_m[1]/2+4
  b.group.add(surface('stone',sx,.095,sz+4,22,15))
  hedge(sx,sz,13,5);tree(sx,sz-1.94,11.8)
  const geo=new T.IcosahedronGeometry(1,2),pos=geo.getAttribute('position')
  for(let i=0;i<pos.count;i++){
    const a=pos.getX(i),v=pos.getY(i),t=pos.getZ(i)
    const k=1+.09*Math.sin(a*11+v*8+t*3)
    pos.setXYZ(i,4.29*a*k,2.16*v*k+.28*a,t*1.49*k)
  }
  geo.computeVertexNormals()
  const rock=new T.Mesh(geo,new T.MeshStandardMaterial({color:'#d8d2c6',flatShading:true,bumpMap:grain('asphalt'),bumpScale:.11}))
  rock.name="motto-stone"
  rock.position.set(sx,1.93,sz+.43);b.group.add(rock)
  b.sign('诚 则 成',sx,1.85,sz+2.02,5.8,1.72,'transparent','#ae2025')
  for(let i=0;i<10;i++){
    box(sx-5+i*.69,.53,sz+6,.62,.62,.62,'#928e87','ball')
    box(sx-5+i*.69,.19,sz+6,.5,.18,.5,'#827f7a','rod')
  }
  obstacles.push([sx-1.9,sz+6,6.9,.6])
  for(const id of ['path-52','path-49']){
    const p=find(id)
    for(let i=-7;i<=7;i++)box(x+i*.72,.077,p.z,.38,.01,p.size_m[1]-.9,'#f6f5ec')
  }
  contacts(b.group,[[x,z,12,5.6],...obstacles])
  litter.count=count
  b.group.add(litter)
  rows.finish(m=>b.group.add(m))
  b.finish()
  return {g:b.group,platform,blocks:(a:number,v:number)=>b.group.visible&&obstacles.some(([u,t,w,d])=>Math.abs(a-u)<w/2+.33&&Math.abs(v-t)<d/2+.33)}
}

// The gate is south (+Z) in the existing campus frame. A thin cylindrical
// decal follows only the surviving south wall of the pierced column.
// Read top to bottom from the south-facing visible face (handoff M04, 图6):
// the first line is the party's light reaching the frontier, the second the
// frontier people's hearts turning to the party. No punctuation between lines.
export const pillarText='党的光辉照边疆边疆人民心向党'
export function inscription(x:number,r:number,h:number){
  const c=document.createElement('canvas')
  c.width=160;c.height=pillarText.length*160
  const ctx=c.getContext('2d')!
  ctx.font='900 139px "SimHei","Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif'
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillStyle=ctx.strokeStyle='#ffda35'
  ctx.lineWidth=2
  for(const [i,char] of Array.from(pillarText).entries()){
    const y=160*i+79
    const u=80
    ctx.strokeText(char,u,y);ctx.fillText(char,u,y)
  }
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const height=h*.93, arc=height/pillarText.length/r
  const mesh=new T.Mesh(new T.CylinderGeometry(r+.036,r+.036,height,24,1,true,-arc/2,arc),
    new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  mesh.position.set(x,h/2,0);mesh.renderOrder=3
  return mesh
}
