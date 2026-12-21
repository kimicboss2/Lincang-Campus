import {Batch} from './materials'
import type {Group} from 'three'

const rows=10,sections=8
const run=(w:number)=>(w-1.2)/rows
const aisle=(d:number,z:number)=>Math.abs(z-Math.round(z/(d/sections))*d/sections)<1.16
export function terraceHeight(w:number,d:number,x:number,z:number){
  if(Math.abs(z)>d/2||Math.abs(x)>w/2)return undefined
  const t=(w/2-x)/run(w)
  if(t>=rows)return x< -w/2+.29?null:rows*.4
  if(t<0||Math.abs(z)>d/2-.26)return null
  if(aisle(d,z)&&Math.abs(z-Math.round(z/(d/sections))*d/sections)<.87)return (Math.floor(t*2)+1)*.2
  return t%1>.45?null:(Math.floor(t)+1)*.4
}
export function terrace(g:Group,w:number,d:number){
  const b=new Batch(g),step=run(w),bay=d/sections
  for(let i=0;i<rows;i++){
    const x=w/2-step*(i+.5),y=.4*(i+1)
    b.box(x,(y-.2)/2,0,step,y-.2,d,'#999f9e')
    b.box(x-step/4,y-.1,0,step/2,.2,d,'#c4c5bf')
    for(let j=0;j<sections;j++){
      const z=(j-3.5)*bay
      b.box(x+step/4,y-.1,z,step/2,.2,bay-2.32,'#c4c5bf')
      // Continuous bench boards, with stair aisles between sections.
      for(let k=-2;k<=2;k++){
        const length=(bay-2.32)/5
        b.box(x-.21,y+.15,z+k*length,.4,.3,length-.06,'#91999d')
        b.box(x-.21,y+.33,z+k*length,.46,.075,length-.05,j%2?'#33798c':'#416882')
        b.box(x-.42,y+.51,z+k*length,.054,.34,length-.05,j%2?'#33798c':'#416882')
      }
    }
    for(let j=-4;j<=4;j++)for(const s of [-1,1]){
      const z=j*bay-(Math.abs(j)===4?Math.sign(j)*.58:0)
      b.box(x+s*step/4+.2,y+(s===1?-.195:.005),z,.062,.01,Math.abs(j)===4?1.08:2.22,'#f2c675')
    }
  }
  for(let j=-3;j<=3;j++)for(const s of [-1,1]){
    const z=j*bay+s*1.06
    for(let k=0;k<rows*2;k++){
      const x=w/2-step*(k+.5)/2
      b.box(x,(k+1)*.2+.47,z,.044,.94,.044,'#425661','rod')
    }
    for(const h of [.58,1.14])b.rod([w/2-step/4,h,z],[1.2-w/2+step/4,h+3.8,z],.065,'#415761')
  }
  b.box(-w/2+.6,2,0,1.2,4,d,'#aaaead')
  for(let i=0;i<=100;i++)b.box(-w/2+.1,4.56,d*(i/100-.5),.055,1.12,.055,'#475963')
  for(const y of [4.53,5.1])b.box(-w/2+.1,y,0,.075,.07,d,'#54646c')
  for(const side of [-1,1]){
    const z=side*(d/2-.11)
    for(let i=0;i<rows;i++)b.box(w/2-step*(i+.5),.4*(i+1)+.52,z,.06,1.1,.06,'#48565b')
    b.rod([-w/2+1.2,5.27,z],[w/2,1.27,z],.076,'#48565b')
  }
  b.finish()
}
