import * as T from 'three'

// A view-centred sky for walking. The distant ridges are illustrative, not surveyed.
export function valleySky(scene:T.Scene){
  const bytes=new Uint8Array(256*256)
  let seed=3845
  for(let i=0;i<bytes.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    bytes[i]=seed>>>24
  }
  const field=new T.DataTexture(bytes,256,256,T.RedFormat)
  field.minFilter=field.magFilter=T.LinearFilter
  field.wrapS=field.wrapT=T.RepeatWrapping
  field.needsUpdate=true

  const material=new T.ShaderMaterial({
    depthWrite:false,side:T.BackSide,
    uniforms:{field:{value:field},dark:{value:false}},
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 ray;
      uniform sampler2D field;
      uniform bool dark;
      float noise2(vec2 p){return texture2D(field,p/256.).r;}
      float layers(vec2 p){
        float value=0., weight=.5;
        for(int i=0;i<5;i++){
          value+=weight*noise2(p);
          p=mat2(1.64,1.23,-1.23,1.64)*p+17.;
          weight*=.5;
        }
        return value;
      }
      void main(){
        vec3 v=normalize(ray);
        float h=max(0.,v.y);
        vec3 sun=normalize(vec3(-215.,380.,195.));
        float glow=max(0.,dot(v,sun));
        vec3 sky=mix(vec3(.75,.85,.90),vec3(.046,.28,.61),smoothstep(0.,.78,pow(h,.72)));
        vec2 plane=v.xz/(h+.06);
        float c=layers(plane*2.4+vec2(18.,4.));
        float cover=smoothstep(.45,.72,c)*smoothstep(.045,.28,h);
        sky=mix(sky,mix(vec3(.57,.68,.77),vec3(1.),smoothstep(.39,.63,c)),cover);
        sky+=vec3(1.,.86,.63)*(pow(glow,12.)*.28+pow(glow,480.)*.75);
        if(dark){
          sky=mix(vec3(.009,.021,.047),vec3(.002,.004,.016),smoothstep(.04,.66,h));
          sky+=vec3(.023,.036,.055)*(cover+pow(glow,24.));
        }
        if(v.y<.23){
          vec2 az=v.xz/max(.001,length(v.xz));
          for(int i=0;i<3;i++){
            float k=float(i);
            float ridge=.044-.032*k+layers(az*(3.+k*2.)+k*41.)*.185;
            vec3 rock=mix(vec3(.41,.56,.65),vec3(.085,.19,.19),k*.42);
            if(dark) rock*=vec3(.011,.019,.04);
            sky=mix(sky,rock,1.-smoothstep(ridge-.002,ridge+.002,v.y));
          }
        }
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(new T.SphereGeometry(530,48,24),material)
  mesh.visible=false
  mesh.renderOrder=100
  mesh.raycast=()=>{}
  scene.add(mesh)
  return (camera:T.Camera,walking:boolean,night:boolean)=>{
    mesh.visible=walking
    if(walking){
      mesh.position.copy(camera.position)
      material.uniforms.dark.value=night
    }
  }
}
