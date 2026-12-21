import * as T from 'three'
import {Batch} from './materials'
import {inscription} from './outdoor'
import type {Part} from './scenario'

const turn=2*Math.PI,landing=.46,rise=3.6,base=.14
const axis=new T.Vector3(0,1,0)
const rotation=(a:number)=>new T.Quaternion().setFromAxisAngle(axis,a)
const trim='#f1e9da',metal='#45595c'
export const deck=base+3*rise
export function towerArrival(p:Part){
  const x=p.x+p.pier!.offset_u_m,z=p.z+.46
  return {start:new T.Vector3(x-p.pier!.radius_m-2,1.7,z),target:new T.Vector3(x-2.3,2.62,z)}
}

// Angle starts at the west landing. Pick the nearest turn using previous foot
// height, so crossing the angular seam works in both directions.
export function towerFloor(p:Part,x:number,z:number,y:number){
  const {radius_m:r,offset_u_m:offset}=p.pier!
  const u=x-p.x-offset,v=z-p.z,dist=Math.hypot(u,v)
  const end=-p.size_m[0]/2-offset
  const floor=Math.round((y-base)/rise)
  if(u<0&&Math.abs(v)<.91&&u>=end-2.09&&u<=-r+.62){
    if(floor>=0&&floor<=4&&Math.abs(base+floor*rise-y)<.31)return base+floor*rise
    return null
  }
  if(Math.abs(y-deck)<.31&&Math.abs(v)<.92&&u>=-r&&u<=r+.3)return deck
  if(dist>r+.26)return undefined
  if(dist>r-.47||dist<1.45)return null
  const theta=(Math.atan2(v,-u)+turn)%turn
  // Two full turns below 3F. Two half turns meet opposite sides of the
  // east landing above it, leaving a clear west-east crossing at 4F.
  for(let i=0;i<4;i++){
    const start=i===3?Math.PI:0,end=i<2?turn:start+Math.PI
    if(theta<start||theta>end)continue
    const t=T.MathUtils.clamp((theta-start-landing)/(end-start-2*landing),0,1)
    const h=base+(i+t)*rise
    if(Math.abs(h-y)<.31)return h
  }
  if(u<0&&Math.abs(Math.atan2(v,-u))<landing&&floor>=0&&floor<=4&&Math.abs(base+floor*rise-y)<.31)return base+floor*rise
  return null
}

export function tower(p:Part,g:T.Group,add:(o:T.Mesh)=>void){
  const {offset_u_m:x,radius_m:r,height_m:h}=p.pier!
  const b=new Batch(g),box=b.box,inner=1.14,outer=r-.18
  const red=new T.MeshStandardMaterial({color:'#ae3822',roughness:.42,metalness:.12,side:T.DoubleSide})
  const wall=(y:number,height:number,gap:number)=>{
    const mesh=new T.Mesh(new T.CylinderGeometry(r,r,height,72,1,true,-Math.PI/2+gap,turn-2*gap),red)
    mesh.position.set(x,y+height/2,0)
    add(mesh)
  }
  add(inscription(x,r,h))
  wall(0,deck,.35)
  for(const start of [-Math.PI/2,Math.PI/2]){
    const arc=new T.Mesh(new T.CylinderGeometry(r,r,2.81,40,1,true,start+.35,Math.PI-.7),red)
    arc.position.set(x,deck+1.405,0)
    add(arc)
  }
  wall(deck+2.81,5*rise-deck-2.81,.35)
  box(x,deck-.11,0,2*r,.22,2.35,'#d3cfc5')
  for(const s of [-1,1]){
    box(x,deck+.56,s*1.12,2.8,1.12,.055,'#72acbd','glass')
    box(x,deck+1.12,s*1.12,2.8,.07,.08,metal)
  }
  b.sign('4F   行政楼 →',x,deck+2.54,0,2,.42,'#245761','#fff',-Math.PI/2)
  wall(5*rise,h-5*rise,0)
  box(x,h,0,r*2,.2,r*2,'#922922','rod')
  const west=-p.size_m[0]/2-x
  for(let i=0;i<=4;i++){
    const y=base+i*rise
    box(x+(west-r+.48)/2,y-.09,0,-west-r+.48,.18,2.42,'#c7c2b5')
    for(const s of [-1,1]){
      box(x-r+.19,y+1.39,s*1.22,.32,2.78,.14,metal)
      // Open glass leaves fold against the reveals, clear of the walk line.
      box(x-r+.68,y+1.29,s*1.13,1.09,2.52,.05,'#95c1c7','glass')
      for(const edge of [.17,1.2])box(x-r+edge,y+1.29,s*1.13,.06,2.54,.076,metal)
      box(x-r+1.04,y+1.25,s*1.06,.05,.65,.05,trim,'rod')
      if(i)box(x+(west-r+.24)/2,y+1.38,s*1.17,-west-r+.24,2.76,.13,trim)
    }
    box(x-r+.11,y+3.11,0,.33,.92,2.54,'#bc332b')
    b.sign((i+1)+'F',x-r+.31,y+3.03,0,.99,.5,'#912c25','#ffebbc',Math.PI/2)
    if(!i)b.sign('旋转楼梯',x-r-.075,y+3.03,0,2.13,.54,metal,'#fff',-Math.PI/2)
    box(x-2.34,y+3.29,0,.35,.07,1.2,'#fff8d9','light')
    const steps=i<2?24:21
    // Each wedge consists of concentric bands to keep the stairwell open.
    const step=(a:number,width:number,top:number)=>{
      for(let k=0;k<5;k++){
        const dr=(outer-inner)/5,rho=inner+dr*(k+.5)
        box(x-rho*Math.cos(a),top-.086,rho*Math.sin(a),dr+.032,.17,2*(rho+dr/2)*Math.tan(width/2)+.012,k%2?'#d6cfc1':'#e2ded3','box',rotation(a))
      }
      const tread=Math.abs(width-landing/4)>.001
      if(tread){
        const angle=a-width/2+.018,rho=(outer+inner)/2
        box(x-rho*Math.cos(angle),top+.005,rho*Math.sin(angle),outer-inner-.12,.012,.043,'#69533b','box',rotation(angle))
        const line=(t:number,h:number)=>[x-(outer-.045)*Math.cos(t),h,(outer-.045)*Math.sin(t)]
        const A=line(a-width/2,top+.92)
        b.rod(A,line(a+width/2,top+.92+rise/steps),.061,'#c3a578')
        b.rod(line(a-width/2,top-.04),A,.032,metal)
      }
      if(i===3&&!tread)return
      const post=(angle:number,height:number)=>[x-inner*Math.cos(angle),height,inner*Math.sin(angle)]
      const A=post(a-width/2,top+.98),B=post(a+width/2,top+.98+(tread?rise/steps:0))
      b.rod(post(a-width/2,top-.09),A,.05,metal)
      b.rod(A,B,.084,'#966139')
    }
    if(i===3){
      for(let j=0;j<8;j++)step(Math.PI-landing+(j+.5)*landing/4,landing/4,y)
    }else
    for(let j=0;j<8;j++)step(-landing+(j+.5)*landing/4,landing/4,y)
    if(i===4)continue
    const da=((i<2?turn:Math.PI)-2*landing)/steps
    for(let j=0;j<steps;j++){
      const a=(i===3?Math.PI:0)+landing+(j+.5)*da,top=y+(j+1)*rise/steps
      step(a,da,top)
      if(j%6===3)box(x-(r-.12)*Math.cos(a),top+1.51,(r-.12)*Math.sin(a),.14,.44,.23,'#fff2db','light',rotation(a))
    }
  }
  b.finish()
}
