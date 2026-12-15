import {powers, type Power} from './simulation.ts'
import {Icon} from './icons.tsx'

export function Pickups() {
  return <div className="pickups">
    {(Object.keys(powers) as Power[]).map(kind => {
      const power = powers[kind]
      return <div key={kind}>
        <i className={kind}><Icon name={kind}/></i>
        <span><b>{power.name} · {power.duration} s</b><small>{power.effect}.</small></span>
      </div>
    })}
    <div><Icon name="block"/><span><b>Barriers</b><small>Slide around them. Ghosts pass through.</small></span></div>
  </div>
}

export function Instructions() {
  return <>
    <ol className="instructions">
      <li><b>Move your emoji.</b> Drag the joystick or use WASD or the arrow keys. Press P or Escape to pause.</li>
      <li><b>Grab mint diamonds.</b> Each is worth 10 points. More appear as ghosts join.</li>
      <li><b>Dodge your past.</b> Every 10 seconds, another ghost repeats your last route. Dashed circles warn where ghosts will appear. All ghosts slow as their number grows, up to six.</li>
      <li><b>Stay alive.</b> A ghost catches you on contact unless you’re invisible. Longest time wins. Points break ties.</li>
    </ol>
    <h3>Power-ups &amp; barriers</h3>
    <p>From the first ghost, touch a glowing power to activate it. The two powers alternate every 10 seconds. Watch the timer and get clear before invisibility ends.</p>
    <Pickups/>
    <p>Striped barriers appear from the second ghost. They block your path but never end your run.</p>
  </>
}
