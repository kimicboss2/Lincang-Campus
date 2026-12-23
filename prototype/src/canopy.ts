import * as T from 'three'

function randomSource(seed:number){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}

// Each patch carries a branching spray, including transparent gaps between leaves.
const maps=new Map<boolean,T.CanvasTexture>()
function spray(palm:boolean){
  const cached=maps.get(palm)
  if(cached)return cached
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const c=canvas.getContext('2d')!,rand=randomSource(504)
  const line=(x:number,y:number,u:number,v:number,w:number)=>{
    c.strokeStyle='#736440';c.lineWidth=w
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  if(palm){
    for(let i=0;i<75;i++){
      const t=i/75,y=506-492*t,w=175*Math.sin(Math.PI*t)**.6
      for(const side of [-1,1]){
        const span=side*w*(.72+.32*rand())
        c.fillStyle=['#92af50','#69883a','#c4d86a','#668132'][i%4]
        c.beginPath();c.moveTo(256,y)
        c.quadraticCurveTo(256+span*.7,y-58,256+span,y-42+rand()*30)
        c.quadraticCurveTo(256+span*.65,y-35,256,y+6);c.fill()
      }
    }
    line(256,512,256,10,5)
  }else{
    const branch=(x:number,y:number,a:number,length:number,depth:number)=>{
      const u=x+Math.sin(a)*length,v=y-Math.cos(a)*length
      line(x,y,u,v,1+depth*.9)
      if(depth>0){
        for(const side of [-1,0,1])branch(u,v,a*.77+side*(.48+rand()*.53),length*(.6+rand()*.18),depth-1)
      }else for(let i=0;i<16;i++){
        const angle=rand()*Math.PI*2,r=rand()*35
        c.fillStyle=['#657f38','#9bb558','#bed273','#607933','#d7dc86','#91ac48'][Math.floor(rand()*6)]
        c.beginPath()
        c.ellipse(u+r*Math.cos(angle),v+r*Math.sin(angle),6+rand()*6,3+rand()*3,angle,0,Math.PI*2)
        c.fill()
      }
    }
    branch(256,508,0,142,5)
  }
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  maps.set(palm,tex)
  return tex
}
type Item={m:T.Matrix4,c:T.Color}
// lean trees trade branch density for a lighter in-scene footprint while
// keeping the layered leaf-card silhouette of the hero trees.
export function canopy(seed:number,lean=false){
  const rand=randomSource(seed|0),bark:Item[]=[],leaf:Item[]=[],palm:Item[]=[]
  const up=new T.Vector3(0,1,0)
  function limb(a:T.Vector3,b:T.Vector3,r:number){
    const dir=b.clone().sub(a)
    const scale=new T.Vector3(r,dir.length(),r)
    const rotation=new T.Quaternion().setFromUnitVectors(up,dir.normalize())
    bark.push({m:new T.Matrix4().compose(a.clone().lerp(b,.5),rotation,scale),c:new T.Color('#62513e').multiplyScalar(.7+rand()*.65)})
  }
  function tree(x:number,z:number,h:number,slender=false){
    const base=new T.Vector3(x,0,z)
    const fork=new T.Vector3(x+rand()*.28,h*.31,z+rand()*.28)
    const tip=new T.Vector3(x-.24+rand()*.5,h*.89,z-.24+rand()*.5)
    limb(base,fork,h*.028);limb(fork,tip,h*.018)
    const tint=new T.Color().setHSL(.22+rand()*.05,.3,.49+rand()*.12)
    const phase=rand()*6
    const branches=lean?10:15,perBranch=slender?6:lean?6:9
    for(let i=0;i<branches;i++){
      const t=i/branches,az=i*2.4+phase
      const start=fork.clone().lerp(tip,t*.89)
      if(slender) start.y-=h*.18*(1-t)
      const reach=h*(slender?.14:lean?.3:.27)*(1-.6*t)*(.7+.45*rand())
      const point=start.clone().add(new T.Vector3(reach*Math.cos(az),h*(.12+rand()*.12),reach*Math.sin(az)))
      if(lean){
        // A single spar per tier keeps lean crowns light without changing their outline.
        limb(start,point,h*.0065*(1-.5*t))
      }else{
        const bend=start.clone().lerp(point,.52);bend.y-=h*.048
        limb(start,bend,h*.009*(1-.56*t));limb(bend,point,h*.005)
      }
      for(let j=0;j<perBranch;j++){
        const a=az+j*2.4,spread=rand()*(lean?.11:.09)*h
        const pos=point.clone().add(new T.Vector3(spread*Math.cos(a),h*(rand()-.52)*.15,spread*Math.sin(a)))
        const rot=new T.Quaternion().setFromEuler(new T.Euler((rand()-.52)*2.3,a,(rand()-.5)*2.1,'YXZ'))
        const w=h*(slender?.19:lean?.37:.28)*(.73+rand()*.55)
        leaf.push({m:new T.Matrix4().compose(pos,rot,new T.Vector3(w,w,1)),c:tint.clone().multiplyScalar(.37+.66*t+.46*rand())})
      }
    }
  }
  function shrubs(x:number,z:number,w:number,d:number){
    for(let i=0;i<w*d*28;i++){
      const pos=new T.Vector3(x+w*(rand()-.5),.72+rand()*.13,z+d*(rand()-.5))
      const rotation=new T.Quaternion().setFromEuler(new T.Euler(rand()*2.4,rand()*6,rand()*2))
      const size=.44+rand()*.22
      leaf.push({m:new T.Matrix4().compose(pos,rotation,new T.Vector3(size,size,1)),c:new T.Color('#b6d383').multiplyScalar(.58+rand()*.59)})
    }
  }
  function fan(x:number,z:number,h:number){
    const top=new T.Vector3(x,h,z)
    limb(new T.Vector3(x,0,z),top,.145)
    for(let i=0;i<24;i++){
      const rot=new T.Quaternion().setFromEuler(new T.Euler(.55+i*.063,i*2.4,0,'YXZ'))
      const pos=new T.Vector3(0,1.49,0).applyQuaternion(rot).add(top)
      palm.push({m:new T.Matrix4().compose(pos,rot,new T.Vector3(1.36,3,1)),c:new T.Color('#eeffd6').multiplyScalar(1.3-i*.027)})
    }
  }
  function finish(add:(mesh:T.Mesh)=>void){
    for(const items of [bark,leaf,palm]){
      if(!items.length)continue
      const wood=items===bark
      // Flat leaf cards need no height segments (the palm bends its blade);
      // open limb tubes skip end caps that are never visible in a crown.
      const geo=wood?new T.CylinderGeometry(.58,1,1,7,1,true):items===palm?new T.PlaneGeometry(1,1,1,6):new T.PlaneGeometry(1,1)
      if(items===palm){
        const pos=geo.getAttribute('position')
        for(let i=0;i<pos.count;i++)pos.setZ(i,.74*(pos.getY(i)+.5)**2)
        geo.computeVertexNormals()
      }
      const material=wood?new T.MeshLambertMaterial():new T.MeshLambertMaterial({
        map:spray(items===palm),color:'#c9cfbb',alphaTest:.34,alphaToCoverage:true,side:T.DoubleSide,
        emissive:0x273619,emissiveIntensity:.12
      })
      const mesh=new T.InstancedMesh(geo,material,items.length)
      items.forEach(({m,c},i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
      mesh.castShadow=mesh.receiveShadow=true
      add(mesh)
    }
  }
  return {tree,shrubs,fan,finish}
}
