import {Group,Quaternion,Vector2,Vector3} from 'three'
import {Batch} from './materials'
import type {Part} from './scenario'

// Clip the illustrative masonry and railings at the two existing gatehouses.
export function wallRuns(ring:Vector2[],parts:Part[]){
  const gates=parts.filter(p=>p.kind.endsWith('Gate'))
  const runs:[Vector2,Vector2][]=[]
  ring.forEach((a,i)=>{
    const b=ring[(i+1)%ring.length],dir=b.clone().sub(a)
    const len=dir.length()
    if(!len)return
    dir.normalize()
    const gaps=[]
    for(const gate of gates){
      const delta=new Vector2(...gate.uv).sub(a)
      const mid=delta.dot(dir),half=gate.size_m[0]/2
      if(Math.abs(delta.cross(dir))<16&&mid>=0&&mid<=len)gaps.push([mid-half,mid+half])
    }
    let start=0
    for(const [end,next] of [...gaps.sort((a,b)=>a[0]-b[0]),[len,len]]){
      if(end>start)runs.push([a.clone().addScaledVector(dir,start),a.clone().addScaledVector(dir,end)])
      start=Math.max(start,next)
    }
  })
  return runs
}

export function perimeter(root:Group,ring:Vector2[],parts:Part[]){
  const batch=new Batch(root)
  const posts=new Set<string>()
  for(const [a,b] of wallRuns(ring,parts)){
    const v=b.clone().sub(a),length=v.length(),n=Math.ceil(length/4.6)
    const rotation=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),-Math.atan2(v.y,v.x))
    function box(t:number,y:number,w:number,h:number,d:number,color:string){
      batch.box(a.x+t*v.x,y,a.y+t*v.y,w,h,d,color,'box',rotation)
    }
    box(.5,.62,length,1.24,.28,'#bdaea0')
    box(.5,.14,length,.28,.36,'#746f69')
    box(.5,1.26,length,.09,.36,'#ebe6d7')
    for(const y of [1.42,2.08])box(.5,y,length,.052,.07,'#34474a')
    for(let j=0;j<=n;j++){
      const t=j/n,key=a.clone().lerp(b,t).toArray().join(',')
      if(!posts.has(key)){
        posts.add(key)
        box(t,1.13,.42,2.26,.42,'#ded6c7')
        box(t,2.28,.51,.12,.51,'#726e68')
      }
      if(j<n)for(let k=1;k<16;k++)box((j+k/16)/n,1.73,.036,.86,.036,'#34474a')
    }
  }
  batch.finish()
  return batch.group
}
