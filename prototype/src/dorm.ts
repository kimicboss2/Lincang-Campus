import * as T from 'three'
import {switchback} from './stairs'
import type {Batch} from './materials'
import {Structure,ivory,ink,pane,type Level} from './structure'

// Grey steel bunk frames per the handoff (D06); bedding stays illustrative.
const metal='#9aa3a5',quilt=['#59604c','#454b53','#736557','#53655f']
const rooms=(w:number)=>Math.max(1,Math.floor((w-5)/5.25))
export const roomCount=rooms
export const spanOf=(width:number)=>(width-5)/rooms(width)
export const roomX=(w:number,j:number)=>2.5+(j-(rooms(w)-1)/2)*spanOf(w)

// One room's replaceable layout parameters. Odd-numbered rooms (j even for the
// 1-based room number) have the two WCs on the left (-X) and the wash counter on
// the right; even-numbered rooms mirror the whole wet band (D02).
export type RoomSpec={
  j:number
  sgn:1|-1
  compact:boolean
  span:number
  cx:number
  zB0:number
  zB1:number
  mid:number
  beds:[number,number]
  cabinetZ:number
  cubicles:1|2
  pans:number
  showers:number
  faucets:number
  cabinetLayers:number
  doorsZ:number[]
  partitionX:number
  wcOuterX:number
  panX:number
  vanityX:number
  outerGlassZ:number
  mirror:false
}
export function roomSpec(w:number,d:number,j:number):RoomSpec{
  const span=spanOf(w),D=d/2
  // roof-32 is only 9.4 m deep: keep a marked compact variant instead of
  // squashing the standard two-cubicle wet band into it (D08/D09).
  const compact=D<5.2
  const balconyDepth=compact?.55:.95
  const bathDepth=compact?1.35:2.0
  const zB0=-D+balconyDepth
  const zB1=zB0+bathDepth
  const mid=(zB0+zB1)/2
  const bed1=Math.max(-2.33,zB1+1.27)
  const bed2=bed1+2.66
  const cubicles=compact?1:2
  const sgn:1|-1=j%2===0?1:-1
  const cx=roomX(w,j)
  const doorsZ=cubicles===2?[zB0+.5,zB1-.5]:[mid]
  return {
    j,sgn,compact,span,cx,zB0,zB1,mid,
    beds:[bed1,bed2],
    cabinetZ:bed1+1.33,
    cubicles,pans:cubicles,showers:cubicles,faucets:3,cabinetLayers:5,doorsZ,
    partitionX:cx+sgn*(-1.02),
    wcOuterX:cx+sgn*(-span/2+.1),
    panX:cx+sgn*(-span/2+.42),
    vanityX:cx+sgn*(span/2-.38),
    outerGlassZ:-D+.15,
    mirror:false,
  }
}

function bunk(b:Batch,x:number,z:number,s:number,id:number){
  const box=b.box,a=x-s*.49
  for(const end of [-1,1])for(const side of [-1,1])
    box(x+side*.49,1.34,z+end, .05,2.68,.05,metal)
  for(const y of [.44,1.79]){
    box(x,y,z,1.04,.12,2.04,metal)
    box(x,y+.125,z,.966,.13,1.96,quilt[(id+(y>1?1:0))%4])
    box(x,y+.26,z-.68,.68,.14,.37,'#c6bb9e')
    for(let k=0;k<3;k++)box(x,y+.24+k*.088,z+.65,.81,.088,.52,quilt[(id+2)%4])
  }
  for(const u of [-.99,-.14,.57])box(a,2,z+u,.04,.42,.04,metal)
  box(a,2.22,z-.21,.045,.046,1.61,metal)
  for(const u of [.59,.98])box(a,.99,z+u,.052,1.98,.046,metal)
  for(let i=1;i<=5;i++)box(a,.32*i,z+.785,.055,.04,.39,metal)
  box(a,2.67,z,.04,.04,2.04,metal)
  // Gathered mosquito net, with pleats at the head of each berth.
  for(const y of [1.18,2.33])for(let i=0;i<5;i++){
    box(a-s*.034*(i%2),y,z-.93+i*.047,.045,y>2?.69:1.07,.056,i%2?'#e9e6ec':'#d5d1db')
  }
  for(const y of [1.69,2.61])box(a,y,z,.05,.12,1.84,'#f1eaf4','glass')
}

