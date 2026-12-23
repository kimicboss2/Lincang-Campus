import * as T from 'three'
import type {Part} from './scenario'
import {Batch} from './materials'

// Outside-facing panes only. Keep the glazed walkways and entrances open.
export function plazaFront(p:Part,g:T.Group){
  const [w,d]=p.size_m,admin=p.kind==='administration'
  const bayCount=admin?20:18,bay=(w-.34)/bayCount
  const frame=new Batch(g)
  const face=d/2
  // The administration front carries deep pale spandrels; the technology
  // front is a thin stone skin. Trim meets each at its own projection.
  const stone='#cfcac0',lime='#e6e1d4',steel='#3a4a4e',reveal='#4d5556'
  // The ground-floor colonnade occupies the inner end bay of each block.
  const porticoSide=admin?-1:1,porticoEdge=porticoSide*w/2
  const wallW=w-4.2,wallCx=porticoEdge+porticoSide*wallW/2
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
  for(let floor=0;floor<5;floor++){
    const y=3.6*floor+(admin?2.48:2.42)
    const height=admin?1.94:1.91
    const ground=floor===0
    // The administration ground floor keeps its west end bay open as the colonnade.
    const skip=admin&&ground?2:0
    for(let j=0;j<bayCount;j++){
      if(admin&&floor===3&&j<3)continue
      if(j<skip)continue
      const x=(j+.5-bayCount/2)*bay
      obj.position.set(x,y,face+.036)
      obj.scale.set(bay-.095,height,1)
      obj.updateMatrix()
      panes.setMatrixAt(index,obj.matrix)
      panes.setColorAt(index++,new T.Color().setScalar(.72+.22*Math.cos(j*17+floor*4)))
      // Opening trim: two intermediate glazing bars split each bay into four
      // lights; a slim vent rail sits above the lower sash.
      for(const s of [-1,1])frame.box(x+s*bay*.25,y,face+.072,.04,height,.085,steel)
      frame.box(x,y+.42,face+.067,bay,.045,.095,'#415458')
      frame.box(x,y,face+.067,.05,height,.08,'#43565a')
      frame.box(x-bay/2,y,face+.067,.093,height,.14,'#364749')
      frame.box(x-bay/2+.062,y,face+.072,.018,height,.07,'#5d6c6e')
      frame.box(x,y-height*.26,face+.071,bay-.10,.028,.075,'#3d4f52')
    }
    const bandW=admin&&ground?wallW:w,bandX=admin&&ground?wallCx:0
    const yBot=y-height/2,yTop=y+height/2
    frame.box(bandX,yBot,face+.15,bandW,.09,.42,'#858983')
    frame.box(bandX,yTop,face+.095,bandW,.08,.24,'#484e50')
    // Stone sill nose and drip, plus a light head hood with a shadow reveal.
    frame.box(bandX,yBot+.062,face+.17,bandW-.02,.034,.45,lime)
    frame.box(bandX,yBot-.050,face+.353,bandW-.02,.02,.035,reveal)
    if(!(admin&&floor===4)){
      frame.box(bandX,yTop+.070,face+.11,bandW-.02,.058,.36,lime)
      frame.box(bandX,yTop+.037,face+.265,bandW-.02,.012,.03,reveal)
    }
  }
  // Ground-floor stone dado with a dark scour course, cap and vertical joints.
  frame.box(wallCx,.74,face-.06,wallW,1.48,.34,stone)
  frame.box(wallCx,.06,face-.02,wallW,.12,.42,'#8c908d')
  frame.box(wallCx,1.475,face,wallW+.04,.08,.46,lime)
  frame.box(wallCx,.22,face+.112,wallW,.012,.02,'#7c7f7b')
  // Close the short return between the open colonnade and the first ground pane.
  if(admin){
    const firstPane=(2+.5-bayCount/2)*bay-(bay-.095)/2
    const fillW=firstPane-porticoEdge
    if(fillW>.1){
      frame.box(porticoEdge+fillW/2,2.48,face-.14,fillW,1.96,.36,'#ded9cc')
      frame.box(porticoEdge+fillW/2,1.45,face+.02,fillW+.04,.06,.44,lime)
      frame.box(porticoEdge+fillW/2,3.49,face,fillW+.04,.06,.36,'#8a8e8c')
    }
  }
  for(let j=0;j<=Math.floor(wallW/bay);j++){
    const x=wallCx-wallW/2+j*bay
    if(x<wallCx-wallW/2+.2||x>wallCx+wallW/2-.2)continue
    frame.box(x,.78,face+.112,.018,1.30,.02,'#878984')
  }
  // Corner piers: additive stone face, base and capital mouldings.
  for(const s of [-1,1]){
    const px=s*(w/2-.25),pz=face+(admin?.44:.17)
    frame.box(px,9.02,pz,.70,17.96,.16,lime)
    frame.box(px,.36,pz+.06,.86,.62,.30,stone)
    frame.box(px,.70,pz+.06,.80,.06,.34,lime)
    frame.box(px,17.72,pz+.02,.82,.20,.22,stone)
    for(const q of [-1,1])frame.box(px+q*.285,9.02,pz+.085,.032,17.5,.03,'#8b8f8c')
  }
  // Rainwater pipes on the technology corner piers, with hoppers and brackets.
  if(!admin)for(const s of [-1,1]){
    const x=s*(w/2-.80),z=face+.125
    frame.rod([x,.18,z],[x,17.80,z],.085,'#869090')
    frame.box(x,17.82,z,.24,.20,.17,'#778281')
    frame.box(x,.14,z,.17,.28,.20,'#7c8686')
    for(let f=0;f<5;f++)frame.box(x,.92+f*3.6,z,.16,.055,.15,'#5b6463')
  }
  if(!admin){
    // Stepped stone cornice and drip under the flat roof edge.
    frame.box(0,17.895,face+.10,w+.10,.06,.36,stone)
    frame.box(0,17.855,face+.285,w+.06,.02,.045,reveal)
    frame.box(0,17.975,face+.18,w+.24,.11,.60,lime)
    frame.box(0,18.045,face+.13,w+.14,.05,.74,'#d7d3c7')
  }else{
    // Corbels and a drip string under the deep administration roof overhang.
    for(let j=0;j<bayCount;j++){
      const x=(j+.5-bayCount/2)*bay
      frame.box(x,17.28,face+.60,.14,.26,.56,'#dedacf')
      frame.box(x,17.52,face+.66,.20,.14,.80,'#d8d4c8')
    }
    frame.box(0,17.555,face+.71,w-.3,.055,.12,lime)
    frame.box(0,17.505,face+.63,w-.5,.035,.045,'#565f61')
  }
  // Entrance canopy turning round the colonnade corner onto the south face,
  // with fascia, gutter lip, soffit lights and two slender posts.
  const edge=porticoSide*w/2,span=6.4,depth=1.7,cx=edge-porticoSide*span/2
  frame.box(cx,3.51,face+depth/2,span,.18,depth,'#eeece3')
  frame.box(cx,3.415,face+depth/2+.02,span+.04,.06,.10,'#c9c5b9')
  frame.box(cx,3.625,face+depth,span+.10,.055,.16,'#b9b6ab')
  frame.box(cx,3.635,face+depth+.09,span+.02,.03,.03,'#6c7272')
  frame.box(edge-porticoSide*(span+.03),3.50,face+depth/2,.12,.22,depth+.06,'#e4e1d7')
  for(const u of [.55,5.85]){
    const x=cx-span/2+u
    frame.box(x,1.705,face+depth-.20,.11,3.41,.11,'#c9c5b8')
    frame.box(x,.07,face+depth-.20,.24,.14,.24,'#3f4a4d')
    frame.box(x,3.36,face+depth-.20,.22,.07,.22,'#39464a')
  }
  for(const u of [-2.1,0,2.1])frame.box(cx+u,3.405,face+.85,.62,.022,.10,'#fff2d2','light')
  // Low stone threshold under the canopy; it is visual only and leaves the
  // collision footprint and walk surface unchanged.
  frame.box(cx,.03,face+depth/2,span,.03,depth,stone)
  panes.count=index
  g.add(panes)
  frame.finish()
}
