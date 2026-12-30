import {canopy} from './canopy'
import {moxiangScreen} from './moxiang'
import * as T from 'three'
import {Batch,surface} from './materials'
import {Structure,Level,ivory,ink,oak,pane} from './structure'

function bookcase(b:Batch,x:number,z:number){
  b.box(x,1.17,z,2.4,2.34,.41,'#764831')
  for(let i=0;i<5;i++){
    b.box(x,.24+i*.41,z,2.44,.055,.54,oak)
    for(let k=0;k<19;k++){
      const h=.25+.091*Math.sin(k*19+i)**2
      b.box(x-1.08+k*.12,.27+i*.41+h/2,z,.105,h,.46,
        ['#c98a57','#d3c5a0','#2c5360','#924133','#739894','#e8e0ce'][(k*5+i)%6])
    }
  }
}
// Room placement and furnishings are illustrative. Only the functions were identified.
function meetingRoom(f:Level){
  const b=f.inside,box=b.box
  box(-9.3,2.2,-9.4,.14,4.4,10.54,'#e6daca')
  f.wall(-9.3,-9.4,.14,10.54)
  f.doorway(-16,-4.18,13.4,2.1,4.5,'#ded4c2')
  b.sign('会 议 室',-16,3.22,-4.04,3,.69,'#5d4536')
  box(-16,2.24,-14.23,6.3,3.2,.23,ink)
  box(-16,2.24,-14.07,6,2.9,.09,'#21405a')
  b.sign('墨香斋   ·   会议室',-16,2.27,-14,5,.78,'transparent')
  box(-16,.8,-9.6,7.72,.19,2.1,'#834832')
  f.fixtures.push([-16,-9.6,8,4])
  for(const s of [-1,1]){
    box(-16+s*2.7,.4,-9.6,.3,.8,1.72,ink)
    for(let j=-3;j<=3;j++){
      chair(b,-16+j,.03,-9.6+s*1.68,'#36404b',-s)
      box(-16+j,.91,-9.6+s*.65,.38,.035,.44,ivory)
    }
  }
}
// Leave the east-west entrance aisle clear. Display and collision use the same rows.
const bookRows=[-9,-4,2.5]
function shop(b:Batch){
  b.sign('新 华 书 店',0,2.92,-13.7,8,1.56,'#ae2029')
  b.sign('收银台',-10,2.61,9.3,2.3,.6,'#9b2623')
  for(const x of [-12,-8]){
    b.box(x,1.48,9,.14,.61,.14,ink)
    b.box(x,1.77,9,.89,.54,.13,ink)
  }
  for(const x of [-12,-5,5,12]){
    const title=['文学','人文','新书','科普'][[-12,-5,5,12].indexOf(x)]
    b.sign(title,x,2.65,3,2,.65,'#a6262b')
    for(const z of bookRows){
      b.box(x,.47,z,4.96,.92,1.68,oak)
      b.box(x,.96,z,5.12,.11,1.86,'#eed5ac')
      for(let j=0;j<11;j++)for(const s of [-1,1]){
        const h=.09+.19*Math.sin(j+x+z)**2
        b.box(x+(j-5)*.429,1.02+h/2,z+s*.45,.33,h,.55,ivory)
        b.box(x+(j-5)*.429,1.03+h,z+s*.45,.34,.02,.55,['#ae4432','#41707c','#ddaa59','#43704a'][(j+s+1)%4])
      }
    }
  }
}

