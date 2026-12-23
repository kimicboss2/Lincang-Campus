import * as T from 'three'

// A single seamless field sampled at different scales, independent of slab boundaries.
function mineral(){
  const n=512,pixels=new Uint8Array(n*n*4)
  let seed=380
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const field=new Float32Array(n*n)
  for(let cells=4;cells<=256;cells*=2){
    const grid=Float32Array.from({length:cells*cells},()=>random()-.5)
    const weight=Math.pow(4/cells,.26)
    for(let j=0;j<n;j++){
      const y=j*cells/n,row=Math.floor(y),v=y-row,fy=v*v*(3-2*v)
      const a=row*cells,b=((row+1)%cells)*cells
      for(let i=0;i<n;i++){
        const x=i*cells/n,col=Math.floor(x),u=x-col,fx=u*u*(3-2*u),next=(col+1)%cells
        field[j*n+i]+=weight*((1-fy)*((1-fx)*grid[a+col]+fx*grid[a+next])+fy*((1-fx)*grid[b+col]+fx*grid[b+next]))
      }
    }
  }
  for(let i=0;i<field.length;i++){
    pixels[4*i]=T.MathUtils.clamp(127+field[i]*99,0,255)
    pixels[4*i+1]=random()*255
    pixels[4*i+2]=random()*255
    pixels[4*i+3]=255
  }
  const tex=new T.DataTexture(pixels,n,n)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true
  tex.needsUpdate=true
  tex.anisotropy=4
  return tex
}

let stone:T.MeshStandardMaterial|undefined
export function plazaStone(){
  if(stone)return stone
  const map=mineral()
  stone=new T.MeshStandardMaterial({color:'#b8a48e',roughness:.78,map,bumpMap:map,bumpScale:.007})
  stone.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 metres=vMapUv*3.6;
      vec3 grain=texture2D(map,vMapUv*2.87).rgb;
      float wash=texture2D(map,vMapUv*.126).r-.5;
      float cloud=texture2D(map,vMapUv*.47).r-.5;
      vec2 slab=metres/vec2(1.24,.82)+vec2(.37,.23);
      vec2 cell=floor(slab);
      vec2 id=(mod(cell,512.)+.5)/512.;
      vec3 variation=textureLod(map,id,0.).rgb-.5;
      vec2 edge=(.5-abs(fract(slab)-.5))*vec2(1.24,.82);
      vec2 footprint=max(fwidth(metres),vec2(.0001));
      // Filter the narrow joints as they recede, instead of drawing dark lines to the horizon.
      float width=.0025+.002*grain.g;
      vec2 gap=1.-smoothstep(vec2(width)-.55*footprint,vec2(width)+.55*footprint,edge);
      gap*=min(vec2(1.),vec2(.014)/footprint);
      float joint=max(gap.x,gap.y);
      float rim=1.-smoothstep(.002,.039,min(edge.x,edge.y));
      float flecks=(grain.g-.5)*.16+(grain.r-.5)*.13;
      float wear=wash*.34+cloud*.3+variation.y*.1+flecks;
      vec2 band=abs(fract((metres+vec2(.37,.23)*vec2(1.24,.82))/vec2(6.2,5.74)+.5)-.5)*vec2(6.2,5.74);
      vec2 inlay=1.-smoothstep(vec2(.047)-footprint,vec2(.047)+footprint,band);
      float darkBand=max(inlay.x,inlay.y)*clamp(1.-max(footprint.x,footprint.y),0.,1.);
      diffuseColor.rgb*=1.+wear-.34*joint-.07*rim-.27*darkBand;
      diffuseColor.rgb+=vec3(.026,.004,-.035)*(variation.z+wash);
      // Soft dirt and moss-like staining pools across the plaza rather than
      // a uniformly clean slab.
      float dirt=smoothstep(.16,.44,cloud+wash*.35);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.84,.77,.65),dirt*.36);
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(.68+.18*variation.y+.29*cloud+.23*wash+.18*joint,.42,.94);
    `)
  }
  return stone
}

// Soft ambient contact underneath the furniture even when mobile shadows are off.
export function contacts(group:T.Group,items:number[][]){
  if(!items.length)return
  const n=64,bytes=new Uint8Array(n*n*4)
  for(let i=0;i<n*n;i++){
    const r=Math.hypot((i%n-31.5)/32,(Math.floor(i/n)-31.5)/32)
    bytes.set([255,255,255,Math.round(132*Math.max(0,1-r)**1.65)],i*4)
  }
  const texture=new T.DataTexture(bytes,n,n)
  texture.magFilter=T.LinearFilter;texture.needsUpdate=true
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
    map:texture,color:'#241d17',transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1
  }),items.length)
  const obj=new T.Object3D()
  obj.rotation.x=-Math.PI/2
  items.forEach(([x,z,w,d],i)=>{
    obj.scale.set(1.72*w+1.7,1.72*d+1.7,1)
    obj.position.set(x,.089,z)
    obj.updateMatrix()
    mesh.setMatrixAt(i,obj.matrix)
  })
  group.add(mesh)
}
