import {daylight} from './valleySky'
import {canopy} from './canopy'
import {grain} from './materials'
import {reserved,referenceOnly,parts} from './scenario'
import * as T from 'three'
import {campus, osm, extent, pitches, roads, xyz, type Feature} from './data'
import referenceURL from '../campus-reference.png'
type V = T.Vector2
type C = CanvasRenderingContext2D
const baseY = -2
const lawnSize = 800
const outsideSize = 2000
const basic=(color:string)=>new T.MeshBasicMaterial({color,side:T.DoubleSide})
function canvas(size:number, width:number) {
  const c=document.createElement('canvas')
  c.width=c.height=size
  const ctx=c.getContext('2d',{willReadFrequently:true})!
  ctx.translate(size/2,size/2)
  ctx.scale(size/width,size/width)
  return ctx
}
function texture(c:C) {
  const t = new T.CanvasTexture(c.canvas)
  t.colorSpace=T.SRGBColorSpace
  t.anisotropy=1
  return t
}
function path(ctx:C, points:V[]){
  ctx.beginPath()
  for(const p of points)ctx.lineTo(p.x,p.y)
}
function surface(size:number,y:number,mat:T.Material){
  const mesh=new T.Mesh(new T.PlaneGeometry(size,size),mat)
  mesh.rotation.x=-Math.PI/2
  mesh.position.y=y
  return mesh
}
function shapeOf(f:Feature){
  return new T.Shape(f.points.map(p=>new T.Vector2(p.x,-p.y)))
}
function face(f:Feature,y:number,material:T.Material){
  const mesh = new T.Mesh(new T.ShapeGeometry(shapeOf(f)),material)
  mesh.rotation.x=-Math.PI/2
  mesh.position.y=y
  return mesh
}
function edge(f:Feature,y:number,color:string,dash=0){
  const geo=new T.BufferGeometry().setFromPoints(f.points.map(p=>xyz(p,y)))
  const mat=dash?new T.LineDashedMaterial({color,dashSize:dash,gapSize:dash*.55}):new T.LineBasicMaterial({color})
  return new T.Line(geo,mat).computeLineDistances()
}

// All line work inside the measured playing surfaces is a symbolic texture.
function pitchTexture(basket:boolean){
  const c=document.createElement('canvas')
  c.width=1024;c.height=640
  const g=c.getContext('2d',{willReadFrequently:true})!
  g.fillStyle=basket?'#e28b5a':'#30996d';g.fillRect(0,0,1024,640)
  if(!basket){
    g.fillStyle='#46ad79'
    for(let x=0;x<1024;x+=128)g.fillRect(x,0,64,640)
  }
  g.lineWidth=basket?10:5
  g.strokeStyle='#fffcf1'
  g.strokeRect(22,22,980,596)
  g.beginPath();g.moveTo(512,22);g.lineTo(512,618);g.stroke()
  g.beginPath();g.arc(512,320,basket?68:92,0,2*Math.PI);g.stroke()
  g.fillStyle='#fcf9ec';g.beginPath();g.arc(512,320,7,0,Math.PI*2);g.fill()
  for(let side=0;side<2;side++){
    if(basket){
      g.fillStyle='#b95f40'
      g.fillRect(22,230,198,180);g.strokeRect(22,230,198,180)
      g.beginPath();g.arc(220,320,65,0,Math.PI*2);g.stroke()
      g.beginPath();g.arc(65,320,228,-Math.PI/2,Math.PI/2);g.stroke()
    }else{
      g.strokeRect(22,132,161,376);g.strokeRect(22,237,60,166)
      g.beginPath();g.arc(128,320,91,-.93,.93);g.stroke()
      g.beginPath();g.arc(128,320,6,0,Math.PI*2);g.fill()
    }
    g.translate(1024,640);g.rotate(Math.PI)
  }
  return texture(g)
}

