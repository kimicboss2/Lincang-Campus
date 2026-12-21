import type {Structure} from './structure'
import type {Part} from './scenario'


// Facing north from the red column. Only the order and shared host were
// identified. Normalized spans are display parameters, not surveyed parcels.
export const stores=[
  {name:'校医室',start:0,end:.22,paint:'#226d68'},
  {name:'校园超市',start:.22,end:.645,paint:'#aa3331'},
  {name:'三食堂入口',start:.645,end:1,paint:'#77492f'}
]
export const third=(p?:Part)=>p?.kind==='dining'&&p.number===3
export function storeMatch(text:string){
  if(!text||text==='三食堂')return -1
  return stores.findIndex(s=>s.name.includes(text))
}
export function storefront(m:Structure){
  const {w,d}=m,D=d/2,f=m.floors[0],b=f.shell,box=b.box
  const trim='#f1ece0',frame='#324851'
  m.roof.box(0,7.6,0,w,4.8,d,'#c9bda8')
  m.roof.box(0,10.15,0,w,.3,d,trim)
  f.inside.box(0,-.07,0,w,.14,d,'#dddcd5')
  box(0,2.54,-D+.1,w,5.08,.2,trim)
  f.wall(0,-D+.1,w,.2)
  for(const fraction of [0,.22,.645,1]){
    const x=(fraction-.5)*(w-.2)
    box(x,2.54,-.5,.2,5.08,d-1,trim)
    f.wall(x,-.5,.2,d-1)
  }
  box(0,5.13,D-1.25,w,.25,2.5,trim)
  for(const [i,s] of stores.entries()){
    const a=(s.start-.5)*w,span=(s.end-s.start)*w,x=a+span/2
    const bays=[5,9,7][i]
    box(x,4.31,D-.32,span-.22,1.49,.39,s.paint)
    b.sign(s.name,x,4.34,D-.1,Math.min(span*.87,i===1?13:9),1.4,s.paint)
    box(x,3.51,D-.46,span-.09,.14,.92,trim)
    if(i===0){
      box(x,2.5,-.6,span,5,d-1.3,'#879996')
      f.wall(x,-.6,span,d-1.3)
    }else f.doors.push({x,z:D-1.11,w:span/bays})
    box(x,4.22,D-1.11,span,1.8,.16,trim)
    for(const side of [-1,1]){
      box(x+side*(span/2-.19),1.8,D-1.36,.38,3.6,2.72,trim)
      box(x+side*(span/2-.19),.36,D-.19,.4,.6,.38,'#978a78')
    }
    for(let j=0;j<bays;j++){
      const u=a+(j+.5)*span/bays
      const door=j===(bays-1)/2
      if(i&&door){
        box(u,3.05,D-1.11,span/bays,.66,.16,frame)
        b.sign(i===1?'校园超市':'三食堂',u,3.03,D-1.02,span/bays-.12,.52,s.paint)
        continue
      }
      f.wall(u,D-1.11,span/bays,i===1?1.76:.21)
      box(u,1.81,D-1.11,span/bays-.08,3.31,.07,door?'#86b2bc':'#678a92','glass')
      box(u,2.85,D-1.07,span/bays,.092,.16,frame)
      box(u-span/bays/2,1.8,D-1.08,.097,3.42,.14,frame)
      if(door){
        box(u,1.5,D-1.05,.07,2.76,.16,frame)
        for(const side of [-1,1])box(u+side*.14,1.46,D-.92,.046,.86,.046,trim,'rod')
      }else{
        box(u,.51,D-1.06,span/bays,.85,.26,trim)
        if(i===1)for(let k=0;k<3;k++){
          box(u,1+k*.53,D-1.71,span/bays,.072,.58,'#d7d0b3')
          for(let q=-3;q<=3;q++)box(u+q*.29,1.21+k*.53,D-1.71,.23,.32,.28,['#d79644','#98a766','#d65e4c'][(q+3+k)%3])
        }
      }
    }
  }
}
