import {deck,towerArrival} from './tower'
import {storeMatch,stores,third} from './storefront'
import {pillarText} from './outdoor'
import {enterable,levels} from './structure'
import {parts,referenceOnly,layer,type Part} from './scenario'
import * as T from "three"
import './style.css'
import logo from './mark.svg'
import research from '../campus-sources.md?url'
import report from '../validation-report.md?url'
import photo from '../campus-reference.png'
import {data, features, campus, pixel, xyz, get, confidence, groups, keyPitch, missing, type Feature, type Group, type Certainty} from './data'
import {icon} from './icons'
import {roomCount} from './dorm'
import {createView} from './view'
import {clearStudy,showStudy} from './study'
import type {Calibration} from './landscape'

const $=(id:string)=>document.getElementById(id)!
const btn=(id:string,ic:string,title:string,txt='',cl='')=>'<button id="'+id+'" title="'+title+'" aria-label="'+title+'" class="'+cl+'">'+(ic?icon(ic):'')+txt+'</button>'
const esc=(t:string)=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const warning='OSM 轮廓与校方公布面积存在约 22% 偏差，待核界'
const address='<dl class="address"><dt>校方地址</dt><dd>'+data.school.address+'</dd><dt>高德标注</dt><dd>'+data.school.alternateAddress.text+'</dd></dl><p>两种门牌记录并存，尚未核实道路更名或别名关系。</p>'
const header=document.querySelector('header')!
header.innerHTML='<div class="brand"><img alt="" src="'+logo+'"><h1>'+data.school.name+'</h1><b>'+data.school.scope+'</b><span>3D 校园地图</span></div>'+
  '<div class="modes">'+btn('orbit','cube','轨道俯瞰','轨道俯瞰','on')+btn('walk','walk','地面漫游','地面漫游')+'</div>'+
  '<div class="links">'+btn('about','info','校园信息','<span>校园信息</span>')+'<i></i>'+btn('help','help','操作指南')+btn('fullscreen','expand','全屏显示')+'</div>'
$('warning').innerHTML=icon('alert',16)+'<span>卫星图描摹 · 位置与尺寸待核</span>'
$('tools').innerHTML='<button id="north" title="指向正北" aria-label="指向正北" class="card"><span id="needle"><b>N</b><svg viewBox="0 0 24 30" width="24" height="30"><path fill="#eb604f" d="M12 0L4 15h16Z"/><path fill="#4a5d5d" d="M12 30 4 15h16Z"/><path fill="#000" opacity=".13" d="M12 0v30l8-15Z"/></svg></span></button>'+
  '<div class="card toolkit">'+btn('plus','plus','放大')+btn('minus','minus','缩小')+'<i></i>'+btn('home','target','回到全校视野')+btn('plan','','切换正俯视与斜视','2D')+'</div>'+btn('night','','切换日夜','夜景','card')
$('open-panel').innerHTML=icon('layers')+'图层'
$('jumps').innerHTML='<strong>'+icon('pin',18)+'快捷定位</strong>'+
  [['dining','building','食堂区'],['north','school','北排'],['sport','field','球场区'],['library','book','墨香斋'],['south','gate','南门'],['west','gate','西门']].map(([id,ic,t])=>btn('jump-'+id,ic,id==='sport'?'定位球场区':'查看'+t+' · 位置待核实',t)).join('')