// Closed glazing at the outer wall and the inner glazed screen that separates
// the window balcony from the wet band. A wide centre opening stays walkable.
function balconyShell(f:Level,spec:RoomSpec,h:number){
  const wall=f.inside.box,outer=f.shell.box
  const {cx,span}=spec
  const tile='#e0e7e3',frame='#e9efec'
  const glassZ=spec.outerGlassZ
  outer(cx,1.91,glassZ,span-.12,2.18,.05,'#86b7c7','glass')
  outer(cx,h-.2,glassZ,span,.4,.16,tile)
  for(let n=-2;n<=2;n++)
    outer(cx+n*(span-.17)/4,1.92,glassZ,.07,2.2,.125,frame)
  for(const y of [.86,2.42,2.98])outer(cx,y,glassZ,span,.074,.115,frame)
  f.wall(cx,glassZ,span,.12)

  const zP=spec.zB0,opening=Math.min(2.6,span-2.4),side=(span-opening)/2
  for(const t of [-1,1]){
    const u=cx+t*(opening/2+side/2)
    outer(u,1.35,zP,side-.06,2.3,.05,'#86b7c7','glass')
    outer(u,2.55,zP,side,.12,.14,frame)
    outer(u,.12,zP,side,.09,.14,frame)
    outer(cx+t*(opening/2),1.35,zP,.08,2.55,.14,frame)
    f.wall(u,zP,side,.1)
  }
  outer(cx,2.55,zP,opening,.16,.14,frame)
  wall(cx,.01,zP-.1,.14,.02,.14,'#7c8985')
}

