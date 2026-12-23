import {switchback} from './stairs'
import {addClock} from './examClock'
import {className} from './classes'
import {culture,laboratory,subject,subjects,tvCorner} from './roomDetails'
import * as T from 'three'
import {Batch,surface} from './materials'
import {Structure,Level,ivory,ink,oak,pane} from './structure'

// +Z is the corridor. Facing the board (-X), the window side is on the right.
const domeGeometry=new T.SphereGeometry(.18,20,14)
const domeFinish=new T.MeshStandardMaterial({color:'#eeeae3'})
const lensFinish=new T.MeshStandardMaterial({color:'#132331',roughness:.16})
function equipment(b:Batch,c:number,z:number,w:number,d:number,front:number){
  const box=b.box
  tvCorner(b,c,z,d,front)
  // Four-way cassette, recessed return grille and status light.
  box(c,4,z,1.27,.16,1.27,'#f6f6f1')
  box(c,3.913,z,.76,.022,.76,'#768285')
  for(let i=-7;i<=7;i++)box(c+i*.05,3.89,z,.032,.034,.76,ivory)
  for(const side of [-.51,.51]){
    box(c+side,3.91,z,.078,.025,.87,ink)
    box(c,3.91,z+side,.87,.025,.078,ink)
  }
  box(c+.5,3.91,z+.5,.06,.025,.03,'#37ce90')
  const x=c+w/2-.46,v=z-d/2+.75
  box(x+.17,3.82,v,.51,.12,.19,ivory)
  box(x,3.73,v,.36,.17,.36,ivory,'rod')
  const dome=new T.Mesh(domeGeometry,domeFinish)
  dome.name='classroom-dome'
  dome.position.set(x,3.56,v)
  dome.rotation.y=.65
  const lens=new T.Mesh(domeGeometry,lensFinish)
  lens.scale.set(.34,.62,.62)
  lens.position.set(-.14,-.05,0)
  dome.add(lens)
  b.group.add(dome)
}