$('walk-tip').innerHTML='<span><b>W A S D</b> 移动　<b>Shift</b> 加速　拖动转向</span><em>遇到建筑或参考边界</em><button id="advance" aria-pressed="false">前进</button>'+btn('leave','close','退出漫游','退出漫游')
const destinations=parts.filter(enterable)
const destination=document.createElement('select')
destination.id='destination'
destination.className='card'
destination.setAttribute('aria-label','漫游地点')
destination.add(new Option('漫游地点…',''))
const outdoors=new Map([
  ['campus',{name:'中心广场',start:[728,620],to:[728,360]}],
  ['axis',{name:'升旗广场 · 红柱与连廊',start:[718,463],to:[718,329]}],
  ['moxiang',{name:'墨香斋 · 西侧主路入口',start:[947,300.5],to:[974,300.5]}],
  ['lake',{name:'人工湖 · 湖畔',start:[312,224],to:[260,285]}],
  ['field',{name:'操场',start:[218,590],to:[218,430]}],
  ['west',{name:'西门内侧',start:[72,220],to:[250,220]}],
  ['south',{name:'南门内侧',start:[741,715],to:[741,420]}]
])
for(const [key,item] of outdoors)destination.add(new Option(item.name,key))
destination.add(new Option('红柱 · 旋转楼梯','tower'))
const visits=new Map([
  ['stairs',{kind:'wing',name:'教学楼 · 折返楼梯'}],
  ['dormstairs',{kind:'dorm',name:'宿舍 · 折返楼梯'}],
  ['sage',{kind:'southGate',name:'南门 · 孔子像'}],
  ['motto',{kind:'bridge',name:'旗杆 · 看校训石'}],
  ['studio',{kind:'bridge',name:'科技楼 · 二楼录播室'}],
  ['skywalk',{kind:'bridge',name:'四楼 · 天桥到行政楼'}],
  ['swans',{kind:'pond',name:'湖畔 · 黑天鹅'}],
  ['assembly',{kind:'arts',name:'艺体楼 · 入学教育集会'}],
  ['pavilion',{kind:'multiHall',name:'综合馆 · 南立面'}]
])
for(const [id,entry] of visits)destination.add(new Option(entry.name,id))
destination.add(new Option('校园超市','market'))
destination.add(new Option('3号楼 · 高三1班门口','senior1'))
destination.add(new Option('1号楼 · 103 教室','classroom'))
destination.add(new Option('1号宿舍楼 · 505 样间（楼号待确认）','505'))
destination.add(new Option('西南看台 · 中央台阶','stands'))
destination.add(new Option('505 · 封闭阳台与洗漱台','wash'))
destination.add(new Option('505 · 独立卫浴两间','wc505'))
for(let i=1;i<=4;i++)destination.add(new Option(i+'号楼 · 教师办公室','office'+i))
const labIds=['biology','chemistry','physics']
labIds.forEach((id,i)=>destination.add(new Option('5号楼 · '+['生物','化学','物理'][i]+'实验室',id)))
for(const p of destinations)destination.add(new Option((p.label||get(p.featureId).title)+'入口',p.id))
$('tools').after(destination)
const panel=$('panel')
const mobile=()=>innerWidth<820
const sets=Object.keys(confidence) as Certainty[]
const enabled=new Set(sets)
const layers=new Set(groups.map(g=>g[0]))
const groupOf=(f:Feature)=>groups.find(g=>g[0]===f.group)!
let selected:Feature|undefined, category:Group|undefined, query='', refOn=false
let toastTimer=0
function toast(text:string){
  $('toast').textContent=text
  $('toast').classList.add('show')
  clearTimeout(toastTimer);toastTimer=window.setTimeout(()=>$('toast').classList.remove('show'),2700)
}
if(mobile())document.body.classList.add('compact')
const view=createView((f,part)=>open(f,false,part),walk=>{
  document.body.classList.toggle('walking',walk)
  if(!walk)document.body.classList.remove('cinema')
  $('orbit').classList.toggle('on',!walk);$('walk').classList.toggle('on',walk)
  $('walk-tip').hidden=!walk
  if(walk){collapse(true);if(refOn)setRef(false)}
  else{releaseStick();document.body.classList.remove('blocked');collapse(mobile())}
})
function collapse(compact:boolean){
  if(document.body.classList.contains('compact')===compact)return
  document.body.classList.toggle('compact',compact)
  view.resize()
}
function namedPart(f:Feature){
  const text=query.trim().replace(/^(?:教学楼|实验楼)([1-6])$/, '$1号').replace(/^([56])号?教学楼$/, '$1号实验楼')
  if(!text)return
  if(f.id==='canteen'&&storeMatch(text)>=0)return parts.find(p=>third(p))
  const matches=parts.filter(p=>p.featureId===f.id&&p.label?.includes(text))
  if(new Set(matches.map(p=>p.label)).size===1)return matches[0]
}
function match(f:Feature){
  const part=namedPart(f)
  return enabled.has((part?.confidence??f.p.confidence) as Certainty)&&layers.has(f.group)&&
    (!category||category===f.group)&&(!query.trim()||f.search.includes(query.trim().toLowerCase())||!!part)
}
function apply(){
  const found=features.filter(match)
  if(query.trim()){
    const exact=(f:Feature)=>Number((namedPart(f)?.label??f.title)===query.trim())
    found.sort((a,b)=>exact(b)-exact(a))
  }
  view.filter(new Set(found.map(f=>f.id)),selected?.id||'')
  return found
}
function visualize(f:Feature){
  const type=f.id==='library'?'book':f.group==='other'&&['area','landscape','landmark'].includes(f.p.kind)?'pin':groupOf(f)[2]
  return '<span class="symbol '+f.group+'">'+icon(type,18)+'</span>'
}
function badge(f:Feature,part?:Part){
  if(part?.label)return '<small class="status '+part.confidence+'">'+confidence[part.confidence as Certainty]+'</small>'
  return '<small class="status '+f.p.confidence+'">'+(f.group==='gate'&&f.p.confidence==='inferred'?'待核实':confidence[f.p.confidence])+'</small>'
}
let assembly=false
function open(f:Feature,focus:boolean,part?:Part){
  view.inspect()
  if(!part)part=parts.find(p=>p.featureId===f.id&&['library','arts'].includes(p.kind))
  const target=part&&(part.label||['library','roof','stair','annex','domeWing','gallery'].includes(part.kind))?part:focus?namedPart(f)??parts.find(p=>p.featureId===f.id&&p.label===f.title):undefined
  const store=third(target)?storeMatch(query.trim()):-1
  // A single search result can be one end of the bridge. Restore its surroundings.
  if(target){
    query='';category=undefined
    layers.add('other')
    if(refOn)setRef(false)
  }
  if(!match(f)){
    query='';category=undefined
    layers.add(f.group);enabled.add(f.p.confidence)
  }
  if((referenceOnly.has(f.id)||f.group==='road')&&!refOn)setRef(true)
  if((f.id==='canteen'||f.id==='library'||focus&&f.group==='pitch'&&!referenceOnly.has(f.id))&&refOn)setRef(false)
  selected=f
  if(mobile())$('reference').classList.remove('expanded')
  collapse(false);apply();details(f,target)
  if(focus){
    const model=target??parts.find(p=>p.featureId===f.id)
    if(model&&!modelLayers.has(layer(model)))$('layer-'+layer(model)).click()
    if(target&&store>=0){if(mobile())collapse(true);view.storeView(target,store)}
    else view.goTo(f,target)
  }
}
function details(f:Feature,target?:Part){
  clearStudy()
  const p=f.p
  const links=p.sourceIds.map(k=>data.sources[k])
  if(p.source&&p.source!==links[0]?.url)links.unshift({url:p.source,title:'OpenStreetMap · '+f.id})
  const correction='按卫星图，此处不再绘制球场。原面只在 OSM 参考层显示。'
  const info=f.group==='pitch'&&!referenceOnly.has(f.id)?'<p class="note">场地依卫星截图描摹，OSM 原位置见参考图层。</p>':referenceOnly.has(f.id)?'<p class="note">'+correction+'</p>':f===campus?'<p class="note">'+warning+'</p>'+address:''
  const hypotheses=[...new Set((target?[target]:parts.filter(p=>p.featureId===f.id)).map(p=>
    '<p class="note">'+(p.confidence==='placeholder'?'占位':'布局推断')+' · '+esc(p.inference_basis)+
    (p.floors_range&&p.kind!=='library'?' 试排 '+p.floors_range.join('–')+' 层。':'')+' '+esc(third(p)?'从廊桥往北看，首层依次为校医室、校园超市、三食堂入口。顺序由用户指认，开间宽度和招牌为示意。':p.alternative)+'</p>'))].join('')
  const preview=f.middle||target?'':'<div id="study"><span>'+(f.id==='library'?'两层示意 · 非实测尺寸':'占位锚点 · 待定位')+'</span>'+ (f.id==='library'?'<b>2F<br>1F</b>':'')+'</div>'
  const note=f.middle||target?'':(f.id==='library'?'层数已核实，形状与层高仅作图解。':'此锚点没有地理坐标。')+'示意区与实际地图分离，可拖动旋转。'
  const focusText=target?.kind==='auditorium'?'查看报告厅小入口':target&&['technology','administration','bridge'].includes(target.kind)?'查看北排廊桥':target?'查看'+(target.label||f.title):'定位到此要素'
  const focusButton=btn('focus','target',focusText,focusText,'primary')
  const partLinks=!target&&['canteen','wings','dorm'].includes(f.id)?parts.filter(p=>p.featureId===f.id&&p.label):[]
  panel.innerHTML='<div class="panelhead">'+btn('back','back','返回图层')+'<h2>要素详情</h2>'+btn('hide','close','收起面板')+'</div><div class="scroll detail">'+
    '<div class="object">'+visualize(f)+'<h3>'+esc(target?.label??f.title)+'</h3>'+badge(f,target)+'</div>'+
    '<div class="meta">'+(target?'场景部件 · '+target.id:esc(f.type)+'　/　'+f.id)+'</div>'+
    (third(target)?'<h4>面向三食堂 · 从左到右</h4><div class="cut-row">'+stores.map((s,i)=>btn('store'+i,'',s.name,s.name)).join('')+'</div>':'')+
    (target?focusButton:'')+(target?.kind==='bridge'?'<p>红柱南面竖排黄字「'+pillarText+'」</p>':'')+(target&&!['grove','stands'].includes(target.kind)?'<section id="inside"></section>':'')+hypotheses+preview+(note?'<p class="hint">'+note+'</p>':'')+
    partLinks.map(p=>btn(p.id,'target','查看'+p.label,'查看'+p.label,'primary')).join('')+
    (p.levels?'<strong class="levels">'+p.levels+' 层 · 一楼新华书店，二楼藏书、阅览及会议室</strong>':'')+
    (target&&links.length?'<h4>关联资料 · '+esc(f.title)+'</h4>':'')+
    '<p>'+(f.id==='library'?'楼层用途按用户补充。会议室暂设二楼西北角，位置与家具为示意。两层结构有公开报道支持。':esc(p.description))+'</p>'+info+
    '<h4>待补字段</h4><p class="missing">'+missing(f).join('、')+'</p>'+
    '<h4>资料来源</h4>'+(links.length?links.map(s=>'<a target="_blank" rel="noopener" href="'+esc(s.url)+'">'+esc(s.title)+icon('link',15)+'</a>').join(''):'<p>用户指认，暂无独立公开来源。</p>')+
    (f.middle?focusButton:'')+'</div>'
  if(target&&third(target))stores.forEach((_,i)=>$('store'+i).onclick=()=>{
    if(mobile())collapse(true)
    view.storeView(target,i)
  })
  if(target&&$('inside'))insideControls(target)
  $('back').onclick=()=>{selected=undefined;list()}
  $('hide').onclick=()=>{selected=undefined;list();collapse(true)}
  for(const p of partLinks)$(p.id).onclick=()=>open(f,true,p)
  if(!f.middle&&!target)showStudy($('study'),f)
  else $('focus').onclick=()=>{view.goTo(f,target);if(mobile())collapse(true)}
}
function insideControls(p:Part){
  const inside=$('inside'),canEnter=enterable(p),hall=p.kind==='arts'
  let level=0,xray=false
  inside.innerHTML='<div class="cut-row">'+btn('xray','','外墙半透明','X-Ray')+
    (p.kind==='bridge'?btn('tower-door','','红柱西侧入口','走进红柱'):'')+
    (third(p)?btn('shop-door','','校园超市入口','进入超市'):'')+
    (canEnter?btn('enter','','从正面入口漫游','从入口漫游'):'')+'</div>'+
    (canEnter?'<div class="cut-row">'+Array.from({length:levels(p)},(_,i)=>btn('cut'+(i+1),'','查看'+(i+1)+'层',(i+1)+'F')).join('')+
    btn('cut0','','恢复屋顶','屋顶')+'</div>':'')+
    (hall?'<div class="cut-row">'+btn('game','','比赛场地','比赛场地')+btn('meeting','','报告会座椅','报告会座椅')+'</div>':'')+
    '<p class="hint">'+(p.kind==='bridge'||p.kind==='technology'?'中庭上方镂空。二楼录播室位置及陈设为示意。四楼穿过红柱，经天桥可到行政楼门厅。':p.kind==='pond'?'湖内两只黑天鹅按用户描述展示。':p.kind==='dining'?'首层开放探索，餐位、售餐窗口及货架按常见布局示意。':p.kind==='dorm'?'五层 · 每间四组上下铺。尽头为封闭阳台、左厕及右侧洗漱台。走廊端部折返楼梯上下，门牌及开间示意。':p.kind==='wing'&&p.number!<5?'高三1班在3号楼四楼，其他班级为分区示意。各层楼梯旁设教师办公室，位置与工位示意。倒计时按北京时间、6 月 7 日计算。':p.kind==='wing'&&p.number!>=5?'实验楼 · 生物、化学、物理分室与设备为示意。':p.kind==='auditorium'?'进门右侧是主席台，座位前低后高。台阶、排数和家具尺寸为示意。':p.kind==='library'?'1F 新华书店 · 2F 藏书、阅览与会议室。会议室西北角位置为示意。':canEnter?'图示复原 · 室内布局与尺寸待核。靠近门自动开启，沿楼梯上下。':'仅有外观示意，暂无室内资料。')+'</p>'
  const sync=()=>{
    $('xray').setAttribute('aria-pressed',String(xray))
    if(canEnter)for(let i=0;i<=levels(p);i++)$('cut'+i).setAttribute('aria-pressed',String(level===i))
    if(hall){
      $('game').setAttribute('aria-pressed',String(!assembly))
      $('meeting').setAttribute('aria-pressed',String(assembly))
    }
  }
  function show(){
    if(mobile())collapse(true)
    view.inspect(p,level,xray)
    sync()
  }
  sync()
  $('xray').onclick=()=>{xray=!xray;show()}
  for(const [id,item] of visits){
    if(id.endsWith('stairs')||id==='motto'&&p.kind!=='bridge')continue
    if(item.kind!==p.kind&&!(p.kind==='technology'&&item.kind==='bridge'))continue
    const button=document.createElement('button')
    button.className='primary'
    button.textContent=item.name
    button.onclick=()=>visit(id)
    inside.append(button)
  }
  if(p.kind==='bridge')$('tower-door').onclick=()=>visit('tower')
  if(third(p))$('shop-door').onclick=()=>visit('market')
  if(!canEnter)return
  for(let i=0;i<=levels(p);i++)$('cut'+i).onclick=()=>{level=i;if(!i)xray=false;show()}
  if(hall)for(const id of ['game','meeting'])$(id).onclick=()=>{
    assembly=id==='meeting';view.setAssembly(assembly);level=2;show()
  }
  $('enter').onclick=()=>{
    level=0;xray=false;sync()
    if(!modelLayers.has(layer(p)))$('layer-'+layer(p)).click()
    view.enter(p);collapse(true)
    toast(p.kind==='dining'?'沿中间通道前往取餐窗口':p.kind==='dorm'?'向前走进宿舍，靠外墙上楼，半层平台折返':p.kind==='auditorium'?'走上小台阶，进门右转看主席台':hall?'两翼楼梯通向看台':p.kind==='library'?'东侧上楼，西北角为会议室示意':'沿外廊进入教室，两端靠外墙上楼，半层平台折返')
  }
}
function showRows(){
  const found=apply()
  const searching=!!query.trim()||!!category||enabled.size!==3
  const nav=$('rows')
  const unlocated=found.length>0&&found.every(f=>!f.middle)
  const resultTitle=category?groups.find(g=>g[0]===category)![1]:'筛选结果'
  nav.innerHTML=searching?
  '<div class="resulthead"><strong>'+resultTitle+' · '+found.length+'</strong><button id="resetFilter">清除筛选</button></div>'+
  (unlocated?'<p class="no-pos">尚无实测坐标，点选可查看示意。</p>':'')+
  (found.length?found.map(f=>{
    const part=namedPart(f)
    const name=third(part)?stores[storeMatch(query.trim())]?.name:undefined
    return '<button class="record" data-id="'+f.id+'">'+visualize(f)+'<span>'+esc(name??part?.label??f.title)+(f.middle?'':'<sub>待定位</sub>')+'</span>'+badge(f,part)+'</button>'
  }).join(''):'<div class="empty">未找到匹配要素<br>请调整关键词或图层</div>'):
  groups.map(([key,name,ic])=>{
    const on=layers.has(key)
    return '<div class="row '+(on?'':'muted')+'"><button data-kind="'+key+'" title="查看'+name+'列表"><span class="symbol '+key+'">'+icon(ic,18)+'</span>'+name+
    '<span class="count">'+features.filter(f=>f.group===key).length+'</span></button><button class="eye" data-eye="'+key+'" aria-label="'+(on?'隐藏':'显示')+name+'" aria-pressed="'+on+'">'+icon(on?'eye':'off',18)+'</button></div>'
  }).join('')
  const reset=$('resetFilter')
  if(reset)reset.onclick=()=>{category=undefined;query='';sets.forEach(s=>enabled.add(s));groups.forEach(([k])=>layers.add(k));list()}
  nav.querySelectorAll<HTMLButtonElement>('[data-kind]').forEach(b=>b.onclick=()=>{
    category=b.dataset.kind as Group;layers.add(category);showRows()
  })
  nav.querySelectorAll<HTMLButtonElement>('[data-eye]').forEach(b=>b.onclick=()=>{
    const key=b.dataset.eye as Group
    if(layers.has(key))layers.delete(key);else layers.add(key)
    showRows()
  })
  nav.querySelectorAll<HTMLButtonElement>('[data-id]').forEach(b=>b.onclick=()=>open(get(b.dataset.id!),true))
  $('total').textContent=found.length+' / '+features.length
  $('count-label').title='当前可筛选记录 '+found.length+' 条，含 '+found.filter(f=>!f.middle).length+' 条无坐标记录'
  $('shortcut').hidden=!!query
  $('clear').hidden=!query
}
function list(){
  clearStudy()
  panel.innerHTML='<div class="panelhead">'+icon('layers',21)+'<h2>地图图层</h2><span id="count-label"><span id="total"></span></span>'+btn('hide','collapse','收起面板')+'</div>'+
    '<label class="search">'+icon('search',18)+'<input type="search" placeholder="搜索地点或要素" aria-label="搜索地点或要素"><kbd id="shortcut">/</kbd>'+btn('clear','close','清空搜索')+'</label>'+
    '<div class="filters">'+sets.map(s=>'<button class="status '+s+'" data-cert="'+s+'" aria-pressed="'+enabled.has(s)+'">'+confidence[s]+'</button>').join('')+'</div>'+
    '<div class="scroll" id="rows"></div>'+
    '<div class="refrow"><button id="tune">'+icon('image',19)+'参考底图'+icon('tune',16)+'</button><button id="switch" role="switch" aria-label="显示参考底图" aria-checked="'+refOn+'"><i></i></button></div>'
  $('hide').onclick=()=>collapse(true)
  const input=panel.querySelector('input')!
  input.value=query
  input.oninput=()=>{query=input.value;showRows()}
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)panel.querySelector<HTMLButtonElement>('.record')?.click()}
  $('clear').onclick=()=>{query=input.value='';showRows();input.focus()}
  panel.querySelectorAll<HTMLButtonElement>('[data-cert]').forEach(b=>b.onclick=()=>{
    const s=b.dataset.cert as Certainty
    if(enabled.has(s))enabled.delete(s);else enabled.add(s)
    b.setAttribute('aria-pressed',String(enabled.has(s)));showRows()
  })
  $('switch').onclick=()=>setRef(!refOn)
  $('tune').onclick=()=>{if(!refOn)setRef(true);else expandRef(!$('reference').classList.contains('expanded'))}
  showRows()
}
const defaults:Calibration={x:0,z:0,scale:100,rotation:0,opacity:60}
const values={...defaults}
const sliders:[keyof Calibration,string,number,number,number,string][]=[
  ['x','X 偏移',-300,300,.5,' m'],['z','Z 偏移',-300,300,.5,' m'],['scale','缩放',50,150,.1,'%'],
  ['rotation','旋转',-180,180,.1,'°'],['opacity','透明度',0,100,1,'%']
]
try{
  const saved=JSON.parse(localStorage.getItem('lc-calibration-v1')||'{}')
  for(const [k,,lo,hi] of sliders)if(Number.isFinite(saved[k])&&saved[k]>=lo&&saved[k]<=hi)values[k]=saved[k]
}catch{ /* Private browsing may prevent persistence. */ }
function expandRef(on:boolean){
  $('reference').classList.toggle('expanded',on)
  if(on&&mobile())collapse(true)
}
function setRef(on:boolean){
  if(on&&view.walking)view.stopWalking()
  refOn=on
  $('warning').querySelector('span')!.textContent=on?warning:'卫星图描摹 · 位置与尺寸待核'
  $('overlay').setAttribute('aria-pressed',String(on))
  $('switch')?.setAttribute('aria-checked',String(refOn))
  $('reference').classList.toggle('enabled',refOn)
  expandRef(on)
  view.calibrate(on,values)
  if(on)view.top()
}
function buildSliders(){
  $('reference').innerHTML='<div class="panelhead">'+icon('tune')+'<h2>底图校准</h2>'+btn('reduce','minus','最小化校准')+btn('disable','close','关闭参考底图')+'</div>'+
    '<div class="sliderbody">'+sliders.map(([k,label,min,max,step,unit])=>'<label>'+label+'<input type="range" aria-label="'+label+'" id="slide-'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+values[k]+'"><output>'+values[k]+unit+'</output></label>').join('')+
    '<p>+X 向东，+Z 向南。仅调整图片，不修改坐标。</p><div>'+btn('reset','reset','重置参数','重置')+btn('align','target','正北俯视','正北俯视')+'</div></div>'+btn('maximize','tune','展开校准','底图校准')
  for(const [k,,,,,unit] of sliders){
    const input=$('slide-'+k) as HTMLInputElement
    input.oninput=()=>{
      values[k]=input.valueAsNumber;input.nextElementSibling!.textContent=values[k]+unit
      view.calibrate(refOn,values)
      try{localStorage.setItem('lc-calibration-v1',JSON.stringify(values))}catch{}
    }
  }
  $('reset').onclick=()=>{Object.assign(values,defaults);buildSliders();view.calibrate(refOn,values);try{localStorage.removeItem('lc-calibration-v1')}catch{}}
  $('align').onclick=()=>view.top()
  $('reduce').onclick=()=>expandRef(false)
  $('maximize').onclick=()=>expandRef(true)
  $('disable').onclick=()=>setRef(false)
}
function dialog(info:boolean){
  const el=document.querySelector('dialog')!
  el.innerHTML='<div class="panelhead">'+icon(info?'school':'help')+'<h2>'+(info?'校园信息':'操作指南')+'</h2>'+btn('dismiss','close','关闭')+'</div><div class="dialogbody">'+
    (info?'<h3>云南省'+data.school.name+' · '+data.school.scope+'</h3>'+address+'<p class="note">'+warning+'</p><p>校方公布占地 '+data.school.reportedAreas.landMu+' 亩。OSM 参考面约 '+data.school.osmAreaApproxM2.toLocaleString()+' 平方米，未经测绘核界。</p><h4>资料核查 · '+data.checkedOn+'</h4><p>原始资料 '+data.features.length+' 条，另有 '+(features.length-data.features.length)+' 条用户补充记录。共 '+features.filter(f=>f.middle).length+' 条有坐标。独立示意区展示无坐标要素，不参与地图碰撞。学校图标为界面设计，非校徽。</p><div class="downloads"><a download="validation-report.md" href="'+report+'">校验报告 ↗</a><a download="campus-sources.md" href="'+research+'">调研资料 ↗</a><a href="'+photo+'" download="campus-reference.png">参考图 ↗</a></div>':
    '<h4>轨道俯瞰</h4><p>3D 单指拖动旋转，2D 单指拖动平移。双指可平移或捏合缩放。鼠标右键平移，滚轮缩放。点击地图、标签或图层列表查看资料。按 / 搜索，Esc 返回。</p><h4>地面漫游</h4><p>点宿舍楼、教学楼、艺体楼或墨香斋可切换楼层、透视外墙或从入口漫游。靠近门自动开启。教学楼两端、艺体楼两翼及墨香斋东侧有楼梯。WASD 移动，Shift 加速，拖动环视。漫游时按 H 隐藏界面。左下摇杆或方向键移动，点前进持续行走，再点停下。顶部可返回广场。围墙按参考轮廓示意。检测校区边界与显示中的主要体块。</p><h4>性能</h4><p>按 F2 或地址加 ?stats=1 查看帧率、绘制调用和三角面数。地址加 ?quality=low 可切到省电画质（关闭实时阴影、限制像素比并减少近景树冠细节）。漫游持续掉帧时会自动降低渲染分辨率。</p><h4>图层与置信度</h4><p>点眼睛切换图层，点图层名展开要素。彩色标签可组合筛选。已核实仅指资料中可证实的事实。推断使用虚线或半透明材质，占位采用淡色线框。全部实际线面均为推断。</p><h4>示意范围</h4><p>草地、树木、道路宽度、球场划线及地台厚度均为装饰。黑天鹅、远山、看台与艺体楼造型、楼栋编号位置、宣传栏文字、旗杆和门卫室均为艺术化推断，不代表实测。墨香斋沿用卫星图蓝顶建筑的位置，按用户要求展示深灰屋顶，南门、西门按照片试排。顶部开关仅控制新增场景，侧栏控制原始记录。参考底图来自同一份 OSM 数据，不提供独立校界证据。</p>')+'</div>'
  $('dismiss').onclick=()=>el.close()
  el.showModal()
  el.onclick=e=>{if(e.target===el)el.close()}
}
$('open-panel').onclick=()=>{expandRef(false);collapse(false)}
$('home').onclick=()=>{selected=category=undefined;query='';groups.forEach(([k])=>layers.add(k));sets.forEach(k=>enabled.add(k));list();view.home()}
$('plan').onclick=()=>view.isTop?view.home():view.top()
$('plus').onclick=()=>view.zoom(.7);$('minus').onclick=()=>view.zoom(1.42)
$('north').onclick=()=>view.northUp()
$('orbit').onclick=()=>{if(view.walking)view.stopWalking();else view.home()}
$('walk').onclick=()=>{if(!view.walking){
    const from=selected
    selected=category=undefined
    query=''
    layers.add('pitch')
    layers.add('campus_outline')
    enabled.add('inferred')
    list()
    view.startWalking(from)
  }}
