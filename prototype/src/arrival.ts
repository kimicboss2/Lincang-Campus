import {storeCenter} from './dining'
import {Vector3} from 'three'
import {hallDoorZ} from './auditorium'
import type {Structure} from './structure'
import {roomCount,roomSpec} from './dorm'

/** Use the same local door centres as the model, including the hall's west steps. */
export function arrival(m:Structure,room=false,index=2,senior=false,floorIndex=0,roomIndex?:number){
  const p=m.p
  const target=new Vector3(p.x,1.7,p.z)
  if(senior&&p.kind==='wing'){
    const span=(m.w-10)/4
    target.x+=(index-2)*span+1.22
    target.z+=m.d/2-2.54
    target.y+=m.floors[3].y
    const start=target.clone().add(new Vector3(.18,0,1.8))
    target.y+=1.86
    return {target,start}
  }
  if(room&&p.kind==='wing'){
    target.x+=(index-1.5)*(m.w-10)/4
    target.z-=1.26
    return {target,start:target.clone().add(new Vector3(4.2,0,0))}
  }
  if(p.kind==='library'){
    target.x-=m.w/2
    return {target,start:target.clone().add(new Vector3(-12.69,0,0))}
  }
  if(p.kind==='dorm'){
    const count=roomCount(m.w)
    // D01: rooms are addressed explicitly by floor and 1-based room number;
    // callers validate the request and never silently fall back to 104.
    const fi=Math.max(0,Math.min(m.floors.length-1,Math.floor(floorIndex)))
    const ri=Math.max(0,Math.min(count-1,roomIndex??Math.floor((count-1)/2)))
    const spec=roomSpec(m.w,m.d,ri)
    const fy=m.floors[fi].y
    const point=(u:number,v:number,y=1.7)=>new Vector3(p.x+p.cos*u-p.sin*v,fy+y,p.z+p.sin*u+p.cos*v)
    const D=m.d/2,hall=D-2.45
    if(!room)return {target:point(m.entrance,D),start:point(m.entrance,D+3)}
    if(index===0)return {start:point(spec.cx,spec.zB1-.55),target:point(spec.vanityX,spec.mid,1.02)}
    if(index===1)return {start:point(spec.cx+spec.sgn*.55,spec.mid),target:point(spec.partitionX,spec.mid,1.8)}
    return {start:point(spec.cx,hall-.85),target:point(spec.cx,spec.zB1-.05,1.5)}
  }
  if(p.kind==='dining'){
    target.x+=room&&p.number===3?storeCenter(m.w,1):m.entrance
    target.z+=m.d/2-1.2
    return {target,start:target.clone().add(new Vector3(0,0,4))}
  }
  const west=p.kind==='auditorium'
  target.x+=west?-m.w/2:m.entrance
  target.z+=west?hallDoorZ(m.d):m.d/2
  return {target,start:target.clone().add(west?new Vector3(-6,0,0):new Vector3(0,0,4.1))}
}
