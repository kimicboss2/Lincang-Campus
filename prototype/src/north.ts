import * as T from 'three'
import type {Part} from './scenario'
import {Batch} from './materials'
import {deck} from './tower'

const stone='#f0eee5',steel='#365261',teal='#216561',wood='#bc8054'
const courtX=9,courtZ=3.45,studioX=12,doorX=21
const desks=[13.9,15.6,17.3,19]
const rowZ=[-3.1,-1.1,2.8,4.8]

export function northFloor(tech:Part,bridge:Part,admin:Part,x:number,z:number,y:number){
  const v=z-bridge.z,west=admin.x-admin.size_m[0]/2
  const tx=x-tech.x,tz=z-tech.z,L=tech.size_m[0]/2,D=tech.size_m[1]/2
  if(Math.abs(y-deck)<.31&&x<=west+8&&Math.abs(v)<5&&x>=bridge.x+bridge.pier!.offset_u_m+bridge.pier!.radius_m){
    if(x<west-.22&&Math.abs(v)<bridge.size_m[1]/2-.43)return deck
    if(x<west+7.4&&Math.abs(v)<(x<west+.48?1.04:3.48))return deck
    return null
  }
  if(Math.abs(tx)>L+.02||Math.abs(tz)>D+.02)return undefined
  if(y<.5)return undefined
  const n=Math.round((y-.14)/3.6),h=.14+n*3.6
  if(n<1||n>4||Math.abs(y-h)>.31||Math.abs(tz)>D-.48||tx< -L+.48)return null
  if(tx>L-.52&&Math.abs(v)>.9)return null
  if(Math.abs(tx)<courtX+.38&&Math.abs(tz)<courtZ+.38)return null
  if(n===1&&tx>studioX-.32&&tx<doorX+.32&&Math.abs(tz)<5.96){
    if(tx<studioX+.68||Math.abs(tz)>5.35||(tx>doorX-.36&&Math.abs(v)>.92))return null
    if(desks.some(u=>tx>u-.52&&tx<u+.92)&&rowZ.some(t=>Math.abs(tz-t)<.83))return null
  }
  return h
}