$('leave').onclick=()=>view.stopWalking()
$('fullscreen').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{toast('浏览器未允许全屏，可尝试使用 F11')}
}
$('about').onclick=()=>dialog(true);$('help').onclick=()=>dialog(false)
for(const zone of ['dining','north'] as const){
  $('jump-'+zone).onclick=()=>{
    if(refOn)setRef(false)
    $('home').click()
    if(!modelLayers.has('inferred'))$('layer-inferred').click()
    if(mobile())collapse(true)
    view.region(zone)
  }
}
for(const id of ['library','south','west','sport']){
  $('jump-'+id).onclick=()=>{
    const f=id==='sport'?keyPitch:get(id)
    open(f,true)
    if(mobile()&&(f.middle||f.group==='gate'))collapse(true)
  }
}
const stick=$('stick')
const advance=$('advance')
function autoMove(on:boolean){
  advance.setAttribute('aria-pressed',String(on))
  advance.textContent=on?'停下':'前进'
  view.walker.setStick(0,on?1:0)
}
advance.onclick=()=>{
  const on=advance.getAttribute('aria-pressed')!=='true'
  releaseStick()
  autoMove(on)
}
window.addEventListener('keydown',e=>{
  if(advance.getAttribute('aria-pressed')==='true'&&/^(Key[WASD]|Arrow|Space)/.test(e.code))autoMove(false)
})
function steer(e:PointerEvent){
  const b=stick.getBoundingClientRect()
  const v=new T.Vector2(e.clientX-b.x-b.width/2,e.clientY-b.y-b.height/2).clampLength(0,32)
  stick.firstElementChild!.setAttribute('style','transform:translate('+v.x+'px,'+v.y+'px)')
  const radius=v.length()
  // Centre dead zone and a progressive low-speed range for lining up with doors.
  const speed=Math.pow(Math.max(0,radius-4)/28,1.45)
  v.setLength(speed)
  view.walker.setStick(v.x,-v.y)
}
let finger:number|undefined
function releaseStick(){
  const id=finger
  finger=undefined
  if(id!==undefined&&stick.hasPointerCapture(id))stick.releasePointerCapture(id)
  stick.firstElementChild!.removeAttribute('style')
  autoMove(false)
}
stick.onpointerdown=e=>{
  if(finger!==undefined||e.button!==0)return
  autoMove(false)
  stick.setPointerCapture(e.pointerId)
  finger=e.pointerId
  steer(e)
}
stick.onpointermove=e=>{if(finger===e.pointerId)steer(e)}
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=(e:PointerEvent)=>{
  if(e.pointerId===finger)releaseStick()
}
function suspend(){
  releaseStick()
  view.walker.resetInput()
}
window.addEventListener('blur',suspend)
window.addEventListener('pagehide',suspend)
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else view.resize()})
$('map').addEventListener('webglcontextlost',suspend)
window.addEventListener('keydown',e=>{
  if(e.isComposing||document.querySelector('dialog[open]'))return
  if(e.code==='F2'&&!e.repeat){const box=document.getElementById('stats');if(box)box.hidden=!box.hidden;return}
  if(view.walking&&e.code==='KeyH'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!(e.target instanceof HTMLInputElement)){
    document.body.classList.toggle('cinema')
    $('map').focus({preventScroll:true})
    return
  }
  if(e.key==='Escape'){
    if(view.walking)view.stopWalking()
    else if(refOn)setRef(false)
    else if(selected){selected=undefined;list()}
    else if(query||category||enabled.size!==sets.length)$('resetFilter')?.click()
    else collapse(true)
  }
  if(e.key==='/'&&!(e.target instanceof HTMLInputElement)){
    e.preventDefault();collapse(false);selected=undefined;list();panel.querySelector('input')!.focus()
  }
})
matchMedia('(max-width:819px)').addEventListener('change',e=>{
  if(!view.walking)collapse(e.matches)
})
list()
buildSliders()

