import {office} from './office'
import {Batch} from './materials'
import type {Group} from 'three'

// Mirror the service bay so the stair return lane stays open on both rows.
export function junction(group:Group,width:number,s:number){
  const b=new Batch(group)
  const blocked:number[][]=[]
  const spans:number[][]=[]
  function floor(y:number,v:number,length:number){
    if(y===.14)spans.push([v,length/2])
    const box=(x:number,h:number,z:number,w:number,a:number,d:number,color:string,solid=false)=>{
      b.box(x*s,y+h,v+z,w,a,d,color)
      if(solid&&y<1)blocked.push([x*s,v+z,w/2+.22,d/2+.22])
    }
    const tile='#dce7df',green='#376962'
    const edge=width/2-.54
    for(const t of [-1,1]){
      box(-2.36,2.02,t*3.4,4.6,4.02,.16,tile,true)
      box(-.14,2.02,t*2.14,.16,4.02,2.54,tile,true)
      box(-.045,1.05,t*2.14,.04,.13,2.54,green)
      box(-2.7,2.94,t*3.49,1.58,.54,.04,green)
      b.sign('卫生间',-2.7*s,y+2.94,v+t*3.52,1.52,.49,green,'#fff',t>0?0:Math.PI)
    }
    box(-4.58,2.02,0,.16,4.02,6.64,tile,true)
    box(-.14,3.34,0,.16,1.38,1.74,tile)
    b.sign('卫生间',0,y+3.04,v,1.63,.49,green,'#fff',s*Math.PI/2)
    for(const t of [-2,0,2]){
      box(-3.58,1.05,t,1.85,2.1,1.78,'#96b6af',true)
      box(-2.64,1.1,t,.05,1.96,1.61,green)
      box(-2.59,1.12,t+.58,.05,.1,.1,'#ebdbad')
    }
    box(-.51,.85,2.12,.69,.18,1.89,'#ffffff',true)
    box(-.55,.95,2.12,.39,.035,.72,'#7b999e')
    box(-.24,1.68,2.12,.04,.95,1.46,'#88a9b9')
    box(-.38,1.1,2.12,.06,.32,.06,'#888e8d')
    box(edge-.27,.95,0,.68,1.9,1.88,'#adbdc6',true)
    box(edge-.62,1.18,0,.03,.76,1.72,'#273f48')
    box(edge-.76,.81,0,.32,.08,1.77,'#d6e0e0')
    for(const t of [-.54,0,.54]){
      box(edge-.72,1.39,t,.19,.07,.08,'#c8d9de')
      box(edge-.8,1.33,t,.05,.12,.06,'#c8d9de')
      box(edge-.62,1.63,t,.06,.07,.13,t<0?'#c96d51':'#3695bc')
    }
    b.sign('直饮水',s*(edge-.64),y+1.8,v,1.24,.22,'#176588','#fff',-s*Math.PI/2)
  }
  function addOffice(wing:number,y:number,z:number){
    return office(group,s,y,z,wing,(x,v,w,d)=>blocked.push([x,v,w/2+.18,d/2+.18]))
  }
  return {floor,addOffice,onDeck:(z:number)=>spans.some(([a,h])=>Math.abs(z-a)<=h),finish:()=>b.finish(),blocks:(x:number,z:number)=>blocked.some(([a,c,w,d])=>Math.abs(x-a)<w&&Math.abs(z-c)<d)}
}
