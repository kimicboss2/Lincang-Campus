import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
import {FXAAShader} from 'three/addons/shaders/FXAAShader.js'

// Resolve the whole scene before presenting it. The FXAA pass also covers
// high-contrast edges within triangles (signs, paving and fabric).
export function walkRender(renderer:T.WebGLRenderer){
  const size=new T.Vector2()
  const buffer=new T.WebGLRenderTarget(1,1,{samples:Math.min(4,renderer.capabilities.maxSamples)})
  const material=new T.ShaderMaterial({
    ...FXAAShader,
    uniforms:T.UniformsUtils.clone(FXAAShader.uniforms),
    fragmentShader:FXAAShader.fragmentShader.replace(/}\s*$/, '#include <colorspace_fragment>\n}'),
    depthWrite:false,depthTest:false
  })
  const quad=new FullScreenQuad(material)
  material.uniforms.tDiffuse.value=buffer.texture
  return (scene:T.Scene,camera:T.Camera)=>{
    renderer.getDrawingBufferSize(size)
    buffer.setSize(size.x,size.y)
    material.uniforms.resolution.value.set(1/size.x,1/size.y)
    renderer.setRenderTarget(buffer)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    quad.render(renderer)
  }
}
