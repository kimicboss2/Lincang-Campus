import {plazaFront} from './plazaFront'
import {amenities} from './amenities'
import {swans,pavilion} from './lakeside'
import {terrace,terraceHeight} from './terrace'
import {junction} from './junction'
import {hasPortico,portico,porticoBlocks,westGlass,entranceHeight} from './portico'
import {explore} from './explore'
import {tower,towerFloor,deck} from './tower'
import {northFloor,technology,walkway} from './north'
import {Batch} from './materials'
import {grounds,paving} from './outdoor'
import {translucent} from './structure'
import * as T from 'three'
import plan from '../campus-layout.inferred.json'
import {contains,grove,pavedSquare,trace,tracedBlock} from './details'
import {perimeter} from './perimeter'
import {get,pixel,campus} from './data'
import {buildGate,gateBlocks} from './gate'
import {pond as lake} from './pond'

export const referenceOnly=new Set(plan.referenceOnlyPitchIds)
export const angle=T.MathUtils.degToRad(plan.angle_deg)
const c=Math.cos(angle),s=Math.sin(angle)
export const parts=plan.features.map(p=>{
  // Keep north–south dorm rectangles intact, facing their open approach.
  const yaw=p.kind==='westGate'||p.id==='roof-29'?Math.PI/2:p.id==='roof-03'?-Math.PI/2:0
  const [left,top,w,h]=p.rect_px
  const {x:u,y:v}=pixel([left+w/2,top+h/2])
  const size_m=(yaw?[h,w]:[w,h]).map(n=>n*plan.scale)
  return {...p,uv:[u,v],size_m,yaw,x:u*c-v*s,z:u*s+v*c,cos:Math.cos(angle+yaw),sin:Math.sin(angle+yaw)}
})
export type Part=typeof parts[number]
const footprints=new Map(parts.map(p=>[p,trace(p)]))
export const layer=(p:Part)=>(p.kind.endsWith('Gate')||p.kind==='library')?'verified':p.confidence
export const anchor=(p:Part)=>new T.Vector3(p.x,0,p.z)
function inside(p:Part,x:number,z:number,pad:number){
  // Use the same inverse rotation for blocked ground and tree exclusion.
  const u=(x-p.x)*p.cos+(z-p.z)*p.sin
  const v=(z-p.z)*p.cos-(x-p.x)*p.sin
  if(hasPortico(p)&&pad<1)return porticoBlocks(p,u,v,pad)
  if(p.kind.endsWith('Gate')&&pad<1)return gateBlocks(p.kind==='westGate',u,v,pad)
  const footprint=footprints.get(p)
  if(footprint)return contains(footprint,u,v,pad)
  if(p.pier)return Math.hypot(u-p.pier.offset_u_m,v)<p.pier.radius_m+pad
  return Math.abs(u)<p.size_m[0]/2+pad && Math.abs(v)<p.size_m[1]/2+pad
}
export const reserved=(x:number,z:number)=>parts.some(p=>inside(p,x,z,3))

