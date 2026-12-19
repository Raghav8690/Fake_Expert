import RAPIER from '@dimforge/rapier3d-compat'
import {arena, pieces, prizes} from './course.js'
import {carousel} from './fairground.js'
import {Rides} from './rides.js'
import {ToyBox} from './toys.js'

export const physicsReady = RAPIER.init()
export const tickRate = 30
const start = {x: 0, y: 4.6, z: 0}
const radius = .27
const halfHeight = .43
const speed = 5.1

/** A room owns the WASM allocations. Construct only after physicsReady resolves. */
export class DropWorld {
  private world = new RAPIER.World({x: 0, y: -18, z: 0})
  private body: RAPIER.RigidBody
  readonly rides: Rides
  readonly props: ToyBox
  private targetX = 0
  private targetZ = 0
  private expiry = 0
  private jump = false
  private landed = false
  settled = false
  stars = 0
  tick = 0
  drop = 1

  constructor() {
    this.world.timestep = 1 / tickRate
    const shape = RAPIER.ColliderDesc
    this.world.createCollider(shape.cuboid(arena.width/2, .25, arena.depth/2).setTranslation(0, -.25, 0))
    for (const p of pieces) {
      const piece = p.kind === 'step' || p.kind === 'rail'
        ? shape.cuboid(p.width/2, p.height/2, p.depth/2)
        : shape.cylinder(p.height/2, p.width/2)
      this.world.createCollider(piece.setTranslation(p.x, p.height/2, p.z))
    }
    this.body = this.world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic().setTranslation(start.x, start.y, start.z).lockRotations()
    )
    this.world.createCollider(
      shape.capsule(halfHeight, radius).setFriction(0).setMass(32).setRestitution(.08), this.body
    )
    this.rides = new Rides(this.world)
    this.props = new ToyBox(this.world, this.body)
  }

  get position() { return this.body.translation() }
  get height() { return this.position.y }

  drive(x: number, z: number, jump: boolean) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return
    const scale = speed / Math.max(1, Math.hypot(x, z))
    this.targetX = x * scale
    this.targetZ = z * scale
    this.expiry = this.tick + 10
    if (jump && this.settled) this.jump = true
  }

  reset() {
    if (!this.landed) return
    this.body.setTranslation(start, true)
    this.body.setLinvel({x: 0, y: 0, z: 0}, true)
    this.landed = this.settled = this.jump = false
    this.expiry = this.stars = 0
    this.rides.riding = null
    this.props.reset()
    this.drop++
  }

  step() {
    this.rides.moveBasket(1/tickRate)
    if (this.landed) {
      const v = this.body.linvel()
      let x = this.tick < this.expiry ? this.targetX : 0
      let z = this.tick < this.expiry ? this.targetZ : 0
      if (this.rides.riding === 'carousel') {
        x += (this.position.z-carousel.z)*carousel.speed
        z -= (this.position.x-carousel.x)*carousel.speed
      }
      if (this.rides.riding === 'slide' && !this.jump && z >= 0) z = 6.4
      const dx = x-v.x, dz = z-v.z
      const delta = Math.min(1, (this.settled ? 1.35 : .45) / Math.hypot(dx, dz))
      if (dx || dz || this.jump) {
        this.body.setLinvel({x: v.x + dx*delta, y: this.jump ? 6.35 : v.y, z: v.z + dz*delta}, true)
      }
      this.jump = false
    }
    this.world.step()
    this.tick++
    this.props.step(this.tick)
    const point = this.position
    if (point.y < -3) { this.reset(); return }

    // Require supporting ground, even at the instant vertical speed hits zero at the jump apex.
    this.settled = this.rides.support(this.world, this.body)
    if (this.settled) this.landed = true
    for (const [i, p] of prizes.entries()) {
      if (Math.hypot(p.x - point.x, p.z - point.z) < .83 && point.y > p.height + .48) {
        this.stars |= 1 << i
      }
    }
  }

  dispose() {
    this.world.free()
  }
}
