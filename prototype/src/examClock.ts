import * as T from 'three'
import type {Batch} from './materials'

// Use the civil day in China regardless of the viewer's time zone.
// June 7 is the model's default first exam day, not an official schedule.
export function examReading(ms:number){
  const date=new Date(ms+8*3600000)
  const year=date.getUTCFullYear()
  const today=Date.UTC(year,date.getUTCMonth(),date.getUTCDate())
  const targetYear=today>Date.UTC(year,5,7)?year+1:year
  const days=(Date.UTC(targetYear,5,7)-today)/86400000
  return {time:date.toISOString().slice(11,19),days,targetYear}
}

const face=new T.PlaneGeometry(3.06,.86)
let material:T.MeshBasicMaterial|undefined
let last=-1,seen=false

export function addClock(b:Batch,x:number,z:number){
  if(!material){
    const canvas=document.createElement('canvas')
    canvas.width=768;canvas.height=216
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    material=new T.MeshBasicMaterial({map,toneMapped:false})
  }
  b.box(x,3.53,z,.12,.94,3.16,'#333638')
  const display=new T.Mesh(face,material)
  display.name='exam-clock'
  display.position.set(x+.065,3.53,z)
  display.rotation.y=Math.PI/2
  display.onBeforeRender=()=>{seen=true}
  b.group.add(display)
}

// The whole campus shares one texture. Don't wake an idle view for a hidden clock.
export function clockDue(){return seen&&last!==Math.floor(Date.now()/1000)}
export function paintClock(){
  seen=false
  const map=material?.map
  const second=Math.floor(Date.now()/1000)
  if(!map||second===last)return
  last=second
  const ctx=(map.image as HTMLCanvasElement).getContext('2d')!
  const {days,time}=examReading(second*1000)
  ctx.fillStyle='#050505';ctx.fillRect(0,0,768,216)
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillStyle='#ff3530'
  ctx.font='bold 74px "PingFang SC","Microsoft YaHei",sans-serif'
  ctx.fillText('距高考还有 '+days+' 天',384,47,728)
  ctx.font='bold 124px monospace'
  ctx.fillText(time,384,152)
  map.needsUpdate=true
}
