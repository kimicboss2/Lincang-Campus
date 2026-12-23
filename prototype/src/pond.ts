import * as T from 'three'
import {Batch} from './materials'
import {pixel} from './data'
import {daylight} from './sun'
import type {Part} from './scenario'

// Illustrative lake dressing: the water colour, bank and planting are schematic.
// The shore polygon comes straight from the inferred layout, never re-traced.
let finish:T.ShaderMaterial|undefined
function waterFinish(){
  if(finish)return finish
  const sun=new T.Vector3().copy(daylight).normalize()
  return finish=new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{dark:{value:false},sun:{value:sun}},
    vertexShader:`
      varying vec3 world;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        world=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 world;
      uniform bool dark;
      uniform vec3 sun;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
      }
      float swell(vec2 p){
        return sin(p.x*1.31+p.y*.64)*.5+sin(p.y*2.07-p.x*.52+1.4)*.32+noise(p*.83+vec2(4.,9.))*1.5-.75;
      }
      void main(){
        vec3 view=normalize(cameraPosition-world);
        vec2 p=world.xz;
        // A fixed ripple field keeps on-demand rendering cheap; it still
        // changes with viewing angle through the fresnel term below.
        float e=.22;
        float h=swell(p);
        vec3 n=normalize(vec3((h-swell(p+vec2(e,0.)))*.22,1.,(h-swell(p+vec2(0.,e)))*.22));
        float facing=clamp(dot(n,view),0.,1.);
        float fres=pow(1.-facing,3.1);
        vec3 deep=dark?vec3(.004,.016,.014):vec3(.012,.062,.05);
        vec3 shallow=dark?vec3(.008,.024,.022):vec3(.05,.17,.125);
        float cloud=noise(p*.16+vec2(3.1,8.4));
        vec3 water=mix(deep,shallow,clamp(.38+cloud*.32+swell(p*.6)*.08,0.,1.));
        vec3 dusk=dark?vec3(.025,.04,.08):vec3(.33,.48,.6);
        water=mix(water,dusk,fres*(dark?.5:.58));
        vec3 halfDir=normalize(sun+view);
        float glint=pow(max(dot(n,halfDir),0.),120.)*(dark?.28:1.15);
        glint+=pow(max(dot(n,halfDir),0.),22.)*(dark?.06:.15);
        water+=vec3(1.,.94,.8)*glint;
        // A soft brightening near the rim reads as shallow water over the bank.
        float rim=smoothstep(.72,1.,facing);
        water+=dusk*rim*.05;
        gl_FragColor=vec4(water,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
}
export function waterNight(dark:boolean){
  waterFinish().uniforms.dark.value=dark
}
function smoothRing(points:T.Vector2[],outer:number,inner:number){
  const centre=new T.Vector2()
  for(const p of points)centre.add(p)
  centre.multiplyScalar(1/points.length)
  const shape=new T.Shape(points.map(p=>{
    const q=centre.clone().add(p.clone().sub(centre).multiplyScalar(outer))
    return new T.Vector2(q.x,-q.y)
  }))
  shape.holes.push(new T.Path(points.map(p=>{
    const q=centre.clone().add(p.clone().sub(centre).multiplyScalar(inner))
    return new T.Vector2(q.x,-q.y)
  })))
  return shape
}
export function pond(p:Part,g:T.Group){
  let seed=20261221
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const points=p.shore_px!.map(pair=>{
    const pt=pixel(pair)
    return new T.Vector2(pt.x-p.x,pt.y-p.z)
  })
  // Water surface.
  const water=new T.Mesh(new T.ShapeGeometry(new T.Shape(points.map(q=>new T.Vector2(q.x,-q.y)))),waterFinish())
  water.name='pond-water'
  water.rotation.x=-Math.PI/2
  water.position.y=.034
  g.add(water)
  // Mud bank and a slim stone lip hide the hard polygon against the lawn.
  const bank=new T.Mesh(new T.ShapeGeometry(smoothRing(points,1.075,.99)),
    new T.MeshStandardMaterial({color:'#9aa185',roughness:1}))
  bank.rotation.x=-Math.PI/2;bank.position.y=.026
  g.add(bank)
  const lip=new T.Mesh(new T.ShapeGeometry(smoothRing(points,1.021,1.)),
    new T.MeshStandardMaterial({color:'#b7b09c',roughness:.92}))
  lip.rotation.x=-Math.PI/2;lip.position.y=.039
  g.add(lip)

  // Sample the shoreline for stones, reeds and pads.
  const edges=points.map((a,i)=>({a,b:points[(i+1)%points.length]}))
  const perimeter=edges.reduce((sum,e)=>sum+e.a.distanceTo(e.b),0)
  const along=(t:number)=>{
    let d=((t%1)+1)%1*perimeter
    for(const e of edges){
      const len=e.a.distanceTo(e.b)
      if(d<=len){
        const f=d/Math.max(1e-5,len)
        return {p:e.a.clone().lerp(e.b,f),n:new T.Vector2(e.b.y-e.a.y,-(e.b.x-e.a.x)).normalize()}
      }
      d-=len
    }
    return {p:points[0].clone(),n:new T.Vector2(1,0)}
  }
  const centre=new T.Vector2()
  for(const q of points)centre.add(q)
  centre.multiplyScalar(1/points.length)

  // Stones mostly tuck into the bank, with a few larger boulders at the edge.
  const stoneGeo=new T.DodecahedronGeometry(1,1)
  const stoneMat=new T.MeshStandardMaterial({roughness:.94})
  const stones=new T.InstancedMesh(stoneGeo,stoneMat,Math.ceil(perimeter/1.9)+12)
  const obj=new T.Object3D()
  const stoneColours=['#8f8d80','#a5a08f','#797b6f','#9a9682','#6f7568']
  let ns=0
  for(let t=0;t<perimeter;t+=1.9){
    const s=along(t+rand()*.9)
    const out=.35+rand()*1.5
    const size=.16+rand()*.36
    obj.position.set(s.p.x+s.n.x*out,.05+size*.35,s.p.y+s.n.y*out)
    obj.rotation.set(rand()*2,rand()*6,rand()*1.4)
    obj.scale.set(size*(1+rand()*.5),size*(.5+rand()*.35),size*(.8+rand()*.4))
    obj.updateMatrix()
    stones.setMatrixAt(ns,obj.matrix)
    stones.setColorAt(ns++,new T.Color(stoneColours[Math.floor(rand()*stoneColours.length)]).multiplyScalar(.82+rand()*.35))
  }
  stones.count=ns
  g.add(stones)
  for(const t of [.08,.22,.36,.51,.64,.77,.9]){
    const s=along(t)
    const size=.42+rand()*.33
    obj.position.set(s.p.x+s.n.x*.6,.06+size*.34,s.p.y+s.n.y*.6+rand()*.6)
    obj.rotation.set(rand()*2,rand()*6,rand()*1.4)
    obj.scale.set(size*1.3,size*.55,size)
    obj.updateMatrix()
    stones.setMatrixAt(ns,obj.matrix)
    stones.setColorAt(ns++,new T.Color(stoneColours[Math.floor(rand()*stoneColours.length)]).multiplyScalar(.9))
  }
  stones.count=ns
  stones.computeBoundingSphere()

  // Reeds and cattails cluster in the shallows rather than ringing the lake evenly.
  const reeds=new Batch(g),box=reeds.box
  const reedColours=['#687a41','#7f8f4d','#596d3b','#9a914f']
  for(let i=0;i<26;i++){
    const s=along(rand())
    const base=s.p.clone().addScaledVector(s.n,-.05-rand()*.25)
    const dir=s.n.clone().add(centre.clone().sub(s.p).normalize().multiplyScalar(.25)).normalize()
    const depth=base.clone().addScaledVector(dir,-.25-rand()*.55)
    for(let j=0;j<5+Math.floor(rand()*5);j++){
      const x=base.x-dir.x*(.15+rand()*.6)+dir.y*(rand()-.5)*.6
      const z=base.y-dir.y*(.15+rand()*.6)-dir.x*(rand()-.5)*.6
      const h=.62+rand()*1.05
      const lean=new T.Quaternion().setFromEuler(new T.Euler((rand()-.5)*.25,rand()*6,(rand()-.5)*.25))
      box(x,.035+h/2,z,.026,h,.026,reedColours[Math.floor(rand()*reedColours.length)],'rod',lean)
      if(rand()>.55)box(x+Math.sin(j)*.02,.035+h+.09,z,.055,.24,.055,'#5d3f29','rod',lean)
    }
    // A few broad sedge leaves fan over the water at the root.
    for(let j=0;j<3;j++){
      const a=rand()*6.28,len=.5+rand()*.5
      const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(-dir.y,0,dir.x).normalize(),.55+rand()*.45)
      box(depth.x+dir.x*len*.4,.36+rand()*.12,depth.y+dir.y*len*.4,.11,.02,len,'#7d9146','box',q)
    }
  }
  reeds.finish()

  // Lily pads and a handful of small lotus blossoms near the sheltered shore.
  const padGeo=new T.CircleGeometry(1,14)
  const padMat=new T.MeshStandardMaterial({roughness:.78,side:T.DoubleSide})
  const pads=new T.InstancedMesh(padGeo,padMat,64)
  let np=0
  for(let i=0;i<64;i++){
    const s=along(rand())
    const t=.02+rand()*.11
    const q=s.p.clone().lerp(centre,t)
    if(Math.hypot(q.x-centre.x,q.y-centre.y)>10+rand()*13)continue
    const size=.16+rand()*.27
    obj.position.set(q.x,.042,q.y)
    obj.rotation.set(-Math.PI/2,0,rand()*6)
    obj.scale.set(size,size,1)
    obj.updateMatrix()
    pads.setMatrixAt(np,obj.matrix)
    pads.setColorAt(np++,new T.Color(rand()>.5?'#4f7d43':'#6f9550').multiplyScalar(.85+rand()*.3))
  }
  pads.count=np
  pads.computeBoundingSphere()
  g.add(pads)
  const flowers=new Batch(g)
  for(let i=0;i<7;i++){
    const s=along(rand())
    const q=s.p.clone().lerp(centre,.03+rand()*.07)
    if(Math.hypot(q.x-centre.x,q.y-centre.y)>11+rand()*10)continue
    const y=.08
    for(let k=0;k<6;k++){
      const a=k*Math.PI/3
      flowers.box(q.x+Math.cos(a)*.09,y+.05,q.y+Math.sin(a)*.09,.13,.06,.055,rand()>.4?'#f4d4d9':'#f8e8ea','ball',
        new T.Quaternion().setFromEuler(new T.Euler(.5,a,0)))
    }
    flowers.box(q.x,y+.08,q.y,.075,.09,.075,'#f0c14e','ball')
  }
  flowers.finish()
  gazebo(g)
  // Registered by the caller after the group is assembled.
}

// A small six-column waterside pavilion on the south-west bank, matching the
// canopy seen on the lake peninsula in the school's published panorama.
function gazebo(g:T.Group){
  const base=new T.Group()
  base.position.set(-42,0,16.2)
  g.add(base)
  const stone=new T.MeshStandardMaterial({color:'#b9b1a1',roughness:.9})
  const platform=new T.Mesh(new T.CylinderGeometry(2.75,2.95,.55,6),stone)
  platform.position.y=.08;platform.rotation.y=Math.PI/6
  base.add(platform)
  const stepMat=new T.MeshStandardMaterial({color:'#b2aa9a',roughness:.9})
  for(let i=0;i<3;i++){
    const step=new T.Mesh(new T.BoxGeometry(2.1-.2*i,.14,.5),stepMat)
    step.position.set(0,.03-i*.13,3.0+i*.42)
    base.add(step)
  }
  const red=new T.MeshStandardMaterial({color:'#a23b2c',roughness:.55})
  const beamMat=new T.MeshStandardMaterial({color:'#8a2f24',roughness:.55})
  const count=6,radius=2.1
  for(let i=0;i<count;i++){
    const a=i*Math.PI/3+Math.PI/6,b=a+Math.PI/3
    const cx=Math.cos(a)*radius,cz=Math.sin(a)*radius
    const col=new T.Mesh(new T.CylinderGeometry(.115,.135,2.5,10),red)
    col.position.set(cx,1.6,cz)
    base.add(col)
    const bx=Math.cos(b)*radius,bz=Math.sin(b)*radius
    const beam=new T.Mesh(new T.BoxGeometry(.15,.2,Math.hypot(bx-cx,bz-cz)),beamMat)
    beam.position.set((cx+bx)/2,2.9,(cz+bz)/2)
    beam.rotation.y=-Math.atan2(bz-cz,bx-cx)+Math.PI/2
    base.add(beam)
    // Slender railing between columns, open on the south side toward the steps.
    if(i!==1&&i!==2){
      const rail=new T.Mesh(new T.BoxGeometry(.07,.08,Math.hypot(bx-cx,bz-cz)-.32),beamMat)
      rail.position.set((cx+bx)/2,1.0,(cz+bz)/2)
      rail.rotation.y=beam.rotation.y
      base.add(rail)
    }
  }
  const roof=new T.Mesh(new T.ConeGeometry(4.05,1.5,6,1,false),new T.MeshStandardMaterial({color:'#3e4b4d',roughness:.72,flatShading:true}))
  roof.position.y=3.75;roof.rotation.y=Math.PI/6
  base.add(roof)
  const eave=new T.Mesh(new T.CylinderGeometry(4.15,3.5,.22,6),new T.MeshStandardMaterial({color:'#4b5859',roughness:.7,flatShading:true}))
  eave.position.y=3.03;eave.rotation.y=Math.PI/6
  base.add(eave)
  const finial=new T.Mesh(new T.SphereGeometry(.22,14,10),new T.MeshStandardMaterial({color:'#a88d5f',roughness:.4,metalness:.3}))
  finial.position.y=4.58
  base.add(finial)
}
