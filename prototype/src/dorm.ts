import {switchback} from './stairs'
import type {Batch} from './materials'
import {Structure,ivory,ink,pane,type Level} from './structure'

const metal='#d7d0bb',quilt=['#59604c','#454b53','#736557','#53655f']
const rooms=(w:number)=>Math.max(1,Math.floor((w-5)/5.25))
export const spanOf=(width:number)=>(width-5)/rooms(width)
export const roomX=(w:number,j:number)=>2.5+(j-(rooms(w)-1)/2)*spanOf(w)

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

// Looking in from the corridor: -X is the WC and +X is the wash counter.
function balcony(f:Level,x:number,D:number,span:number,h:number){
  const wall=f.inside.box,outer=f.shell.box
  const mid=-D+1.02,glassZ=-D+.15
  const tile='#e0e7e3',frame='#e9efec',teal='#527975'
  outer(x,1.91,glassZ,span-.12,2.18,.05,'#86b7c7','glass')
  outer(x,h-.2,glassZ,span,.4,.16,tile)
  for(let n=-2;n<=2;n++)
    outer(x+n*(span-.17)/4,1.92,glassZ,.07,2.2,.125,frame)
  for(const y of [.86,2.42,2.98])outer(x,y,glassZ,span,.074,.115,frame)
  // The opaque half-wall and return panel screen the toilet from the beds.
  const left=x-span/2+.1,partition=x-1.02
  wall((left+partition)/2,h/2,-D+1.94,partition-left,h,.19,tile)
  for(const t of [-1,1]){
    const z=mid+t*.665
    wall(partition,h/2,z,.105,h,.42,tile)
    f.wall(partition,z,.105,.42)
  }
  wall(partition,2.82,mid,.105,1.16,.91,tile)
  f.inside.sign('卫生间',partition+.063,2.49,mid,.69,.26,teal,'#fff',Math.PI/2)
  // Inward-open door, leaving the central passage clear.
  wall(partition-.45,1.11,mid+.439,.89,2.22,.055,teal)
  wall(partition-.79,1.04,mid+.385,.12,.05,.083,ink)
  f.wall(partition-.45,mid+.439,.89,.055)
  f.fixtures.push([left+.38,mid,.74,.48])
  const wash=x+span/2-.5
  f.fixtures.push([wash,mid,.72,1.51])
  wall(wash,.41,mid,.6,.8,1.46,teal)
  wall(wash,.84,mid,.73,.12,1.53,'#f9f9f5')
  wall(wash+.31,1.63,mid,.048,.91,1.37,'#9dbcc6')
  for(const y of [1.17,2.1])wall(wash+.3,y,mid,.071,.04,1.43,frame)
  for(const side of [-1,1]){
    const z=mid+side*.36
    wall(wash-.045,.907,z,.44,.025,.53,'#94b5bc')
    wall(wash+.21,1.026,z,.04,.245,.04,ink)
    wall(wash+.12,1.144,z,.21,.046,.04,ink)
  }
  wall(x,2.71,mid,1.72,.036,.036,metal)
  for(let k=0;k<3;k++)wall(x-.5+k*.41,2.32,mid,.34,.76,.045,['#678ebe','#faf9ef','#bfcddd'][k])
}

export function dorm(m:Structure){
  const {w,d,rise:h}=m,L=w/2,D=d/2,span=spanOf(w),hall=D-2.45,bal=-D+1.94
  switchback(m,-1)
  const count=rooms(w)
  m.entrance=roomX(w,Math.floor((count-1)/2))
  // The shallowest footprints fit two bunks in tandem but no floor lockers.
  const beds=[Math.max(bal+1.19,-2.33),Math.max(bal+3.45,.33)]
  const lockers=hall-beds[1]>3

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
    // Keep the top stairwell open for the flight from below.
    for(let j=0;j<=count;j++){
      const x=-L+5+j*span
      inner(x,h/2,(bal+hall)/2,.15,h,hall-bal,ivory)
      f.wall(x,(bal+hall)/2,.15,hall-bal)
      inner(x,h/2,-D+1.01,.15,h,1.87,ivory)
      f.wall(x,-D+1.01,.15,1.87)
      for(const s of [-1,1])shell(x,h/2,s*(D-.24),.28,h,.39,ivory)
    }
    for(let j=0;j<count;j++){
      const x=roomX(w,j)
      f.doorway(x,hall,span,1.36,h,'#e2e8de')
      f.inside.sign(String((i+1)*100+j+1),x+.95,2.85,hall+.115,.72,.34,'#285d5a')
      for(const s of [-1,1]){
        const length=span/2-.78,u=x+s*(length/2+.78)
        shell(u,.48,bal,length,.96,.14,ivory)
        shell(u,1.87,bal,length,1.82,.06,pane,'glass')
        shell(u,h-.43,bal,length,.86,.16,ivory)
        for(const t of [-1,0,1])shell(u+t*(length-.05)/2,1.87,bal,.048,1.86,.13,ivory)
        f.wall(u,bal,length,.14)
        const side=x+s*(span/2-.69)
        for(const v of beds)f.fixtures.push([side,v,1.08,2.09])
        if(lockers)f.fixtures.push([side,2.74,.82,1.5])
      }
      shell(x,h-.43,bal,1.56,.86,.16,ivory)
      inner(x,3,0,.19,.075,1.92,'#fff','light')
      balcony(f,x,D,span,h)
    }
    f.furnish=b=>{
      for(let j=0;j<count;j++){
        const left=roomX(w,j)-span/2+.1,v=-D+1.02
        b.box(left+.13,.52,v,.2,.88,.47,ivory)
        b.box(left+.43,.26,v,.59,.42,.43,ivory,'ball')
        b.box(left+.46,.46,v,.56,.08,.42,'#ffffff','ball')
        b.box(left+.46,.49,v,.39,.031,.29,'#89a2ab','ball')
      }
      for(let j=0;j<count;j++)for(const s of [-1,1]){
        const x=roomX(w,j)+s*(span/2-.69)
        for(const v of beds)bunk(b,x,v,s,j+i+(s>0?1:0)+(v>0?2:0))
        if(lockers)for(let k=0;k<4;k++){
          const z=2.17+k*.38
          b.box(x,1,z,.81,2,.369,'#c7ceca')
          b.box(x-s*.42,1,z,.035,.16,.036,ink)
          for(let n=0;n<3;n++)b.box(x-s*.411,1.68+n*.055,z,.014,.017,.22,'#788681')
        }
      }
    }
  })
  m.roof.box(0,5*h+.15,0,w,.22,d,'#56676d')
  m.roof.sign(m.p.label!,0,5*h-.42,D,4.6,.72,'#23575b')
}