function stadium(w:number,d:number){
  const shape=new T.Shape()
  const r=w/2,h=d/2-r
  shape.absarc(0,h,r,0,Math.PI,false)
  shape.absarc(0,-h,r,Math.PI,2*Math.PI,false)
  return shape
}
export function scenario(scene:T.Scene,pick:T.Object3D[]){
  const root=new T.Group()
  root.rotation.y=-angle
  scene.add(root)
  const interiors=explore()
  const wall=perimeter(root,campus.points,parts)
  const bridge=parts.find(p=>p.kind==="bridge")!
  const street=amenities(root,parts,referenceOnly)
  const plaza=grounds(root,parts)
  const cube=new T.BoxGeometry()
  const solid=new T.MeshLambertMaterial()
  const ghost=new T.MeshLambertMaterial({transparent:true,opacity:.46,depthWrite:false})
  const offices:{wing:number,level:number,center:T.Vector3,desks:T.Group}[]=[]
  const service=new Map<Part,ReturnType<typeof junction>>()
  const objects=parts.map(p=>{
    const g=new T.Group(), [w,d]=p.size_m
    g.position.set(p.uv[0],0,p.uv[1])
    g.rotation.y=-p.yaw
    root.add(g)
    const boxes:{matrix:T.Matrix4,color:T.Color}[]=[]
    function box(x:number,y:number,z:number,a:number,b:number,l:number,color:string){
      boxes.push({matrix:new T.Matrix4().makeScale(a,b,l).setPosition(x,y,z),color:new T.Color(color)})
    }
    function register(m:T.Mesh){
      m.userData.feature=get(p.featureId)
      m.userData.part=p
      pick.push(m)
    }
    function add(m:T.Mesh){register(m);g.add(m)}
    function area(shape:T.Shape,y:number,color:string){
      const m=new T.Mesh(new T.ShapeGeometry(shape,36),new T.MeshBasicMaterial({color}))
      m.rotation.x=-Math.PI/2;m.position.y=y;add(m)
    }
    function outline(y:number,color:string){
      const pts=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([i,j])=>new T.Vector3(i*w/2,y,j*d/2))
      const line=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineDashedMaterial({color,dashSize:3,gapSize:2}))
      line.computeLineDistances();g.add(line)
    }
    const pale='#efece0',glass='#597081'
    const footprint=footprints.get(p)
    if(interiors.build(p,g,register))return {p,g}
    if(footprint)tracedBlock(p,footprint,add,box)
    else switch(p.kind){
      case 'paving':
        pavedSquare(w,d,box)
        break
      case 'grove':
      case 'treeBelt':
        grove(p,add,box)
        break
      case 'eave':
        box(0,18.33,0,w,.78,d,'#cec9b8')
        box(0,18.82,0,w-.3,.24,d-.46,'#eae6d9')
        break
      case 'westRoom':{
        box(0,6,0,w,12,d,'#d5d1c5')
        box(0,12,0,w+.36,.42,d+.36,pale)
        box(0,12.4,0,w,.5,d,'#b1ac9e')
        outline(12.7,'#fff2c7')
        break
      }
      case 'southGate':
      case 'westGate':
        buildGate(p.kind==='westGate',add,box)
        break
      case 'track':
        area(stadium(w,d),.04,'#c97158')
        for(let i=0;i<=6;i++){
          const r=w-i*2,l=d-i*2
          const ring=stadium(r,l)
          ring.holes.push(stadium(r-.32,l-.32))
          area(ring,.069,'#fff2da')
        }
        area(stadium(w-12,d-12),.055,'#81b982')
        break
      case 'pond':{
        lake(p,g)
        swans(g)
        g.traverse(o=>{if(o instanceof T.Mesh&&!o.userData.part)register(o)})
        break
      }
      case 'court':
        paving(p,add)
        break
      case 'path':
        paving(p,add)
        break
      case 'stands':
        terrace(g,w,d)
        g.traverse(o=>{if(o instanceof T.Mesh)register(o)})
        break
      case 'multiHall':{
        pavilion(w,d,add,g)
        g.traverse(o=>{if(o instanceof T.Mesh&&!o.userData.part)register(o)})
        break
      }
      case 'annex':
        box(0,7.5,0,w,15,d,'#e6e2d0')
        box(0,15,0,w-.7,.3,d-.7,'#879094')
        break
      case 'stair':
        // Preserve the outer rectangular return, keeping the central route open.
        for(const sign of [-1,1])for(const end of [-1,1])
          box(sign*(w/2-.36),8.6,end*(d/2-.4),.58,17.2,.7,pale)
        box(0,17.71,0,w,.35,d,'#78878c')
        break
      case 'gallery':{
        const bay=junction(g,w,p.x>0?1:-1)
        service.set(p,bay)
        const row=parts.filter(q=>q.kind==='wing'&&Math.abs(q.x-p.x)<q.size_m[0]/2).sort((a,b)=>a.z-b.z)
        for(let i=1;i<row.length;i++){
          const start=row[i-1].z+row[i-1].size_m[1]/2
          const end=row[i].z-row[i].size_m[1]/2
          const v=(start+end)/2-p.z,length=end-start
          for(let k=0;k<=4;k++){
            const y=.14+k*4.3
            box(0,y-.13,v,w,.26,length,k===4?'#56656a':pale)
            if(k===4)continue
            bay.floor(y,v,length)
            // Assign the middle wing to its southern connection only.
            for(const sign of [-1,1]){
              const wing=row[sign<0?i-1:i].number!
              if(wing>4||(wing===2&&sign>0))continue
              const z=v+sign*(length/2-3.48)/2+sign*3.48
              const desks=bay.addOffice(wing,y,z)
              const center=anchor(p).add(new T.Vector3(-Math.sign(p.x)*2.41,y+1.7,z))
              offices.push({wing,level:k+1,center,desks})
            }
            for(const s of [-1,1]){
              box(s*(w/2-.15),y+.6,v,.17,1.2,length,'#8098a0')
              box(s*(w/2-.15),y+1.2,v,.22,.1,length,pale)
            }
          }
        }
        bay.finish()
        break
      }
      case 'bridge':{
        tower(p,g,add)
        walkway(p,g)
        g.traverse(o=>{if(o instanceof T.Mesh&&!o.userData.part)register(o)})
        break
      }
      case 'technology':{
        portico(p,g,register)
        technology(p,bridge,g)
        plazaFront(p,g)
        g.traverse(o=>{if(o instanceof T.Mesh&&!o.userData.part)register(o)})
        break
      }
      case 'administration':{
        portico(p,g,register)
        plazaFront(p,g)
        westGlass(g,register,w,d,3.6,18)
        const edge=-w/2
        for(let i=1;i<5;i++){
          const y=i*3.6,cut=i===3?8:.32
          box(cut/2,y+1.8,0,w-cut,3.6,d,glass)
          box(cut/2,y+.72,0,w-cut,1.44,d+1,pale)
        }
        const b=new Batch(g)
        b.box(edge+4,deck-.07,0,8,.14,d,'#d7d2c6')
        for(const s of [-1,1]){
          b.box(edge+4,deck+1.73,s*4.2,8,3.46,.3,pale)
          b.box(edge+4,deck+1.73,s*(d/2+4.2)/2,8,3.46,d/2-4.2,glass)
          b.box(edge+4,deck+3.22,s*2.1,5,.08,.24,'#ffefd2','light')
        }
        b.sign('行政楼   ·   四层',edge+7.96,deck+1.98,0,4.8,1.12,'#225856','#fff',-Math.PI/2)
        b.finish()
        b.group.traverse(o=>{if(o instanceof T.Mesh)register(o)})
        const bays=Math.round(w/3)
        for(let i=1;i<=bays;i++){
          const x=(i/bays-.5)*w
          for(const s of [-1,1])box(x,10.8,s*d/2,i%5===0?1.1:.22,14.4,.55,pale)
        }
        const h=18
        box(0,h,0,w+2,.8,d+2,pale)
        box(0,h+.5,0,w-2,.45,d-2,'#747e85')
        const shadow=new T.Mesh(new T.PlaneGeometry(w+5,d+5),new T.MeshBasicMaterial({color:'#24483a',transparent:true,opacity:.19,depthWrite:false}))
        shadow.rotation.x=-Math.PI/2;shadow.position.set(2,.05,2);g.add(shadow)
      }
    }
    if(boxes.length){
      const mesh=new T.InstancedMesh(cube,p.confidence==='placeholder'?ghost:solid,boxes.length)
      boxes.forEach(({matrix,color},i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
      add(mesh)
    }
    return {p,g}
  })
  root.traverse(o=>{
    if(!(o instanceof T.Mesh)||o.material.transparent)return
    o.receiveShadow=true
    o.castShadow=o instanceof T.InstancedMesh||o.geometry.type==='ExtrudeGeometry'
  })
  const towerGroup=objects.find(o=>o.p===bridge)!.g
  // The lake is walkable only up to the actual shore polygon; the player must
  // not cross the bank or use the surrounding rectangle as a shortcut.
  const pondObj=objects.find(o=>o.p.kind==='pond')
  const pondShore=pondObj?.p.shore_px?.map(pair=>{
    const pt=pixel(pair)
    return new T.Vector2(pt.x-pondObj.p.x,pt.y-pondObj.p.z)
  })??[]
  const solids=new Set(['westRoom','domeWing','barber','laundry','administration','multiHall','annex','westGate','southGate','technology','gallery'])
  const barriers=objects.filter(({p})=>solids.has(p.kind)).map(o=>({...o,reach:Math.max(...o.p.size_m)/2+2}))
  const stands=objects.find(o=>o.p.kind==='stands')!
  const tech=objects.find(o=>o.p.kind==='technology')!
  const admin=objects.find(o=>o.p.kind==='administration')!
  let last:T.Group|undefined
  interiors.setAssembly(false)
  return {
    ...interiors,
    offices,
    update(camera:T.PerspectiveCamera,walking:boolean){
      interiors.update(camera,walking)
      for(const o of offices){
        o.desks.visible=camera.position.distanceToSquared(o.center)<45*45&&
          (!walking||Math.abs(camera.position.y-o.center.y)<4.25)
      }
    },
    sample(x:number,z:number,y:number){
      if(plaza.g.visible){
        const h=plaza.platform(x,z)
        if(h!==undefined)return Math.abs(h-y)<.29?h:null
      }
      if(towerGroup.visible){
        const height=towerFloor(bridge,x,z,y)
        if(height!==undefined)return height
      }
      if(y>.5&&towerGroup.visible){
        const h=northFloor(tech.p,bridge,admin.p,x,z,y)
        if(h!==undefined&&(x<bridge.x?tech.g.visible:admin.g.visible))return h
      }
      if(stands.g.visible){
        const p=stands.p
        const h=terraceHeight(p.size_m[0],p.size_m[1],x-p.x,z-p.z)
        if(h!==undefined)return h!==null&&Math.abs(h-y)<.31?h:null
      }
      if(admin.g.visible){
        const h=entranceHeight(admin.p,x-admin.p.x,z-admin.p.z)
        if(h!==undefined)return h!==null&&Math.abs(y-h)<.33?h:null
      }
      // Only snap to gallery decks in the gaps, never override a wing wall.
      const local=interiors.sample(x,z,y)
      if(local!==null&&local!==0)return local
      for(const {p,g} of objects)if(p.kind==='gallery'&&g.visible&&service.get(p)!.onDeck(z-p.z)&&inside(p,x,z,-.49)){
        const floor=.14+4.3*Math.round((y-.14)/4.3)
        if(Math.abs(y-floor)<.24)return floor
      }
      return local
    },
    inspect(p?:Part,level=0,xray=false){
      if(last)translucent(last,false)
      interiors.inspect(p,level,xray)
      last=p&&xray&&!interiors.building(p)?objects.find(o=>o.p===p)?.g:undefined
      if(last)translucent(last,true)
    },
    filter(ids:Set<string>,layers:Set<string>,ref:boolean){
      street.filter(ids,!ref&&layers.has("inferred"))
      wall.visible=!ref&&ids.has(campus.id)&&layers.has('inferred')
      plaza.g.visible=!ref&&ids.has("plaza")&&layers.has("inferred")
      for(const {p,g} of objects)g.visible=!ref&&ids.has(p.featureId)&&layers.has(layer(p))
    },
    blocks:(x:number,z:number,y=0)=>y<1.5&&pondObj!==undefined&&contains(pondShore,x-pondObj.p.x,z-pondObj.p.z,0)||y<2&&(street.blocks(x,z)||plaza.blocks(x,z))||barriers.some(({p,g,reach})=>g.visible&&Math.abs(p.x-x)<=reach&&Math.abs(p.z-z)<=reach&&(
      hasPortico(p)?y<2&&inside(p,x,z,.6):
      p.kind==='gallery'?service.get(p)!.blocks(x-p.x,z-p.z)||service.get(p)!.onDeck(z-p.z)&&inside(p,x,z,.18)&&!inside(p,x,z,-.48):
      inside(p,x,z,.6)))
  }
}
