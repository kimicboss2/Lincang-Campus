import assert from 'node:assert/strict'
import {exposureGuard,stableFrame} from '../src/stableFrame.ts'

const pixels=n=>new Uint8ClampedArray(8*8*4).fill(n)
const accept=exposureGuard()
assert.deepEqual([0,255,122,124,14,125,238,120,0,255,33,35,38,154,156].map(n=>accept(pixels(n))),
 [false,false,true,true,false,true,false,true,false,false,false,true,true,false,true])
let current=0
const read={drawImage(source){current=source.level},getImageData(){return {data:pixels(current)}}}
globalThis.document={createElement:()=>({getContext:()=>read})}
const visible=[]
const canvas={width:1,height:1,getContext:()=>({drawImage(src){visible.push(src.level)}})}
const present=stableFrame(canvas)
for(const level of [130,0,255,233,131,29,132,133]){
  present({width:level,height:300,level})
  assert.equal(canvas.width,visible.at(-1))
}
assert.deepEqual(visible,[130,131,132,133])
console.log('黑白帧、孤立亮度突变、无效帧期间调整尺寸及连续日夜切换测试通过')
