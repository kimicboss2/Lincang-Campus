// Regenerate with Node 22+ and the sculta-3d 0.4.7 CLI. Dimensions in metres.
import {spawnSync} from 'node:child_process'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const dir=fileURLToPath(new URL('../../assets/moxiang/',import.meta.url))
mkdirSync(dir,{recursive:true})
const cli=process.argv[2]
function run(...args){
  const r=spawnSync(cli?process.execPath:'sculta',cli?[cli,...args]:args,{encoding:'utf8',maxBuffer:8e6})
  if(r.error)throw r.error
  if(r.status)throw Error((r.stderr+r.stdout).slice(-1200))
  return r.stdout
}
assert.match(run('--version'),/0\.4\.7\b/)
const lines=[],parts=new Map()
const palette={cedar:'b36638',honey:'c47b4d',walnut:'99502c',recess:'422d24',frame:'292c2d',bronze:'665047',pane:'214253',cap:'bc7041'}
const round=n=>Math.round(n*100000)/100000
// Arguments use the campus axes. Sculta is Z-up, front towards negative Y.
function piece(label,finish,x,y,z,w,h,d,bevel=0){
  const name=label+'_'+lines.length
  const rgb=palette[finish].match(/../g).map(c=>round(parseInt(c,16)/255))
  const type=[w,h,d,bevel].join('/')
  parts.set(name,{type,finish,x,y,z})
  const chamfer=bevel?' | bevel(vertical, '+bevel+')':''
  lines.push(name+' = box('+[w,d,h].join(',')+', at=('+[x,-z,y].map(round).join(',')+'))'+chamfer+
    ' | mat("'+finish+'", color=('+rgb.join(',')+'), metallic='+(finish==='frame'?.56:.08)+', roughness='+(finish==='pane'?.14:.52)+')')
}
const step=.24,half=68,width=(half*2+1)*step
const slots=Array.from({length:10},(_,i)=>i*10-45)
piece('lining','recess',0,2.38,.03,width,5.32,.08)
for(let i=-half;i<=half;i++){
  const x=i*step, wood=['cedar','honey','cedar','walnut','honey'][(i+half)%5]
  const opening=slots.some(j=>Math.abs(i-j)<=2)
  if(opening){
    piece('apron',wood,x,.39,.38,.116,1.34,.42,.012)
    piece('header',wood,x,4.19,.38,.116,1.7,.42,.012)
  }else piece('fin',wood,x,2.38,.38,.116,5.32,.42,.012)
  piece('soffit',wood,x,-.224,-.13,.116,.112,.60)
}
for(const j of slots){
  const x=j*step
  piece('reveal','pane',x,2.2,.112,1.22,2.28,.068)
  for(const side of [-1,1]){
    piece('jamb','frame',x+side*.58,2.2,.24,.064,2.28,.25)
    piece('sill','bronze',x,2.2+side*1.1,.29,1.22,.08,.39)
    piece('lattice','frame',x+side*.29,2.2,.19,.035,2.19,.045)
  }
  for(const y of [1.48,1.69,2.71,2.92])piece('crossbar','frame',x,y,.19,1.14,.036,.05)
}
for(const s of [-1,1]){
  for(let k=0;k<9;k++)piece('crown','cap',s*19.68,4.15+.185*k,.09,6.42,.114,.33)
  for(let k=0;k<5;k++)piece('mullion','frame',s*(16.5+1.59*k),1.89,-.27,.083,4.31,.13)
  for(const h of [.16,1.95,3.91])piece('rail','frame',s*19.68,h,-.27,6.42,.073,.13)
}
const source=dir+'front.sculta',output=dir+'front.glb'
writeFileSync(source,lines.join('\n')+'\n')
run('eval','--unit','m','--strict','--scene','--pivot','origin','--out',output,source)

// Use the exported mesh data, combining repeated solids into instance groups for the offline page.
const glb=readFileSync(output)
const {scene}=await new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'')
const groups=new Map()
scene.updateMatrixWorld(true)
scene.traverse(mesh=>{
  if(!mesh.isMesh)return
  const {type,x,y,z,finish}=parts.get(mesh.name)
  const g=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
  g.computeBoundingBox()
  const center=g.boundingBox.getCenter(mesh.position.clone())
  assert(Math.hypot(center.x-x,center.y-y,center.z-z)<.001,mesh.name)
  const size=g.boundingBox.getSize(mesh.scale.clone())
  assert(size.toArray().every((v,i)=>Math.abs(v-Number(type.split('/')[i]))<.001),mesh.name)
  assert.equal(mesh.material.color.getHexString(),palette[finish])
  if(!groups.has(type)){
    g.translate(-center.x,-center.y,-center.z)
    groups.set(type,{pos:[...g.attributes.position.array].map(round),normal:[...g.attributes.normal.array].map(round),
      indices:[...g.index.array],copies:[]})
  }
  groups.get(type).copies.push([round(x),round(y),round(z),mesh.material.color.getHex()])
})
const batches=[...groups.values()]
assert.equal(batches.reduce((n,g)=>n+g.copies.length,0),lines.length)
writeFileSync(new URL('../src/moxiang.json',import.meta.url),JSON.stringify(batches)+'\n')
console.log(lines.length,'parts,',batches.length,'geometry groups,',glb.length,'GLB bytes')
