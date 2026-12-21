import {outsideRails} from './stairs'
import {surface} from './materials'
import {ink,ivory,type Structure} from './structure'

// Local west-wall entrance, lined up with the marked corner in the user's
// south-west view. Stair count and furniture are illustrative only.
const count=5, tread=.34, rise=.16, landing=1.05, halfWidth=2.35
const base=.09+count*rise
export const hallDoorZ=(depth:number)=>depth*.235
export function hallStepHeight(x:number,z:number,w:number,d:number){
  const out=-w/2-x
  if(out<=0||out>landing+count*tread||Math.abs(z-hallDoorZ(d))>halfWidth)return undefined
  if(Math.abs(z-hallDoorZ(d))>halfWidth-.36)return null
  return base-Math.max(0,Math.ceil((out-landing)/tread)-1)*rise
}

// The west door faces east. The stage is to the right (+Z); the seating
// rises northward. Use the same profile for chairs, risers and walking.
const rows=11, pitch=1, tier=.175, front=3.65
const rowZ=(i:number)=>front-i*pitch
export function hallRise(z:number){
  const row=Math.floor((front-z)/pitch+.5)
  return Math.min(rows-1,Math.max(0,row))*tier
}

export function hallFloor(x:number,z:number,w:number,d:number){
  const edge=d/2-2.55
  if(z>=edge&&Math.abs(x)<w/2-3)return .495
  if(z>=edge-.76&&z<edge&&Math.abs(Math.abs(x)-8)<1.05)return z<edge-.38?.16:.32
  return hallRise(z)
}

export function auditorium(m:Structure){
  const f=m.floors[0],{w,d}=m,L=w/2,D=d/2
  const z=hallDoorZ(d),gap=1.32,paint='#d5d1c5'
  const shell=f.shell.box,inner=f.inside.box
  f.y=base;f.root.position.y=base
  const h=12-base
  // Keep the original exterior edges and blue roof in the same frame.
  for(const s of [-1,1]){
    shell(0,h/2,s*(D-.1),w,h,.2,paint)
    f.wall(0,s*(D-.1),w,.2)
    const span=D-s*z-gap,mid=z+s*(gap+span/2)
    shell(-L+.1,h/2,mid,.2,h,span,paint)
    f.wall(-L+.1,mid,.2,span)
    shell(-L-.035,1.36,z+s*gap,.29,2.72,.105,ink)
  }
  shell(L-.1,h/2,0,.2,h,d,paint)
  f.wall(L-.1,0,.2,d)
  shell(-L+.1,(h+2.7)/2,z,.2,h-2.7,gap*2,paint)
  f.doors.push({x:-L+.1,z,w:gap*2,west:true})
  shell(-L-.05,2.73,z,.27,.12,gap*2+.19,ink)
  shell(-L-.065,3.32,z,.16,.96,3.51,'#243d47')
  f.shell.sign('报 告 厅',-L-.16,3.32,z,3.43,.87,'#243d47','#ffe1a0',-Math.PI/2)
  shell(-L-.59,3.94,z,1.42,.15,4.28,'#495962')
  shell(-L-.59,3.85,z,1.32,.055,4.18,ivory)
  inner(0,-base/2,0,w,base,d,paint)
  inner(-L-landing/2,-base/2,z,landing,base,halfWidth*2,'#c5c2b7')
  outsideRails(f.inside,-L-landing-count*tread,z,halfWidth*2,count,tread,rise,0)
  for(let i=0;i<count;i++){
    const edge=-L-landing-(i+1)*tread,y=-i*rise
    inner(edge+tread/2,(y-base)/2,z,tread,base+y,halfWidth*2,'#b4b2ab')
    inner(edge+.07,y+.003,z,.04,.008,halfWidth*2-.36,i===0||i===count-1?'#efbd55':ink)
    inner(edge+.02,y-.012,z,.04,.024,halfWidth*2,'#eeeae1')
  }
  m.roof.box(0,12,0,w+.36,.42,d+.36,ivory)
  m.roof.box(0,12.4,0,w,.5,d,'#739bd7')
  f.inside.group.add(surface('timber',0,.006,0,w-.4,d-.4))
  const stageDepth=2.35,stageWidth=w-6,stageZ=D-stageDepth/2-.2
  inner(0,.23,stageZ,stageWidth,.46,stageDepth,'#835338')
  inner(0,.46,stageZ,stageWidth,.07,stageDepth,'#b9865a')
  f.fixtures.push([0,stageZ-.15,8.64,.88])
  for(const s of [-1,1])for(const j of [0,1]){
    inner(s*8,.16*(j+1)+.003,stageZ-stageDepth/2-.69+j*.38,2.05,.009,.045,'#f0c575')
  }
  inner(0,3.92,D-.28,12.2,5.65,.16,ink)
  inner(0,3.92,D-.39,11.92,5.34,.06,'#f5eddc')
  f.inside.sign('报告厅  ·  布局示意',0,3.92,D-.44,6.3,.85,'transparent','#244757',Math.PI)
  // Keep the entrance and cross aisle level beside the front row.
  inner(0,.91,stageZ-.15,8.5,.85,.76,'#743d29')
  inner(0,1.36,stageZ-.15,8.64,.08,.88,'#ad7951')
  for(const side of [-1,1]){
    inner(side*8,.08,stageZ-stageDepth/2-.38,2.1,.16,.76,'#b27745')
    inner(side*8,.24,stageZ-stageDepth/2-.19,2.1,.16,.38,'#9c663d')
  }
  for(let i=0;i<rows;i++){
    const z=rowZ(i),y=hallRise(z)
    if(i){
      const highEdge=z+pitch/2
      const lowEdge=i===rows-1?-D+.2:z-pitch/2
      const length=highEdge-lowEdge
      inner(0,y/2,highEdge-length/2,w-.4,y,length,'#966446')
      f.inside.group.add(surface('timber',0,y+.006,highEdge-length/2,w-.4,length))
      inner(0,y-.015,highEdge,w-.4,.028,.035,'#e5c090')
    }
    for(const s of [-1,1])f.fixtures.push([s*5.45,z,8.65,.63])
  }
  f.furnish=b=>{
    for(let i=0;i<rows;i++)for(const s of [-1,1])for(let k=0;k<13;k++){
      const x=s*(1.37+k*.68),z=rowZ(i),y=hallRise(z)
      b.box(x,y+.25,z,.41,.5,.27,ink)
      b.box(x,y+.49,z,.58,.14,.55,'#98393c')
      b.box(x,y+.8,z-.27,.58,.78,.13,'#873437')
    }
  }
}
