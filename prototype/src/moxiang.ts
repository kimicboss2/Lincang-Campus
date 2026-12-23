import * as T from 'three'
import batches from './moxiang.json'
import type {Level} from './structure'

// Mesh data extracted from the metre-scale Sculta export. Keep the library
// entrance and its collision geometry on the original structure.
export function moxiangScreen(f:Level,depth:number,width:number){
  const parent=new T.Group()
  parent.rotation.y=-Math.PI/2
  parent.scale.x=width/46.06
  f.shell.group.add(parent)
  const finish=new T.MeshStandardMaterial({roughness:.58,metalness:.08})
  const matrix=new T.Matrix4(),color=new T.Color()
  for(const batch of batches){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(batch.pos,3))
    geo.setAttribute('normal',new T.Float32BufferAttribute(batch.normal,3))
    geo.setIndex(batch.indices)
    const mesh=new T.InstancedMesh(geo,finish,batch.copies.length)
    mesh.name='Moxiang screen'
    batch.copies.forEach(([x,y,z,rgb],i)=>{
      mesh.setMatrixAt(i,matrix.makeTranslation(x,y,z+depth))
      mesh.setColorAt(i,color.setHex(rgb))
    })
    parent.add(mesh)
  }
  const canvas=document.createElement('canvas')
  canvas.width=1536;canvas.height=288
  const ctx=canvas.getContext('2d')!
  ctx.font='bold 238px KaiTi, STKaiti, SimSun, serif'
  ctx.textAlign='center';ctx.textBaseline='middle'
  for(const [i,char] of [...'墨香斋'].entries()){
    ctx.fillStyle='#2b211b'
    ctx.fillText(char,280+i*495,162)
    ctx.fillStyle='#fffdf2'
    ctx.fillText(char,273+i*495,151)
  }
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8
  const sign=new T.Mesh(new T.PlaneGeometry(12.8,2.4),new T.MeshBasicMaterial({map:texture,alphaTest:.38}))
  sign.position.set(0,.63,depth+.636)
  parent.add(sign)
}