// The two WCs (left on odd rooms), the long three-faucet wash counter with no
// mirror, and the clothes rail in the balcony. Geometry is in the room-local
// frame: q is measured from the room centre, X(q)=cx+sgn*q mirrors even rooms.
function washBand(f:Level,spec:RoomSpec,h:number){
  const wall=f.inside.box
  const {sgn,zB0,zB1,mid,cubicles,doorsZ}=spec
  const X=(q:number)=>spec.cx+sgn*q
  const tile='#dfe7e2',frame='#e9efec',teal='#527975',counterTop='#f1f0e9'
  const qOuter=-spec.span/2+.1,qPart=-1.02
  // Tiled skin along the outer wall of the wet band.
  wall(X(-spec.span/2+.105),1.45,mid,.02,2.3,zB1-zB0,'#d4dfda')
  // Divider between the two cubicles, running from the outer wall to the screen.
  if(cubicles===2){
    const width=qPart-qOuter
    wall(X((qOuter+qPart)/2),h/2,mid,width,h,.08,tile)
    f.wall(X((qOuter+qPart)/2),mid,width,.08)
  }
  // The partition with two door openings facing the wash counter (one when
  // the building is too shallow, marked compact in roomSpec).
  const doorW=cubicles===2?.68:.8
  const segments:[number,number][]=[]
  let z=zB0
  for(const zc of doorsZ){
    const a=zc-doorW/2
    if(a>z+.01)segments.push([z,a])
    z=zc+doorW/2
  }
  if(z<zB1-.01)segments.push([z,zB1])
  for(const [a,b] of segments){
    wall(X(qPart),h/2,(a+b)/2,.09,h,b-a,tile)
    f.wall(X(qPart),(a+b)/2,.09,b-a)
  }
  for(const [k,zc] of doorsZ.entries()){
    // Visual door frame; openings stay clear for walking (D03).
    for(const t of [-1,1])wall(X(qPart),1.06,zc+t*(doorW/2+.02),.15,2.12,.045,frame)
    wall(X(qPart),2.16,zc,.15,.08,doorW+.08,frame)
    // A sliding door leaf parked over one half of the opening: reads as a door
    // while leaving a clear walk-through half (it is not in the collision set).
    wall(X(qPart+.06),1.11,zc+doorW*.25,.035,2.02,doorW*.5,'#8fb7b8')
    wall(X(qPart+.08),1.1,zc+doorW*.06,.03,.16,.035,ink)
    f.inside.sign(cubicles===1?'卫浴':(k===0?'卫浴一':'卫浴二'),X(qPart+.12),2.4,zc,Math.min(.5,doorW*.75),.16,teal,'#fff',sgn*Math.PI/2)
  }
  // Each cubicle: squat pan, foot pads, shower head/mixer, drain.
  for(const zc of doorsZ){
    const xPan=spec.panX
    wall(xPan,.035,zc,.62,.07,.82,'#e9ece6')
    wall(xPan,.076,zc,.22,.012,.46,'#7d8c84')
    for(const t of [-1,1])wall(xPan+sgn*t*.2,.088,zc,.14,.024,.56,'#c9d4ce')
    f.fixtures.push([xPan,zc,.64,.84])
    const zs=zc+.3
    wall(X(-spec.span/2+.13),1.55,zs,.035,.95,.035,metal)
    wall(X(-spec.span/2+.22),2.06,zs,.22,.035,.035,metal)
    wall(X(-spec.span/2+.32),1.99,zs,.09,.045,.2,metal)
    wall(X(-spec.span/2+.13),1.02,zs,.07,.12,.14,frame)
    wall(X(qPart-.38),.012,zc-.27,.14,.012,.14,'#6f7c78')
    for(const t of [-2,-1,0,1,2])wall(X(qPart-.38),.017,zc-.27+t*.022,.11,.006,.009,'#a7b2ae')
  }
  // Continuous long wash counter along the other side, three basins/faucets.
  const zLen=zB1-zB0-.1
  const xV=spec.vanityX
  wall(xV,.42,mid,.5,.82,zLen,teal)
  wall(xV,.05,mid,.46,.06,zLen,'#3f5657')
  wall(xV,.86,mid,.58,.08,zLen+.06,counterTop)
  // Low tiled splashback only: the handoff requires NO mirror above the counter.
  wall(X(spec.span/2-.11),1.24,mid,.02,.78,zLen,'#d5e0db')
  wall(X(spec.span/2-.11),1.65,mid,.03,.05,zLen+.06,frame)
  const pitch=(zLen-.35)/spec.faucets
  for(let k=0;k<spec.faucets;k++){
    const zf=mid+(k-(spec.faucets-1)/2)*pitch
    wall(xV-.02,.907,zf,.34,.02,.44,'#bfd1cf')
    wall(X(spec.span/2-.2),1.02,zf,.04,.3,.04,ink)
    wall(X(spec.span/2-.33),1.16,zf,.26,.035,.035,ink)
    wall(X(spec.span/2-.46),1.1,zf,.035,.1,.035,ink)
    for(const t of [-1,1])wall(X(spec.span/2-.22),1.04,zf+t*.11,.035,.035,.06,ink)
    wall(xV+.16,.96,zf+.19,.05,.12,.05,k%2?'#eaf1ee':'#e7cf9f','rod')
    wall(xV+.16,1.025,zf+.19,.028,.03,.028,k%2?'#4b7f78':'#6b4f36')
  }
  f.fixtures.push([xV,mid,.64,zLen+.06])

  // Laundry hangs on a rail inside the balcony (beyond the wet band).
  const zRod=spec.zB0-.28,railY=2.57
  wall(spec.cx,2.58,zRod,spec.span*.78,.036,.036,metal)
  const hang=(offset:number,w:number,hh:number,color:string)=>{
    const xx=spec.cx+offset
    wall(xx,railY-hh/2,zRod,w,hh,.034,color)
    for(const t of [-1,1])wall(xx+t*w*.36,railY-.015,zRod,.016,.07,.024,'#d9c79b')
  }
  hang(-spec.span*.24,.5,.76,'#e7e2d3')
  wall(spec.cx-spec.span*.24,railY-.56,zRod+.012,.5,.075,.012,'#9ab5bf')
  hang(-spec.span*.06,.3,.5,'#d6c4b3')
  hang(spec.span*.1,.32,.46,'#f3f0e7')
  hang(spec.span*.25,.28,.9,'#5e7b96')
}

