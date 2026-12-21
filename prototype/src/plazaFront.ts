import * as T from 'three'
import type {Part} from './scenario'
import {Batch} from './materials'

// Outside-facing panes only. Keep the glazed walkways and entrances open.
export function plazaFront(p:Part,g:T.Group){
  const [w,d]=p.size_m,admin=p.kind==='administration'
  const bayCount=admin?20:18,bay=(w-.34)/bayCount
  const frame=new Batch(g)
  const glass=new T.MeshStandardMaterial({color:'#6096a5',roughness:.23,metalness:.13})
  glass.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 reflected=inverseTransformDirection(reflect(-normalize(vViewPosition),normalize(vNormal)),viewMatrix);
      float horizon=smoothstep(-.24,.19,reflected.y);
      float streak=sin(reflected.x*20.+reflected.y*12.)*.04;
      diffuseColor.rgb*=mix(vec3(.12,.24,.23),vec3(1.55,1.47,1.64),horizon+streak);
    `)
  }
  const panes=new T.InstancedMesh(new T.PlaneGeometry(),glass,bayCount*5)
  const obj=new T.Object3D()
  let index=0
  for(let floor=admin?1:0;floor<5;floor++){
    const y=3.6*floor+(admin?2.48:2.42)
    const height=admin?1.94:1.91
    for(let j=0;j<bayCount;j++){
      if(admin&&floor===3&&j<3)continue
      const x=(j+.5-bayCount/2)*bay
      obj.position.set(x,y,d/2+.036)
      obj.scale.set(bay-.095,height,1)
      obj.updateMatrix()
      panes.setMatrixAt(index,obj.matrix)
      panes.setColorAt(index++,new T.Color().setScalar(.72+.22*Math.cos(j*17+floor*4)))
      frame.box(x,y+.42,d/2+.067,bay,.045,.095,'#415458')
      frame.box(x,y,d/2+.067,.05,height,.08,'#43565a')
      frame.box(x-bay/2,y,d/2+.067,.093,height,.14,'#364749')
    }
    frame.box(0,y-height/2,d/2+.15,w,.09,.42,'#858983')
    frame.box(0,y+height/2,d/2+.095,w,.08,.24,'#484e50')
  }
  for(const s of [-1,1])frame.box(s*(w/2-.25),9.15,d/2+.15,.56,18.3,.48,'#acaa9f')
  panes.count=index
  g.add(panes)
  frame.finish()
}
