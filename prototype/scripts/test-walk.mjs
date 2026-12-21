// node --experimental-strip-types scripts/test-walk.mjs  (Node >=22.6)
import { strict as assert } from 'node:assert'
import { PerspectiveCamera, Vector2, Vector3 } from 'three'
import { Walker } from '../src/walk.ts'

const camera = new PerspectiveCamera()
globalThis.window = new EventTarget()
globalThis.HTMLElement = class {}
const canvas = Object.assign(new EventTarget(), { style: { touchAction: 'auto' } })
const position = (x,z) => new Vector3(x, 0, z)
const emit = (type, code) => window.dispatchEvent(Object.assign(new Event(type), { code }))
const tick = (count) => { for (let i = 0; i < count; i++) walk.update(0.1) }

// A synthetic outline with a notch. These coordinates are for testing only.
const ring = [[0,0], [20,0], [20,20], [10,20], [10,5], [0,5], [0,0]]
const walk = new Walker(camera, canvas, ring.map(([x,z]) => new Vector2(x,z)))
walk.enter(position(2,2),position(2,0))
emit('keydown', 'KeyW')
tick(20)
assert.ok(walk.blocked)
assert.ok(Math.abs(camera.position.z - 0.4) < 0.001)
emit('keydown', 'KeyD')
tick(10)
assert.ok(camera.position.x > 5 && camera.position.z >= 0.4)
emit('blur')
const afterBlur = camera.position.clone()
tick(4)
assert.ok(afterBlur.equals(camera.position))

walk.enter(position(14,10),position(10,10))
walk.setStick(0,1)
emit('keydown', 'ShiftLeft')
tick(10)
assert.ok(walk.blocked && Math.abs(camera.position.x - 10.4) < 0.001)
walk.setStick(1,1)
tick(8)
assert.ok(camera.position.z < 5 && camera.position.x < 10)

walk.enter(position(-1,1),position(0,1))
assert.ok(camera.position.x >= 0.4 && camera.position.z >= 0.4)
walk.enter(position(16,10),position(10,10))
walk.blocks=x=>x<14
walk.setStick(0,1)
tick(10)
assert.ok(walk.blocked && camera.position.x>=14)
walk.blocks=()=>false
tick(4)
assert.ok(camera.position.x<14)
walk.dispose()
assert.equal(walk.update(0.1), false)
assert.equal(canvas.style.touchAction, 'auto')
console.log('漫游测试通过，已覆盖边界阻挡、贴边滑动、失焦、凹角、出生点修正与退出。')
walk.enter(position(16,10),position(16,0))
walk.blocks=x=>x<15
walk.setStick(-1,1)
tick(8)
assert(camera.position.x>=15&&camera.position.z<7.5,'slide along building')
emit('pagehide')
const hiddenAt=camera.position.clone()
tick(3)
assert(hiddenAt.equals(camera.position),'stick released on pagehide')
walk.dispose()
console.log('斜向贴墙移动及切换页面停止检查通过。')
