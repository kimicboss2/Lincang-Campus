// Regenerate the Sculta street lamps and benches for the offline page.
// Usage: node scripts/build-amenities.mjs [path/to/sculta.mjs]
import {spawnSync} from 'node:child_process'
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const dir=fileURLToPath(new URL('../../assets/amenities/',import.meta.url))
mkdirSync(dir,{recursive:true})
const cli=process.argv[2]
function run(...args){
  const r=spawnSync(cli?process.execPath:'sculta',cli?[cli,...args]:args,{encoding:'utf8',maxBuffer:8e6})
  if(r.error)throw r.error
  if(r.status)throw Error((r.stderr+r.stdout).slice(-1200))
  return r.stdout
}
assertVersion(run('--version'))
function assertVersion(v){if(!/0\.4\.7\b/.test(v))throw Error('Expected sculta 0.4.7, got '+v)}
const round=n=>Math.round(n*100000)/100000
const models={}
for(const name of ['lamp','bench']){
  const source=dir+name+'.sculta',output=dir+name+'.glb'
  run('eval','--unit','m','--strict','--scene','--pivot','origin','--out',output,source)
  const glb=readFileSync(output)
  const {scene}=await new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'')
  scene.updateMatrixWorld(true)
  const batches=new Map()
  let count=0
  scene.traverse(mesh=>{
    if(!mesh.isMesh)return
    const g=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
    g.computeBoundingBox()
    const center=g.boundingBox.getCenter(mesh.position.clone())
    g.translate(-center.x,-center.y,-center.z)
    const pos=[...g.attributes.position.array].map(round)
    const normal=[...g.attributes.normal.array].map(round)
    const indices=[...g.index.array]
    const key=JSON.stringify([pos,normal,indices])
    if(!batches.has(key))batches.set(key,{pos,normal,indices,copies:[]})
    batches.get(key).copies.push([round(center.x),round(center.y),round(center.z),'#'+mesh.material.color.getHexString()])
    count++
  })
  models[name]=[...batches.values()]
  console.log(name,count,'parts,',models[name].length,'geometry groups,',glb.length,'GLB bytes')
}
writeFileSync(new URL('../src/amenities.json',import.meta.url),JSON.stringify(models)+'\n')