export function dorm(m:Structure){
  const {w,d,rise:h}=m,L=w/2,D=d/2,span=spanOf(w),hall=D-2.45
  switchback(m,-1)
  const count=rooms(w)
  m.entrance=roomX(w,Math.floor((count-1)/2))
  const base=roomSpec(w,d,0)
  const beds=base.beds

  m.floors.forEach((f,i)=>{
    const shell=f.shell.box,inner=f.inside.box
    inner(2.43,-.1,0,w-4.86,.2,d,'#e0dfdb')
    for(const s of [-1,1]){
      shell(s*(L-.1),h/2,0,.2,h,d,ivory)
      f.wall(s*(L-.1),0,.2,d)
      const edge=s*(D-.15)
      if(i||s<0){
        shell(0,.41,edge,w,.82,.19,'#c5cecb')
        if(s>0)shell(0,1.1,edge,w,.067,.13,ink)
        if(s>0)for(let j=-L+.3;j<L;j+=.52)shell(j,.94,edge,.031,.3,.031,ink)
        f.wall(0,edge,w,.2)
      }
      if(s>0)shell(0,h-.34,edge,w,.26,.21,'#acc1bb')
      else shell(-L+2.5,2.11,edge,5,2.58,.18,ivory)
    }
    // Full-depth party walls between rooms and the stairwell.
    for(let j=0;j<count;j++){
      const x=-L+5+j*span
      inner(x,h/2,(hall-D)/2,.15,h,hall+D,ivory)
      f.wall(x,(hall-D)/2,.15,hall+D)
    }
    for(let j=0;j<count;j++){
      const x=roomX(w,j)
      const spec=roomSpec(w,d,j)
      f.doorway(x,hall,span,1.36,h,'#e2e8de')
      f.inside.sign(String((i+1)*100+j+1),x+.95,2.85,hall+.115,.72,.34,'#285d5a')
      // Low screen with upper glazing between the bedroom and the wet band,
      // leaving the 1.56 m centre aisle open.
      for(const s of [-1,1]){
        const length=span/2-.78,u=x+s*(length/2+.78)
        shell(u,.48,spec.zB1,length,.96,.14,ivory)
        shell(u,1.87,spec.zB1,length,1.82,.06,pane,'glass')
        shell(u,h-.43,spec.zB1,length,.86,.16,ivory)
        for(const t of [-1,0,1])shell(u+t*(length-.05)/2,1.87,spec.zB1,.048,1.86,.13,ivory)
        f.wall(u,spec.zB1,length,.14)
        const side=x+s*(span/2-.69)
        for(const v of beds)f.fixtures.push([side,v,1.08,2.09])
        // Wooden cabinet between the two bunks on the same side (D07).
        f.fixtures.push([side,spec.cabinetZ,.84,.6])
      }
      balconyShell(f,spec,h)
      washBand(f,spec,h)
      inner(x,3,0,.19,.075,1.92,'#fff','light')
    }
    f.furnish=b=>{
      for(let j=0;j<count;j++){
        const spec=roomSpec(w,d,j)
        for(const s of [-1,1]){
          const side=spec.cx+s*(spec.span/2-.69)
          for(const v of beds)bunk(b,side,v,s,j+i+(s>0?1:0)+(v>0?2:0))
          // Five-layer timber cabinet, doors only on the aisle-facing side and
          // each door about half the cabinet front width (D07).
          const zc=spec.cabinetZ,face=side-s*.415
          b.box(side,1.02,zc,.82,2.04,.56,'#9d7651')
          for(let k=0;k<=5;k++)b.box(face,.02+k*.4,zc,.022,.014,.56,'#6d5339')
          for(let k=0;k<5;k++){
            b.box(face,.22+k*.4,zc-.14,.024,.34,.26,k%2?'#b5895e':'#ad7f55')
            b.box(face-s*.014,.22+k*.4,zc-.04,.012,.04,.04,'#4f3a29','rod')
          }
        }
      }
    }
  })
  m.roof.box(0,5*h+.15,0,w,.22,d,'#56676d')
  m.roof.sign(m.p.label!,0,5*h-.42,D,4.6,.72,'#23575b')
}
