import * as T from 'three'

export type Finish='stone'|'asphalt'|'timber'|'felt'|'grass'|'metal'
const tiles=new Map<Finish,T.CanvasTexture>()
export function grain(kind:Finish){
  const cached=tiles.get(kind)
  if(cached)return cached
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const c=canvas.getContext('2d')!
  let seed=947
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  c.fillStyle={stone:'#c7bfb3',asphalt:'#494e53',timber:'#c38e5d',felt:'#464951',grass:'#84a45e',metal:'#afb6b9'}[kind]
  c.fillRect(0,0,512,512)
  const wood=kind==='timber',grass=kind==='grass'
  if(!grass&&kind!=='asphalt'){
    const h=wood?32:128,w=wood?256:kind==='stone'?128:512
    for(let y=0;y<512;y+=h)for(let x=wood&&y%64?-128:0;x<512;x+=w){
      c.fillStyle=random()>.5?'#ffffff13':'#1708000d';c.fillRect(x,y,w,h)
      c.fillStyle='#27211e91';c.fillRect(x,y,w,2);c.fillRect(x,y,2,h)
      c.fillStyle='#ffffff87';c.fillRect(x,y+2,w,1);c.fillRect(x+2,y,1,h)
      if(wood)for(let k=0;k<70;k++){
        c.fillStyle='#5f231117';c.fillRect(x+random()*150,y+random()*h,random()*100,1)
      }
    }
  }
  if(grass)for(let i=0;i<26000;i++){
    c.fillStyle=random()>.45?'#30471f60':'#ddc58e66'
    c.fillRect(random()*512,random()*512,1+random()*2,random()*8)
  }
  if(kind==='stone'){
    // Flush darker joints every four slabs, with a light bevel and mineral flecks.
    c.fillStyle='#705f50';c.fillRect(0,0,512,8);c.fillRect(0,0,8,512)
    c.fillStyle='#fff8db88';c.fillRect(0,8,512,1);c.fillRect(8,0,1,512)
    for(let k=0;k<6400;k++){
      c.fillStyle=random()<.55?'#503c2a32':'#fff9e755'
      c.fillRect(random()*512,random()*512,random()*2.3,random()*2)
    }
  }
  const data=c.getImageData(0,0,512,512)
  for(let i=0;i<data.data.length;i+=4){
    const tone=(random()-.5)*(kind==='asphalt'?58:grass?45:19)
    for(let k=0;k<3;k++)data.data[i+k]+=tone
  }
  c.putImageData(data,0,0)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
  tiles.set(kind,map)
  return map
}

