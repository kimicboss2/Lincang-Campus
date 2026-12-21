import * as T from 'three'
import {trace} from './details'
import {stores,third,storefront} from './storefront'
import {ivory,ink,oak,type Structure,type Level} from './structure'
import type {Batch} from './materials'

const steel='#b8c6c5',jade='#24665f'
export function storeCenter(w:number,i:number){
  const s=stores[i]
  return w*((s.start+s.end)/2-.5)
}

// Extrude the original traced roof, splitting only the south wall at the aisle.
function hallShell(m:Structure,f:Level){
  const pts=trace(m.p)!,shape=new T.Shape(pts.map(v=>new T.Vector2(v.x,-v.y)))
  for(const roof of [false,true]){
    const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:roof?5.45:.13,bevelEnabled:false}),
      new T.MeshLambertMaterial({color:roof?'#b6a890':'#dfddd3'}))
    mesh.rotation.x=-Math.PI/2
    mesh.position.y=roof?4.95:-.13
    ;(roof?m.roof:f.inside).group.add(mesh)
  }
  const box=f.shell.box
  pts.forEach((a,i)=>{
    const b=pts[(i+1)%pts.length],x=(a.x+b.x)/2,z=(a.y+b.y)/2
    const width=Math.abs(a.x-b.x),depth=Math.abs(a.y-b.y)
    m.roof.box(x,10.47,z,width||.27,.3,depth||.27,ivory)
    if(width&&a.x*b.x<0&&z>0){
      for(const end of [a.x,b.x]){
        const w=Math.abs(end)-1.8,u=Math.sign(end)*(1.8+w/2)
        f.wall(u,z,w,.24)
        box(u,.5,z,w,1,.24,ivory)
        box(u,2.36,z,w,2.72,.11,'#64969e','glass')
        for(let j=0;j<=Math.ceil(w/2);j++)box(Math.sign(end)*(1.8+j*w/Math.ceil(w/2)),2.36,z,.085,2.75,.24,ink)
      }
      box(x,4.36,z,width,1.28,.28,ivory)
      box(0,3.21,z,3.6,1,.22,ink)
      f.shell.sign(m.p.label!,0,3.26,z+.13,3.43,.81,jade)
      f.doors.push({x:0,z,w:3.6})
    }else{
      box(x,2.5,z,width||.25,5,depth||.25,ivory)
      f.wall(x,z,width||.25,depth||.25)
    }
  })
}

function market(f:Level,x:number,D:number,details:((b:Batch)=>void)[]){
  const box=f.inside.box
  const colors=['#bd4740','#edb144','#55877d','#f2e3ae','#7487a5','#e58445']
  for(const [i,dx] of [-7,-3,3,7].entries()){
    const u=x+dx
    f.fixtures.push([u,-1,1.16,12])
    box(u,1,-1,.1,2,12,steel)
    for(let k=0;k<=4;k++)box(u,.18+.44*k,-1,1.14,.07,12,ivory)
    f.inside.sign(['日用百货','文具用品','休闲零食','面包牛奶'][i],u,2.19,5.04,1.67,.44,jade)
    details.push(b=>{
      for(const s of [-1,1])for(let k=0;k<4;k++)for(let j=0;j<39;j++){
        const h=.21+.04*((i+k+j)%4),z=-6.68+j*.3
        b.box(u+s*.33,.22+.44*k+h/2,z,.37,h,.24,colors[((j>>2)+k+i)%6])
        if(k%2===0)b.box(u+s*.52,.22+.44*k+h*.55,z,.02,.095,.18,'#fff0c5')
        b.box(u+s*.55,.19+.44*k,z,.06,.07,.18,'#ffe18b')
      }
    })
  }
  for(let j=-3;j<=3;j++){
    const u=x+j*2,z=-D+1
    box(u,1.34,z,1.97,2.68,1.3,ink)
    box(u,1.28,z+.66,1.83,2.3,.05,'#81bfc6','glass')
    box(u,2.57,z+.7,1.79,.12,.06,'#f8fffa','light')
    box(u+.78,1.22,z+.76,.045,.73,.08,steel)
    for(let r=0;r<4;r++){
      box(u,.28+r*.51,z+.78,1.82,.05,.21,steel)
      for(let k=-4;k<=4;k++)box(u+k*.19,.48+r*.51,z+.78,.14,.35,.14,colors[(j+r+3)%6],'rod')
    }
    f.fixtures.push([u,z,2,1.8])
  }
  const till=x+4,z=D-5
  box(till,.52,z,4,1,1.3,oak)
  box(till,1.05,z,4.1,.1,1.4,ivory)
  box(till,1.35,z,.16,.55,.14,ink)
  box(till,1.62,z,.93,.58,.1,ink)
  box(till,1.62,z+.055,.84,.48,.02,'#99c9d5')
  f.inside.sign('收银台',till,2.85,z,2,.55,'#b23c33')
  f.fixtures.push([till,z,4.1,1.4])
}

