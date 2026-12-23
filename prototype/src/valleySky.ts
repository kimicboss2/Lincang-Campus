import * as T from 'three'
import panorama from './highland.webp?inline'

// Brightest texel of the 2K source HDR. North faces down the negative Z axis.
const sunU=1218.5/2048, northU=.9
const azimuth=(sunU-northU)*2*Math.PI
const elevation=(512-239.5)*Math.PI/1024
export const daylight=new T.Vector3(Math.sin(azimuth),Math.tan(elevation),-Math.cos(azimuth)).setLength(500)

// A view-centred sky for walking. The distant ridges are illustrative, not surveyed.
export function valleySky(scene:T.Scene,refresh:()=>void){
  const ready={value:false}
  const photo=new T.TextureLoader().load(panorama,()=>{
    ready.value=true
    refresh()
  })
  photo.colorSpace=T.SRGBColorSpace
  photo.wrapS=T.RepeatWrapping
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
    uniforms:{north:{value:northU},photo:{value:photo},ready,field:{value:field},dark:{value:false}},
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 ray;
      uniform sampler2D field;
      uniform bool dark, ready;
      uniform float north;
      uniform sampler2D photo;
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
        vec3 sky=mix(vec3(.65,.80,.94),vec3(.015,.22,.65),smoothstep(0.,.65,h));
        if(dark){
          vec2 plane=v.xz/(h+.06);
          float cover=smoothstep(.45,.72,layers(plane*2.4+vec2(18.,4.)))*smoothstep(.045,.28,h);
          float glow=max(0.,dot(v,normalize(vec3(-365.,305.,148.))));
          sky=mix(vec3(.009,.021,.047),vec3(.002,.004,.016),smoothstep(.04,.66,h));
          sky+=vec3(.023,.036,.055)*(cover+pow(glow,24.));
        }else if(ready){
          float lon=atan(v.x,-v.z)*.159154943+north;
          float lat=asin(clamp(h,0.,1.))*.636619772;
          // Wrapped longitude derivatives jump at the back of the panorama.
          vec3 raw=textureLod(photo,vec2(lon,lat),0.).rgb;
          float blue=smoothstep(.035,.28,raw.b-raw.r);
          vec3 clear=raw*vec3(.14,1.13,1.48);
          sky=mix(raw*vec3(1.04,1.09,1.1),clear,blue);
          sky=mix(vec3(.61,.79,.95),sky,smoothstep(.008,.18,h));
        }
        if(v.y<.25){
          vec2 az=v.xz/max(.001,length(v.xz));
          for(int i=0;i<3;i++){
            float k=float(i);
            float crest=layers(az*(3.+k*2.)+k*41.);
            float ridge=.069-.036*k+crest*.168+.009*(noise2(az*153.)-.5);
            vec3 rock=mix(vec3(.30,.49,.68),vec3(.039,.15,.14),k*.43);
            float valley=layers(az*42.+vec2(7.,-13.)*h+k*29.);
            rock*=.73+.54*valley;
            rock=mix(rock,vec3(.55,.72,.84),clamp((ridge-h)*1.9,0.,.28));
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
