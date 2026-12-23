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
      // One merchandise mix per bay, so silhouette and colour vary down the rack.
      const palette=[['#c8553d','#e2d6b8','#4f8078','#d9a441','#7c8fa6','#efe7d2'],
        ['#3f6fa5','#d7b65a','#d8e0dd','#a94c3f','#6e9a86','#e7dfc9'],
        ['#d7a13b','#c75a4a','#5b8b6c','#e8dcc0','#8a6ba8','#eab95d'],
        ['#e2c48d','#b8773f','#e5e9e0','#c14f3f','#6a9c9f','#dcc98f']][i]
      for(const s of [-1,1])for(let k=0;k<4;k++)for(let j=0;j<39;j++){
        const z=-6.68+j*.3,base=.22+.44*k,x0=u+s*.33
        let seed=(Math.imul(j+1,7919)+Math.imul(k+1,104729)+i*1009+(s>0?5003:0))>>>0
        const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
        const c=palette[(j+k+(s>0?2:0))%palette.length],n=Math.floor(r()*100)
        if(i===0){
          if(n<56){ // detergent and toiletry bottles
            const h=.24+r()*.16
            b.box(x0,base+h/2,z,.17,h,.17,c,'rod')
            b.box(x0,base+h+.03,z,.075,.06,.075,'#f4efdf')
          }else{ // boxed household goods
            const h=.16+r()*.18
            b.box(x0,base+h/2,z,.3,h,.2,c)
            b.box(x0,base+h*.72,z,.305,.07,.205,'#f4ecd8')
          }
        }else if(i===1){
          if(n<62){ // notebooks and reams stacked flat
            const stack=2+Math.floor(r()*4)
            let y=base
            for(let q=0;q<stack;q++){
              const th=.026+r()*.032
              b.box(x0+s*(q%2?.015:0),y+th/2,z,.26+r()*.1,th,.19+r()*.035,palette[(q+j)%palette.length])
              y+=th
            }
          }else{ // upright folders
            const h=.25+r()*.08
            for(let q=0;q<3;q++)b.box(x0,base+h/2,z-.11+q*.11,.24,h,.07,palette[(j+q)%palette.length])
          }
        }else if(i===2){
          if(n<35){ // pillow bags with crimped ends
            const h=.24+r()*.12
            b.box(x0,base+h/2,z,.32,h,.23,c)
            b.box(x0,base+h*.12,z,.335,.075,.245,'#f7f0dc')
            b.box(x0,base+h+.012,z,.3,.035,.21,'#f3e8c9')
          }else if(n<62){ // tubs and cups
            const h=.18+r()*.09
            b.box(x0,base+h/2,z,.22,h,.22,c,'rod')
            b.box(x0,base+h+.015,z,.2,.046,.2,'#f5eedb')
          }else{
            const h=.18+r()*.15
            b.box(x0,base+h/2,z,.3,h,.21,c)
            b.box(x0,base+h*.68,z,.305,.07,.215,'#f5eedb')
          }
        }else{
          if(n<52){ // milk drinks and yoghurt
            const h=.22+r()*.09
            b.box(x0,base+h/2,z,.16,h,.16,c,'rod')
            b.box(x0,base+h+.025,z,.07,.05,.07,'#f7f4ea')
            if(n<22)b.box(x0,base+h*.62,z,.165,.072,.165,'#f4ecd8')
          }else{ // bread and pastry boxes
            const h=.13+r()*.12
            b.box(x0,base+h/2,z,.3,h,.21,c)
            b.box(x0,base+h*.62,z,.305,.07,.215,'#f3ecd8')
          }
        }
        const tagH=.21+.04*((i+k+j)%4)
        if(k%2===0)b.box(u+s*.52,.22+.44*k+tagH*.55,z,.02,.095,.18,(j+k)%7===0?'#e06248':'#fff0c5')
        b.box(u+s*.55,.19+.44*k,z,.06,.07,.18,(j+k)%11===0?'#e35b45':'#ffe18b')
      }
    })
  }
  for(const [i,dx] of [-7,-3,3,7].entries()){
    const u=x+dx
    for(const side of [-1,1])box(u+side*.87,4.1,4.6,.035,1.0,.035,'#5b6f72')
    box(u,3.3,4.6,1.84,.62,.08,'#f6e9c9')
    f.inside.sign(['新品上市','量贩特惠','热销推荐','每日鲜到'][i],u,3.3,4.65,1.74,.5,['#b23c33','#d79a3e','#2f6b64','#b23c33'][i],'#fff8e6')
  }
  for(let j=-3;j<=3;j++){
    const u=x+j*2,z=-D+1
    box(u,1.34,z,1.97,2.68,1.3,ink)
    box(u,1.28,z+.66,1.83,2.3,.05,'#81bfc6','glass')
    box(u,2.57,z+.7,1.79,.12,.06,'#f8fffa','light')
    for(const t of [-.78,.78])box(u+t,1.22,z+.76,.045,.73,.08,steel)
    for(let r=0;r<4;r++){
      const base=.305+r*.51
      box(u,.28+r*.51,z+.78,1.82,.05,.21,steel)
      for(let k=-4;k<=4;k++){
        const c=colors[(j+r+k+18)%6]
        if((k+j+r+100)%3===0)box(u+k*.19,base+.13,z+.78,.16,.26,.13,'#e9e7de')
        else{
          const h=.28+((k+r)%3)*.045
          box(u+k*.19,base+h/2,z+.78,.13,h,.13,c,'rod')
        }
      }
    }
    f.fixtures.push([u,z,2,1.8])
  }
  box(x,3.2,-D+1.1,7.4,.72,.12,jade)
  f.inside.sign('乳品冷饮 · 鲜食冷藏',x,3.2,-D+1.03,7,.6,jade,'#fff8e6')
  const till=x+4,z=D-5
  box(till,.52,z,4,1,1.3,oak)
  box(till,1.05,z,4.1,.1,1.4,ivory)
  box(till,1.35,z,.16,.55,.14,ink)
  box(till,1.62,z,.93,.58,.1,ink)
  box(till,1.62,z+.055,.84,.48,.02,'#99c9d5')
  f.inside.sign('收银台',till,2.85,z,2,.55,'#b23c33')
  f.fixtures.push([till,z,4.1,1.4])
  details.push(b=>{
    // Slatted timber facing on the till, a candy rack and three pendants.
    for(let k=0;k<20;k++)b.box(till-1.9+k*.2,.53,z+.66,.055,.94,.03,'#b98456')
    b.box(till,.975,z+.67,4,.055,.03,'#8f653f')
    b.box(till,.085,z+.66,4,.07,.04,'#d8c7a5')
    b.box(till-1.55,1.185,z-.28,.55,.16,.25,'#d8d0ba')
    for(let q=0;q<8;q++){
      const qx=till-1.76+(q%4)*.135,qz=z-.37+Math.floor(q/4)*.14
      b.box(qx,1.285,qz,.09,.06,.09,q%3===0?'#d95242':q%3===1?'#e3b54c':'#54877c')
    }
    b.box(till+1.62,1.17,z,.34,.13,.24,'#f2efe6')
    b.box(till+1.62,1.245,z,.3,.03,.2,'#d9d3c4')
    b.box(till-1.9,1.34,z-.15,.12,.46,.12,'#5d7770','rod')
    b.box(till-1.9,1.585,z-.15,.07,.05,.07,'#3f5e59')
    for(const dx of [-1.35,0,1.35]){
      const px=till+dx
      b.rod([px,4.85,z],[px,3.55,z],.02,'#2f3d41')
      b.box(px,3.49,z,.46,.1,.46,'#2f4a4c')
      b.box(px,3.43,z,.38,.04,.38,'#fff2c9','light')
    }
  })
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
