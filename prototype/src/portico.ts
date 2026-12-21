import {outsideRails} from './stairs'
import * as T from 'three'
import type {Part} from './scenario'
import {Batch,surface} from './materials'

export const hasPortico=(p:Part)=>p.kind==='technology'||p.kind==='administration'
const inset=2.7
const steps=8,tread=.36,riser=.128
const run=steps*tread
export function entranceHeight(p:Part,x:number,z:number){
  const depth=x+p.size_m[0]/2
  if(p.kind!=='administration'||Math.abs(z)>p.size_m[1]/2||depth< -run||depth>inset)return undefined
  if(Math.abs(z)>p.size_m[1]/2-.39&&depth<.54)return null
  return .09+Math.min(steps,Math.floor((depth+run)/tread)+1)*riser
}
function frame(p:Part){
  const [w,d]=p.size_m
  const side=p.kind==='technology'?1:-1
  return {side,w,d,end:side*w/2,columns:Array.from({length:5},(_,i)=>(i/4-.5)*(d-.64))}
}
export function porticoBlocks(p:Part,x:number,z:number,pad:number){
  const {side,w,d,columns}=frame(p)
  const depth=w/2-x*side
  if(Math.abs(z)>d/2+pad||depth< -pad||depth>w+pad)return false
  return depth>=inset-pad||Math.abs(depth-.31)<.31+pad&&columns.some(v=>Math.abs(z-v)<.31+pad)
}

// Carve only the ground-floor end bay. The outside column faces stay on the traced line.
export function portico(p:Part,parent:T.Group,register:(o:T.Mesh)=>void){
  const b=new Batch(parent),box=b.box
  const {side,w,d,end,columns}=frame(p)
  const back=end-side*inset,wall=end-side*4.2,ivory='#f1efe7',steel='#37464e'
  if(side<0){
    box(-side*2.1,1.8,0,w-4.2,3.6,d,'#667782')
    box(-side*2.1,.7,0,w-4.2,1.4,d,ivory)
  }
  box(wall,1.78,0,.08,3.56,d,side<0?'#699bb3':'#40535b')
  box(end-2.1*side,3.49,0,4.2,.22,d,ivory)
  b.group.add(surface('stone',end-2.1*side,.115,0,4.2,d))
  const breadth=.62
  const base=side<0?.09+steps*riser:.115
  if(side<0){
    // All eight treads lie outside the west facade. Only the level landing
    // continues underneath the colonnade, flush with the door thresholds.
    box(end+inset/2,base/2,0,inset,base,d,'#c9c6bd')
    b.group.add(surface('stone',end+inset/2,base+.004,0,inset,d))
    outsideRails(b,end-run,0,d,steps,tread,riser,base)
    for(let j=0;j<steps;j++){
      const front=end-run+j*tread
      const top=.09+(j+1)*riser
      box(front+tread/2,top/2,0,tread,top,d,'#b4b2ab')
      box(front+.064,top+.004,0,.042,.009,d-.35,j===0||j===steps-1?'#ffcc61':'#665f52')
      box(front+.014,top-.012,0,.032,.024,d,'#eeebe0')
    }
  }
  for(const v of columns){
    box(end-side*.31,1.8,v,.62,3.6,breadth,ivory)
    box(end-side*.31,base+.22,v,.65,.44,breadth+.04,'#888887')
    box(back,1.8,v,.13,3.6,.14,steel)
  }
  for(const s of [-1,1])box(end-3.45*side,1.76,s*(d/2-.1),1.5,3.52,.19,ivory)
  for(let i=0;i<4;i++){
    const z=(columns[i]+columns[i+1])/2,span=columns[i+1]-columns[i]
    const lintel=side<0?3.21:2.68,leaf=lintel-base
    box(back,(3.42+lintel)/2,z,.07,3.42-lintel,span-.11,'#6993a2','glass')
    box(back,lintel,z,.15,.1,span,steel)
    for(const s of [-1,1]){
      const u=z+s*span/4
      box(back,base+leaf/2,u,.076,leaf,span/2-.08,'#72adb4','glass')
      box(back,base+leaf/2,z+s*.047,.13,leaf,.066,steel)
      box(back+side*.15,base+1.1,z+s*.17,.05,.83,.046,'#d5d7d3','rod')
      for(const y of [.72,1.48])box(back+side*.094,base+y,z+s*.17,.14,.045,.044,steel)
      box(back,base+.9,u,.085,.074,span/2-.05,'#b6d0d5')
      box(back,base+.09,u,.11,.13,span/2,'#748989')
    }
    box(end-side*1.48,3.35,z,.35,.055,1.48,'#fff6d5')
  }
  b.finish()
  b.group.traverse(o=>{if(o instanceof T.Mesh)register(o)})
}

// The west elevation is glazed up to the roof. Keep the deck penetrating
// the facade at its original height, with no extra wall across the end bay.
export function westGlass(parent:T.Group,register:(m:T.Mesh)=>void,w:number,d:number,base:number,top:number){
  const b=new Batch(parent),edge=-w/2,h=top-base
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=512
  const c=canvas.getContext('2d')!
  const sky=c.createLinearGradient(0,0,0,512)
  for(const [at,tone] of [[0,'#91c6db'],[.4,'#548aa1'],[.68,'#396979'],[1,'#203d4c']] as const)sky.addColorStop(at,tone)
  c.fillStyle=sky;c.fillRect(0,0,512,512)
  for(let i=0;i<12;i++){
    c.fillStyle=i%3?'#bbe5ea0b':'#08385a19'
    c.fillRect(i*512/12,0,512/12,512)
  }
  for(const x of [115,159,437]){
    c.fillStyle='#e6f9ff14'
    c.beginPath();c.moveTo(x,0);c.lineTo(x+31,0);c.lineTo(x-236,512);c.lineTo(x-267,512);c.fill()
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const glass=new T.MeshPhysicalMaterial({map,roughness:.14,metalness:.1,clearcoat:1,transparent:true,opacity:.82,side:T.DoubleSide})
  const hole=base*3,ceiling=hole+3
  function panel(lower:number,upper:number,left:number,right:number){
    const pane=new T.Mesh(new T.PlaneGeometry(right-left,upper-lower),glass)
    pane.rotation.y=-Math.PI/2
    pane.position.set(edge+.245,(upper+lower)/2,(left+right)/2)
    b.group.add(pane)
  }
  panel(base,hole,-d/2,d/2)
  panel(ceiling,top,-d/2,d/2)
  for(const s of [-1,1])panel(hole,ceiling,Math.min(s*1.65,s*d/2),Math.max(s*1.65,s*d/2))
  for(let i=0;i<=12;i++){
    const v=(d-.64)*(i/12-.5),pier=i%3===0
    for(const [a,z] of Math.abs(v)<1.75?[[base,hole],[ceiling,top]]:[[base,top]]){
      b.box(edge+.155,(a+z)/2,v,pier?.31:.09,z-a,pier?.82:.068,pier?'#ecebe0':'#b2c2c6')
    }
  }
  for(let i=1;i<5;i++)for(const s of [-1,1]){
    const inner=i===3?1.65:0,len=d/2-inner
    b.box(edge+.15,i*base+.17,s*(inner+len/2),.07,.34,len,'#1d3c4e')
  }
  b.finish()
  b.group.traverse(o=>{if(o instanceof T.Mesh)register(o)})
}
