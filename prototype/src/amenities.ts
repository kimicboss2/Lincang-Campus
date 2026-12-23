import {contacts} from './paving'
import * as T from 'three'
import {Batch} from './materials'
import {pixel,pitches,campus} from './data'
import type {Part} from './scenario'
import furniture from './amenities.json'

type ModelBatch={pos:number[];normal:number[];indices:number[];copies:[number,number,number,string][]}
type Spot={x:number;z:number;yaw:number}

const steel='#344a4c',paint='#21695d',wood='#b16e40',white='#fff9e8'
type Obstacle=[number,number,number,number]

// All furniture is illustrative. Keep it in the margins of existing paths.
export function amenities(root:T.Group,parts:Part[],hiddenPitches:Set<string>){
  const group=new T.Group(),b=new Batch(group),box=b.box
  root.add(group)
  const stops:Obstacle[]=[]
  const lampSpots:Spot[]=[],benchSpots:Spot[]=[]
  // Place the bevelled Sculta models in batches after all stops and planters
  // have been collected, so each geometry group costs one draw call.
  function placeModel(batches:ModelBatch[],spots:Spot[]){
    if(!spots.length)return
    const q=new T.Quaternion(),p=new T.Vector3(),m=new T.Matrix4(),one=new T.Vector3(1,1,1),local=new T.Vector3(),colour=new T.Color()
    const up=new T.Vector3(0,1,0)
    for(const batch of batches){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(batch.pos,3))
      geo.setAttribute('normal',new T.Float32BufferAttribute(batch.normal,3))
      geo.setIndex(batch.indices)
      const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.62,metalness:.18}),batch.copies.length*spots.length)
      let n=0
      for(const spot of spots){
        q.setFromAxisAngle(up,spot.yaw)
        for(const copy of batch.copies){
          local.set(copy[0],copy[1],copy[2]).applyQuaternion(q)
          p.set(spot.x+local.x,copy[1],spot.z+local.z)
          mesh.setMatrixAt(n,m.compose(p,q,one))
          mesh.setColorAt(n++,colour.set(copy[3]))
        }
      }
      mesh.castShadow=mesh.receiveShadow=true
      mesh.computeBoundingSphere()
      group.add(mesh)
    }
  }
  function bench(x:number,z:number,s:number){
    benchSpots.push({x,z,yaw:s<0?Math.PI:0})
    stops.push([x,z,.72,2.14])
    for(const side of [-1,1]){
      const v=z+side*1.55
      box(x,.32,v,.68,.53,.65,'#afa599')
      box(x,.62,v,.7,.1,.7,'#e6dbbf')
      for(let k=0;k<7;k++){
        const a=x+.2*Math.sin(k*3.8),c=v+.23*Math.cos(k*3.8)
        box(a,.77,c,.33,.42,.33,k%2?'#447045':'#66934c','crown')
        box(a,1,c,.13,.15,.14,k%2?'#edaf48':'#cb5658','crown')
      }
      stops.push([x,v,.72,.72])
    }
  }
  function bin(x:number,z:number){
    box(x,.18,z,1.22,.18,.54,steel)
    for(const s of [-1,1]){
      const u=x+s*.29,color=s<0?'#276f91':'#49655b'
      box(u,.64,z,.54,.83,.52,color)
      box(u,1.08,z,.57,.09,.54,steel)
      box(u,.92,z+.262,.4,.13,.018,'#14232a')
      b.sign(s<0?'可回收物':'其他垃圾',u,.62,z+.266,.48,.14,color)
    }
    stops.push([x,z,1.22,.55])
  }
  function lamp(x:number,z:number){
    lampSpots.push({x,z,yaw:0})
    // The emissive panel stays a Batch light so the night pass keeps it bright.
    box(x,4.98,z,.34,.42,.34,'#fff6d6','light')
    stops.push([x,z,.34,.34])
  }
  for(const p of parts){
    if(!['path-49','path-50','path-51','path-52','path-73','path-78','path-60','path-63'].includes(p.id))continue
    const [w,d]=p.size_m,across=w>d
    for(let i=10;i<Math.max(w,d)-6;i+=24){
      const x=p.x-w/2+(across?i:.66),z=p.z-d/2+(across?.66:i)
      if(parts.some(q=>q!==p&&Math.abs(q.x-x)<q.size_m[0]/2+1&&Math.abs(q.z-z)<q.size_m[1]/2+1))continue
      lamp(x,z)
    }
  }
  for(const s of [-1,1]){
    for(const v of [486,520,555,643]){
      const {x,y}=pixel([(v===643?717.5:718.5)+s*(v===643?15:34),v])
      bench(x,y,s)
    }
  }
  // Four illustrative plaza lamps flank the main walk and give the night view
  // local warm pools; their positions stay clear of the benches above.
  for(const [u,v] of [[666,486],[776,486],[666,555],[776,555]] as const){
    const {x,y}=pixel([u,v])
    lamp(x,y)
  }
  for(const point of [[456,674],[924,673],[693,591],[742,591],[953,347],[656,218],[831,216],[329,390]]){
    const {x,y}=pixel(point)
    bin(x,y)
  }
  for(const [u,v,labels] of [
    [698,661,['↑  科技楼  ·  行政楼','←  运动场','墨香斋  →']],
    [929,678,['↑  墨香斋','←  升旗广场','宿舍区  →']],
    [459,455,['↑  人工湖','←  运动场','教学区  →']],
    [735,254,['↑  校园超市','←  艺体楼','一食堂  →']]
  ] as const){
    const {x,y:z}=pixel([u,v])
    box(x,1.74,z,.14,3.42,.14,steel)
    box(x,.22,z,.56,.35,.51,'#b7b6a8')
    labels.forEach((text,i)=>{
      const y=3.12-i*.55
      box(x,y,z+.13,2.83,.51,.13,paint)
      b.sign(text,x,y,z+.201,2.64,.43,paint,white)
      box(x-1.37,y,z+.201,.078,.51,.03,'#e3b656')
    })
    stops.push([x,z,.55,.54])
  }
  contacts(group,stops.filter(([x,z])=>Math.abs(x-69)<22&&z>3&&z<132))
  b.finish()
  placeModel(furniture.lamp as ModelBatch[],lampSpots)
  placeModel(furniture.bench as ModelBatch[],benchSpots)
  const fields=pitches.filter(p=>!hiddenPitches.has(p.id)).map(p=>{
    const g=new T.Group(),batch=new Batch(g),box=batch.box,posts:Obstacle[]=[]
    root.add(g)
    const {x,y:z}=p.middle!,bounds=new T.Box2().setFromPoints(p.points)
    for(const s of [-1,1]){
      const end=s===1?bounds.max.y:bounds.min.y
      if(p.sport==='basketball'){
        const base=end+s*.44,board=end-s*1.23,rim=board-s*.39
        box(x,.7,base,.46,1.26,.57,paint)
        box(x,1.76,base,.16,3.25,.16,steel)
        batch.rod([x,2.42,base],[x,3.62,board],.119,steel)
        batch.rod([x,3.34,base],[x,3.62,board],.11,steel)
        box(x,3.6,board,1.83,1.07,.06,white)
        for(const t of [-1,1]){
          box(x+t*.296,3.4,board-s*.04,.034,.47,.035,'#ba4828')
          box(x,3.4+t*.22,board-s*.04,.61,.035,.035,'#ba4828')
        }
        box(x,3.17,board-s*.1,.14,.055,.19,'#bc4828')
        const hoop=new T.Mesh(new T.TorusGeometry(.228,.021,6,24),new T.MeshLambertMaterial({color:'#dc4c22'}))
        hoop.position.set(x,3.17,rim);hoop.rotation.x=Math.PI/2;g.add(hoop)
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6
          batch.rod([x+.22*Math.cos(a),3.16,rim+.22*Math.sin(a)],[x+.14*Math.cos(a+.5),2.77,rim+.14*Math.sin(a+.5)],.012,white)
        }
        posts.push([x,base,.46,.57])
      }else{
        const line=end-2.2*s,back=line+s*1.72
        box(x,2.56,line,7.44,.12,.12,white)
        for(const t of [-1,1]){
          const u=x+3.66*t
          box(u,1.34,line,.12,2.44,.12,white)
          batch.rod([u,2.56,line],[u,.12,back],.08,white)
          posts.push([u,line,.12,.12])
        }
        for(let i=-23;i<=23;i++)batch.rod([x+i*.158,2.51,line],[x+i*.158,.12,back],.013,white)
        for(let i=0;i<17;i++)box(x,.12+i*.15,back-i*s*.107,7.32,.012,.012,white)
        posts.push([x,back,7.32,.06])
      }
    }
    batch.finish()
    return {id:p.id,g,posts}
  })
  const touches=(a:Obstacle[],x:number,z:number)=>a.some(([u,v,w,d])=>Math.abs(x-u)<w/2+.32&&Math.abs(z-v)<d/2+.32)
  return {
    filter(ids:Set<string>,visible:boolean){
      group.visible=visible&&ids.has(campus.id)
      for(const field of fields)field.g.visible=visible&&ids.has(field.id)
    },
    blocks:(x:number,z:number)=>group.visible&&touches(stops,x,z)||fields.some(f=>f.g.visible&&touches(f.posts,x,z))
  }
}