function classroom(b:Batch,c:number,z:number,w:number,d:number,id:number,lab:number){
  const box=b.box
  const front=c-w/2+.14
  equipment(b,c,z,w,d,front)
  // Timber sill board and a little classroom life along the window.
  const sill=z-d/2+.17,base=1.0075
  box(c,.985,sill+.025,w-.5,.045,.25,'#c99c6d')
  box(c,.962,sill+.14,w-.5,.025,.028,'#a97c52')
  const px=c-w*.27+(id%3)*.16,bx=c+w*.14-((id>>1)%3)*.2,cx=c+w*.31
  box(px,base+.065,sill+.06,.14,.13,.14,'#b97452')
  for(const [dx,dy,dz] of [[0,.2,0],[-.055,.24,.03],[.06,.225,-.03]] as const)
    box(px+dx,base+dy,sill+.06+dz,.16,.15,.14,['#5f8257','#6f9162','#567a50'][id%3],'ball')
  for(let q=0;q<3;q++)box(bx,base+.017+q*.034,sill+.07,.22-q*.02,.03,.16-q*.01,['#7e9db0','#c8b27d','#a96552'][(id+q)%3])
  box(cx,base+.055,sill+.08,.08,.11,.08,'#d5dfe0','rod')
  b.rod([cx,base+.08,sill+.08],[cx-.04,base+.2,sill+.1],.016,['#3b7d7a','#b8624b','#3f5d8a'][id%3])
  b.rod([cx,base+.08,sill+.08],[cx+.045,base+.19,sill+.06],.014,['#b8624b','#3b7d7a','#c89a3c'][(id+1)%3])
  box(front,1.77,z,.1,1.54,4.4,'#194a42')
  box(front+.05,.96,z,.15,.06,4.5,'#969f99')
  addClock(b,front,z)
  b.sign('诚理兼修   勇于开拓',front+.05,2.8,z,4.4,.46,'transparent','#b62021',Math.PI/2)
  box(front,1.86,z+3,.08,1.33,.98,'#73a8bc')
  b.sign('班级信息',front+.05,2.28,z+3,.94,.24,'#3285a5','#fff',Math.PI/2)
  for(let i=0;i<5;i++)box(front+.05,1.46+i*.14,z+3,.01,.06,.8,ivory)
  box(front+1,.51,z,.8,1,1.64,oak)
  box(front+1,1.04,z,.93,.1,1.76,'#75402d')
  box(front+1,1.32,z,.09,.49,.79,ink)
  for(const sign of [-1,1]){
    for(let i=-1;i<=1;i++){
      box(c+i*3.1,3.73,z+sign*d*.23,2.26,.1,.22,'#ffffff','light')
      for(const end of [-1,1])box(c+i*3.1+end*.9,3.98,z+sign*d*.23,.014,.5,.014,ink)
    }
    const v=z+sign*(d/2-.25)
    for(const side of [-1,1]){
      for(let k=0;k<6;k++)box(c+side*(w/2-.18-k*.093),2.29,v,.094,2.6,k%2?.16:.21,k%2?'#b9c9ab':'#d6ddbd')
    }
    box(c,3.28,v,.62,.62,.12,ink,'ball')
    for(let j=0;j<3;j++){
      const a=j*Math.PI*2/3
      b.rod([c,3.28,v-sign*.08],[c+.26*Math.sin(a),3.28+.26*Math.cos(a),v-sign*.08],.084,'#aeb6b0')
    }
  }
  if(lab>=0){
    laboratory(b,c,z,lab)
    b.sign(subjects[lab]+'实验室',c+w/2-.11,2.56,z,3,.6,'#285b62',ivory,-Math.PI/2)
    return
  }
  culture(b,c,z,w,d,id)
  for(let g=0;g<4;g++)for(let j=0;j<2;j++)for(let r=0;r<6;r++){
    const x=c-2.6+r*1.04,a=z+(g-1.5)*1.79+(j-.5)*.64
    box(x,.73,a,.53,.14,.62,['#d6c7a9','#cdbc9c','#dccfb4'][(id+g+j+r)%3])
    box(x,.662,a,.545,.03,.635,'#8d9494')
    box(x,.802,a,.49,.012,.075,'#b5b0a3')
    // Stable per-desk disorder, including after furniture is unloaded.
    let seed=(id*48+g*12+j*6+r+1)*7919
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const stack=6+Math.floor(rand()*10),lean=rand()*.1-.05
    let y=0
    for(let k=0;k<stack;k++){
      const u=x+.09*(rand()-.5)+lean*k/stack,v=a+(j?1:-1)*(.391+rand()*.056)
      const w=.246+rand()*.068,d=.157+rand()*.041,h=.024+rand()*.024
      const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),(rand()-.5)*(k===stack-1?1.16:.64))
      const cover=['#d3a659','#628a87','#ddded0','#5481a0','#af5442'][Math.floor(rand()*5)]
      box(u,y+h*.44,v,w,h*.88,d,'#f1e9d5','box',q)
      box(u,y+h*.94,v,w+.006,h*.12,d+.006,cover,'box',q)
      y+=h
    }
    box(x,.64,a,.42,.18,.55,'#829293')
    for(const s of [-1,1]){
      box(x,.33,a+s*.23,.076,.67,.045,ink)
      box(x+.45,.22,a+s*.18,.04,.44,.045,ink)
    }
    box(x+.45,.45,a,.37,.05,.44,'#ae8060')
    box(x+.65,.67,a,.045,.46,.42,'#bc8b68')
    box(x-.1,.84,a-.06,.26,.075,.19,'#fffdf0')
    box(x-.1,.889,a-.06,.26,.023,.19,['#5683aa','#af5846','#e1bf69','#318c87'][(r+g+j)%4])
  }
}
function windows(f:Level,x:number,z:number,width:number){
  const box=f.shell.box
  box(x,.48,z,width,.96,.18,ivory)
  box(x,2.22,z,width,2.49,.05,pane,'glass')
  box(x,3.82,z,width,.72,.18,ivory)
  for(const y of [1,2.96,3.45])box(x,y,z,width,.09,.18,ink)
  const count=Math.ceil(width/1.23)
  for(let i=0;i<=count;i++){
    const u=x+width*(i/count-.5)
    box(u,2.2,z,.073,2.5,.12,ink)
    box(u,2.2,z+.062,.047,2.5,.024,ivory)
  }
  f.wall(x,z,width,.17)
}
export function teaching(m:Structure){
  const {w,d,rise:h}=m,L=w/2,D=d/2,span=(w-10)/4
  const corridor=D-2.54
  const labs=m.p.number!>=5
  m.entrance=span*.25
  for(const s of [-1,1])switchback(m,s)
  m.floors.forEach((f,i)=>{
    const box=f.shell.box,inner=f.inside.box
    // Continuous south gallery, with a stair well and return passage at each end.
    inner(0,-.11,0,w-6.24,.22,d,'#ddd8cf')
    box(0,-.13,D-.19,w,.14,.38,ivory)
    box(0,h-.36,D-.185,w,.26,.35,ivory)
    if(i){
      box(0,.59,D-.21,w-10,.74,.17,'#d0d3d0')
      box(0,1.1,D-.21,w-10,.07,.12,ink)
      for(let a=-L+5;a<L-5;a+=.64)box(a,.95,D-.21,.035,.35,.045,ink)
      f.wall(0,D-.21,w-10,.17)
    }
    for(const s of [-1,1]){
      const edge=s*(L-.14)
      box(edge,h/2,0,.28,h,d,ivory)
      f.wall(edge,0,.28,d)
      const number=m.p.number!
      const linked=s===(number<=3?1:-1)
      // Leave the return lane of the stair unobstructed at each gallery junction.
      for(const end of [-1,1]){
        const opening=linked&&(end<0?number%3!==0:number%3!==1)
        const width=opening?2.63:4.95
        windows(f,s*(L-width/2),end*(D-.14),width)
      }
      for(const k of [0,1])box(s*(L-.23-4.57*k),h/2,D-.34,.43,h,.65,ivory)
      inner(s*(L-5),h/2,-1.26,.15,h,d-2.52,ivory)
      f.wall(s*(L-5),-1.26,.15,d-2.52)
    }
    for(let j=0;j<4;j++){
      const x=(j-1.5)*span
      if(j>0){
        inner(x-span/2,h/2,-1.28,.14,h,d-2.56,ivory)
        f.wall(x-span/2,-1.28,.14,d-2.56)
      }
      windows(f,x,-D+.1,span)
      // Doors at both ends slide towards the middle window bay.
      for(const side of [-1,1]){
        const door=x+side*(span/2-1.22)
        f.doors.push({x:door,z:corridor,w:1.65,direction:-side})
        for(const s of [-1,1])inner(door+s*.855,1.38,corridor,.08,2.76,.23,ink)
        inner(door,3.49,corridor,2.42,1.57,.2,ivory)
        inner(door+side*1.04,1.36,corridor,.36,2.72,.2,ivory)
        f.wall(door+side*1.04,corridor,.36,.2)
        if(side<0){
          const label=labs?String((i+1)*100+j+1)+subjects[subject(i,j)]:className(m.p.number!,i,j)
          inner(door+.66,3.09,corridor+.135,1.76,.52,.065,ivory)
          f.inside.sign(label,door+.66,3.09,corridor+.18,1.68,.45,'#205952')
        }
      }
      windows(f,x,corridor,span-4.08)
      f.fixtures.push([x-span/2+.36,-D+.96,.68,1.48])
      if(labs){
        for(const sign of [-1,1])for(let r=0;r<4;r++){
          const u=x-2.48+r*1.53,v=-1.26+sign*2.27
          f.fixtures.push([u,v,.85,3.33])
          for(const k of [-1,1])f.fixtures.push([u+.66,v+k*1.03,.43,.43])
        }
      }else for(let g=0;g<4;g++)for(let r=0;r<6;r++)f.fixtures.push([x-2.37+r*1.04,-1.26+(g-1.5)*1.79,.91,1.17])
    }
    for(let j=0;j<=8;j++){
      const u=(j-4)*span/2
      box(u,h/2,D-.32,.44,h,.63,ivory)
      f.wall(u,D-.32,.44,.63)
    }
    f.furnish=b=>{for(let j=0;j<4;j++)classroom(b,(j-1.5)*span,-1.26,span,d-2.56,(m.p.number!-1)*16+i*4+j,labs?subject(i,j):-1)}
  })
  const y=4*h+.14,b=m.roof
  b.box(0,y,0,w,.32,d,ink)
  b.group.add(surface('felt',0,y+.17,0,w,d))
  for(const s of [-1,1]){
    b.box(0,y+.43,s*(D-.11),w,.76,.22,'#4c5156')
    b.box(s*(L-.11),y+.43,0,.22,.76,d,'#4c5156')
    b.box(s*(L-2.4),y+1.4,-1,4.32,2.74,4.62,ivory)
    b.box(s*(L-2.4),y+2.84,-1,4.56,.24,4.9,ink)
    b.box(s*(L-2.4),y+1.3,1.35,1.35,2.32,.12,ink)
  }
  b.sign(m.p.label!,0,y+.44,D+.01,5,.68,'#424c56')
}
