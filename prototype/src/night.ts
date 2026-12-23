import * as T from 'three'

// Basic materials ignore the scene's lights, so a north-star night would leave
// paths, sprints, text maps and tree trunks glowing. Remember each material's
// daylight colour and pull it toward a cool, dark nighttime tint instead.
const nightTint=new T.Color().setRGB(.46,.48,.58)
type Entry={mat:T.MeshBasicMaterial;day:T.Color;night:T.Color}
const entries:Entry[]=[]
const known=new WeakSet<T.Material>()
// Materials that represent light sources keep their colour at night.
export const dayLight=(m:T.Material)=>{m.userData.keepNight=true;return m}
export function registerNight(root:T.Object3D){
  root.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    const mats=Array.isArray(o.material)?o.material:[o.material]
    for(const m of mats){
      if(!(m instanceof T.MeshBasicMaterial)||known.has(m)||m.userData.keepNight)continue
      known.add(m)
      entries.push({mat:m,day:m.color.clone(),night:m.color.clone().multiply(nightTint)})
    }
  })
}
export function nightMaterials(on:boolean){
  for(const e of entries)e.mat.color.copy(on?e.night:e.day)
}
