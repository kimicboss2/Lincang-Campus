import * as T from 'three'
import {Batch} from './materials'

type Add=(mesh:T.Mesh)=>void
const V=T.Vector3
export function pavilion(w:number,d:number,add:Add,parent:T.Group){
  const b=new Batch(parent)
  const white='#e7eff4',steel='#2c4557',edge='#76e2e6'
  // Two swept rims with different phases define a gently twisted shell.
  function point(u:number,t:number){
    const bell=Math.cos(u*Math.PI/2)
    return new V(u*w/2,10+bell*(3.1+2*t*Math.sin(4*u))+(1-t*t)*2.7,t*d/2)
  }
  function skin(path:(u:number,t:number)=>T.Vector3,color:string,metalness:number){
    const geo=new T.PlaneGeometry(1,1,64,16)
    const pos=geo.getAttribute('position')
    for(let j=0;j<=16;j++)for(let i=0;i<=64;i++){
      const v=path(i/32-1,j/8-1)
      pos.setXYZ(j*65+i,v.x,v.y,v.z)
    }
    geo.computeVertexNormals()
    add(new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide,metalness,roughness:.32})))
  }
  function ribbon(points:T.Vector3[],radius:number,color:string){
    const path=new T.CatmullRomCurve3(points)
    add(new T.Mesh(new T.TubeGeometry(path,48,radius,8,false),new T.MeshStandardMaterial({color})))
  }
  skin(point,'#c4d3e0',.22)
  const samples=Array.from({length:33},(_,i)=>i/16-1)
  for(const s of [-1,1]){
    skin((u,t)=>new V(u*w/2,(t+1)/2*point(u,s).y,s*(d/2-.42+.32*t)),'#315970',.23)
    skin((u,t)=>new V(s*(w/2-.1),(t+1)/2*point(s,u).y,u*d/2),'#537990',.2)
    ribbon(samples.map(u=>point(u,s)),.46,white)
    ribbon(samples.map(u=>point(s,u)),.44,white)
    for(const h of [.32,.4,.85]){
      ribbon(samples.map(u=>new V(u*w/2,h*point(u,s).y,s*(d/2-.68+.64*h))),h===.4?.09:.18,h===.4?edge:white)
    }
    for(let i=-16;i<=16;i++){
      const u=i/16,x=u*w/2
      b.rod([x,.25,s*(d/2-.69)],[x,point(u,s).y,s*d/2],.105,steel)
    }
    for(const t of [-1,1]){
      const curve=samples.map(v=>{
        const a=(v+1)/2,u=t*(.21+.7*a)
        return new V(u*w/2,1+(point(u,s).y-1)*Math.sin(a*Math.PI/2),s*d/2)
      })
      ribbon(curve,.53,white)
    }
  }
  for(let i=-12;i<=12;i++){
    const u=i/13
    ribbon(samples.map(t=>point(u,t)),.055,white)
  }
  b.box(0,.48,0,w,.96,d,'#93a8b5')
  b.box(0,2.17,d/2-.07,12,3.95,.14,steel)
  for(let i=-3;i<=3;i++)b.box(i*1.58,2.1,d/2+.02,1.49,3.7,.07,'#609496')
  b.sign('综  合  馆',0,5.56,d/2+.32,7,1.34,steel)
  b.finish()
}

export function swans(parent:T.Group){
  const b=new Batch(parent),ink='#191d26'
  for(const s of [-1,1]){
    const bird=new T.Group()
    bird.name='black-swan'
    bird.position.set(s*1.14,.052,10+s*.38)
    bird.rotation.y=s<0?-.24:Math.PI+.34
    parent.add(bird)
    const feathers=new Batch(bird)
    const oval=(x:number,y:number,z:number,w:number,h:number,d:number,c:string,tilt=0)=>
      feathers.box(x,y,z,w,h,d,c,'ball',new T.Quaternion().setFromAxisAngle(new V(0,0,1),tilt))
    oval(0,.14,0,1.02,.46,.52,ink)
    oval(-.45,.21,0,.55,.15,.24,ink,-.25)
    for(const side of [-1,1]){
      oval(-.11,.25,.15*side,.69,.28,.23,'#303543')
      for(let j=0;j<6;j++)oval(-.45+j*.065,.37,.18*side,.24,.076,.096,j%2?'#151d27':'#282e39',-.64+j*.075)
    }
    const neck=new T.CatmullRomCurve3([new V(.29,.22,0),new V(.44,.42,0),new V(.41,.62,0),new V(.32,.91,0),new V(.39,1.055,0),new V(.51,1.09,0)])
    bird.add(new T.Mesh(new T.TubeGeometry(neck,28,.063,10,false),new T.MeshLambertMaterial({color:ink})))
    oval(.35,.31,0,.31,.19,.21,ink,.86)
    oval(.5,1.076,0,.24,.18,.16,ink)
    for(const side of [-1,1])oval(.546,1.107,side*.072,.023,.023,.015,'#ff9737')
    oval(.665,1.039,0,.233,.083,.093,'#ed3829',-.27)
    oval(.732,1.02,0,.029,.068,.079,'#ffede1',-.27)
    feathers.finish()
    for(let i=0;i<3;i++){
      const wave=new T.Mesh(new T.RingGeometry(.74+.21*i,.756+.21*i,48),new T.MeshBasicMaterial({color:'#c6f7ed',transparent:true,opacity:.53-.12*i}))
      wave.rotation.x=-Math.PI/2
      wave.scale.y=.59
      wave.position.y=.003
      bird.add(wave)
    }
    b.box(s*1.14,.041,10+s*.38,1.25,.009,.68,'#254c54','ball')
  }
  b.finish()
}
