import {distantFacade} from './facade'
import {dining} from './dining'
import {dorm} from './dorm'
import {auditorium} from './auditorium'
import * as T from 'three'
import {teaching} from './classrooms'
import {library,arena} from './halls'
import {enterable,Structure,translucent} from './structure'
import type {Part} from './scenario'

export function explore(){
  const buildings=new Map<Part,Structure>()
  let selected:Part|undefined,cut=0,xray=false,assembly=false
  const frustum=new T.Frustum(),matrix=new T.Matrix4()
  const facades=new Map<Part,T.Group>()
  const bounds=new Map<Part,T.Box3>()
  function build(p:Part,g:T.Group,register:(o:T.Mesh)=>void){
    if(!enterable(p))return false
    const m=new Structure(p,g,p.kind==='dining'?5:p.kind==='dorm'?3.4:p.kind==='library'?4.7:4.3)
    buildings.set(p,m)
    if(p.kind==='wing')teaching(m)
    else if(p.kind==='arts')arena(m)
    else if(p.kind==='auditorium')auditorium(m)
    else if(p.kind==='dorm')dorm(m)
    else if(p.kind==='dining')dining(m)
    else library(m)
    m.finish()
    const w=Math.abs(p.cos)*m.w+Math.abs(p.sin)*m.d
    const d=Math.abs(p.sin)*m.w+Math.abs(p.cos)*m.d
    bounds.set(p,new T.Box3(new T.Vector3(p.x-w/2,0,p.z-d/2),new T.Vector3(p.x+w/2,21,p.z+d/2)))
    if(p.kind==='wing'||p.kind==='dorm')facades.set(p,distantFacade(m))
    g.traverse(o=>{if(o instanceof T.Mesh)register(o)})
    return true
  }
  function inspect(p?:Part,level=0,transparent=false){
    const old=selected&&buildings.get(selected)
    if(old){
      old.roof.group.visible=true
      translucent(old.roof.group,false)
      for(const f of old.floors){
        f.root.visible=true
        translucent(f.shell.group,false)
      }
    }
    selected=p;cut=level;xray=transparent
    const m=p&&buildings.get(p)
    if(!m)return
    m.roof.group.visible=!level
    translucent(m.roof.group,xray)
    m.floors.forEach((f,i)=>{
      f.root.visible=!level||i<level
      translucent(f.shell.group,xray)
    })
  }
  function update(camera:T.PerspectiveCamera,walking:boolean){
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const pos=camera.position
    for(const [p,m] of buildings){
      const box=bounds.get(p)!
      const distance=box.distanceToPoint(pos)
      const {u,v}=m.local(pos.x,pos.z)
      const nearby=distance<(walking?17:48)
      const inView=m.parent.visible&&frustum.intersectsBox(box)
      const active=selected===p
      const facade=facades.get(p)
      if(facade){
        const far=!active&&distance>(walking?(facade.visible?75:85):(facade.visible?130:155))
        if(facade.visible!==far){
          facade.visible=far
          for(const [i,f] of m.floors.entries())f.root.visible=!far&&(!active||!cut||i<cut)
        }
        if(far)continue
      }
      m.layouts.forEach((g,i)=>g.visible=Number(assembly)===i)
      const close=active||distance<(walking?48:90)
      // The steel lattice is occluded by its roof in a distant overview.
      if(p.kind==='arts')for(const item of m.roof.group.children){
        if(item instanceof T.InstancedMesh&&item.geometry.type==='CylinderGeometry')item.visible=close
      }
      for(const [i,f] of m.floors.entries()){
        if(p.kind==='wing'||p.kind==='dorm'){
          for(const child of f.inside.group.children){
            if(child instanceof T.Mesh&&child.geometry.type!=='BoxGeometry')child.visible=close
          }
        }
        const nearFloor=p.kind==='arts'||!walking||Math.abs(pos.y-f.y-1.7)<m.rise-.1
        f.detail(inView&&(active||nearby||(!!f.furniture?.group.visible&&distance<(walking?23:56)))&&f.root.visible&&nearFloor&&(!active||!cut||i===cut-1||p.kind==='arts'))
        if(f.doors.length)f.slide(walking&&Math.abs(pos.y-f.y-1.7)<1?u:Infinity,v)
      }
    }
  }
  function sample(x:number,z:number,y:number){
    for(const m of buildings.values()){
      const box=bounds.get(m.p)!
      if(!m.parent.visible||x<box.min.x-4||x>box.max.x+1||z<box.min.z-1||z>box.max.z+1)continue
      const v=m.sample(x,z,y)
      if(v!==undefined)return v
    }
    return y>.5?null:0
  }
  return {build,inspect,update,sample,building:(p:Part)=>buildings.get(p),
    setAssembly(on:boolean){assembly=on
      const ground=[...buildings.values()].find(m=>m.p.kind==='arts')!.floors[0]
      ground.fixtures=[]
      for(const s of [-1,1]){
        if(on)for(let i=0;i<23;i++)for(const [a,w] of [[5.69,7.95],[15.69,7.95],[24.87,6.35]])ground.fixtures.push([s*a,-4+i*1.21,w,.57])
        else ground.fixtures.push([s*15,7,.2,.2])
      }
    }}
}
