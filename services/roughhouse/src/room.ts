import {Room, type AuthContext, type Client} from '@colyseus/core'
import type {Drive, DropSnapshot, ToyAction} from '../../../shared/roughhouse/drop.js'
import {DropWorld, tickRate} from './physics.js'

export const browserOrigin = 'http://127.0.0.1:5190'

// Allow the local browser harness and the origin-less Node test clients.
export function allowed(headers: Headers) {
  return !headers.has('origin') || headers.get('origin') === browserOrigin
}

export class DropRoom extends Room {
  maxClients = 2
  maxMessagesPerSecond = 48
  private simulation!: DropWorld
  private driver?: Client

  static async onAuth(_token: string, _options: unknown, context: AuthContext) {
    return allowed(context.headers)
  }

  onCreate() {
    const sim = this.simulation = new DropWorld()
    this.onMessage('drop', () => sim.reset())
    this.onMessage('toy', (_, action:ToyAction) => sim.props.use(action))
    this.onMessage('drive', (client, input: Drive) => {
      if (!Number.isFinite(input?.x) || !Number.isFinite(input?.z)) return
      // The lab shares a single toy. A spectator's idle input must not stop its driver.
      if (!input.x && !input.z && !input.jump && this.driver !== client) return
      this.driver = client
      sim.drive(input.x, input.z, input.jump === true)
    })
    this.setFixedTimestep(() => {
      sim.step()
      if (sim.tick % 2 === 0) {
        const {x, y, z} = sim.position
        const snapshot: DropSnapshot = {
          tick: sim.tick, drop: sim.drop, height: y, stars: sim.stars, x, z,
          basket: sim.rides.height, riding: sim.rides.riding,
          held: sim.props.held, nearby: sim.props.nearby, props: sim.props.poses(),
          settled: sim.settled, observers: this.clients.length
        }
        this.broadcast('snapshot', snapshot)
      }
    }, tickRate)
    // Disable automatic patches only after the simulation owns the clock.
    // Doing this in a field initializer starts a second timer that consumes elapsed time.
    this.patchRate = null
  }

  async onDrop(client: Client) {
    this.onLeave(client)
    try {
      await this.allowReconnection(client, 15)
    } catch {
      // The reservation expired or the disposable test room shut down.
    }
  }

  onLeave(client: Client) {
    if (client === this.driver) {
      this.simulation.drive(0, 0, false)
      this.driver = undefined
    }
  }

  onDispose() {
    this.simulation.dispose()
  }
}