export function technology(p:Part,bridge:Part,g:T.Group){
  const b=new Batch(g),box=b.box,[w,d]=p.size_m,L=w/2,D=d/2,door=bridge.z-p.z
  // Four independent slab strips leave the centre open through the roof.
  for(let floor=0;floor<=5;floor++){
    const y=.14+3.6*floor
    for(const s of [-1,1]){
      const roof=floor===5
      box(s*(L+courtX)/2,y-.12,0,L-courtX,.24,d,roof?'#687480':'#dad8cf')
      box(0,y-.12,s*(D+courtZ)/2,2*courtX,.24,D-courtZ,roof?'#687480':'#dad8cf')
      for(const t of [.52,1.09]){
        box(0,y+t,s*courtZ,courtX*2,t===.52?1:.065,.08,t===.52?'#638791':steel,t===.52?'glass':'box')
        box(s*courtX,y+t,0,.08,t===.52?1:.065,courtZ*2,t===.52?'#638791':steel,t===.52?'glass':'box')
      }
      if(roof)continue
      for(let j=-4;j<=4;j++)box(j*courtX/4,y+.54,s*courtZ,.066,1.09,.066,steel)
      box(0,y+.63,s*(D-.11),w,1.26,.23,stone)
      box(0,y+2.28,s*(D-.11),w,2.04,.14,'#507581','glass')
      box(0,y+3.38,s*(D-.11),w,.44,.25,stone)
      for(let j=-9;j<=9;j++)box(j*(L-.15)/9,y+1.8,s*(D-.1),.24,3.6,.36,stone)
      if(!floor)continue
      const edge=s*D,inner=door+s*1.2
      box(L-.12,y+1.8,(edge+inner)/2,.24,3.6,Math.abs(edge-inner),'#678594')
      box(s*courtX,y+1.8,s*courtZ,.3,3.6,.3,stone)
      box(0,y+3.27,s*5.6,15,.065,.16,'#fff9dc','light')
    }
    if(floor===5)continue
    box(-L+.13,y+1.8,0,.26,3.6,d,steel)
    if(floor){
      box(L-.11,y+3.18,door,.24,.84,2.4,stone)
      b.sign(floor===3?'4F    天桥  ·  行政楼':(floor+1)+'F    旋转楼梯',L-.26,y+3.12,door,2.2,.45,teal,'#fff',-Math.PI/2)
    }
  }
  box(0,.08,0,17.9,.16,6.8,'#77955b')
  for(let i=-2;i<=2;i++)box(i*3.1,.57,0,2.3,1.02,2.38,'#467246','crown')
  const y=3.74
  for(const s of [-1,1]){
    box(16.5,y+1.76,s*5.65,9,3.52,.17,'#dbd6c9')
    const edge=s*5.65,inner=door+s*1.2
    box(doorX,y+1.75,(edge+inner)/2,.19,3.5,Math.abs(edge-inner),stone)
    for(let j=0;j<11;j++)box(12.45+j*.81,y+1.83,s*5.53,.75,2.82,.08,j%2?'#607b88':'#54707d')
  }
  box(doorX,y+3.06,door,.19,.84,2.42,stone)
  b.sign('录 播 室',21.11,y+3.03,door,2.32,.55,teal,'#fff',Math.PI/2)
  box(studioX,y+1.76,0,.2,3.52,11.3,wood)
  box(12.17,y+1.77,.55,.16,2.17,5.8,steel)
  b.sign('临沧一中   ·   录播课堂',12.26,y+1.77,.55,5.47,1.86,'#163c4a','#fff',Math.PI/2)
  for(const x of desks)for(const z of rowZ){
    box(x,y+.77,z,.67,.075,1.35,'#deb88a')
    for(const s of [-1,1])box(x,y+.37,z+s*.54,.53,.74,.05,steel)
    box(x+.55,y+.45,z,.54,.09,.58,teal)
    box(x+.55,y+.22,z,.11,.43,.11,steel)
    box(x+.79,y+.73,z,.06,.56,.58,teal)
    box(x,y+.82,z,.36,.035,.48,stone)
  }
  for(const x of [12.62,20.46]){
    box(x,y+3.12,door,.09,.56,.09,steel)
    box(x,y+2.82,door,.41,.32,.42,'#1b252c','ball')
    box(x+(x<15?.21:-.21),y+2.8,door,.09,.15,.15,'#6486a3','ball')
  }
  for(const z of [-4,-1.75,2.15,4.46])box(16.5,y+3.28,z,6,.085,.29,'#fffbea','light')
  b.finish()
}

export function walkway(p:Part,g:T.Group){
  const b=new Batch(g),box=b.box,[w,d]=p.size_m
  const start=p.pier!.offset_u_m+p.pier!.radius_m-.21,end=w/2,len=end-start,x=(start+end)/2
  box(x,deck-.17,0,len,.34,d,'#d3cfc5')
  box(x,deck+2.94,0,len,.28,d,stone)
  for(const s of [-1,1]){
    const z=s*(d/2-.12)
    box(x,deck+1.39,z,len,2.78,.09,'#659cac','glass')
    for(let i=start;i<end;i+=1.8)box(i,deck+1.4,z,.105,2.8,.19,stone)
    for(const h of [.19,1.02,2.7])box(x,deck+h,z,len,.095,.22,steel)
    box(start,deck+1.4,s*1.96,.22,2.8,1.66,stone)
    box(x,deck+.012,s*1.86,len,.018,.08,wood)
  }
  box(x,deck+2.75,0,len,.06,.22,'#fff7df','light')
  b.sign('行政楼    4F',end-.14,deck+2.54,0,2.48,.44,teal,'#fff',-Math.PI/2)
  b.sign('科技楼    4F',start+.18,deck+2.54,0,2.48,.44,teal,'#fff',Math.PI/2)
  b.finish()
}
