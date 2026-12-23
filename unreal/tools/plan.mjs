// Run with node unreal/tools/plan.mjs whenever the shared footprints change.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const file = path => new URL(path,import.meta.url)
const data=JSON.parse(readFileSync(file('../../prototype/campus-layout.inferred.json'),'utf8'))
const {features,outline_px,pitchRects}=data
const get=id=>features.find(f=>f.id===id)
const byKind=k=>features.filter(f=>f.kind===k)
const southFirst=(a,b)=>b.rect_px[1]-a.rect_px[1]
const numbers=items=>items.sort(southFirst).map(f=>Number(f.label[0]))
for(const east of [true,false]){
  assert.deepEqual(numbers(byKind('wing').filter(f=>(f.rect_px[0]>715)===east)),east?[1,2,3]:[4,5,6])
}
assert.deepEqual(numbers(byKind('dorm').filter(f=>/^\d号宿舍楼/.test(f.label))),[1,2,3,4,5])
assert.equal(Object.keys(pitchRects).length,9)
const ink='#203b40',paper='#f7f5ef',teal='#206b70',rust='#9e513c'
let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -78 1195 900" font-family="Microsoft YaHei, sans-serif" text-anchor="middle">'
function box([x,y,w,h],fill,r=2){
  svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" rx="'+r+'"/>'
}
function label(x,y,s,c=ink,size=15){
  svg+='<text x="'+x+'" y="'+(y+size*.34)+'" font-size="'+size+'" fill="'+c+'">'+s+'</text>'
}
function polygon(points,fill){
  svg+='<polygon points="'+points.join(' ')+'" fill="'+fill+'"/>'
}
box([-30,-78,1195,900],paper)
label(195,-38,'临沧市第一中学　/　校园布局',ink,26)
label(957,-36,'2026  复现草图　　　上北 · 下南　　　北 ↑',teal,17)
polygon(outline_px,'#dbe5d6')
for(const f of byKind('path'))box(f.rect_px,'#fffdf8')
polygon(get('pond-28').shore_px,'#73b8c3')
label(308,297,'人工湖')
box(get('track-01').rect_px,'#c6775e',99)
box([137,371,158,328],'#84ab75',79)
box(get('stands-02').rect_px,'#677e8b')
for(const [i,r] of Object.values(pitchRects).entries()){
  box(r,i?teal:'#639465')
  const [x,y,w,h]=r
  box([x,y+h/2,w,1],paper)
}
label(220,512,'田径场',paper,18)
label(374,386,'篮球场 × 8')
for(const k of ['gallery','bridge','dorm','arts','multiHall','technology','administration','annex','dining','library','wing']){
  for(const f of byKind(k)){
    const [x,y,w,h]=f.rect_px
    const title=k==='library'?'← 墨香斋':k==='wing'?f.label.slice(0,2)+'楼':k==='multiHall'?'':f.label||''
    const known=title && !title.includes('·') && w>=70
    box(f.rect_px,!known?'#aebdb9':k==='wing'?teal:k==='dorm'?'#526b83':rust)
    if(known)label(x+w/2,y+h/2,title,paper,14)
  }
}
box([674,398,89,281],'#eedcc0')
label(718,424,'升旗台')
label(718,544,'升旗广场',ink,17)
label(718,658,'孔子像')
box([651,727,128,24],ink)
label(715,739,'正大门',paper)
label(30,223,'西门')
label(566,795,'灰色为附属结构或用途待核实的体块　·　楼间距与湖岸按参考图估算　·　仅供布局校对',ink,16)
writeFileSync(file('../CampusPlan.svg'),svg+'</svg>\n')
