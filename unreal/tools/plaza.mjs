import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const file = path => new URL(path, import.meta.url)
const load = name => JSON.parse(readFileSync(file('../../prototype/'+name+'.json'),'utf8'))
const plan = load('campus-layout.inferred'), records = load('campus-layout')
assert.equal(plan.angle_deg,0,'Rotated layouts require a new transform')
const source = id => {
  const f = plan.features.find(p=>p.id===id)
  assert(f && records.features.some(r=>r.id===f.featureId),id)
  return f
}
const center = id => {
  const [u,v,w,h] = source(id).rect_px
  return [u+w/2,v+h/2,w,h]
}
const [u0,v0] = center('southGate-47')
const rect = id => {
  const [u,v,w,h] = center(id)
  return [(v0-v)*plan.scale,(u-u0)*plan.scale,h*plan.scale,w*plan.scale]
}
const [sx,sy] = rect('path-57')
const [fx] = rect('path-55'), [,fy] = rect('path-56')
const [bx,by,bd,bw] = rect('bridge-18')
const pier = source('bridge-18').pier
const tx=bx, ty=by+pier.offset_u_m
const shapes=[], labels=[]
function add(x,y,z,d,w,h,color,solid=true,kind='Cube'){
  assert([x,y,z,d,w,h].every(Number.isFinite) && Math.min(d,w,h)>0)
  shapes.push({x,y,z,d,w,h,color,solid,kind})
}
function label(x,y,text){labels.push({x,y,text})}
add(106,0,-.25,260,266,.5,'72936e',false)
// Split the union at road edges so coplanar junctions never draw twice.
const roads=[52,53,54,55,56,57,58].map(i=>{
  const [x,y,d,w]=rect('path-'+i)
  return [x-d/2,x+d/2,y-w/2,y+w/2].map(m=>Math.round(m*100))
})
const edges=i=>[...new Set(roads.flatMap(r=>r.slice(i,i+2)))].sort((a,b)=>a-b)
const xs=edges(0), ys=edges(2)
const paving=[]
for(const [i,x] of xs.slice(1).entries()){
  for(const [j,y] of ys.slice(1).entries()){
    if(!roads.some(([a,b,c,d])=>xs[i]>=a && x<=b && ys[j]>=c && y<=d)) continue
    // Emit integer-centimetre centres and widths for the generated C++.
    const [a,b,c,d]=[xs[i],x,ys[j],y].map(v=>2*Math.round(v/2))
    if(b<=a || d<=c) continue
    for(const [l,r,t,u] of paving) assert(a>=r || b<=l || c>=u || d<=t)
    paving.push([a,b,c,d])
    add((a+b)/200,(c+d)/200,.02,(b-a)/100,(d-c)/100,.04,'d6cabc',false)
  }
}
for(const side of [-1,1]){
  add(0,side*19,3.5,5,17,7,'928d88')
  add(0,side*11,4.4,6,2,8.8,'b7b5ae')
}
label(0,0,'南门')
for(const f of plan.features.filter(p=>['wing','technology','administration'].includes(p.kind))){
  const [x,y,d,w]=rect(f.id)
  const h=f.kind==='wing'?15:18
  add(x,y,h/2,d,w,h,'d6d4c8')
  label(x,y,f.label)
  for(let z=2;z<h;z+=3.6) add(x-d/2-.07,y,z,.14,w-.8,1.9,'547484',false)
  for(let k=0;k<=10;k++) add(x-d/2-.18,y+(w-.6)*(k/10-.5),h/2,.25,.48,h,'eeeae1',false)
}
add(bx,by,11.5,bd,bw,4,'929da0',false)
for(const side of [-1,1]){
  for(const end of [-1,1])
    add(bx+end*(bd/2-.45),by+side*(bw/2-.45),4.75,.9,.9,9.5,'cecac3')
  add(bx+side*(bd/2+.03),by,11.6,.06,bw-.7,1.65,'476375',false)
  for(let i=0;i<=16;i++)
    add(bx+side*(bd/2+.09),by+(bw-.7)*(i/16-.5),11.6,.08,.08,1.7,'d3d1c9',false)
}
add(tx,ty,pier.height_m/2,2*pier.radius_m,2*pier.radius_m,pier.height_m,'ab4131',true,'Cylinder')
label(tx,ty,'红柱')
add(sx-14,sy,.46,4,5,.92,'385837')
add(sx-16.58,sy,.62,1.34,1.54,1.24,'252628')
add(sx-16.58,sy,2.28,.82,1.02,2.08,'f2eadd',false,'Cylinder')
add(sx-16.58,sy,3.54,.54,.54,.54,'f2eadd',false,'Sphere')
label(sx-16.58,sy,'孔子像')
add(fx,fy,.32,5.6,12,.64,'a69f96')
add(fx,fy,7.8,.22,.22,14.4,'bbbbbb',false,'Cylinder')
add(fx,fy+1.62,13.85,.03,3,2,'de2910',false)
label(fx,fy,'旗杆')
for(const side of [-1,1]){
  for(let x=30;x<158;x+=9){
    const y=sy+side*(x<66?16:25)
    add(x,y,2.6,.5,.5,5.2,'705342',true,'Cylinder')
    const phase=x*.73+side
    const h=6.8+Math.sin(phase)
    add(x,y,h,5.7,5.3,6.6,'386547',false,'Sphere')
    for(let k=0;k<3;k++){
      const angle=phase+k*2*Math.PI/3
      add(x+1.55*Math.cos(angle),y+1.55*Math.sin(angle),h+.65*Math.sin(angle),
          3.8,3.9,4.4,['49764a','436d43','537a45'][k],false,'Sphere')
    }
  }
}
// Positions in metres. The route keeps a full capsule clear of the raised flag base.
const route=[[-8,0],[5,0],[sx-22,sy+4],[sx-9,sy+4],[fx-15,fy+8],[fx+8,fy+8],[tx-9,ty]]
assert(sx>16.58 && sx<fx && fx<tx && ty<fy)
assert.deepEqual(labels.filter(l=>l.text.includes('号')).sort((a,b)=>b.x-a.x).filter(l=>l.y<0).map(l=>l.text[0]),['6','5','4'])
assert.deepEqual(labels.filter(l=>l.text.includes('号')).sort((a,b)=>b.x-a.x).filter(l=>l.y>0).map(l=>l.text[0]),['3','2','1'])
let distance=0
for(let i=1;i<route.length;i++){
  const [a,b]=route[i-1], [c,d]=route[i], n=Math.ceil(Math.hypot(c-a,d-b)*10)
  distance+=Math.hypot(c-a,d-b)
  for(let j=0;j<=n;j++){
    const x=a+(c-a)*j/n,y=b+(d-b)*j/n
    assert(Math.abs(x-99)<121 && Math.abs(y)<113)
    for(const s of shapes.filter(s=>s.solid)){
      assert(Math.abs(s.x-x)>s.d/2+.45 || Math.abs(s.y-y)>s.w/2+.45,'Blocked near '+[x,y])
    }
  }
}
const cm=m=>Math.round(m*100)
const code=shapes.map((s,i)=>'Place('+[s.kind,...[s.x,s.y,s.z,s.d,s.w,s.h].map(cm),'0x'+s.color,s.solid||i===0].join(', ')+');')
code.push('StartAt('+route[0].map(cm).join(', ')+');')
const svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1090" font-family="Microsoft YaHei,sans-serif">',
'<rect width="1000" height="1090" fill="#faf8f3"/><text x="44" y="52" font-size="26">临沧市一中   /   南门至红柱</text>',
'<text x="44" y="86" fill="#45605c" font-size="16">北 ↑　蓝线为建议步行路线　·　长度约 '+Math.round(distance)+' 米　·　卫星图估算</text>']
const X=y=>500+4*y,Y=x=>955-4*x
for(const s of shapes.filter(s=>s.solid||s.z<.1||s.z===11.5||s.color==='386547')){
  const left=Math.max(40,X(s.y-s.w/2)),top=Math.max(110,Y(s.x+s.d/2))
  svg.push(`<rect x="${left}" y="${top}" width="${X(s.y+s.w/2)-left}" height="${Y(s.x-s.d/2)-top}" fill="#${s.color}" rx="${s.kind==='Cube'?0:s.w*2}"/>`)
}
svg.push('<polyline fill="none" stroke="#064bc2" stroke-width="4" points="'+route.map(([x,y])=>[X(y),Y(x)].join(',')).join(' ')+'"/>')
for(const {x,y,text} of labels){
  const dx=text.includes('号')||text.endsWith('楼')?0:-52
  svg.push(`<text x="${X(y)+dx}" y="${Y(x)+6}" text-anchor="middle" font-size="16" stroke="#fff" stroke-width="4" paint-order="stroke">${text}</text>`)
}
svg.push('<path d="M60 1040h80" stroke="#172c36" stroke-width="4"/><text x="152" y="1046">20 m</text></svg>')
for(const [path,lines] of [['../Source/Lincang/Plaza.inl',code],['../Route.svg',svg]]){
  const content=lines.join('\n')+'\n'
  if(process.argv.includes('--check')) assert.equal(readFileSync(file(path),'utf8').replaceAll('\r\n','\n'),content,path)
  else writeFileSync(file(path),content)
}
console.log(shapes.length,'shapes;',distance.toFixed(1),'m;',route)
