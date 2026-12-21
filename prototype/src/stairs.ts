import {Quaternion,Vector3} from 'three'
import type {Batch} from './materials'
import type {Structure} from './structure'

const trim='#324955',timber='#965934',stripe='#f4c566',stone='#c6c6bc'
const front=2.35,turn=-1.45,back=-3.2
const run=front-turn
const bay=(m:Structure)=>m.p.kind==='wing'?3.12:4.86

// One flight, local +Z at the foot unless direction is reversed. Posts
// meet the inclined rail at their own tread, with a continuous stringer.
function flight(b:Batch,x:number,z:number,end:number,w:number,y:number,rise:number,n:number,rails=true){
  const dz=(end-z)/n,dy=rise/n,top=y+rise
  for(let i=0;i<n;i++){
    const h=y+dy*(i+1),v=z+dz*(i+.5)
    b.box(x,h-.12,v,w,.24,Math.abs(dz)+.002,stone)
    b.box(x,h+.003,v-dz*.34,w-.06,.009,.048,i===0||i===n-1?stripe:trim)
  }
  if(!rails)return
  const pitch=new Quaternion().setFromUnitVectors(new Vector3(0,0,1),new Vector3(0,rise,end-z).normalize())
  b.box(x,y+rise/2-.21,(z+end)/2,w,.16,Math.hypot(end-z,rise),'#b6b7ae','box',pitch)
  for(const s of [-1,1]){
    const a=x+s*(w/2-.095)
    for(const h of [.5,1.02])b.rod([a,y+h,z],[a,top+h,end],h===.5?.034:.068,h===.5?trim:timber)
    for(let i=0;i<=n;i+=1){
      const t=(.12+i*(n-.24)/n)/n
      const h=y+rise*t
      b.box(a,h+.51,z+(end-z)*t,.038,1.02,.038,trim)
    }
  }
}

// Keep a separate full-height passage beside the teaching stairs for the
// north gallery. The half landing spans both flights, never the passage.
export function switchback(m:Structure,side:number){
  const w=bay(m),L=m.w/2,a=side*(L-w/2),H=m.rise,half=H/2
  const lane=(w-.64)/2,offset=lane/2+.06
  m.floors.forEach((f,i)=>{
    const b=f.inside,last=i===m.floors.length-1
    const depth=m.d/2
    if(!i)b.box(a,-.11,(front+back)/2,w,.22,front-back,stone)
    b.box(a,-.11,(front+depth)/2,w,.22,depth-front,stone)
    b.box(a,-.11,(back-depth)/2,w,.22,depth+back,stone)
    b.box(a,H/2,back,w,H,.13,'#e0e4df')
    b.box(a-side*(w/2-.055),H/2,(back+front)/2,.11,H,front-back,'#d2dbd8')
    b.box(a,H-.47,front,w,.54,.2,trim)
    b.sign((i+1)+'F   '+(last?'下楼':side>0?'上楼 ↗':'↖ 上楼'),a,H-.47,front+.11,1.62,.38,trim)
    b.box(a,H-.29,front+.55,1.42,.085,.24,'#fff8dd','light')
    if(!i||last){
      const u=a+side*offset*(last?1:-1)
      b.box(u,1.22,front-.08,lane+.22,2.44,.16,'#bfcac6')
      b.sign((i+1)+'F',u,1.65,front+.012,.78,.46,'#206460')
      b.box(u,2.5,front-.08,lane+.12,.12,.18,trim)
    }
    if(last)return
    const n=Math.ceil(half/.174)
    flight(b,a+side*offset,front,turn,lane,0,half,n)
    flight(b,a-side*offset,turn,front,lane,half,half,n)
    b.box(a,half-.12,(turn+back)/2,w-.2,.24,turn-back,stone)
    b.box(a,half+.52,back+.1,w-.2,1.04,.06,'#80a9a2')
    b.sign('↶  '+(i+2)+'F',a,half+1.59,back+.09,1.04,.44,trim)
    b.box(a,half+2.32,back+.13,1.21,.09,.12,'#fff8db','light')
  })
}

export function stairHeight(m:Structure,u:number,v:number,y:number){
  if(m.p.kind!=='wing'&&m.p.kind!=='dorm')return undefined
  const w=bay(m),s=m.p.kind==='wing'?Math.sign(u):-1
  const x=s*u-(m.w/2-w/2)
  if(Math.abs(x)>w/2+.21||v>front||v<back-.24)return undefined
  if(Math.abs(x)>w/2-.49||v<back+.33)return null
  if(v>turn-.18&&Math.abs(x)<.27)return null
  const t=Math.max(0,(v-turn)/run)
  const fraction=.5+(x>0?-1:1)*t/2
  const floor=Math.round((y-m.floors[0].y)/m.rise-fraction)
  const h=m.floors[0].y+(floor+fraction)*m.rise
  return floor>=0&&floor<m.floors.length-1&&Math.abs(h-y)<.28?h:null
}

// Library and arena have longer wells. Split the climb at a level rest.
export function straight(b:Batch,x:number,z:number,w:number,length:number,rise:number,seating:boolean){
  const start=z+length/2
  if(seating){
    for(let j=0;j<14;j++)flight(b,x,start-j,start-j-1,w,j*.46,.46,3,false)
    return
  }
  const n=Math.ceil(rise/.348)
  flight(b,x,start,z+.67,w,0,rise/2,n)
  flight(b,x,z-.67,z-length/2,w,rise/2,rise/2,n)
  b.box(x,rise/2-.12,z,w,.24,1.34,stone)
  for(const s of [-1,1]){
    const a=x+s*(w/2-.065)
    b.box(a,rise/2+.5,z,.05,1,1.34,'#83a3aa','glass')
    b.box(a,rise/2+1.02,z,.067,.067,1.34,timber)
  }
}
export function progress(v:number,length:number,seating:boolean){
  if(seating)return .5-v/length
  return .5-Math.sign(v)*Math.max(0,Math.abs(v)-.67)/(length-1.34)
}

export function outsideRails(b:Batch,x:number,z:number,width:number,n:number,tread:number,rise:number,top:number){
  const bottom=top-(n-1)*rise
  for(const s of [-1,1]){
    const v=z+s*(width/2-.135)
    for(const h of [.53,.96]){
      b.rod([x+tread*.5,bottom+h,v],[x+(n-.5)*tread,top+h,v],.055,trim)
      b.rod([x+(n-.5)*tread,top+h,v],[x+n*tread+.36,top+h,v],.055,trim)
    }
    for(let j=0;j<n;j++){
      b.box(x+tread*(j+.5),bottom+rise*j+.48,v,.042,.96,.042,trim,'rod')
    }
    b.box(x+n*tread+.36,top+.48,v,.043,.96,.043,trim,'rod')
  }
}