// Front-local X runs south and positive Z points west toward path-51.
function westEntrance(f:Level,w:number,D:number){
  const L=w/2
  const facade=new Batch(f.shell.group),box=facade.box
  facade.group.rotation.y=-Math.PI/2
  const opening=3.84
  f.doors.push({x:-D+.35,z:0,w:opening,west:true})
  for(const side of [-1,1]){
    const span=L-opening/2
    f.wall(-D+.44,side*(L+opening/2)/2,.12,span)
    for(let j=1;j<7;j++)box(side*(opening/2+j*span/7),2.17,D-.36,.09,4.34,.14,ink)
  }
  const trim=new Batch(facade.group)
  f.doorTrim=trim.group
  trim.box(0,1.33,D-.309,.046,2.63,.074,'#384544')
  for(const side of [-1,1]){
    trim.box(.19*side,1.23,D-.18,.042,.81,.042,'#d4d4c9','rod')
    for(const y of [.89,1.57])trim.box(.19*side,y,D-.26,.043,.043,.16,'#c6c6c0')
    trim.box(0,1.33+side*1.28,D-.31,opening,.07,.08,'#404446')
  }
  trim.finish()
  for(const side of [-1,1]){
    for(const offset of [2.14,6.56,10.98,14.99]){
      box(side*offset,2.16,D-.18,.44,4.32,.56,'#505052')
    }
    box(side*(L+2)/2,.46,D-.405,L-2,.91,.16,'#edece5')
    box(side*(L+2)/2,3.31,D-.38,L-2,.085,.18,'#343c3b')
    // Dark plinth, stone sill cap and vertical joints on the white skirting.
    box(side*(L+2)/2,.035,D-.38,L-2,.07,.26,'#565c5c')
    box(side*(L+2)/2,.105,D-.37,L-2,.085,.28,'#777b79')
    box(side*(L+2)/2,.93,D-.315,L-2+.06,.055,.30,'#d8d4c7')
    box(side*(L+2)/2,.90,D-.385,L-2,.03,.20,'#3c4544')
    for(let u=.95;u<L-2;u+=2.44)box(side*(2+u),.50,D-.324,.022,.72,.014,'#cfcdc6')
  }
  box(0,3.07,D-.33,4.12,.21,.4,'#393b3b')
  // A single low sill meets the 14 cm lobby floor and the paved path.
  box(0,-.07,D+.21,8,.14,.43,'#cfcabe')
  box(0,.004,D+.35,7.86,.009,.052,ink)
  const plants=canopy(328)
  for(const s of [-1,1]){
    box(4*s,.48,D-.24,.7,.89,.48,oak)
    plants.tree(4*s,D-.24,2,true)
    plants.shrubs(4*s,D-.24,.68,.48)
  }
  plants.finish(mesh=>facade.group.add(mesh))
  facade.group.add(surface('stone',0,-.067,D+3.83,w,7.66))
  const glazing=new T.MeshStandardMaterial({color:'#1e4650',roughness:.22,transparent:true,opacity:.54,depthWrite:false})
  for(const side of [-1,1]){
    const paneWidth=L-2
    const window=new T.Mesh(new T.PlaneGeometry(paneWidth,3.35),glazing)
    window.position.set(side*(2+paneWidth/2),2.59,D-.442)
    facade.group.add(window)
  }
  facade.finish()
}

