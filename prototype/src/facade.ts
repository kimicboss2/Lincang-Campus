import * as T from 'three'
import type {Structure} from './structure'

// Retain the actual facade, slabs and partitions at distance, batching across
// floors. Ignore trim below 12 cm on both minor axes and all room equipment.
export function distantFacade(m:Structure){
  const group=new T.Group()
  const bins=new Map<T.Material,{matrix:T.Matrix4,color:T.Color}[]>()
  const mat=new T.Matrix4()
  function collect(batch:T.Group,offset:number){
    for(const mesh of batch.children){
      if(!(mesh instanceof T.InstancedMesh)||mesh.geometry.type!=='BoxGeometry'||!mesh.instanceColor)continue
      const material=mesh.material as T.Material
      if(!bins.has(material))bins.set(material,[])
      const items=bins.get(material)!
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,mat)
        const e=mat.elements
        if(Number(Math.abs(e[0])>.12)+Number(Math.abs(e[5])>.12)+Number(Math.abs(e[10])>.12)<2)continue
        e[13]+=offset
        const color=new T.Color()
        mesh.getColorAt(i,color)
        items.push({matrix:mat.clone(),color})
      }
    }
  }
  for(const level of m.floors){
    collect(level.shell.group,level.y)
    collect(level.inside.group,level.y)
  }
  // Keep the roof slab, parapet and stair bulkheads at distance as well, so the
  // far LOD no longer ends in a square-cut box with no eaves line.
  collect(m.roof.group,0)
  const cube=new T.BoxGeometry()
  for(const [material,items] of bins){
    if(!items.length)continue
    const mesh=new T.InstancedMesh(cube,material,items.length)
    items.forEach(({matrix,color},i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
    mesh.computeBoundingSphere()
    group.add(mesh)
  }
  group.visible=false
  m.parent.add(group)
  return group
}
