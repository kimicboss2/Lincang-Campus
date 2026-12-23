import * as T from 'three'
import {Batch,surface} from './materials'
import {data} from './data'

type Box=(x:number,y:number,z:number,w:number,h:number,d:number,color:string)=>void
// The local front faces +Z. The west gate group turns this to -X.
export function gateBlocks(west:boolean,x:number,z:number,pad:number){
  const u=Math.abs(x)
  if(!west){
    if(Math.abs(x+11.9)<.25+pad&&Math.abs(z+4.3)<.25+pad)return true
    if(u<8+pad&&z> -1.05-pad&&z<2.15+pad)return true
    if(u>=17-pad&&u<=30+pad&&Math.abs(z)<3.7+pad)return true
    return Math.abs(u-16.4)<.12+pad&&Math.abs(z-3)<.15+pad
  }
  return u<5+pad&&Math.abs(z)<1+pad || u>10-pad&&u<18+pad&&Math.abs(z)<4+pad
}
export function buildGate(west:boolean,add:(m:T.Mesh)=>void,box:Box){
  const lattice=new Batch(new T.Group())
  const lamps=new Batch(new T.Group())
  const half=west?5:8, width=half*2
  const dark='#293847',stone=west?'#3b424c':'#abaeb3',cap='#ece7d9'
  const outer=west?18:30,inner=west?10:19
  const plaque=document.createElement('canvas')
  plaque.width=1536;plaque.height=320
  const ctx=plaque.getContext('2d')!
  // The south name wall is the dark maroon stone tablet with gold characters
  // seen in public photos; the west gate keeps its grey stone face.
  ctx.fillStyle=west?stone:'#4b211e';ctx.fillRect(0,0,1536,320)
  if(!west){
    ctx.fillStyle='#6a332d'
    for(let i=0;i<20;i++)ctx.fillRect(i*80,100,2,220)
    for(const a of [160,240])ctx.fillRect(0,a,1536,2)
  }
  ctx.fillStyle=west?'#16232d':'#230e0c';ctx.fillRect(0,0,1536,101)
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='700 75px sans-serif';ctx.fillStyle='#ff553e'
  ctx.shadowBlur=10;ctx.shadowColor='#ff3128'
  ctx.fillText(west?'尚 善 尚 美 ， 人 人 有 责':'爱 国　　 敬 业　　 诚 信　　 友 善',768,50)
  ctx.shadowColor='#312b25';ctx.shadowOffsetY=4;ctx.shadowBlur=4
  ctx.fillStyle=west?'#fffef4':'#f6ce7d'
  ctx.font='bold 139px "STKaiti","KaiTi","Noto Serif CJK SC",serif'
  ctx.fillText([...data.school.name].join('  '),768,209,1460)
  const texture=new T.CanvasTexture(plaque)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  const panel=new T.Mesh(new T.PlaneGeometry(width,2.8),new T.MeshBasicMaterial({map:texture}))
  panel.name=west?"west-plaque":"south-plaque"
  panel.position.set(0,2,.82);add(panel)
  if(!west){
    // The left blade bears a small oval and the two-character gate name.
    // Keep the crest abstract, as the source does not resolve the insignia.
    const badge=document.createElement('canvas')
    badge.width=badge.height=256
    const pen=badge.getContext('2d')!
    pen.fillStyle='#20232a'
    pen.beginPath();pen.ellipse(128,72,112,64,0,0,Math.PI*2);pen.fill()
    pen.strokeStyle='#c5a96a';pen.lineWidth=6;pen.stroke()
    pen.beginPath();pen.ellipse(128,72,83,44,0,0,Math.PI*2);pen.stroke()
    pen.font='bold 78px sans-serif';pen.textAlign='center';pen.fillText('南 门',128,232)
    const stamp=new T.CanvasTexture(badge)
    stamp.colorSpace=T.SRGBColorSpace
    const name=new T.Mesh(new T.PlaneGeometry(1.35,1.38),new T.MeshBasicMaterial({map:stamp,alphaTest:.45}))
    name.position.set(-21.22,5.22,-.908);add(name)
    // Stone tablet and frame around the emblem on the first blade.
    box(-21.22,5.22,-.938,1.72,1.82,.04,'#2b323a')
    box(-21.22,6.17,-.93,1.88,.11,.10,'#d8d4c7')
    box(-21.22,4.27,-.93,1.88,.11,.10,'#d8d4c7')
    for(const s of [-1,1])box(-21.22+s*.885,5.22,-.93,.11,1.79,.10,'#d8d4c7')
    // Display: metal bezel, hood and a stepped stone pedestal.
    box(-11.9,4.15,-4.06,6.94,3.30,.06,'#161d24')
    box(-11.9,5.955,-4.27,7.14,.14,.44,'#394148')
    box(-11.9,2.345,-4.27,7.14,.14,.44,'#394148')
    for(const s of [-1,1])box(-11.9+s*3.51,4.15,-4.27,.12,3.52,.44,'#394148')
    box(-11.9,6.075,-4.28,7.36,.07,.62,'#58626a')
    box(-11.9,.36,-4.3,.98,.72,.56,'#bdb9ad')
    box(-11.9,.74,-4.3,1.06,.08,.64,'#d6d2c6')
    box(-11.9,4.15,-4.3,6.82,3.53,.3,'#20252c')
    box(-11.9,1.26,-4.3,.42,2.52,.44,'#717878')
    // The campus-facing side is plain stone, without the street plaque.
    for(let i=-8;i<=8;i++)box(i*.92,1.99,-.808,.906,2.77,.025,stone)
  }
  box(0,1.95,0,width,2.98,1.6,stone)
  box(0,.32,0,width+.6,.64,2,dark)
  box(0,3.51,0,width+.25,.16,1.84,dark)
  // Central wall: base joints, stone sill, plaque surround and stepped cornice.
  for(let i=0;i<3;i++)box(0,.12+i*.17,1.004,width+.6,.012,.018,'#3d474f')
  box(0,.645,0,width+.62,.035,2.03,'#9a9e9e')
  box(0,.675,1.01,width+.62,.11,.34,'#d7d3c6')
  box(0,.735,1.02,width+.64,.05,.34,'#e5e1d5')
  box(0,.605,1.075,width+.58,.022,.20,'#4b5458')
  for(const s of [-1,1]){
    box(s*(width/2+.12),1.99,.855,.24,2.78,.15,'#c6c3ba')
    box(s*(width/2+.015),1.99,.94,.045,2.78,.045,'#e3dfd2')
    box(s*(width/2+.26),1.99,.82,.06,2.62,.10,'#8f9295')
  }
  box(0,3.405,.93,width+.34,.055,.07,'#d7d3c7')
  box(0,3.447,0,width+.30,.03,1.92,'#3d454a')
  box(0,3.507,0,width+.34,.09,1.96,'#c9c5ba')
  box(0,3.60,0,width+.58,.12,2.06,'#ded9cc')
  box(0,3.675,0,width+.64,.03,2.12,'#eeeade')
  box(0,.12,0,outer*2,.24,9,'#c9c5ba')
  // Paved apron around the piers, then the street the gate opens onto.
  add(surface('stone',0,.247,0,outer*2,8.8))
  box(0,.17,4.55,outer*2,.16,.26,'#bdb8aa')
  box(0,.262,4.55,outer*2,.02,.30,'#d8d3c6')
  box(0,.256,4.18,outer*2-.8,.012,.16,'#9fa3a1')
  // Continue the forecourt over the clipped edge of the image.
  box(0,-.91,11,outer*2,2.04,14,west?'#bab7ae':'#959ea2')
  add(surface('asphalt',0,.113,11,outer*2,14))
  if(!west){
    box(0,-.925,29,outer*2,2.04,22,'#868f94')
    add(surface('asphalt',0,.098,29,outer*2,22))
    // Edge lines and a broken centre line on the street side.
    for(const z of [18.55,39.35])box(0,.102,z,outer*2-.5,.008,.12,'#e9e6da')
    for(let i=-10;i<=10;i+=2)box(i*1.45,.103,29,1.05,.008,.15,'#f1eee2')
    box(0,.103,18.1,outer*2,.008,.18,'#e9e6da')
  }
  for(const side of [-1,1]){
    const x=(outer+inner)/2*side,w=outer-inner
    if(west){
      box(x,2.2,0,w,4.4,7.8,'#854f42')
      box(x,4.46,0,w+.6,.34,8.4,cap)
      box(x,4.68,0,w+.78,.09,8.58,'#ded9cb')
      box(x,4.255,0,w+.62,.035,8.44,'#6a625c')
      box(x,.2,0,w+.08,.4,7.9,'#8c7d74')
      box(x,2.05,3.95,w-1.4,2.6,.18,dark)
      for(let i=-2;i<=2;i++)box(x+i,2.1,4.08,.095,2.64,.1,cap)
      box(x,.55,4,w,.18,.55,cap)
    }else{
      // South photo: highest blade next to the drive, lower blades
      // stepped out towards the street, large square stone courses.
      for(let j=0;j<3;j++){
        const a=side*(inner+3.1+j*2.38),h=10.85-j*.86,v=j*1.41-1.63
        const low=j===2?4.4:0
        box(a,(h+low)/2,v,6.16,h-low,1.28,'#787e88')
        for(const face of [-1,1]){
          const n=Math.round((h-low)/.88),step=(h-low)/n
          for(let r=0;r<n;r++)for(let k=-3;k<=3;k++){
            box(a+k*.88,low+(r+.5)*step,v+face*.66,.862,step-.016,.05,
              (r+k+j)%4===0?'#b2b6bd':'#b9bcc2')
          }
        }
        box(a,h+.04,v,6.18,.1,1.4,'#d1d2d2')
        // Crown bead, shadow reveal, and a granite dado on grounded blades.
        box(a,h+.115,v,6.30,.05,1.50,'#e8e4d8')
        box(a,h-.04,v,6.20,.04,1.44,'#5c6367')
        if(low>0)box(a,low+.01,v,6.20,.06,1.38,'#666d75')
        else{
          box(a,.31,v,6.20,.62,1.42,'#7b818a')
          box(a,.655,v,6.26,.07,1.48,'#c2c6cb')
        }
      }
      box(side*28.91,2.2,1.19,1.54,4.4,1.29,stone)
      box(side*28.91,4.47,1.19,1.72,.14,1.47,'#d5d1c6')
      box(side*28.91,.35,1.19,1.60,.70,1.35,'#80868e')
      box(side*28.91,.73,1.19,1.64,.06,1.39,'#c3c7cc')
      box(side*26.5,2.14,1.5,4.55,4.28,.19,'#424b57')
      for(let j=-2;j<=2;j++)box(side*26.5+j,2.1,1.64,.084,4.2,.13,cap)
      const booth=side*20.35
      box(booth,1.49,2.3,2.55,2.9,2.31,'#ebeae4')
      box(booth,2,3.48,2.25,1.21,.07,'#435a69')
      box(booth-side*1.29,2,2.31,.05,1.23,1.95,'#435a69')
      for(let j=-1;j<=1;j++)box(booth+j*.73,2,3.54,.057,1.26,.04,cap)
      box(booth,2.98,2.33,2.94,.14,2.68,'#d1d6d7')
      // Guard booth trim: plinth, window sill, fascia and roof cap.
      box(booth,.26,2.3,2.62,.44,2.38,'#727a7f')
      box(booth,.505,2.3,2.60,.05,2.36,'#d8d6cf')
      box(booth,2.855,2.31,2.58,.09,2.38,'#cfd2d1')
      box(booth,3.065,2.33,2.88,.035,2.62,'#f3f1ea')
      box(booth,1.345,3.535,2.36,.06,.16,'#d6d7d2')
      box(booth,2.635,3.50,2.34,.045,.08,'#c9cccb')
      lamps.box(booth,3.33,2.3,.42,.03,.16,'#ffefc6','light')
      // Folded scissor gates leave both pedestrian lanes open.
      for(let i=0;i<9;i++)for(const direction of [-1,1]){
        const u=side*(17.16+i*.214),z=.91+direction*.034
        lattice.rod([u-.18,.3,z],[u+.18,1.86,z],.048,'#81919d')
      }
      const pole=side*16.4
      box(pole,5,3,.16,10,.16,'#858e95')
      box(pole,10,3,2.7,.14,.29,cap)
      for(const i of [-1,1])box(pole+i,10.03,3,.72,.24,.54,'#899399')
      box(pole,.22,3,.46,.44,.46,'#7e878d')
      box(pole,.46,3,.32,.06,.32,'#d3cfc2')
    }
    for(let j=0;j<10;j++){
      const u=side*(inner-.21-j*.18)
      box(u,1.12,.65,.09,1.8,.14,dark)
    }
    for(const y of [.5,1.83])box(side*(inner-1),y,.65,2,.11,.17,'#828b8a')
    for(let i=0;i<3;i++){
      const u=side*(half+.9+i*.6)
      box(u,.93,.63,.24,1.6,.38,'#667a7c')
      box(u,1.45,.63,.27,.2,.41,cap)
    }
  }
  lattice.finish()
  for(const m of [...lattice.group.children])if(m instanceof T.Mesh)add(m)
  if(!west){
    // Street bollards, open white barrier sections and the painted crossing.
    for(let j=-10;j<=10;j++){
      const u=j*1.54
      if(Math.abs(j)===8||Math.abs(j)===9)continue
      box(u,.77,4.29,.19,1.04,.19,'#89949a')
      box(u,1.19,4.29,.2,.09,.2,'#dfb860')
      box(u,.295,4.29,.30,.09,.30,'#7a848a')
    }
    for(const s of [-1,1]){
      for(let i=0;i<40;i++)box(s*(15.3+i*.36),.76,5.03,.048,1.25,.055,'#e6e9ea')
      for(const y of [.22,1.32])box(s*22.42,y,5.03,14.4,.082,.09,'#eceeed')
      for(const x of [15.3,29.34]){
        box(s*x,.79,5.03,.13,1.22,.14,'#eceeed')
        box(s*x,1.42,5.03,.19,.06,.2,'#f6f6f2')
      }
    }
    // Red barrier band framed by a stone curb and cap; it also carries the
    // small warm wash uplights that graze the name wall at night.
    box(0,.47,1.6,width+.3,.4,1.18,'#795249')
    for(let i=-18;i<=18;i++)box(i*.43,.79+(i%3)*.04,1.62,.48,.43,.92,i%2?'#932e36':'#723033')
    box(0,.505,1.62,width+.38,.07,1.08,'#cfc9bc')
    box(0,1.105,1.62,width+.38,.08,1.10,'#dbd6c9')
    box(0,1.058,1.62,width+.38,.022,.98,'#8b8f8f')
    for(let i=-18;i<=18;i+=6)box(i*.43,1.15,1.62,.02,.022,1.04,'#7c8080')
    for(const x of [-4.5,-1.5,1.5,4.5]){
      box(x,1.19,1.72,.16,.08,.12,'#343c43')
      lamps.box(x,1.235,1.72,.10,.02,.07,'#ffedc0','light')
    }
    for(let i=-7;i<=7;i++)box(i*1.27,.15,11,.67,.07,9,'#f9f5e8')
  }
  lamps.finish()
  for(const m of [...lamps.group.children])if(m instanceof T.Mesh)add(m)
}