export function library(m:Structure){
  const {w,d,rise:h}=m,L=w/2,D=d/2
  m.floors.forEach((f,i)=>{
    const box=f.shell.box,inner=f.inside.box
    if(i===0){
      m.stairs(f,L-3,0,3,9)
      inner(0,-.11,0,w,.22,d,'#dfcdb2')
      f.inside.group.add(surface('timber',0,.006,0,w,d))
    }else{
      meetingRoom(f)
      inner(-2.25,-.11,0,w-4.5,.22,d,'#dfcdb2')
      inner(L-.75,-.11,0,1.5,.22,d,'#dfcdb2')
      for(const s of [-1,1])inner(L-3,-.11,s*(D+4.5)/2,3,.22,D-4.5,'#dfcdb2')
      for(const a of [L-4.5,L-1.5]){
        inner(a,.55,0,.06,1.1,9,pane,'glass');f.wall(a,0,.08,9)
        inner(a,1.12,0,.1,.07,9,oak)
      }
    }
    for(const s of [-1,1]){
      if(i&&s<0){
        box(-L+.47,h/2,0,.08,h,d,pane,'glass')
        f.wall(-L+.47,0,.08,d)
      }else if(s>0){
        box(s*(L-.15),h/2,0,.3,h,d,'#465456')
        f.wall(s*(L-.15),0,.3,d)
      }
      for(let j=0;j<24;j++){
        const u=w*((j+.5)/24-.5),v=s*(D-.53)
        box(u,h/2,v,w/24,h,.08,pane,'glass')
        f.wall(u,v,w/24,.08)
        box(u-w/48,h/2,v,.11,h,.2,ink)
        if(i&&s<0)for(let k=0;k<3;k++)box(u+(k-1)*.64,h/2,s*(D-.24),.15,h,.46,k%2?ink:oak)
      }
      box(0,h-.19,s*(D-.3),w,.38,.6,ink)
    }
    if(!i){
      westEntrance(f,d,L)
      inner(-10,.55,9,12,1.1,1.22,oak)
      inner(-10,1.13,9,12.2,.14,1.37,'#473c32')
      f.fixtures.push([-10,9,12,1.37])
      f.inside.sign('新 华 书 店',-10,.63,9.63,4,.76,'#a62227')
      for(const x of [-12,-5,5,12])for(const z of bookRows)f.fixtures.push([x,z,5.12,1.86])
      for(const x of [5,11]){
        inner(x,.52,9,3,1.04,1.74,'#8b5839')
        inner(x,1.34,9,3,.54,1.75,pane,'glass')
        f.fixtures.push([x,9,3,1.74])
      }
    }
    if(i)for(let z=-10;z<6;z+=3.8)for(const x of [-13,-6,6,13]){
      if(x!==-13||z>=0)f.fixtures.push([x,z,6,2.57])
    }
    f.furnish=b=>{
      if(!i){shop(b);return}
      for(let x=-7.6;x<18;x+=2.55)bookcase(b,x,-D+1.25)
      b.sign('藏书阅览区',4,3.17,-D+1.5,5,.92,'#355055')
      for(let z=-10;z<6;z+=3.8){
        for(const x of [-13,-6,6,13]){
          if(x===-13&&z<0)continue
          b.box(x,.81,z,5.9,.14,1.42,oak)
          for(const s of [-1,1]){
            b.box(x+s*2.61,.4,z,.18,.8,1.27,ink)
            b.box(x+s,1.09,z,.055,.5,.055,ink,'rod')
            b.box(x+s,1.35,z,.6,.3,.37,'#387366','ball')
            for(let k=-2;k<=2;k++){
              b.box(x+k,.25,z+s*1.1,.47,.5,.47,'#977556')
              b.box(x+k,.66,z+s*1.31,.47,.5,.08,oak)
            }
          }
        }
      }
      for(const s of [-1,1])for(let j=0;j<6;j++)bookcase(b,s*(4+j*2.5),D-1.3)
    }
    if(i){
      f.fixtures.push([5,-D+1.25,28,.54],[0,D-1.3,36,.54])
    }
    for(let x=-18;x<=18;x+=6)for(let z=-11;z<=11;z+=5.5)inner(x,h-.33,z,3.6,.09,.24,'#fffad7')
  })
  moxiangScreen(m.floors[1],L,d)
  m.roof.box(0,9.68,0,w,.49,d,'#303944')
  m.roof.group.add(surface('felt',0,9.94,0,w,d))
  // Pale coping around the dark fascia, plus a west gutter and two downpipes.
  for(const s of [-1,1]){
    m.roof.box(0,9.985,s*(d/2-.11),w+.10,.09,.30,'#d8d4c7')
    m.roof.box(s*(w/2-.11),9.985,0,.30,.09,d-.30,'#d8d4c7')
  }
  m.roof.box(-w/2-.05,9.58,0,.16,.12,d,'#6d7679')
  for(const z of [-d/2+.9,d/2-.9]){
    m.roof.box(-w/2-.14,4.8,z,.10,9.2,.10,'#4b5559','rod')
    for(const y of [1.0,3.7,6.4,9.1])m.roof.box(-w/2-.145,y,z,.17,.19,.17,'#727c7f')
  }
}

