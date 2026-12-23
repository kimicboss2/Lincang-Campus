import * as T from 'three'
import {Batch} from './materials'

// The south face (+Z) greets visitors. Measurements and drapery are illustrative.
export function sage(parent:T.Group,x:number,z:number){
  const g=new T.Group()
  g.name='confucius'
  g.position.set(x,0,z)
  parent.add(g)
  const b=new Batch(g),white='#ede6d6',shade='#beb8aa',edge='#d4caba'
  b.box(0,.16,0,1.54,.31,1.34,'#918980')
  b.box(0,.36,0,1.37,.12,1.16,edge)
  b.box(0,.78,0,1.18,.77,.99,'#aea89d')
  b.box(0,1.2,0,1.37,.13,1.14,white)
  b.box(0,1.3,0,1.21,.1,1.01,edge)
  // Candidate wording from the user's memory: black tablet with yellow
  // characters. Kept replaceable until a photo confirms the inscription.
  b.box(0,.8,0,1.04,.47,.05,'#1b1815')
  b.sign('至 圣 先 师',0,.8,.531,1,.36,'#1b1815','#e6c35a')
  const V=T.Vector3,stone=new T.MeshStandardMaterial({color:white,roughness:.93})
  function oval(u:number,y:number,v:number,w:number,h:number,d:number,tone=white,tilt=0){
    b.box(u,y,v,w,h,d,tone,'ball',new T.Quaternion().setFromAxisAngle(new V(0,0,1),tilt))
  }
  function fold(points:number[][],radius:number){
    const line=new T.CatmullRomCurve3(points.map(a=>new V(...a)))
    g.add(new T.Mesh(new T.TubeGeometry(line,18,radius,7,false),stone))
  }
  const body=new T.LatheGeometry([[.02,1.36],[.53,1.4],[.48,1.62],[.36,2.49],[.4,2.82],[.46,3.16],[.37,3.25],[.16,3.33],[0,3.34]].map(([r,h])=>new T.Vector2(r,h)),64)
  const pos=body.getAttribute('position')
  for(let i=0;i<pos.count;i++){
    const u=pos.getX(i),y=pos.getY(i),v=pos.getZ(i)
    const k=1+.061*Math.cos(16*Math.atan2(v,u))*Math.max(0,2.7-y)
    pos.setXYZ(i,u*k,y,v*k*.71+(y-2.6)*.075)
  }
  body.computeVertexNormals()
  g.add(new T.Mesh(body,stone))
  oval(0,2.52,0,.79,.14,.58,edge)
  oval(0,3.34,.09,.34,.45,.32)
  oval(0,3.61,.18,.475,.59,.49)
  oval(0,3.8,.09,.52,.36,.54,edge)
  oval(0,4.02,.04,.28,.21,.27)
  b.box(0,3.975,.04,.46,.033,.04,shade,'rod',new T.Quaternion().setFromAxisAngle(new V(0,0,1),Math.PI/2))
  oval(0,3.56,.414,.083,.15,.1)
  oval(0,3.26,.387,.325,.55,.175,edge)
  for(const s of [-1,1]){
    oval(s*.229,3.56,.17,.092,.163,.103)
    oval(s*.098,3.61,.403,.095,.019,.028,'#827a70',s*.11)
    oval(s*.1,3.655,.405,.178,.042,.06,shade,-s*.13)
    oval(s*.075,3.47,.423,.21,.065,.095,edge,-s*.38)
    for(let j=1;j<=3;j++)fold([[s*j*.04,3.46,.435],[s*j*.049,3.29,.46-j*.009],[s*j*.02,3.04+j*.022,.46]],.016)
    fold([[s*.19,3.32,.24],[s*.22,3.17,.36],[-s*.18,2.71,.29]],.048)
    oval(s*.449,2.94,.155,.478,.8,.53,white,s*.29)
    oval(s*.353,2.75,.39,.48,.81,.51,white,-s*.37)
    oval(s*.228,2.978,.545,.375,.414,.35,edge,s*.28)
    oval(s*.187,3.012,.557,.347,.394,.34,white,s*.28)
    fold([[s*.58,3.02,.27],[s*.47,2.65,.592],[s*.264,2.98,.69]],.024)
    fold([[s*.51,2.94,.41],[s*.4,2.55,.523],[s*.216,2.87,.605]],.022)
  }
  oval(.065,3.075,.652,.23,.18,.19)
  oval(-.072,3.09,.686,.224,.168,.164)
  for(let j=0;j<4;j++)oval(-.012+j*.031,3.143,.743,.035,.089,.053,white,.4)
  b.finish()
}
