import {stairHeight,straight,progress} from './stairs'
import {hallStepHeight,hallFloor} from './auditorium'
import * as T from 'three'
import type {Part} from './scenario'
import {Batch} from './materials'

export const ivory='#f3f1e9',ink='#374551',pane='#538099',oak='#ae7047'
export const enterable=(p:Part)=>['arts','wing','library','auditorium','dorm','dining'].includes(p.kind)
export const levels=(p:Part)=>p.kind==='dorm'?5:p.kind==='wing'?4:p.kind==='auditorium'||p.kind==='dining'?1:2
type Rect=[number,number,number,number]
type Ramp={area:Rect,low:number,high:number,seating:boolean}
const within=([a,b,w,d]:Rect,x:number,z:number,pad=0)=>Math.abs(a-x)<w/2+pad&&Math.abs(b-z)<d/2+pad
const glass=new T.MeshStandardMaterial({transparent:true,opacity:.15,color:'#93cbdc',depthWrite:false})
export function translucent(group:T.Group,on:boolean){
  group.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    if(on){
      o.userData.normal??=o.material
      o.material=glass
    }else if(o.userData.normal)o.material=o.userData.normal
  })
}

export class Level {
  root=new T.Group()
  shell=new Batch(this.root)
  inside=new Batch(this.root)
  furniture?:Batch
  furnish?:(b:Batch)=>void
  walls:Rect[]=[]
  fixtures:Rect[]=[]
  doors:{x:number,z:number,w:number,west?:boolean,direction?:number}[]=[]
  doorTrim?:T.Group
  private panels?:T.InstancedMesh
  private opened=-1
  constructor(public y:number,parent:T.Group){
    this.root.position.y=y
    parent.add(this.root)
  }
  wall(x:number,z:number,w:number,d:number){this.walls.push([x,z,w,d])}
  /** Split a wall into solid spans and a sliding entrance. */
  doorway(x:number,z:number,w:number,opening:number,height:number,paint=ivory){
    const span=(w-opening)/2
    for(const s of [-1,1]){
      const a=x+s*(opening+span)/2
      this.shell.box(a,height/2,z,span,height,.19,paint)
      this.wall(a,z,span,.19)
      this.shell.box(x+s*opening/2,1.36,z,.12,2.72,.28,ink)
    }
    this.shell.box(x,(height+2.7)/2,z,opening,height-2.7,.19,paint)
    this.doors.push({x,z,w:opening})
  }
  finish(){
    this.shell.finish();this.inside.finish()
    if(this.doors.length){
      this.panels=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:'#397784',transparent:true,opacity:.59,depthWrite:false}),this.doors.length)
      this.shell.group.add(this.panels)
      this.opened=-2;this.slide(Infinity,Infinity)
    }
  }
  slide(x:number,z:number){
    if(!this.panels)return
    // Nearby front/rear doors from adjacent rooms can overlap in reach.
    // Open the closest panel, even when approaching off-centre.
    let index=-1,nearest=Infinity
    this.doors.forEach((d,i)=>{
      const dx=Math.abs(x-d.x),dz=Math.abs(z-d.z)
      if((d.west?dz:dx)>=d.w/2+1.2||(d.west?dx:dz)>=2.6)return
      const distance=dx*dx+dz*dz
      if(distance<nearest){nearest=distance;index=i}
    })
    if(index===this.opened)return
    this.opened=index
    this.doors.forEach((p,i)=>{
      const slide=i===index?p.w:0
      if(i===0&&this.doorTrim)this.doorTrim.position.x=p.west&&slide?-slide:slide*(p.direction??1)
      this.panels!.setMatrixAt(i,p.west
        ?new T.Matrix4().makeScale(.05,2.63,p.w).setPosition(p.x,1.33,p.z-slide)
        :new T.Matrix4().makeScale(p.w,2.63,.05).setPosition(p.x+slide*(p.direction??1),1.33,p.z+.18))
    })
    this.panels.instanceMatrix.needsUpdate=true
    this.panels.computeBoundingSphere()
  }
  detail(on:boolean){
    if(!this.furniture&&on&&this.furnish){
      this.furniture=new Batch(this.root)
      this.furnish(this.furniture)
      this.furniture.finish()
    }
    if(this.furniture)this.furniture.group.visible=on
  }
}
export class Structure {
  floors:Level[]=[]
  roof:Batch
  ramps:Ramp[]=[]
  w:number
  d:number
  layouts:T.Group[]=[]
  entrance=0
  constructor(public p:Part,public parent:T.Group,public rise:number){
    ;[this.w,this.d]=p.size_m
    for(let i=0;i<levels(p);i++)this.floors.push(new Level(i*rise+.14,parent))
    this.roof=new Batch(parent)
  }
  stairs(f:Level,x:number,z:number,width:number,length:number,rise=this.rise,rails=true){
    this.ramps.push({area:[x,z,width,length],low:f.y,high:f.y+rise,seating:!rails})
    straight(f.inside,x,z,width,length,rise,!rails)
  }
  local(x:number,z:number){
    const p=this.p,dx=x-p.x,dz=z-p.z
    return {u:dx*p.cos+dz*p.sin,v:dz*p.cos-dx*p.sin}
  }
  // A landing is reachable only from a tread of comparable height.
  sample(x:number,z:number,y:number){
    const {u,v}=this.local(x,z)
    if(this.p.kind==='auditorium'&&u< -this.w/2){
      const step=hallStepHeight(u,v,this.w,this.d)
      if(step!==undefined)return step!==null&&Math.abs(step-y)<.34?step:null
      if(u< -this.w/2-.35)return undefined
      return null
    }
    if(this.p.kind==="library"&&Math.abs(v)<3.55&&u< -this.w/2&&u> -this.w/2-.43)return y<.4?.14:null
    if(Math.abs(u)>this.w/2+.35||Math.abs(v)>this.d/2+.35)return undefined
    const stair=stairHeight(this,u,v,y)
    if(stair!==undefined)return stair
    let h=-Infinity
    const accept=(a:number)=>{if(Math.abs(a-y)<.34)h=Math.max(h,a)}
    const ramps=this.ramps.filter(r=>within(r.area,u,v))
    for(const r of ramps)if(!r.seating&&Math.abs(u-r.area[0])>r.area[2]/2-.24)return null
    for(const r of ramps)accept(r.low+(r.high-r.low)*progress(v-r.area[1],r.area[3],r.seating))
    for(const f of this.floors){
      if(this.p.kind==='auditorium'){accept(f.y+hallFloor(u,v,this.w,this.d));continue}
      if(this.p.kind==='arts'&&f!==this.floors[0]&&(v> -11||v< -14))continue
      if(!ramps.some(r=>Math.abs(r.high-f.y)<.01||Math.abs(r.low-f.y)<.01))accept(f.y)
    }
    if(!isFinite(h))return null
    for(const f of this.floors){
      if(h+.1<f.y||h>=f.y+this.rise-.1)continue
      if(f.walls.some(r=>within(r,u,v,.26))||f.fixtures.some(r=>within(r,u,v,.13)))return null
    }
    return h
  }
  finish(){
    this.floors.forEach(f=>f.finish());this.roof.finish()
  }
}