function meals(f:Level,x:number,D:number,small:boolean,details:((b:Batch)=>void)[]){
  const box=f.inside.box,windows=small?3:7
  for(let j=0;j<windows;j++){
    const u=x+(j-(windows-1)/2)*(small?4.7:5.6),z=-D+4.5
    box(u,.53,z,4.62,1.06,1.23,jade)
    box(u,1.07,z,4.68,.09,1.37,steel)
    for(const s of [-1,1])box(u+s*2.28,1.88,z,.09,1.64,.08,steel)
    box(u,1.87,z,4.5,.83,.056,'#abded6','glass')
    box(u,2.86,z,4.69,.84,.45,oak)
    f.inside.sign('0'+(j+1)+'  '+['米线','家常小炒','套餐','面点','汤饭','蒸菜','粥品'][j],u,2.85,z+.24,4.5,.73,jade)
    for(let k=-2;k<=2;k++){
      box(u+k*.83,1.18,z,.78,.14,.86,steel)
      box(u+k*.83,1.26,z,.68,.035,.75,['#819650','#dc983d','#b35937'][Math.abs(k+j)%3])
    }
    f.fixtures.push([u,z,4.7,1.4])
  }
  for(const s of [-1,1])for(let col=0;col<(small?2:5);col++){
    const u=x+s*(2.7+col*3.5)
    for(let z=-D+8.3;z<D-4;z+=3.46){
      f.fixtures.push([u,z,1.96,2.13])
      details.push(b=>{
        b.box(u,.79,z,1.96,.085,.88,'#e6c695')
        for(const side of [-1,1]){
          b.box(u+.7*side,.39,z,.09,.78,.61,steel)
          for(const end of [-1,1]){
            b.box(u+.53*side,.22,z+.79*end,.08,.44,.08,steel)
            b.box(u+.53*side,.46,z+.79*end,.48,.09,.45,col%2?'#d88443':jade)
          }
        }
        b.box(u,.92,z,.24,.18,.15,ivory)
      })
    }
  }
}

export function dining(m:Structure){
  const {w,d,p}=m,D=d/2,f=m.floors[0],small=third(p)
  const details:((b:Batch)=>void)[]=[]
  if(small){
    storefront(m)
    m.entrance=storeCenter(w,2)
    market(f,storeCenter(w,1),D,details)
  }else hallShell(m,f)
  meals(f,m.entrance,D,small,details)
  f.furnish=b=>details.forEach(draw=>draw(b))
  // Timber dado and wall rails follow the dining bay, with menu boards
  // facing the queue. The traced halls have staggered side returns.
  if(small)for(const edge of [.645,1]){
    const sign=edge===1?-1:1,u=(edge-.5)*(w-.2)+sign*.15
    f.inside.box(u,.59,-.65,.12,1.18,d-1.6,'#ba8459')
    f.inside.box(u,1.21,-.65,.14,.07,d-1.6,oak)
    for(let i=0;i<3;i++)f.inside.sign(['珍惜粮食','光盘行动','文明就餐'][i],u+sign*.08,2.62,(i-1)*6,3,1.04,jade,'#fff9e6',sign*Math.PI/2)
  }
  const start=small?-w*.28:-w/2+2,end=small?w/2:w/2-7
  for(let x=start+2;x<end;x+=4)for(let z=-D+3;z<D-2;z+=4){
    f.inside.box(x,4.69,z,2.65,.1,.51,ink)
    f.inside.box(x,4.62,z,2.54,.06,.43,'#fff8db','light')
  }
  for(let z=-D+3;z<D-1;z+=1.2)f.inside.box((start+end)/2,.009,z,end-start,.012,.018,'#b6b6ad')
}
