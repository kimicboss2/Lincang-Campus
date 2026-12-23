import {valleySky} from './valleySky'
import panoramaURL from './highland.webp?url'
import {clockDue,paintClock} from './examClock'
import {stableFrame} from './stableFrame'
import {walkRender} from './walkRender'
import {arrival} from './arrival'
import {windowGlow} from './materials'
import {nightMaterials,registerNight} from './night'
import {hallDoorZ} from './auditorium'
import {stores} from './storefront'
import {referenceOnly,scenario,parts,anchor,layer,angle,type Part} from './scenario'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { get, campus, pixel, osm, confidence, features, keyPitch, xyz, type Feature, type Certainty } from './data'
import { landscape } from './landscape'
import { Walker } from './walk'

const up = new T.Vector3(0,1,0)
const fov=34
const $=(id:string)=>document.getElementById(id)!
const vec=(angle:number,tilt:number,d:number)=>new T.Vector3().setFromSphericalCoords(d,tilt,angle)
export function createView(select:(f:Feature,part?:Part)=>void,modeChanged:(walk:boolean)=>void){
  const canvas=$('map') as HTMLCanvasElement
  const query=new URLSearchParams(location.search)
  const param=query.get('stable')
  const statsOn=query.get('stats')==='1'
  const quality=query.get('quality')
  const mobile=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches
  const commit=(param==='1'||(mobile&&param!=='0'))?stableFrame(canvas):undefined
  const source=commit?document.createElement('canvas'):canvas
  const fullRatio=Math.min(devicePixelRatio,commit?1:1.75)
  let ratio=quality==='low'?Math.min(fullRatio,1):fullRatio
  let renderer:T.WebGLRenderer
  try{
    renderer=new T.WebGLRenderer({canvas:source,antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'})
  }catch(error){
    const startup=$('startup')
    startup.classList.add('failed')
    const image=new URL('../campus-reference.png',import.meta.url).href
    startup.querySelector('div')!.innerHTML='<p>当前浏览器无法启动 WebGL 2，已切换到高中部静态地图。请在开启硬件加速的 Chrome 或 Edge 中使用 3D 模式。</p><a download="campus-reference.png" href="'+image+'">保存参考图 ↓</a><img src="'+image+'" alt="高中部校园参考图">'
    throw error
  }
  // Keep fill and texture costs bounded on small, high-DPI displays.
  renderer.setPixelRatio(ratio)
  // Filmic response keeps sunlit ivory walls from clipping and unifies the
  // photographic sky with the procedural materials.
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.04
  // Count both the scene pass and the FXAA quad in the performance readout.
  renderer.info.autoReset=false
  // The campus is static. Rebuild the daylight shadow map only on layer / cut changes.
  renderer.shadowMap.enabled=!commit&&quality!=='low'
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.needsUpdate=true
  const present=commit?undefined:walkRender(renderer)
  // Image-based ambient light from a small synthetic sky dome. This gives the
  // glazed facades, metals and water a believable sky reflection; touch/stable
  // rendering skips the extra startup cost.
  let envDay:T.Texture|undefined,envNight:T.Texture|undefined
  const statsBox=document.createElement('div')
  statsBox.id='stats'
  statsBox.hidden=!statsOn
  document.querySelector('main')?.append(statsBox)
  const scene=new T.Scene()
  scene.background=new T.Color('#e5f1e9')
  scene.fog=new T.Fog('#e5f1e9',1050,1820)
  if(!commit){
    const dome=(dark:boolean)=>{
      const s=new T.Scene()
      const mat=new T.ShaderMaterial({
        side:T.BackSide,
        vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:`varying vec3 d;
          void main(){
            vec3 v=normalize(d);
            float h=clamp(v.y,0.,1.);
            vec3 sky=mix(${dark?'vec3(.055,.07,.12)':'vec3(.74,.84,.90)'},${dark?'vec3(.012,.02,.05)':'vec3(.24,.42,.70)'},pow(h,.55));
            float sun=pow(max(dot(v,normalize(vec3(-.38,.62,.68))),0.),240.);
            float halo=pow(max(dot(v,normalize(vec3(-.38,.62,.68))),0.),8.);
            sky+=${dark?'vec3(.25,.3,.45)':'vec3(6.,5.4,4.2)'}*sun+${dark?'vec3(.02,.03,.05)':'vec3(.35,.32,.24)'}*halo;
            sky=mix(sky,${dark?'vec3(.02,.025,.035)':'vec3(.32,.36,.28)'},smoothstep(0.,-.32,v.y));
            gl_FragColor=vec4(sky,1.);
          }`
      })
      s.add(new T.Mesh(new T.SphereGeometry(10,32,16),mat))
      return s
    }
    const pmrem=new T.PMREMGenerator(renderer)
    envDay=pmrem.fromScene(dome(false),.04).texture
    envNight=pmrem.fromScene(dome(true),.04).texture
    scene.environment=envDay
    scene.environmentIntensity=.42
    // Swap the daytime sky dome for the school's own 2K plateau panorama once
    // it decodes, so glazing and water reflect the photographed cloudscape.
    new T.TextureLoader().load(panoramaURL,tex=>{
      tex.mapping=T.EquirectangularReflectionMapping
      tex.colorSpace=T.SRGBColorSpace
      const daylightEnv=pmrem.fromEquirectangular(tex).texture
      envDay=daylightEnv
      if(!night){scene.environment=daylightEnv;scene.environmentIntensity=.42}
      refresh()
      tex.dispose()
      pmrem.dispose()
    })
  }
  const camera=new T.PerspectiveCamera(fov,1,.4,6000)
  const controls=new OrbitControls(camera,canvas)
  controls.minDistance=8;controls.maxDistance=4200
  controls.maxPolarAngle=1.53;controls.minPolarAngle=.002
  controls.screenSpacePanning=false
  controls.minTargetRadius=0
  controls.maxTargetRadius=745
  controls.zoomSpeed=1.25
  controls.rotateSpeed=mobile?1.02:.9
  controls.panSpeed=1.05
  controls.enableDamping=true
  controls.dampingFactor=.44
  // Discard remaining inertia before an absolute camera move or mode change.
  function stopInertia(){
    const pos=camera.position.clone(),target=controls.target.clone()
    controls.enableDamping=false
    controls.update()
    controls.target.copy(target)
    camera.position.copy(pos)
    controls.update()
    controls.enableDamping=true
  }
  const walker=new Walker(camera,canvas,campus.points)
  const ray=new T.Raycaster()
  let dirty=true, walking=false, w=1,h=1, offset=0, viewIsHome=true
  let active=new Set(features.map(f=>f.id)),chosen='',isRef=false
  const refresh=()=>{dirty=true}
  const land=landscape(scene,refresh)
  const models=scenario(scene,land.pick)
  walker.blocks=models.blocks
  walker.ground=models.sample
  let examined:Part|undefined
  function inspect(p?:Part,level=0,xray=false,focus=true){
    if(p&&walking)stopWalking()
    if(examined||p)renderer.shadowMap.needsUpdate=true
    examined=p
    models.inspect(p,level,xray)
    if(p&&focus){
      viewIsHome=false
      const m=models.building(p)
      const [a,b]=p.size_m
      const dist=Math.max(a*1.23*h/Math.max(w-2*offset-82,200),b*1.8)*2
      fly(anchor(p).setY(level&&m?(level-1)*m.rise+1:5),level?0:-.28,level?.26:.89,Math.max(36,dist))
    }
    refresh()
  }
  function visitOffice(wing:number){
    const office=models.offices.find(o=>o.wing===wing&&o.level===1)
    if(!office)return
    inspect()
    if(!walking)startWalking()
    const start=office.center.clone().add(new T.Vector3(0,0,3.18))
    walker.enter(start,office.center)
    refresh()
  }
  function enter(p:Part,room=false,index=2,senior=false,floorIndex=0,roomIndex?:number){
    const m=models.building(p)
    if(!m)return
    inspect()
    if(!walking)startWalking()
    const {start,target}=arrival(m,room,index,senior,floorIndex,roomIndex)
    walker.enter(start,target)
    refresh()
  }
  let modelLayers=new Set(['verified','inferred','placeholder'])
  const sync=()=>{renderer.shadowMap.needsUpdate=true;models.filter(active,modelLayers,isRef);refresh()}
  const marks:{el:HTMLButtonElement;f:Feature;at:T.Vector3;part:Part}[]=[]
  function label(part:Part,height:number){
    const f=get(part.featureId)
    const el=document.createElement('button')
    const marked=['wing','dorm','dining','arts','multiHall','barber','laundry','westRoom','auditorium','grove'].includes(part.kind)
    el.className='map-mark hyp '+layer(part)+(marked?' marked':'')+(part.kind==='wing'?' numbered':'')
    el.textContent=part.kind==='wing'?String(part.number):part.label||f.title
    const status=part.kind==='stands'?'位置确认':confidence[part.confidence as Certainty]
    el.title=(part.label||f.title)+'（'+status+'）'
    el.setAttribute('aria-label',el.title)
    el.dataset.kind=part.kind
    el.addEventListener('click',()=>select(f,part))
    $('labels').append(el)
    marks.push({el,f,at:anchor(part).setY(height),part})
  }
  const heights:Record<string,number>={barber:6,laundry:6,westRoom:13,auditorium:13,grove:9,wing:19,dorm:18,arts:18,multiHall:14,dining:11,library:11,technology:19,administration:19,bridge:14,stands:6,southGate:5,westGate:5}
  const order=['wing','dorm','dining','arts','multiHall','library','southGate','westGate','technology','administration','stands','bridge','laundry','barber','auditorium','westRoom','grove']
  for(const kind of order){
    const items=parts.filter(p=>p.kind===kind)
    // One caption for the four beds, leaving the crossing unobstructed.
    for(const part of kind==='grove'?items.slice(0,1):items)label(part,heights[kind])
  }
  let anim:{start:number;from:T.Vector3;to:T.Vector3;a:T.Spherical;b:T.Spherical}|null=null
  function fly(to:T.Vector3,theta:number,phi:number,d:number,instant=false){
    stopInertia()
    const plan=phi<.015
    controls.mouseButtons.LEFT=plan?T.MOUSE.PAN:T.MOUSE.ROTATE
    controls.touches.ONE=plan?T.TOUCH.PAN:T.TOUCH.ROTATE
    const a=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
    const b=new T.Spherical(T.MathUtils.clamp(d,controls.minDistance,controls.maxDistance),phi,theta)
    b.theta=a.theta+Math.atan2(Math.sin(theta-a.theta),Math.cos(theta-a.theta))
    if(instant||matchMedia('(prefers-reduced-motion: reduce)').matches){
      anim=null
      controls.target.copy(to)
      camera.position.copy(to).add(new T.Vector3().setFromSpherical(b));controls.update()
    }else anim={start:performance.now(),from:controls.target.clone(),to,a,b}
    refresh()
  }
  function fit(tilt:number,theta:number){
    const eye=vec(theta,tilt,1),right=new T.Vector3().crossVectors(up,eye).normalize()
    const vertical=new T.Vector3().crossVectors(eye,right)
    const wide=w>=820
    const margin=wide?75:14
    const halfH=Math.max(80,(h-(wide?228:174))/2)
    const halfW=Math.max(80,w/2-Math.abs(offset)-margin)
    const focal=h/2/Math.tan(fov*Math.PI/360)
    const bounds=isRef?osm(campus):campus
    const center=xyz(bounds.middle!)
    let distance=0
    for(const p of bounds.points){
      const dp=xyz(p).sub(center)
      distance=Math.max(distance,dp.dot(eye)+focal*Math.max(Math.abs(dp.dot(right))/halfW,Math.abs(dp.dot(vertical))/halfH))
    }
    return distance*1.05
  }
  function home(instant=false){
    if(walking)stopWalking()
    viewIsHome=true
    const tilt=w/h < .86 ? .4 : .63
    const theta=0
    fly(xyz(campus.middle!),theta,tilt,fit(tilt,theta),instant)
  }
  function top(){
    if(walking)stopWalking()
    viewIsHome=false
    fly(xyz((isRef?osm(campus):campus).middle!),0,.002,fit(.002,0))
  }
  const updateSky=valleySky(scene,refresh)
  let night=false
  function setNight(on:boolean){
    night=on
    windowGlow(on)
    registerNight(scene)
    nightMaterials(on)
    if(envDay&&envNight){scene.environment=on?envNight:envDay;scene.environmentIntensity=on?.3:.42}
    projection()
  }
  function projection(){
    offset=w>=820&&!walking&&!document.body.classList.contains('compact')?(w<1040?122:142):0
    camera.fov=walking?(w>h?62:72):fov
    camera.far=walking?640:6000
    camera.near=walking ? .14 : .45
    camera.setViewOffset(w,h,-offset,walking?0:(w<820?-12:-10),w,h)
    camera.updateProjectionMatrix()
    const sky=night?'#12213c':walking?'#c2def6':'#e5f1e9'
    scene.background=new T.Color(sky)
    scene.fog=walking?new T.Fog(sky,night?35:105,night?285:570):new T.Fog(sky,1000,1700)
    land.lighting(night,walking)
    refresh()
  }
  function resize(){
    if(!canvas.clientWidth||!canvas.clientHeight)return
    const changed=w!==canvas.clientWidth||h!==canvas.clientHeight
    w=canvas.clientWidth;h=canvas.clientHeight
    if(changed)renderer.setSize(w,h,false)
    projection()
    if(!walking&&viewIsHome)home(true)
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  function zoom(factor:number){
    if(walking)return
    viewIsHome=false
    fly(controls.target.clone(),controls.getAzimuthalAngle(),controls.getPolarAngle(),controls.getDistance()*factor)
  }
  function northUp(){
    if(walking){
      const start=camera.position.clone()
      walker.enter(start,start.clone().add(new T.Vector3(0,0,-10)))
      return
    }
    viewIsHome=false
    fly(controls.target.clone(),0,controls.getPolarAngle(),controls.getDistance())
  }
  controls.addEventListener('change',refresh)
  controls.addEventListener('start',()=>{viewIsHome=false;anim=null})
  function region(zone:'dining'|'north'){
    if(walking)stopWalking()
    viewIsHome=false
    const dining=zone==='dining'
    const centre=pixel(dining?[979,113]:[720,322])
    const size=dining?[150,112]:[176,94]
    const focal=h/(2*Math.tan(fov*Math.PI/360))
    const usableWidth=w-2*offset-(w<820?38:160)
    const distance=focal*Math.max(size[0]/Math.max(220,usableWidth),size[1]/Math.max(180,h-245))
    fly(xyz(centre,6),0,.26,Math.max(distance,170))
  }
  function storeView(p:Part,index:number){
    if(walking)stopWalking()
    viewIsHome=false
    const s=stores[index]
    const target=anchor(p).setY(index===1?3.42:2.85)
    target.x+=p.size_m[0]*((s.start+s.end)/2-.5)
    target.z+=p.size_m[1]/2-(index===1?3.7:0)
    // Keep the camera between the storefront and the existing shade tree.
    fly(target,0,1.53,index===1?8.8:Math.min(12,Math.max(8,9*h/Math.max(220,w-2*offset))))
  }
  function goTo(f:Feature,part?:Part){
    if(!f.middle){
      const p=part??parts.find(p=>p.featureId===f.id)
      if(!p||isRef||!modelLayers.has(layer(p)))return
      if(walking)stopWalking()
      viewIsHome=false
      const bridge=parts.find(q=>q.kind==='bridge')
      if(['dining','grove','barber','laundry'].includes(p.kind)&&p.number!==3){
        region('dining')
      }else if(p.kind==='library'){
        const front=anchor(p).setY(4.8)
        front.x-=p.size_m[0]/2
        fly(front,-Math.PI/2,1.39,Math.max(32,57*h/Math.max(230,w-2*offset)))
      }else if(p.kind==='auditorium'){
        const [width,depth]=p.size_m
        const entry=anchor(p).add(new T.Vector3(-width/2,2.15,hallDoorZ(depth)))
        fly(entry,-1.24,1.35,Math.max(13,10*h/Math.max(240,w-2*offset)))
      }else if(p.kind==='westRoom'){
        region('north')
      }else if(p.kind==='stands'){
        fly(anchor(p).setY(2),Math.PI/2,1.15,Math.max(52,33*h/Math.max(200,w-2*offset)))
      }else if(p.kind.endsWith('Gate')){
        const front=p.kind==='westGate'?-Math.PI/2:0
        const span=p.kind==='westGate'?43:68
        fly(anchor(p).setY(p.kind==='westGate'?3.1:4.9),front,1.53,Math.max(span*.94,span*h/(Math.max(240,w-2*offset-72)*2*Math.tan(fov*Math.PI/360))))
      }else if(bridge&&['technology','administration','bridge'].includes(p.kind)){
        // Look along the plaza, keeping the passage through the column visible.
        const width=Math.max(200,w-2*offset-100)
        const distance=Math.max(205,95*h/(width*Math.tan(fov*Math.PI/360)))
        fly(anchor(bridge).setY(9),-angle,1.16,distance)
      }else fly(anchor(p),-.39,.86,w<820?280:192)
      return
    }
    if(f===campus){home();return}
    if(walking&&f.group==='pitch'){
      const pt=xyz(f.middle!)
      walker.enter(pt.clone().add(new T.Vector3(-5,0,10)),pt)
      return
    }
    if(walking)stopWalking()
    viewIsHome=false
    let to=xyz(isRef?osm(f).middle!:f.middle!)
    if(f.group==='road'){
      const pts=f.points
      const middle=pts.reduce((d,p,i)=>i===0?d:d+p.distanceTo(pts[i-1]),0)/2
      let s=0
      for(let i=1;i<pts.length;i++){
        const len=pts[i-1].distanceTo(pts[i])
        if(s+len>=middle){to=xyz(pts[i-1].clone().lerp(pts[i],(middle-s)/len));break}
        s+=len
      }
    }
    const mobile=w<820?1.5:1
    fly(to,-.39,.67,(f.group==='road'?440:f===keyPitch?305:f.sport==='soccer'?175:87)*mobile)
  }
  const saved={position:new T.Vector3(),target:new T.Vector3()}
  function startWalking(from?:Feature){
    if(walking)return
    anim=null
    stopInertia()
    saved.position.copy(camera.position);saved.target.copy(controls.target)
    for(const {el} of marks)el.hidden=true
    controls.enabled=false;walking=true;modeChanged(true);projection()
    if(from?.group==='pitch'&&!referenceOnly.has(from.id)){
      const pt=xyz(from.middle!,1.7)
      walker.enter(pt.clone().add(new T.Vector3(0,0,8)),pt)
    }else walker.enter(xyz(pixel([728,620]),1.7),xyz(pixel([728,360]),1.7))
    canvas.focus()
  }
  function stopWalking(){
    if(!walking)return
    walker.exit()
    walking=false;modeChanged(false);projection()
    camera.position.copy(saved.position)
    controls.target.copy(saved.target)
    controls.enabled=true;controls.update()
    refresh()
  }
  function baseFilter(){
    const shown=isRef?active:new Set([...active].filter(id=>!referenceOnly.has(id)))
    land.filter(shown,chosen)
  }
  function filter(ids:Set<string>,selected:string){
    if(examined&&examined.featureId!==selected)inspect()
    active=ids;chosen=selected
    baseFilter();sync()
  }
  let down:PointerEvent|null=null
  canvas.addEventListener('pointerdown',e=>{down=e.isPrimary&&e.button===0?e:null})
  canvas.addEventListener('pointermove',e=>{
    if(down && Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>5)down=null
  })
  canvas.addEventListener('pointercancel',()=>{down=null})
  canvas.addEventListener('pointerup',e=>{
    if(!down||e.pointerId!==down.pointerId||Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>5)return
    down=null
    const b=canvas.getBoundingClientRect()
    ray.setFromCamera(new T.Vector2((e.clientX-b.left)/w*2-1,1-(e.clientY-b.top)/h*2),camera)
    if(walking){
      const domes:T.Object3D[]=[]
      scene.traverseVisible(o=>{if(o.name==='classroom-dome')domes.push(o)})
      const hit=ray.intersectObjects(domes,true)[0]
      if(hit&&hit.distance<12){
        const head=hit.object.name==='classroom-dome'?hit.object:hit.object.parent!
        head.rotation.y=head.rotation.y>1.2?.12:head.rotation.y+.62
        refresh()
      }
      return
    }
    // Labels don't intercept drags or split a pinch between DOM targets.
    // Hit-test only on a completed tap, never on the animation path.
    for(const {el} of marks){
      if(el.hidden)continue
      const r=el.getBoundingClientRect()
      if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){
        el.click()
        return
      }
    }
    const hits=ray.intersectObjects(land.pick.filter(mesh=>{
      for(let o:T.Object3D|null=mesh;o;o=o.parent)if(!o.visible)return false
      return active.has(mesh.userData.feature.id)
    }),false)
    if(hits.length)select(hits[0].object.userData.feature,hits[0].object.userData.part)
  })
  function drawHUD(){
    const direction=camera.getWorldDirection(new T.Vector3())
    const theta=Math.atan2(-direction.x,-direction.z)
    $('needle').style.transform='rotate('+(theta*180/Math.PI)+'deg)'
    if(walking)return
    const dist=controls.getDistance()
    const meters=dist*2*Math.tan(fov*Math.PI/360)/h
    const units=[1,2,5,10,20,50,100,200,500].filter(n=>n/meters<110).pop()||1
    $('scale').style.width=units/meters+'px';$('scale').textContent=units+' m'
    $('plan').textContent=controls.touches.ONE===T.TOUCH.PAN?'3D':'2D'
    const occupied:{x:number;y:number;half:number}[]=[]
    const labels=marks.slice().sort((a,b)=>Number(b.f.id===chosen)-Number(a.f.id===chosen))
    const visible=new Set<HTMLButtonElement>()
    for(const {el,f,at,part} of labels){
      if(examined===part||isRef||walking||!active.has(f.id)||!modelLayers.has(layer(part)))continue
      if(controls.getPolarAngle()>1.4||dist<160&&part.kind.endsWith('Gate'))continue
      if(part.kind==='bridge'&&(dist>500||controls.getPolarAngle()<.5))continue
      if(['westRoom','barber','laundry','auditorium','grove'].includes(part.kind)&&meters>(w<820?.62:.44))continue
      const v=at.clone().project(camera)
      if(v.z>1||v.z< -1||Math.abs(v.x)>1||Math.abs(v.y)>1)continue
      const small=w<820
      const x=(v.x+1)*w/2-(part.kind==='westGate'?(small?13:9):0),y=(1-v.y)*h/2
      const base=part.kind==='wing'?(small?10:16):part.kind.endsWith('Gate')?(small?15:22):small?20:30
      // Measure the real pill width once it is laid out; hidden pills fall back
      // to a character estimate so overlapping rows still resolve consistently.
      const measured=el.offsetWidth?el.offsetWidth/2:(el.textContent?.length||5)*(small?3.9:4.1)
      const half=Math.max(base,Math.min(small?64:96,measured))
      if(occupied.some(q=>Math.abs(q.x-x)<half+q.half&&Math.abs(q.y-y)<(small?17:29)))continue
      occupied.push({x,y,half})
      visible.add(el)
      el.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)'
    }
    for(const {el} of labels){
      const hide=!visible.has(el)
      if(el.hidden!==hide)el.hidden=hide
    }
  }
  let lost=false
  source.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    lost=true
    if(commit)canvas.dispatchEvent(new Event('webglcontextlost'))
    walker.resetInput()
    if(!commit)document.body.classList.add('restoring')
  })
  source.addEventListener('webglcontextrestored',()=>{
    lost=false
    document.body.classList.remove('restoring')
    renderer.shadowMap.needsUpdate=true
    resize()
    refresh()
  })
  let last=performance.now(),blockedUntil=0,lastPaint=-Infinity
  // A slow walking frame for a couple of seconds lowers the fill budget before
  // the user notices stutter. The drop is monotonic within a session.
  const perf={renders:0,ms:0,window:last,lastRender:0,slow:0,cooldown:0}
  function setRatio(next:number){
    ratio=Math.max(1,Math.min(fullRatio,next))
    renderer.setPixelRatio(ratio)
    renderer.setSize(w,h,false)
    refresh()
  }
  function frame(time:number){
    requestAnimationFrame(frame)
    if(lost||document.hidden)return
    const delta=time-last
    if(walking){
      if(walker.update(delta/1000))refresh()
      if(walker.blocked)blockedUntil=time+180
      document.body.classList.toggle('blocked',time<blockedUntil)
    }else if(anim){
      const {start,a,b,from,to}=anim
      let t=T.MathUtils.clamp((time-start)/540,0,1)
      t=t*t*(3-2*t)
      controls.target.lerpVectors(from,to,t)
      camera.position.copy(controls.target).add(vec(a.theta+(b.theta-a.theta)*t,a.phi+(b.phi-a.phi)*t,a.radius+(b.radius-a.radius)*t))
      controls.update();refresh()
      if(t>=1)anim=null
    }else controls.update()
    last=time
    if(clockDue())refresh()
    if(!dirty||(commit&&time-lastPaint<15))return
    lastPaint=time
    dirty=false
    // Lazy furniture and highlights may introduce new unlit materials while
    // night is already on; fold them into the night tint before drawing.
    if(night){registerNight(scene);nightMaterials(true)}
    // Keep the depth range tight enough to separate thin cartographic layers.
    camera.near = walking ? .14 : Math.max(.5,camera.position.y*.18)
    camera.updateProjectionMatrix()
    if(!walking && scene.fog instanceof T.Fog){
      scene.fog.near=Math.max(900,controls.getDistance()+90)
      scene.fog.far=scene.fog.near+490
    }
    if(night&&walking)land.lantern.position.copy(camera.position).y+=.84
    if(land.focusShadows(camera,walking))renderer.shadowMap.needsUpdate=true
    updateSky(camera,walking,night)
    models.update(camera,walking)
    paintClock()
    renderer.info.reset()
    const began=performance.now()
    if(walking&&present)present(scene,camera)
    else renderer.render(scene,camera)
    const cost=performance.now()-began
    if(commit&&(renderer.getContext().isContextLost()||!commit(source))){
      refresh()
      return
    }
    // Sample frame pacing only while the walker keeps redrawing the scene.
    // A hidden tab or an idle held frame never counts as a slow frame.
    if(!commit&&walking&&perf.lastRender&&time-perf.lastRender<140){
      if(time-perf.lastRender>27)perf.slow++
      else perf.slow=Math.max(0,perf.slow-1)
      if(perf.slow>42&&ratio>1&&time-perf.cooldown>2500){
        setRatio(ratio*.82)
        perf.slow=0;perf.cooldown=time
      }
    }
    perf.lastRender=time
    perf.renders++;perf.ms+=cost
    if(time-perf.window>=500){
      const fps=perf.renders*1000/(time-perf.window)
      const ms=perf.renders?perf.ms/perf.renders:0
      const info=renderer.info
      Object.assign(window,{__lcStats:{fps:Math.round(fps*10)/10,ms:Math.round(ms*100)/100,calls:info.render.calls,triangles:info.render.triangles,lines:info.render.lines,geometries:info.memory.geometries,textures:info.memory.textures,ratio:Math.round(ratio*100)/100,quality:quality||'auto',walking}})
      if(statsOn)statsBox.textContent='FPS '+fps.toFixed(0)+' · 绘制 '+ms.toFixed(1)+' ms · 批次 '+info.render.calls+' · 三角 '+(info.render.triangles/1000).toFixed(0)+'k · 纹理 '+info.memory.textures+' · DPR '+ratio.toFixed(2)+(walking?' · 漫游':'')
      perf.renders=0;perf.ms=0;perf.window=time
    }
    $('startup')?.remove()
    drawHUD()
  }
  requestAnimationFrame(frame)
  return {inspect,enter,visitOffice,setNight,storeView,setAssembly:(v:boolean)=>{models.setAssembly(v);refresh()},home,top,region,goTo,zoom,northUp,resize,filter,startWalking,stopWalking,walker,
    setLayers:(layers:Set<string>)=>{modelLayers=layers;sync()},
    calibrate:(on:boolean,params:Parameters<typeof land.calibrate>[1])=>{land.calibrate(on,params);if(isRef!==on){isRef=on;baseFilter();if(!on&&!walking)home()}sync()},
    get walking(){return walking},get isTop(){return !walking&&controls.touches.ONE===T.TOUCH.PAN}}
}