const modelLayers=new Set<string>(sets)
for(const id of sets){
  const button=$('layer-'+id)
  button.onclick=()=>{
    if(modelLayers.has(id))modelLayers.delete(id)
    else modelLayers.add(id)
    button.setAttribute('aria-pressed',String(modelLayers.has(id)))
    view.setLayers(modelLayers)
  }
}
$('overlay').onclick=()=>setRef(!refOn)

function nightMode(on:boolean){
  document.body.classList.toggle('night',on)
  $('night').setAttribute('aria-pressed',String(on))
  $('night').textContent=on?'日景':'夜景'
  view.setNight(on)
}
$('night').onclick=()=>nightMode(!document.body.classList.contains('night'))
function visit(id:string){
  const outdoor=outdoors.get(id)
  if(outdoor){
    suspend()
    if(refOn)setRef(false)
    view.inspect()
    collapse(true)
    if(!view.walking)view.startWalking()
    view.walker.enter(xyz(pixel(outdoor.start),1.7),xyz(pixel(outdoor.to),id==='axis'?12:id==='moxiang'?4.72:1.7))
    toast(navigator.maxTouchPoints?'左下摇杆移动 · 拖动画面转向':'WASD 移动 · 拖动转向 · H 隐藏界面')
    return
  }
  const office=/^office([1-4])$/.exec(id)
  const lab=labIds.indexOf(id)
  const senior=id==='senior1'
  const bunks=id==='bunks'||id==='wash'||id==='505'||id==='wc505'
  const room=bunks||senior||id==='classroom'||lab>=0
  const shortcut=visits.get(id)
  const p=shortcut?parts.find(p=>p.kind===shortcut.kind&&(!id.endsWith('stairs')||p.number===1)):id==='tower'?parts.find(p=>p.kind==='bridge'):id==='market'?destinations.find(third):office?destinations.find(p=>p.kind==='wing'&&p.number===Number(office[1])):id==='stands'?parts.find(p=>p.kind==='stands'):destinations.find(p=>bunks?p.kind==='dorm'&&p.number===1:room?p.kind==='wing'&&p.number===(senior?3:lab>=0?5:1):p.id===id||p.kind===id)
  if(!p)return
  suspend()
  if(refOn)setRef(false)
  if(!modelLayers.has(layer(p)))$('layer-'+layer(p)).click()
  const f=get(p.featureId)
  if(!match(f)||p.kind==="bridge"||id==='sage'){
    category=undefined
    query=''
    if(id==='sage'){enabled.add(get('plaza').p.confidence);layers.add(get('plaza').group);if(!modelLayers.has('inferred'))$('layer-inferred').click()}
    if(p.kind==='bridge'){enabled.add(get('wings').p.confidence);layers.add(get('wings').group)}
    enabled.add(f.p.confidence)
    layers.add(f.group)
    list()
  }
  collapse(true)
  if(shortcut){
    view.inspect()
    if(!view.walking)view.startWalking()
    const tech=parts.find(q=>q.kind==='technology')!
    const point=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
    if(id.endsWith('stairs')){
      const side=p.kind==='wing'?1:-1
      const x=p.x+side*(p.size_m[0]/2-(side===1?.93:1.34))
      view.walker.enter(point(x,1.84,p.z+p.size_m[1]/2-.79),point(x,3.24,p.z-2))
      toast('靠外墙一侧上楼，到半层平台后转身走另一跑')
      return
    }
    if(id==='assembly'){
      assembly=true
      view.setAssembly(true)
      view.walker.enter(point(p.x,6.14,p.z-12.45),point(p.x,5,p.z+22))
      toast('艺体楼看台 · 集会布置按照片示意，沿两侧楼梯可下场')
      return
    }
    if(id==='sage'){
      const tree=parts.find(q=>q.id==='path-57')!
      view.walker.enter(point(tree.x,1.7,tree.z+22),point(tree.x,2.2,tree.z+16.58))
    }
    if(id==='motto'){
      const x=parts.find(q=>q.id==='path-56')!.x,z=parts.find(q=>q.id==='path-55')!.z
      view.walker.enter(point(x,1.7,z-3.3),point(x,1.7,z-30))
    }
    if(id==='studio')view.walker.enter(point(tech.x+23.6,5.44,p.z),point(tech.x+12,5.44,p.z))
    if(id==='skywalk')view.walker.enter(point(tech.x+21,deck+1.7,p.z),point(p.x+16,deck+1.7,p.z))
    if(id==='swans')view.walker.enter(point(p.x,1.7,p.z+22),point(p.x,.35,p.z+10))
    if(id==='pavilion')view.walker.enter(point(p.x,1.7,p.z+37),point(p.x,7,p.z))
    toast(id==='skywalk'?'向前穿过红柱，沿天桥进入行政楼':shortcut.name)
    return
  }
  if(id==='tower'){
    view.inspect()
    if(!view.walking)view.startWalking()
    const {start,target}=towerArrival(p)
    view.walker.enter(start,target)
    toast('向前进门，右转沿旋梯上楼')
    return
  }
  if(id==='market'){
    view.enter(p,true)
    toast('校园超市 · 货架陈设为示意')
    return
  }
  if(office){
    view.visitOffice(Number(office[1]))
    toast(office[1]+'号教学楼 · 一层教师办公室')
    return
  }
  if(p.kind==='stands'){
    view.inspect()
    if(!view.walking)view.startWalking()
    const target=new T.Vector3(p.x,2.9,p.z)
    view.walker.enter(new T.Vector3(p.x+p.size_m[0]/2+5,1.7,p.z),target)
    toast('沿黄色踏步上看台，转身看操场')
    return
  }
  let floorNo=5,roomNo=5
  if(bunks){
    // D01: the sample room is addressed explicitly, and missing floors/rooms
    // are reported instead of silently opening 104.
    const q=new URLSearchParams(location.search)
    floorNo=Number(q.get('floor')??5)
    roomNo=Number(q.get('room')??5)
    const count=roomCount(p.size_m[0])
    if(!Number.isInteger(floorNo)||!Number.isInteger(roomNo)||floorNo<1||floorNo>5||roomNo<1||roomNo>count){
      toast('样例宿舍没有 '+(Number.isFinite(floorNo)?floorNo:'?')+' 层 '+(Number.isFinite(roomNo)?roomNo:'?')+' 号房（楼号待确认）')
      return
    }
  }
  view.enter(p,room,id==='wash'?0:id==='wc505'?1:lab>=0?lab:2,senior,floorNo-1,bunks?roomNo-1:undefined)
  toast(bunks
    ?id==='wc505'
      ?`${p.label}（样例楼号待确认）· ${floorNo} 层 ${roomNo} 号房 · 两间独立卫浴，各含蹲厕与淋浴`
      :`${p.label}（样例楼号待确认）· ${floorNo} 层 ${roomNo} 号房 · ${roomNo%2===1?'左侧卫浴、右侧洗漱台':'右侧卫浴、左侧洗漱台'}`
    :senior?'3号楼四层 · 从东侧连廊数第二间':lab>=0?'实验室分布及设备为示意':room?'向上看空调，转身轻点球机可旋转':'向前走进入'+(p.label||f.title))
}
destination.onchange=()=>{
  const id=destination.value
  destination.selectedIndex=0
  destination.blur()
  visit(id)
}
const params=new URLSearchParams(location.search)
if(params.get('night')==='1')nightMode(true)
const walkFrom=params.get('walk')
if(walkFrom)visit(walkFrom)
else if(params.get('focus')==='south'){
  const gate=parts.find(p=>p.kind==='southGate')!
  collapse(true)
  view.goTo(get(gate.featureId),gate)
}
