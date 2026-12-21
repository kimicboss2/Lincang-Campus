import { Box2, MathUtils, ShapeUtils, Vector2, type PerspectiveCamera, type Vector3 } from 'three'

// Simulation distances in metres. The ring is the only spatial constraint in
// the source data. Unknown footprints never create invisible interior walls.
const EYE_HEIGHT = 1.7
const RADIUS = 0.4
const keys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'])

function editing(target: EventTarget | null) {
  return target instanceof HTMLElement && (
    target.isContentEditable || target.closest('input,textarea,select,[role=textbox],dialog[open]') !== null
  )
}

export class Walker {
  private readonly camera: PerspectiveCamera
  private readonly canvas: HTMLCanvasElement
  private readonly ring: Vector2[]
  private readonly home: Vector2
  private readonly nearest = new Vector2()
  private readonly held = new Set<string>()
  private readonly stick = new Vector2()
  private drag: { id: number; x: number; y: number } | undefined
  private yaw = 0
  private pitch = 0
  private dirty = false
  private collision = false
  private oldTouchAction = ''
  private listeners: AbortController | null = null

  ground=(x:number,z:number,y:number):number|null=>0
  blocks=(x:number,z:number,y=0)=>false
  constructor(camera: PerspectiveCamera, canvas: HTMLCanvasElement, ring: Vector2[]) {
    this.camera = camera
    this.canvas = canvas
    this.ring = ring.slice()
    if (this.ring.length && this.ring[0].equals(this.ring[this.ring.length - 1])) this.ring.pop()
    const center = new Box2().setFromPoints(this.ring).getCenter(new Vector2())
    // A concave outline may have an exterior bounding-box centre.
    if (!this.safe(center)) {
      const fallback = ShapeUtils.triangulateShape(this.ring, []).some(([a, b, c]) => {
        center.copy(this.ring[a]).add(this.ring[b]).add(this.ring[c]).divideScalar(3)
        return this.safe(center)
      })
      if (!fallback) throw new Error('校区轮廓内缺少可用的漫游起点')
    }
    this.home = center
  }

