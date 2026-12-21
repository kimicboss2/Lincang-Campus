import {Batch} from './materials'
import type {Group} from 'three'

type Block=(x:number,z:number,w:number,d:number)=>void
// Local X points towards the corridor. Preserve the original gallery deck.
export function office(group:Group,side:number,y:number,center:number,wing:number,block:Block){
  const b=new Batch(group)
  const box=(x:number,h:number,z:number,w:number,a:number,d:number,color:string,solid=false,glass=false)=>{
    b.box(x*side,y+h,center+z,w,a,d,color,glass?'glass':'box')
    if(solid&&y<1)block(x*side,center+z,w,d)
  }
  const cream='#eeebe1',teal='#255c59',steel='#475967'
  for(const s of [-1,1]){
    box(-2.41,2.01,s*3.9,4.6,4.02,.12,cream,true)
    box(-.16,2.01,s*2.32,.12,4.02,3.06,cream,true)
    box(-.16,1.35,s*.79,.18,2.7,.09,teal)
    box(-.09,1.07,s*2.32,.025,.11,3,teal)
    box(-2.4,3.9,s*2.34,.19,.09,2.19,'#fffdf6')
  }
  box(-.16,3.35,0,.12,1.34,1.6,cream)
  box(-.08,3.1,0,.06,.59,2.18,teal)
  b.sign(wing+'栋教师办公室',0,y+3.1,center,2.1,.51,teal,'#fff',side*Math.PI/2)
  box(-4.67,.62,0,.14,1.24,7.8,cream,true)
  box(-4.67,2.31,0,.06,2.14,7.8,'#6090a0',false,true)
  box(-4.67,3.7,0,.14,.64,7.8,cream)
  for(let j=-4;j<=4;j++)box(-4.67,2.31,j*.96,.14,2.14,.048,steel)
  box(-4.67,2.95,0,.13,.052,7.76,cream)
  box(-2.4,3.99,0,1.29,.15,1.29,'#ffffff')
  box(-2.4,3.9,0,1.06,.04,1.06,steel)
  for(let j=-6;j<=6;j++)box(-2.4+j*.07,3.87,0,.045,.04,.87,cream)
  box(-4.23,.58,0,.56,1.16,.55,'#dee4e1',true)
  box(-3.94,.78,0,.05,.38,.45,steel)
  for(const s of [-1,1])box(-3.88,.89,s*.105,.12,.07,.07,s>0?'#468bb4':'#bd4943')
  b.box(-4.23*side,y+1.43,center,.41,.56,.41,'#6399bb','rod')
  // Detailed workstations are batched separately for distance culling.
  const desks=new Batch(group)
  desks.group.name='office-workstations'
  for(const s of [-1,1])for(const t of [-1,1])for(let k=0;k<4;k++){
    const x=-2.41+s*1.78,z=center+t*(.99+k*.79)
    if(y<1)block((x-s*.34)*side,z,1.37,.75)
    const part=(u:number,h:number,v:number,w:number,a:number,d:number,color:string)=>
      desks.box((x-s*u)*side,y+h,z+v,w,a,d,color)
    part(0,.755,0,.68,.066,.777,'#c99864')
    for(const j of [-1,1])part(0,.36,j*.35,.58,.72,.045,'#e3dfd5')
    part(.71,.45,0,.45,.1,.46,steel)
    part(.71,.22,0,.08,.44,.08,'#333a3f')
    part(.93,.73,0,.07,.56,.46,'#334956')
    part(-.16,.9,-.09,.05,.23,.08,steel)
    part(-.16,1.15,-.09,.055,.335,.52,'#1d2730')
    part(-.128,1.15,-.09,.014,.289,.473,k%2?'#618696':'#52748c')
    part(.18,.804,-.09,.16,.027,.41,steel)
    for(let j=0;j<4;j++){
      part(-.08,.93+j*.013,.205+j*.044,.2,.28+j*.026,.04,['#974848','#c3874a','#488879','#345075'][j])
    }
    part(.19,.816,.26,.23,.055,.16,'#fdf5e5')
  }
  desks.finish()
  b.finish()
  return desks.group
}