function pitchMesh(f:Feature,tex:T.Texture){
  const p=f.points.slice(0,4)
  if(p[0].distanceTo(p[1])<p[1].distanceTo(p[2]))p.push(p.shift()!)
  const geo=new T.BufferGeometry().setFromPoints(p.map(q=>xyz(q,.12)))
  geo.setIndex([0,1,2,2,3,0])
  geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2))
  const mesh = new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,transparent:true,opacity:.96}))
  return mesh
}

// Schematic foliage is generated as map decoration only, never returned by
// picking, collision or export. Keep the same seed across visits and filters.
function scenery(inside:C,outside:C){
  let seed=31415
  const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  function noise(ctx:C,size:number,inner:boolean){
    const fill=ctx.createLinearGradient(-size/2,-size/2,size/2,size/2)
    fill.addColorStop(0,inner?'#b1dca0':'#dfece3')
    fill.addColorStop(.56,inner?'#cbe7a9':'#eff3e7')
    fill.addColorStop(1,inner?'#abd992':'#d1e7dc')
    ctx.fillStyle=fill;ctx.fillRect(-size/2,-size/2,size,size)
    for(let i=0;i<1600;i++){
      ctx.fillStyle=i%2?'#fffde910':'#628c7008'
      ctx.beginPath();ctx.arc((rand()-.5)*size,(rand()-.5)*size,rand()*size*.045,0,Math.PI*2);ctx.fill()
    }
    for(let i=-size/2;i<=size/2;i+=50){
      ctx.strokeStyle=inner?'#528f6330':'#54817920'
      ctx.lineWidth=.5
      ctx.beginPath();ctx.moveTo(i,-size/2);ctx.lineTo(i,size/2);ctx.moveTo(-size/2,i);ctx.lineTo(size/2,i);ctx.stroke()
    }
    for(let i=0;i<(inner?4000:5000);i++){
      const x=(rand()-.5)*size,z=(rand()-.5)*size
      ctx.fillStyle=inner?'#58916130':'#47755910'
      ctx.fillRect(x,z,1.5,.8);ctx.fillRect(x-1.4,z-1.2,.85,.55)
      if(i%6===0){
        ctx.strokeStyle='#ffffff55';ctx.lineWidth=.85;ctx.beginPath()
        ctx.moveTo(x,z);ctx.lineTo(x-1,z-2);ctx.moveTo(x+1,z);ctx.lineTo(x+2,z-1.6);ctx.stroke()
      }
    }
  }
  noise(inside,lawnSize,true);noise(outside,outsideSize,false)
  const ring=new Path2D()
  for(const p of campus.points)ring.lineTo(p.x,p.y)
  const zones=[new T.Group(),new T.Group()]
  const boxes=pitches.filter(f=>!referenceOnly.has(f.id)).map(f=>new T.Box2().setFromPoints(f.points).expandByScalar(5))
  const lines=roads.flatMap(f=>f.points.slice(1).map((p,i)=>[f.points[i],p]))
  const trees:{p:V,h:number,zone:number,tone:string}[]=[]
  const colors=['#528666','#679b6b','#7aac70','#467455','#498668','#819e5c','#3c765e','#80ab70']
  const tmp=new T.Vector2()
  const library=parts.find(p=>p.kind==='library')!
  const dining=parts.find(p=>p.kind==='dining'&&p.number===3)!
  function tree(x:number,z:number,small=false){
    if(Math.abs(x-dining.x)<13&&z>dining.z&&z<dining.z+32)return
    const inner=Math.abs(x)<275&&Math.abs(z)<188
    if(reserved(x,z)||z>153&&Math.abs(x-67)<35||x< -248&&Math.abs(z+80)<26)return
    if(Math.abs(x)>870||Math.abs(z)>870)return
    const p=new T.Vector2(x,z)
    const h=(small?3:9)+rand()*(small?4:12)
    if(boxes.some(b=>b.containsPoint(p)))return
    if(!inner&&lines.some(([a,b])=>{
      const d=tmp.subVectors(b,a)
      const t=T.MathUtils.clamp(((x-a.x)*d.x+(z-a.y)*d.y)/d.lengthSq(),0,1)
      return p.distanceToSquared(d.multiplyScalar(t).add(a))<(h*.38+9)**2
    }))return
    if(trees.some(t=>t.p.distanceToSquared(p)<((t.h+h)*.245)**2))return
    const zone=inside.isPointInPath(ring,512+x*1024/lawnSize,512+z*1024/lawnSize)?1:0
    const ctx=zone?inside:outside
    const tone=colors[Math.floor(rand()*colors.length)]
    // Keep the paved approach clear of randomly scattered scenery.
    const south=z-library.z-library.size_m[1]/2
    if(Math.abs(x-library.x)<library.size_m[0]/2+2&&south>0&&south<19)return
    trees.push({p,h,zone,tone})
    ctx.save()
    ctx.translate(x+h*.22,z+h*.12);ctx.rotate(.55);ctx.scale(h*.84,h*.51)
    const shade=ctx.createRadialGradient(-.18,0,0,0,0,1)
    shade.addColorStop(0,'#3258388a');shade.addColorStop(.74,'#426d492f');shade.addColorStop(1,'#41684a00')
    ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore()
  }
  for(let i=0;i<campus.points.length-1;i++){
    const a=campus.points[i],b=campus.points[i+1]
    for(let j=0;j<a.distanceTo(b);j+=rand()*15+8){
      const p=a.clone().lerp(b,j/a.distanceTo(b))
      const n=tmp.subVectors(b,a).normalize()
      // Outer ring runs counterclockwise in longitude/latitude.
      const nx=n.y,ny=-n.x
      if(rand()<.66)tree(p.x+nx*14,p.y+ny*14)
    }
  }
  // Canopy texture follows the wooded gaps between the traced roofs, roads and pond.
  for(let i=0;i<3200;i++)tree(rand()*514-254,rand()*338-174,rand()<.43)
  for(let i=0;i<185;i++){
    const x=(rand()-.5)*1490,z=(rand()-.5)*1390
    const inner=Math.abs(x)<347&&Math.abs(z)<302
    if(inner&&Math.hypot(x,z)<112)continue
    for(let j=0;j<(inner?5:10);j++)tree(x+(rand()-.5)*58,z+(rand()-.5)*53,j%3===1)
  }
  const solid=new T.MeshLambertMaterial({flatShading:true})
  zones.forEach((group,zone)=>{
    const nearby=canopy(415)
    const items=trees.filter(t=>{
      if(t.zone!==zone)return false
      const nearLibrary=Math.abs(t.p.x-library.x)<48&&Math.abs(t.p.y-library.z)<40
      if(nearLibrary||(zone && Math.abs(t.p.x-69)<54 && t.p.y>-34 && t.p.y<143)){
        nearby.tree(t.p.x,t.p.y,t.h)
        return false
      }
      return true
    })
    nearby.finish(m=>group.add(m))
    const trunks=new T.InstancedMesh(new T.CylinderGeometry(.048,.062,.45,6),basic('#896345'),items.length)
    const leaves=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),solid,items.length)
    const pine=new T.InstancedMesh(new T.ConeGeometry(1,1,8),solid,items.length*2)
    const obj=new T.Object3D()
    let n=0,k=0
    items.forEach(({p,h,tone},i)=>{
      obj.rotation.set(0,rand()*6,0)
      obj.position.set(p.x,h*.22,p.y);obj.scale.setScalar(h);obj.updateMatrix()
      trunks.setMatrixAt(i,obj.matrix)
      if(rand()>.23){
        obj.position.y=h*.645;obj.rotation.z=(rand()-.5)*.45
        obj.scale.set(h*.33,h*.405,h*.34);obj.updateMatrix()
        leaves.setMatrixAt(n,obj.matrix);leaves.setColorAt(n++,new T.Color(tone))
      }else for(let j=0;j<2;j++){
        obj.position.y=h*(.5+.28*j)
        obj.scale.set(h*(.34-j*.09),h*.75,h*(.34-j*.09));obj.updateMatrix()
        pine.setMatrixAt(k,obj.matrix);pine.setColorAt(k++,new T.Color(tone).multiplyScalar(.78+.18*j))
      }
    })
    leaves.count=n;pine.count=k
    leaves.castShadow=pine.castShadow=zone===1
    group.add(trunks,leaves,pine)
    group.position.y=zone?0:baseY
  })
  return zones
}

