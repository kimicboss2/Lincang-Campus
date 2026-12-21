import * as T from 'three'
import type {Feature} from './data'

// Separate local scene with no georeferencing or metres. Only level count
// has physical meaning. No world transform is shared with the map.
let renderer:T.WebGLRenderer|undefined
let clear:(()=>void)|undefined
export function clearStudy(){ clear?.();clear=undefined }
export function showStudy(host:HTMLElement,f:Feature){
  clearStudy()
  renderer??=new T.WebGLRenderer({alpha:true,antialias:true})
  const gl=renderer
  const canvas=gl.domElement
  host.prepend(canvas)
  canvas.setAttribute('aria-label',f.id==='library'?'墨香斋两层分解示意，拖动旋转':'无坐标的占位锚点，拖动旋转')
  const scene=new T.Scene(), root=new T.Group(), camera=new T.OrthographicCamera(-4,4,2.4,-2.4,.1,100)
  scene.add(root)
  camera.position.set(4,3.3,7);camera.lookAt(0,0,0)
  scene.add(new T.HemisphereLight(0xffffff,0xcaddf1,2.25))
  const key=new T.DirectionalLight(0xfffbe6,2.15)
  key.position.set(-4,6,4);scene.add(key)
  const level=f.id==='library'&&f.p.levels
  const style={
    verified:{color:'#128870',alpha:.95},
    inferred:{color:'#e09135',alpha:.52},
    placeholder:{color:'#8574ab',alpha:.18}
  }[f.p.confidence]
  function mesh(g:T.BufferGeometry,y:number,c=style.color,opacity=style.alpha,wire=true){
    const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,transparent:opacity<1,opacity,roughness:.7}))
    m.position.y=y
    if(wire){
      const l=new T.LineSegments(new T.EdgesGeometry(g,24),new T.LineBasicMaterial({color:f.p.confidence==='verified'?'#e0fff9':style.color}))
      m.add(l)
    }
    root.add(m)
    return m
  }
  if(level){
    for(let i=0;i<level;i++){
      const y=(i-(level-1)/2)*1.2
      mesh(new T.BoxGeometry(3.8,.14,2.4),y-.45,'#fbfbf2',1)
      mesh(new T.BoxGeometry(3.54,.75,2.15),y,i?'#2e947d':'#d78c44',.85)
      mesh(new T.BoxGeometry(3.8,.1,2.4),y+.42,'#fdfff7',1)
    }
  }else{
    const pin=new T.Shape()
    pin.moveTo(0,-1.44);pin.bezierCurveTo(-.21,-1.08,-1.12,-.28,-1.12,.5)
    pin.absarc(0,.5,1.12,Math.PI,0,true)
    pin.bezierCurveTo(1.12,-.28,.21,-1.08,0,-1.44)
    const hole=new T.Path()
    hole.absarc(0,.5,.42,0,Math.PI*2,false);pin.holes.push(hole)
    mesh(new T.ExtrudeGeometry(pin,{depth:.28,bevelThickness:.04,bevelSize:.04,bevelSegments:3}),0).position.z=-.14
    mesh(new T.TorusGeometry(.74,.05,6,50),-1.55,style.color,.7,false).rotation.x=Math.PI/2
  }
  mesh(new T.CylinderGeometry(2.35,2.35,.06,64),-1.62,'#c1d6ce',.54,false)
  const draw=()=>gl.render(scene,camera)
  const resize=new ResizeObserver(()=>{
    const w=host.clientWidth,h=host.clientHeight
    if(!w||!h)return
    camera.right=2.45*w/h;camera.left=-camera.right
    camera.updateProjectionMatrix()
    gl.setPixelRatio(Math.min(2,devicePixelRatio));gl.setSize(w,h,false)
    draw()
  })
  resize.observe(host)
  let prev=0
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);prev=e.clientX}
  canvas.onpointermove=e=>{
    if(!canvas.hasPointerCapture(e.pointerId))return
    root.rotation.y+=(e.clientX-prev)*.02;prev=e.clientX;draw()
  }
  clear=()=>{
    resize.disconnect()
    scene.traverse(o=>{
      if(o instanceof T.Mesh||o instanceof T.LineSegments){o.geometry.dispose();o.material.dispose()}
    })
    canvas.onpointerdown=canvas.onpointermove=null
  }
}