const finishes=new Map<Finish,T.Material>()
export function surface(kind:Finish,x:number,y:number,z:number,w:number,d:number){
  const map=grain(kind)
  if(!finishes.has(kind))finishes.set(kind,new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:kind==='stone'?.032:.035,roughness:.83}))
  const geo=new T.PlaneGeometry(w,d)
  const uv=geo.getAttribute('uv'),size=kind==='stone'?3.6:5
  for(let i=0;i<4;i++)uv.setXY(i,(uv.getX(i)*w+x-w/2)/size,(uv.getY(i)*d-z-d/2)/size)
  const m=new T.Mesh(geo,finishes.get(kind))
  m.rotation.x=-Math.PI/2;m.position.set(x,y,z)
  return m
}
const geometry={
  box:new T.BoxGeometry(), ball:new T.SphereGeometry(.5,14,10),
  crown:new T.IcosahedronGeometry(.5,1),rod:new T.CylinderGeometry(.5,.5,1,10)
}
type Shape=keyof typeof geometry
let foliageMaterial:T.MeshStandardMaterial|undefined
function foliage(){
  if(foliageMaterial)return foliageMaterial
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const c=canvas.getContext('2d')!
  let seed=832
  const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  c.fillStyle='#697058';c.fillRect(0,0,256,256)
  for(let i=0;i<5200;i++){
    const x=next()*256,y=next()*256
    c.fillStyle=['#fbffc9','#deebbf','#909c71','#525e48'][i%4]
    c.beginPath();c.ellipse(x,y,1+next()*3,1+next(),next()*Math.PI,0,Math.PI*2);c.fill()
  }
  const map=new T.CanvasTexture(canvas)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(4,2)
  return foliageMaterial=new T.MeshStandardMaterial({map,roughness:1})
}
let crownMap:T.CanvasTexture|undefined
// Near-neutral leaf speckle so per-instance crown colours keep their palette.
export function crownTexture(){
  if(crownMap)return crownMap
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const c=canvas.getContext('2d')!
  let seed=2761
  const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  c.fillStyle='#d8d7c4';c.fillRect(0,0,256,256)
  for(let i=0;i<5200;i++){
    const x=next()*256,y=next()*256
    c.fillStyle=['#fffdf0','#b4bb9a','#929d7c','#ecebd9','#838e71'][i%5]
    c.globalAlpha=.55+next()*.45
    c.beginPath();c.ellipse(x,y,1.2+next()*3.4,1+next()*2.2,next()*Math.PI,0,Math.PI*2);c.fill()
  }
  c.globalAlpha=1
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
  crownMap=map
  return map
}
const matte=new T.MeshStandardMaterial({roughness:.77})
const glass=new T.MeshStandardMaterial({color:'#cfe6ed',transparent:true,opacity:.32,depthWrite:false,roughness:.11,metalness:.04,envMapIntensity:1.35})
const light=new T.MeshBasicMaterial({color:'#fff9e9'})
// Lamp panels are light sources and stay bright in the night pass.
light.userData.keepNight=true
export function windowGlow(on:boolean){
  glass.emissive.setHex(on?0xffbd76:0)
  glass.emissiveIntensity=on?.86:0
}
let cloth:T.MeshStandardMaterial|undefined
function camouflage(){
  if(cloth)return cloth
  const pixels=new Uint8Array(64*64*4)
  const palette=[0x515837,0x777b4e,0x333d2b,0x999469,0x5e6949]
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    const n=Math.sin((x>>2)*71+(y>>2)*937)*7+Math.cos((x>>1)*11+(y>>1)*31)*1.6
    const color=palette[Math.floor(n+10)%5]
    pixels.set([color>>16,color>>8,color,255],4*(64*y+x))
  }
  const map=new T.DataTexture(pixels,64,64)
  map.colorSpace=T.SRGBColorSpace
  map.magFilter=T.NearestFilter
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.needsUpdate=true
  return cloth=new T.MeshStandardMaterial({map,roughness:1})
}
const signs=new Map<string,T.MeshBasicMaterial>()
export class Batch {
  private bins=new Map<Shape|'glass'|'light'|'camo',{m:T.Matrix4,c:T.Color}[]>()
  group=new T.Group()
  constructor(parent:T.Group){parent.add(this.group)}
  box=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,kind:Shape|'glass'|'light'|'camo'='box',q=new T.Quaternion())=>{
    if(!this.bins.has(kind))this.bins.set(kind,[])
    this.bins.get(kind)!.push({m:new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d)),c:new T.Color(color)})
  }
  rod(a:number[],b:number[],width:number,c:string){
    const u=new T.Vector3(...a),v=new T.Vector3(...b),mid=u.clone().lerp(v,.5)
    this.box(mid.x,mid.y,mid.z,width,u.distanceTo(v),width,c,'rod',
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize()))
  }
  sign(text:string,x:number,y:number,z:number,w:number,h:number,bg:string,fg='#fff8da',yaw=0){
    const key=[text,bg,fg,w/h].join('|')
    if(!signs.has(key)){
      const canvas=document.createElement('canvas')
      canvas.width=Math.min(2048,Math.ceil(112*w/h));canvas.height=112
      const ctx=canvas.getContext('2d')!
      ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,112)
      ctx.font='bold 76px "Noto Sans CJK SC","Microsoft YaHei",sans-serif'
      ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.fillStyle='#45190788';ctx.fillText(text,canvas.width/2+2,61,canvas.width*.97)
      ctx.fillStyle=fg;ctx.fillText(text,canvas.width/2,58,canvas.width*.97)
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
      signs.set(key,new T.MeshBasicMaterial({map,alphaTest:.4,side:T.DoubleSide}))
    }
    const m=new T.Mesh(new T.PlaneGeometry(w,h),signs.get(key))
    m.position.set(x,y,z);m.rotation.y=yaw;this.group.add(m)
  }
  finish(){
    for(const [key,items] of this.bins){
      const mesh=new T.InstancedMesh(key in geometry?geometry[key as Shape]:geometry.box,key==='glass'?glass:key==='light'?light:key==='camo'?camouflage():key==='crown'?foliage():matte,items.length)
      items.forEach(({m,c},i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
      mesh.computeBoundingSphere()
      this.group.add(mesh)
    }
    this.bins.clear()
  }
}
