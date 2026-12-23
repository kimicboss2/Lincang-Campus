import {canopy} from './canopy'
import * as T from 'three'
import {pixel} from './data'
import type {Part} from './scenario'

type Box=(x:number,y:number,z:number,w:number,h:number,d:number,color:string)=>void
type Add=(m:T.Mesh)=>void

/** Local shape coordinates use the same image transform as the collision footprint. */
export function trace(p:Part){
  return p.footprint_px?.map(pair=>{
    const pt=pixel(pair)
    return new T.Vector2(pt.x-p.x,pt.y-p.z)
  })
}

export function contains(points:T.Vector2[],x:number,z:number,pad:number){
  let within=false
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const a=points[j],b=points[i],dx=b.x-a.x,dz=b.y-a.y
    if((b.y>z)!==(a.y>z)&&x<a.x+dx*(z-a.y)/dz)within=!within
    const t=T.MathUtils.clamp(((x-a.x)*dx+(z-a.y)*dz)/(dx*dx+dz*dz),0,1)
    if((x-a.x-t*dx)**2+(z-a.y-t*dz)**2<pad*pad)return true
  }
  return within
}

export function tracedBlock(p:Part,points:T.Vector2[],add:Add,box:Box){
  const shape=new T.Shape(points.map(v=>new T.Vector2(v.x,-v.y)))
  const dome=p.kind==='domeWing', dining=p.kind==='dining', laundry=p.kind==='laundry'
  const top=dome?15:dining?10:5
  function slab(y:number,height:number,color:string){
    const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false}),new T.MeshLambertMaterial({color}))
    mesh.rotation.x=-Math.PI/2
    mesh.position.y=y
    add(mesh)
  }
  slab(0,top,dome?'#d5d2c3':dining?'#b6a890':'#a5a7a5')
  slab(top,.38,'#f5f0dc')
  slab(top+.38,.16,laundry?'#93bce2':dining?'#888780':dome?'#89969a':'#626f7a')
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length]
    const rim=new T.Mesh(new T.BoxGeometry(a.distanceTo(b),.34,.27),new T.MeshLambertMaterial({color:'#f5f0dc'}))
    rim.rotation.y=-Math.atan2(b.y-a.y,b.x-a.x)
    rim.position.set((a.x+b.x)/2,top+.63,(a.y+b.y)/2)
    add(rim)
  }
  if(dome){
    // Bright circular cap at the SW return of the western wing.
    const centre=pixel([607,365])
    const x=centre.x-p.x,z=centre.y-p.z
    const shell=new T.Mesh(new T.SphereGeometry(3.25,32,12,0,2*Math.PI,0,Math.PI/2),
      new T.MeshStandardMaterial({color:'#d6dfe1',roughness:.42,metalness:.14}))
    shell.position.set(x,top+1,z);add(shell)
    const base=new T.Mesh(new T.CylinderGeometry(3.35,3.45,.7,32),new T.MeshLambertMaterial({color:'#788b93'}))
    base.position.set(x,top+.82,z);add(base)
  }
  if(dining){
    // Light eastern roof extension visible in both dining footprints.
    const [w,d]=p.size_m
    box(w/2-2.65,top+.6,d*.27,4.9,.22,d*.39,'#d8dfdc')
  }
}

export function pavedSquare(w:number,d:number,box:Box){
  box(0,.02,0,w,.05,d,'#e2daca')
  const step=3.7
  for(let x=-w/2;x<w/2;x+=step)box(x,.05,0,.07,.006,d,'#c3bcad')
  for(let z=-d/2;z<d/2;z+=step)box(0,.05,z,w,.006,.07,'#c3bcad')
}

export function grove(p:Part,add:Add,box:Box){
  const [w,d]=p.size_m
  let seed=Math.floor(p.rect_px[0]*997+p.rect_px[1])
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const cols=Math.max(1,Math.round(w/4.5)),rows=Math.max(1,Math.round(d/4.5))
  const belt=canopy(seed)
  const leaves=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),
    new T.MeshLambertMaterial({flatShading:true}),cols*rows)
  const obj=new T.Object3D()
  const palette=['#367454','#49805a','#3d7357','#67945e','#528664']
  box(0,.115,0,w,.13,d,'#507b53')
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const x=(i+.5+(rand()-.5)*.25)*w/cols-w/2
    const z=(j+.5+(rand()-.5)*.25)*d/rows-d/2
    const h=4+rand()*2.1
    if(p.kind==='treeBelt'){
      belt.tree(x,z,h*(1.85+rand()*1.02),true)
      continue
    }
    box(x,h/2,z,.36,h,.36,'#75593e')
    obj.position.set(x,h,z)
    obj.rotation.set(0,rand()*Math.PI,0)
    obj.scale.set(2.65+rand()*.55,2.5+rand()*.8,2.7+rand()*.5)
    obj.updateMatrix()
    leaves.setMatrixAt(i*rows+j,obj.matrix)
    leaves.setColorAt(i*rows+j,new T.Color(palette[Math.floor(rand()*palette.length)]))
  }
  if(p.kind==='treeBelt')belt.finish(add)
  else add(leaves)
}