function chair(b:Batch,x:number,y:number,z:number,color:string,dir=1){
  b.box(x,y+.47,z,.55,.12,.51,color)
  b.box(x,y+.74,z-dir*.245,.55,.52,.09,color)
  for(const s of [-1,1])b.box(x+.197*s,y+.22,z,.056,.45,.34,ink)
}
function truss(b:Batch,w:number,d:number){
  const arch=(x:number)=>17+2.6*(1-(x/(w/2))**2)
  const steel='#d7d6ca',span=w/16
  for(let j=0;j<16;j++){
    const x=j*span-w/2,y=arch(x),h=arch(x+span)
    const rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.atan2(h-y,span))
    b.box(x+span/2,(y+h)/2+.14,0,Math.hypot(h-y,span)+.02,.27,d,'#afb9bc','box',rot)
    for(let i=0;i<6;i++)b.box(x+span*i/6,y+(h-y)*i/6+.29,0,.055,.11,d,'#758189')
    for(let k=0;k<=12;k++){
      const z=(k/12-.5)*(d-.45)
      b.rod([x,y,z],[x+span,h,z],.13,steel)
      b.rod([x,y-1.75,z],[x+span,h-1.75,z],.11,steel)
      b.rod([x,y-1.75,z],[x,y,z],.12,steel)
      if(k===12)continue
      const next=z+(d-.45)/12
      b.rod([x,y-1.75,z],[x+span,h,z],.1,steel)
      b.rod([x,y,z],[x,y-1.75,next],.1,steel)
      b.rod([x,y-1.75,next],[x+span,h,z],.094,steel)
      b.rod([x,y,z],[x,y,next],.115,steel)
      if(k%2&&j%2)b.box(x,y-1.86,z,1.5,.18,.64,'#fffce4')
    }
  }
}
// A02-009 and B01-009/010 show the stage opposite the tiered seats.
// Dimensions are illustrative. Keep a passage behind the stage to the south door.
const stageZ=22, stageWidth=36, stageDepth=6
const blocks=[[5.69,10],[15.69,10],[24.87,8]]
const seatPitch=.82
function eachBlock(visit:(x:number,z:number,count:number)=>void){
  for(let row=0;row<23;row++)for(const side of [-1,1])
    for(const [center,count] of blocks)visit(side*center,-7+row*1.1,count)
}
export function arenaFixtures(ground:Level,assembly:boolean){
  ground.fixtures=[]
  if(assembly){
    ground.fixtures.push([0,stageZ,stageWidth,stageDepth])
    eachBlock((x,z,n)=>ground.fixtures.push([x,z,(n-1)*seatPitch+.55,.61]))
  }else for(const side of [-1,1])ground.fixtures.push([side*15,7,.2,.2])
}
function assemblyStage(b:Batch){
  const box=b.box,front=stageZ-stageDepth/2,back=stageZ+stageDepth/2
  box(0,.42,stageZ,stageWidth,.84,stageDepth,'#80432c')
  box(0,.87,stageZ,stageWidth,.06,stageDepth,'#efbf81')
  for(let i=0;i<4;i++)box(0,.16+i*.18,front-.01,stageWidth,.035,.03,'#dc9e59')
  box(0,7,back-.2,stageWidth,14,.4,'#aa6139')
  box(0,12,front+.7,stageWidth,3.9,1.35,'#ae663d')
  box(0,11.98,front,26,1.66,.12,'#432f2c')
  b.sign('临 沧 市 第 一 中 学',0,11.98,front-.08,25.5,1.42,'#70232a','#ffe1a1',Math.PI)
  function screen(x:number,y:number,z:number,w:number){
    box(x,y,z,w+.38,w*.47+.38,.3,'#22242b')
    box(x,y,z-.17,w,w*.47,.06,'#244969')
    box(x,y-w*.18,z-.21,w,.055,.04,'#d8b16b')
    b.sign('高一新生入学教育',x,y,z-.23,w*.82,w*.12,'transparent','#fff4d5',Math.PI)
  }
  screen(0,5.96,back-.6,16)
  for(const s of [-1,1]){
    screen(s*23,6.8,front+.5,8)
    box(s*23,11.8,front+.5,.14,6,.14,ink)
    box(s*17,5.45,front+1,2,9.2,2,'#a65c35')
    box(s*16.62,8,front-.14,.86,3.2,.48,'#202028')
    for(let j=0;j<20;j++){
      const x=s*(12.3+j*.19)
      box(x,5.45,front+.44+.14*Math.cos(j*1.6),.23,9.1,.38,
        ['#691628','#8b1f32','#591023','#400f1c'][j%4])
    }
  }
  box(0,9.68,front+.33,31.8,.79,.55,'#5a1321')
  box(0,1.33,front+1.74,10,.86,.85,'#73382a')
  box(0,1.79,front+1.74,10.2,.08,1,'#b87845')
  for(let i=-2;i<=2;i++){
    box(i*2,1.97,front+1.95,.67,.88,.15,'#43292b')
    box(i*2,1.95,front+1.38,.48,.23,.06,'#f3d3ae')
  }
  box(0,14.55,front-1,34,.14,.2,ink)
  for(const x of [-15,-5,5,15])box(x,16.22,front-1,.075,3.34,.075,ink)
  for(let i=-10;i<=10;i++){
    box(i*1.55,14.2,front-1,.44,.63,.54,'#25242b')
    box(i*1.55,13.87,front-1,.34,.05,.41,'#fff1cd','light')
  }
}
export function arena(m:Structure){
  const {w,d}=m,L=w/2,D=d/2
  const [ground,stands]=m.floors
  const box=ground.shell.box,upper=stands.inside.box
  // Public photos show the arts building as a white block with a red band,
  // broad blue-grey glazing and pale roof edges, not the earlier timber-orange box.
  const amber='#e6e1d6'
  ground.inside.group.add(surface('timber',0,0,0,w,d))
  for(const s of [-1,1]){
    for(let j=0;j<35;j++){
      const t=(j/35-.5)*d
      box(s*(L-.2),8.4,t+.34,.35,16.8,.57,'#c7432f')
      box(s*(L-.62),5.5,t+d/70,.36,11,d/35,amber)
      box(s*(L-.62),13.96,t+d/70,.13,6,d/35,pane,'glass')
      box(s*(L-.69),1,t+d/70,.52,2,d/35,'#d4d0c6')
    }
    ground.wall(s*(L-.62),0,.5,d)
    ground.doorway(0,s*(D-.26),w,6,16.88,amber)
    for(let j=0;j<40;j++){
      const x=w*((j+.5)/40-.5)
      box(x,9,s*(D-.55),.07,14,.11,'#cbc6ba')
      box(x,8.46,s*(D-.09),.32,16.92,.18,'#c7432f')
    }
    for(let j=0;j<33;j++){
      const x=w*(j/32-.5),h=2.6*(1-(x/L)**2)
      if(h>0)m.roof.box(x,17+h/2,s*(D-.22),w/32,h+.1,.38,'#d8d4c9')
    }
    for(let j=0;j<11;j++)box((j-5)*6.6,14,s*(D-.64),4.7,2.9,.15,'#607e86')
  }
  ground.shell.sign('艺 体 楼',0,7,D-.01,13,2,'#f1eee6','#b22c20')
  // Front returns: threshold band over the doors, a red cap rail that ties the
  // vertical posts, and fine amber panel joints between them.
  for(const s of [-1,1]){
    ground.shell.box(0,2.78,s*(D-.155),w,.22,.30,'#d5d0c2')
    ground.shell.box(0,16.78,s*(D-.10),w,.22,.34,'#8b3729')
    ground.shell.box(0,16.64,s*(D-.13),w,.06,.26,'#4f2a22')
    for(let j=0;j<40;j+=2)ground.shell.box(w*(j/40-.5),9.8,s*(D-.158),.028,13.7,.02,'#c9c4b8')
  }
  for(let j=-4;j<=4;j++)if(j)ground.inside.box(j*8,2.15,-13,.79,4.3,1,amber)
  upper(0,-.23,-12.5,w-2,.46,3,amber)
  for(let j=0;j<14;j++){
    const z=-14.5-j
    upper(0,.46*j-.19,z,w-2,.38,1.03,'#a27458')
  }
  for(let j=0;j<5;j++){
    const a=(j-2)*14.6
    for(let row=0;row<14;row++)stands.fixtures.push([a,-14.5-row,12.3,.7])
  }
  stands.furnish=b=>{
    for(let j=0;j<5;j++)for(let row=0;row<14;row++)for(let k=0;k<20;k++)
      chair(b,(j-2)*14.6+(k-9.5)*.61,row*.46,-14.5-row,j===0||j===4?'#ecc143':'#bc192b')
  }
  for(let j=-2;j<=2;j++){
    const x=j*14.6
    if(j!==0)ground.wall(x,-13,1,1)
    upper(x,1.1,-11.06,12.8,.065,.08,ivory)
    upper(x,.57,-11.06,12.8,.97,.05,pane,'glass')
    for(let i=-20;i<=20;i++)upper(x+i*.31,.35,-11.06,.047,.7,.04,ivory)
    stands.wall(x,-11.06,12.8,.13)
  }
  stands.inside.sign('施教因材丹心一片培桃李，为师做表热血满腔育栋梁',0,.26,-10.95,49,1.25,'#af2430')
  for(const s of [-1,1]){
    ground.inside.sign('看台  ↑',s*33.6,3.89,-10.94,1.84,.47,'#264e52')
    m.stairs(ground,s*36,-6.5,2.8,9)
    for(const j of [1,3])m.stairs(stands,s*j*7.3,-21,2,14,6.44,false)
  }
  arenaFixtures(ground,false)
  for(const layout of [0,1]){
    const b=new Batch(ground.root);m.layouts.push(b.group);b.group.visible=!layout
    if(!layout){
      for(const s of [-1,1]){
        b.box(0,.025,7+s*9,34,.04,.1,ivory)
        b.box(s*17,.025,7,.1,.04,18,ivory)
        b.box(s*15,1.53,7,.17,3,.17,ink)
        b.box(s*14.6,3.48,7,.1,1.25,2,'#eae7d6')
        const hoop=new T.Mesh(new T.TorusGeometry(.31,.048,7,26),new T.MeshStandardMaterial({color:'#d85322'}))
        hoop.rotation.x=Math.PI/2;hoop.position.set(s*14.2,3.05,7);b.group.add(hoop)
      }
      b.box(0,.025,7,.1,.04,18,ivory)
      const ring=new T.Mesh(new T.RingGeometry(2.9,3,48),new T.MeshBasicMaterial({color:'#fffef6'}))
      ring.rotation.x=-Math.PI/2;ring.position.set(0,.05,7);b.group.add(ring)
    }else assemblyStage(b)
    b.finish()
  }
  ground.furnish=()=>{
    const seats=new Batch(m.layouts[1])
    eachBlock((x,z,n)=>{
      for(let j=0;j<n;j++)chair(seats,x+(j-(n-1)/2)*seatPitch,0,z,ivory)
    })
    seats.finish()
  }
  truss(m.roof,w,d)
}
