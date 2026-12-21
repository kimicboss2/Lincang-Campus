import * as T from 'three'
import type {Batch} from './materials'

const white='#f4f2eb',dark='#1d2834',silver='#b6c6cb'
export const subjects=['生物','化学','物理']
export const subject=(floor:number,room:number)=>(floor+room)%3

export function tvCorner(b:Batch,c:number,z:number,d:number,front:number){
  const box=b.box
  const pos=new T.Vector3(front+.72,2.57,z-3.19)
  // Local +X is the display normal. Keep the horizontal bezel level.
  const normal=new T.Vector3(c,0,z).sub(pos).normalize()
  const side=new T.Vector3().crossVectors(normal,new T.Vector3(0,1,0)).normalize()
  const up=new T.Vector3().crossVectors(side,normal)
  const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(normal,up,side))
  const joint=pos.clone().addScaledVector(normal,-.06)
  box(front,2.62,joint.z,.09,.38,.27,dark)
  b.rod([front,2.62,joint.z],joint.toArray(),.092,dark)
  box(pos.x,pos.y,pos.z,.12,.96,1.67,'#141a21','box',q)
  pos.addScaledVector(normal,.068)
  box(pos.x,pos.y,pos.z,.02,.89,1.59,'#22374a','box',q)
  const v=z-d/2+.94,cream='#e2d1ae'
  box(front, .82,v,.08,1.64,1.48,cream)
  for(const y of [.06,1.63])box(front+.29,y,v,.63,.09,1.48,cream)
  for(const a of [-.71,0,.71])box(front+.29,.82,v+a,.63,1.62,.05,cream)
  box(front+.6,.84,v-.35,.05,1.49,.67,cream)
  box(front+.64,.94,v-.1,.05,.22,.035,dark)
  for(const s of [0,1]){
    const a=v+.18+s*.31
    b.rod([front+.35,.24,a],[front+.22,1.51-s*.26,a+.08],.04,s?'#3d717b':'#bc8051')
    box(front+.36,.24,a,.15,.07,.27,s?'#44757e':'#c07835')
    if(!s)for(let k=-4;k<=4;k++)box(front+.36,.155,a+k*.031,.14,.11,.028,k%2?'#af8044':'#d0a34d')
    else{
      box(front+.43,.13,a,.32,.04,.27,'#44757e')
      box(front+.29,.18,a,.04,.14,.27,'#44757e')
    }
  }
}

const themes=['积跬步，至千里','今日事，今日毕','错题再练，举一反三','心有目标，脚下有路','沉着审题，规范作答','把每一页读懂','勤思善问，笃学不倦','稳住节奏，从容应考']
const plans=['早读 · 温故知新','午间 · 整理笔记','晚自习 · 回顾错题','周末 · 模拟自测','考前 · 回归教材','考后 · 分析得失','每日 · 限时训练','每周 · 查漏补缺']
export function culture(b:Batch,c:number,z:number,w:number,d:number,id:number){
  const color=['#973937','#245d59','#334f78','#884e32'][id%4]
  const back=c+w/2-.11
  b.box(back,2.12,z,.06,1.8,5.6,color)
  b.sign('高考加油  ·  '+themes[id%8],back-.04,2.52,z,5,.49,color,white,-Math.PI/2)
  b.sign(plans[Math.floor(id/8)],back-.04,1.88,z,3.5,.41,'#efe4c7',color,-Math.PI/2)
  for(let i=0;i<7;i++)b.box(back-.04,1.49,z+(i-3)*.64,.024,.18,.46,i%2?'#e8cc8f':white)
  for(const s of [-1,1])b.sign(themes[(id+3*s+8)%8],c,3.78,z+s*(d/2-.25),3.9,.42,color,white,s<0?0:Math.PI)
}

export function laboratory(b:Batch,c:number,z:number,lab:number){
  const box=b.box
  for(const sign of [-1,1])for(let r=0;r<4;r++){
    const x=c-2.48+r*1.53,v=z+sign*2.27
    const blue=['#8baad3','#568e88','#c59f69'][lab]
    box(x,.87,v,.85,.09,3.33,lab===1?dark:blue)
    for(const k of [-1,1]){
      const a=v+k*1.03
      box(x-.15,.42,a,.48,.84,1.07,blue)
      box(x+.66,.5,a,.43,.08,.43,blue,'rod')
      box(x+.66,.25,a,.09,.5,.09,silver,'rod')
      box(x+.66,.04,a,.39,.06,.39,dark,'rod')
      if(lab===0){
        box(x,.95,a,.41,.075,.32,white)
        b.rod([x-.11,1,a],[x-.22,1.32,a],.1,white)
        b.rod([x-.22,1.32,a],[x+.08,1.4,a],.09,white)
        box(x+.04,1.14,a,.22,.035,.29,dark)
        box(x+.04,1.32,a,.075,.16,.075,dark,'rod')
        b.rod([x+.05,1.4,a],[x+.2,1.5,a],.075,dark)
        box(x-.15,1.61,a,.054,.24,.34,dark)
        box(x-.12,1.61,a,.012,.19,.29,'#cd6482')
        for(let j=-1;j<=1;j++)box(x-.11,1.61+j*.023,a+j*.071,.012,.07,.06,'#813357','ball')
      }else if(lab===1){
        box(x-.21,1.34,a,.03,.86,.03,silver,'rod')
        box(x-.07,1.57,a,.31,.022,.022,silver)
        box(x+.07,1.39,a,.045,.56,.045,'#bde7ed','glass')
        box(x+.07,1.02,a,.18,.2,.18,'#83cfe7','glass')
        box(x+.07,.967,a,.16,.08,.16,'#439cc3','rod')
      }else{
        box(x,1.06,a,.25,.29,.42,'#354251')
        box(x+.13,1.1,a,.02,.15,.29,'#8fcab9')
        for(const j of [-1,1])box(x+.14,.98,a+j*.1,.044,.044,.044,j>0?'#ae322c':dark,'ball')
        box(x+.18,.94,a+.4,.09,.04,.64,dark)
        for(const j of [-1,1]){
          box(x+.18,1.07,a+.4+j*.22,.025,.24,.025,silver)
          box(x+.18,1.22,a+.4+j*.22,.16,.16,.035,'#88bdc9','ball')
        }
      }
    }
    if(lab!==2){
      for(const y of [.94,1.06])box(x+.04,y,v+.51,.16,.026,.43,'#974d32')
      for(let j=-2;j<=2;j++)box(x+.04,1.04,v+.51+j*.08,.046,.22,.046,'#d4e6ee','rod')
      box(x,.93,v,.62,.045,.49,dark)
      box(x-.31,1.12,v,.034,.39,.034,white,'rod')
      box(x-.18,1.31,v,.28,.04,.04,white)
      box(x-.04,1.26,v,.04,.13,.04,white)
    }
  }
}