  // Ray crossings plus the closest point on any segment. The latter gives a
  // local contact normal for both long edges and inside corners.
  private safe(point: Vector2) {
    let inside = false
    let minD2 = Infinity
    const { x, y } = point
    const ring = this.ring
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const a = ring[j], b = ring[i]
      const dx = b.x - a.x, dy = b.y - a.y
      const len2 = dx * dx + dy * dy
      if (!len2) continue
      if ((a.y > y) !== (b.y > y) && x < a.x + dx * (y - a.y) / dy) inside = !inside
      const t = MathUtils.clamp(((x - a.x) * dx + (y - a.y) * dy) / len2, 0, 1)
      const px = a.x + t * dx, py = a.y + t * dy
      const d2 = (x - px) ** 2 + (y - py) ** 2
      if (d2 < minD2) {
        this.nearest.set(px, py)
        minD2 = d2
      }
    }
    return inside && minD2 >= RADIUS * RADIUS
  }

  get blocked() { return this.collision }

  enter(start: Vector3, lookAt: Vector3) {
    this.exit()
    const pos = new Vector2(start.x, start.z)
    if (!this.safe(pos)) {
      const safe = this.home.clone()
      // Keep a valid interior endpoint even for an exterior starting target.
      for (let i = 0; i < 16; i++) {
        const mid = pos.clone().lerp(safe, 0.5)
        if (this.safe(mid)) safe.copy(mid)
        else pos.copy(mid)
      }
      pos.copy(safe)
    }
    const dx = lookAt.x - pos.x, dz = lookAt.z - pos.y
    const distance = Math.hypot(dx, dz)
    this.yaw = distance > 0.01 ? Math.atan2(-dx, -dz) : 0
    this.pitch = MathUtils.clamp(Math.atan2(lookAt.y - Math.max(start.y,EYE_HEIGHT), Math.max(distance, 8)), -0.35, 0.35)
    this.camera.position.set(pos.x, EYE_HEIGHT+(this.ground(pos.x,pos.y,Math.max(0,start.y-EYE_HEIGHT))??0), pos.y)
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ')
    this.dirty = true
    this.oldTouchAction = this.canvas.style.touchAction
    this.canvas.style.touchAction = 'none'
    this.listeners = new AbortController()
    const options = { signal: this.listeners.signal }
    window.addEventListener('keydown', e => {
      if (!keys.has(e.code) || editing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return
      this.held.add(e.code)
      if (!e.code.startsWith('Shift')) e.preventDefault()
    }, options)
    window.addEventListener('keyup', e => this.held.delete(e.code), options)
    window.addEventListener('pagehide', () => this.resetInput(), options)
    window.addEventListener('blur', () => this.resetInput(), options)
    window.addEventListener('focusin', e => { if (editing(e.target)) this.resetInput() }, options)
    this.canvas.addEventListener('pointerdown', e => {
      if (this.drag || e.button !== 0) return
      const active = document.activeElement
      if (active instanceof HTMLElement && editing(active)) active.blur()
      this.canvas.setPointerCapture(e.pointerId)
      this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
    }, options)
    this.canvas.addEventListener('pointermove', e => {
      const drag = this.drag
      if (!drag || drag.id !== e.pointerId) return
      this.yaw -= (e.clientX - drag.x) * 0.005
      this.pitch = MathUtils.clamp(this.pitch - (e.clientY - drag.y) * 0.005, -1.45, 1.45)
      drag.x = e.clientX
      drag.y = e.clientY
      this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ')
      this.dirty = true
    }, options)
    this.canvas.addEventListener('lostpointercapture', e => {
      if (this.drag?.id === e.pointerId) this.drag = undefined
    }, options)
  }

  setStick(x: number, forward: number) {
    this.stick.set(x, forward).clampLength(0, 1)
  }

  update(dtSeconds: number) {
    if (!this.listeners) return false
    const changed = this.dirty
    this.dirty = false
    this.collision = false
    const key = (code: string) => Number(this.held.has(code))
    const move = this.stick.clone()
    move.x += key('KeyD') - key('KeyA') + key('ArrowRight') - key('ArrowLeft')
    move.y += key('KeyW') - key('KeyS') + key('ArrowUp') - key('ArrowDown')
    if (!move.lengthSq() || dtSeconds <= 0) return changed
    const speed = key('ShiftLeft') || key('ShiftRight') ? 16 : 5
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw)
    move.set(move.x * cos - move.y * sin, -move.x * sin - move.y * cos)
      .clampLength(0, 1).multiplyScalar(speed * Math.min(0.1, dtSeconds))

    // Each step is shorter than the player's clearance, so the centre can't
    // tunnel through even a sharp notch. Resolve contacts along the wall.
    const steps = Math.ceil(move.length() / (RADIUS / 2))
    move.divideScalar(steps)
    const eye = this.camera.position
    const { x, z } = eye
    const next = new Vector2()
    for (let i = 0; i < steps; i++) {
      next.set(eye.x, eye.z).add(move)
      let valid = this.safe(next)
      for (let j = 0; !valid && j < 4; j++) {
        this.collision = true
        next.sub(this.nearest).setLength(RADIUS + 1e-5).add(this.nearest)
        valid = this.safe(next)
      }
      const height=valid&&!this.blocks(next.x,next.y,eye.y-EYE_HEIGHT)?this.ground(next.x,next.y,eye.y-EYE_HEIGHT):null
      if(height===null){
        this.collision=true
        // Try the tangent component separately so oblique contact with
        // a door jamb or desk doesn't pin the player to the corner.
        let slid=false
        for(const axis of Math.abs(move.x)>Math.abs(move.y)?['x','z']:['z','x']){
          const x=axis==='x'?eye.x+move.x:eye.x
          const z=axis==='z'?eye.z+move.y:eye.z
          if((x===eye.x&&z===eye.z)||!this.safe(next.set(x,z))||this.blocks(x,z,eye.y-EYE_HEIGHT))continue
          const y=this.ground(x,z,eye.y-EYE_HEIGHT)
          if(y===null)continue
          eye.set(x,y+EYE_HEIGHT,z)
          slid=true
          break
        }
        if(!slid)break
        continue
      }
      eye.y=height+EYE_HEIGHT
      eye.x = next.x
      eye.z = next.y
    }
    return changed || eye.x !== x || eye.z !== z
  }

  resetInput() {
    this.held.clear()
    this.stick.set(0, 0)
    if (this.drag && this.canvas.hasPointerCapture(this.drag.id)) this.canvas.releasePointerCapture(this.drag.id)
    this.drag = undefined
    this.collision = false
  }

  exit() {
    if (!this.listeners) return
    this.resetInput()
    this.listeners.abort()
    this.listeners = null
    this.canvas.style.touchAction = this.oldTouchAction
  }

  dispose() { this.exit() }
}