export type Calibration={x:number;z:number;scale:number;rotation:number;opacity:number}
export function landscape(scene:T.Scene, refresh:()=>void){
  const byId=new Map<string,T.Group>()
  const survey=new T.Group()
  scene.add(survey)
  survey.visible=false
  const original=new Map<string,T.Group>()
  const pick:T.Object3D[]=[]
  function add(f:Feature,obj:T.Object3D,selectable=false){
    let g=byId.get(f.id)
    if(!g){g=new T.Group();byId.set(f.id,g);scene.add(g)}
    g.add(obj)
    if(selectable){obj.userData.feature=f;pick.push(obj)}
  }
  const grass=canvas(1024,lawnSize),base=canvas(1024,outsideSize)
  const [forest,grove]=scenery(grass,base)
  const floorTexture=texture(base)
  const terrain=new T.MeshBasicMaterial({map:floorTexture})
  const floor=surface(outsideSize,baseY,terrain)
  const flatFloor=basic('#eaf2e9'),flatLawn=basic('#cbe7a9')
  scene.add(floor,forest)
  add(campus,grove)
  // Keep the shadow on the same toggle as the outline.
  const shade=canvas(512,lawnSize)
  shade.shadowColor='#3851455c'
  shade.shadowBlur=13
  shade.shadowOffsetX=3
  shade.shadowOffsetY=6
  path(shade,campus.points)
  shade.fillStyle='#7ca78a'
  shade.fill()
  const shadow=surface(lawnSize,baseY+.1,new T.MeshBasicMaterial({map:texture(shade),transparent:true,depthWrite:false}))
  add(campus,shadow)
  const sun=new T.DirectionalLight(0xfff7dc,2.05)
  sun.position.copy(daylight)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-330,right:330,bottom:-300,top:300,near:5,far:940})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00018
  sun.shadow.normalBias=.12
  const sky=new T.HemisphereLight(0xf4fbff,0xc1d7b4,1.88)
  scene.add(sky,sun,sun.target)
  const lantern=new T.PointLight(0xffebc9,0,16,1.4)
  scene.add(lantern)
  // A tighter orthographic projection keeps leaf shadows crisp on the main axis.
  function focusShadows(camera:T.Camera,walking:boolean){
    const p=camera.position
    const plaza=walking&&Math.abs(p.x-69)<48&&p.z>-48&&p.z<173
    const width=plaza?144:330
    if(sun.shadow.camera.right===width)return false
    sun.target.position.set(plaza?69:0,0,plaza?61:0)
    sun.position.copy(sun.target.position).add(daylight)
    Object.assign(sun.shadow.camera,{left:-width,right:width,bottom:-width,top:width})
    sun.shadow.camera.updateProjectionMatrix()
    return true
  }
  function lighting(night:boolean,walking:boolean){
    sun.color.setHex(night?0x9dbdff:0xfffaea)
    sun.intensity=night?.52:walking?3.05:1.9
    sky.color.setHex(night?0xa9c5ff:walking?0xbad9ff:0xf4fbff)
    sky.groundColor.setHex(night?0x8e93ae:walking?0xdec6a7:0xc1d7b4)
    sky.intensity=night?.87:walking?1.13:1.88
    lantern.intensity=night&&walking?19:0
  }

  const foundation = new T.Mesh(new T.ExtrudeGeometry(shapeOf(campus),{depth:-baseY,bevelEnabled:false}),basic('#a5c79c'))
  foundation.rotation.x=-Math.PI/2;foundation.position.y=baseY-.06
  add(campus,foundation)
  for(const p of parts){
    if(['path','court','wing','library','arts','dining'].includes(p.kind)){
      const [w,d]=p.size_m
      grass.save()
      grass.shadowBlur=5;grass.shadowColor='#6b4b2f'
      grass.strokeStyle='#83623f99';grass.lineWidth=1.3
      grass.strokeRect(p.x-w/2,p.z-d/2,w,d)
      if(!['path','court'].includes(p.kind)){
        grass.shadowBlur=10;grass.shadowColor='#1d271cc7';grass.fillStyle='#21331a88'
        grass.fillRect(p.x-w/2+3,p.z-d/2-3,w,d)
      }
      grass.restore()
    }
  }
  const lawn=texture(grass)
  lawn.offset.set(.5,.5);lawn.repeat.setScalar(1/lawnSize)
  const detail=grain('grass').clone()
  detail.repeat.setScalar(1/5)
  const grassMat=new T.MeshLambertMaterial({map:lawn,lightMap:detail,lightMapIntensity:1.35,color:0xbed3ac,side:T.DoubleSide})
  const land=face(campus,0,grassMat)
  land.receiveShadow=true
  add(campus,land,true)
  // Confidence encoded by a dashed rather than surveyed continuous boundary.
  const perimeter=canvas(2048,lawnSize)
  path(perimeter,campus.points);perimeter.lineJoin='round'
  perimeter.strokeStyle='#fcfff3';perimeter.lineWidth=5;perimeter.stroke()
  perimeter.strokeStyle='#158561';perimeter.lineWidth=3
  if(campus.p.confidence==='inferred')perimeter.setLineDash([10,6])
  perimeter.stroke()
  const rim=surface(lawnSize,.07,new T.MeshBasicMaterial({map:texture(perimeter),transparent:true,depthWrite:false}))
  add(campus,rim)
  const balls=[pitchTexture(false),pitchTexture(true)]
  for(const f of [campus,...pitches]){
    const group=new T.Group(), old=osm(f)
    original.set(f.id,group);survey.add(group)
    const patch=f===campus?face(old,0,flatLawn):pitchMesh(old,balls[Number(f.sport==='basketball')])
    patch.userData.feature=f;pick.push(patch)
    group.add(patch,edge(old,.17,f===campus?'#158561':'#fffee9',3))
  }
  for(const f of pitches.filter(f=>!referenceOnly.has(f.id))){
    const mesh=pitchMesh(f,balls[Number(f.sport==='basketball')])
    add(f,mesh,true)
    add(f,edge(f,.16,'#fffee9',f.p.confidence==='inferred'?3:0))
  }

  // Roads use cartographic stroke widths. Vertices and joining points are
  // original LineString nodes. A narrow buffer is used for ray selection.
  const roadTiles=canvas(2048,outsideSize)
  const roadMat=new T.MeshBasicMaterial({map:texture(roadTiles),transparent:true,depthWrite:false})
  // Use the same small cartographic lift for the stroke and its pick mesh.
  // One short OSM street ends inside the outline and must remain visible.
  const roadY=.04
  const network=surface(outsideSize,roadY,roadMat)
  network.renderOrder=1
  rim.renderOrder=2
  scene.add(network)
  for(const f of roads){
    const geom=new T.BufferGeometry()
    const arr:number[]=[]
    for(let i=1;i<f.points.length;i++){
      const a=f.points[i-1],b=f.points[i],d=b.clone().sub(a).normalize()
      const n=new T.Vector2(d.y,-d.x).multiplyScalar(f.p.name?9:6)
      for(const [p,side] of [[a,1],[a,-1],[b,1],[b,1],[a,-1],[b,-1]] as const)
        arr.push(p.x+n.x*side,roadY,p.y+n.y*side)
    }
    geom.setAttribute('position',new T.Float32BufferAttribute(arr,3))
    const hit=new T.Mesh(geom,basic('#fff'))
    hit.material.colorWrite=false;hit.material.depthWrite=false
    add(f,hit,true)
  }
  let prev=''
  function redrawRoads(chosen:string){
    const active=roads.filter(f=>byId.get(f.id)!.visible)
    const cur=active.map(f=>f.id).join(',')+'|'+(active.some(f=>f.id===chosen)?chosen:'')
    if(cur===prev)return
    prev=cur
    const g=roadTiles
    g.clearRect(-1000,-1000,2000,2000);g.lineJoin=g.lineCap='round'
    for(let i=0;i<4;i++)for(const f of active){
      const w=f.p.name?15:10
      g.lineWidth=[w+5,w+3,w,1.15][i]
      g.strokeStyle=['#b9cdbf','#ffffff',chosen===f.id?'#398aab':'#484e53','#fffffff5'][i]
      g.setLineDash(i===3?[5,6]:[])
      path(g,f.points);g.stroke()
    }
    roadMat.map!.needsUpdate=true
  }

  const refMat=new T.MeshBasicMaterial({transparent:true,depthWrite:false})
  const ref=surface(1,.5,refMat)
  ref.visible=false;ref.renderOrder=4;scene.add(ref)
  // Source artwork uses a 1300×950 SVG viewBox, rendered at 1.5×.
  // Only the map viewport is registered; the title and legend are excluded.
  function loadReference(){
    refMat.map=new T.TextureLoader().load(referenceURL,t=>{
      t.colorSpace=T.SRGBColorSpace
      t.repeat.set(916.62/1300,775.3/950)
      t.offset.set(30/1300,1-(95+775.3)/950)
      refMat.needsUpdate=true;refresh()
    })
  }
  function calibrate(on:boolean,c:Calibration){
    if(on&&!refMat.map)loadReference()
    ref.visible=on
    ref.position.set(c.x,.5,c.z)
    ref.rotation.set(-Math.PI/2,c.rotation*Math.PI/180,0,'YXZ')
    ref.scale.set(extent[0]*c.scale/100,extent[1]*c.scale/100,1)
    refMat.opacity=c.opacity/100
    // Remove both trees and their baked shadows during alignment.
    floor.material=on?flatFloor:terrain
    land.material=on?flatLawn:grassMat
    shadow.visible=forest.visible=grove.visible=!on
    refresh()
  }
  const highlight=new T.Group()
  scene.add(highlight)
  function filter(active:Set<string>,chosen:string){
    survey.visible=ref.visible
    original.forEach((g,id)=>g.visible=ref.visible&&active.has(id))
    byId.forEach((g,id)=>g.visible=active.has(id)&&(ref.visible===roads.some(f=>f.id===id)))
    network.visible=ref.visible
    redrawRoads(chosen)
    for(const m of [...highlight.children] as (T.Mesh|T.Line)[]){
      m.geometry.dispose()
      if(!Array.isArray(m.material))m.material.dispose()
      highlight.remove(m)
    }
    const sel=[...pitches,campus].find(p=>p.id===chosen&&active.has(p.id))
    if(sel){
      const visible=ref.visible?osm(sel):sel
      highlight.add(edge(visible,.7,'#005447'))
      highlight.add(face(visible,.28,new T.MeshBasicMaterial({color:'#fff499',transparent:true,opacity:sel === campus ? .12 : .34,side:T.DoubleSide})))
    }
    refresh()
  }
  return {filter,calibrate,pick,lighting,lantern,focusShadows}
}
