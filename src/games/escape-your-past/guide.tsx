import {boards} from './boards.ts'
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
    <div><Icon name="block"/><span><b>Barriers</b><small>Angry blocks stay put on this board. Slide around them. Ghosts pass through.</small></span></div>
  </div>
}

export function Instructions() {
  return <>
    <ol className="instructions">
      <li><b>Move your emoji.</b> Drag anywhere on the board or use WASD or the arrow keys. Tap ••• or press P or Escape to pause.</li>
      <li><b>Grab mint diamonds.</b> Each is worth 10 points. More appear as ghosts join.</li>
      <li><b>Dodge your past.</b> Every 10 seconds, another ghost repeats your last route. Dashed circles warn where ghosts will appear. All ghosts slow as their number grows, up to six.</li>
      <li><b>Take the gold tunnel.</b> When the board fills up, steer into the spiral on a random edge. Leave the blocks and ghosts behind. Keep your score and get five clear seconds.</li>
      <li><b>Stay alive.</b> A ghost catches you on contact unless you’re invisible. Longest time wins. Points break ties.</li>
    </ol>
    <h3>Power-ups &amp; barriers</h3>
    <p>From the first ghost, touch a glowing power to activate it. The two powers alternate every 10 seconds. Watch the timer and get clear before invisibility ends.</p>
    <Pickups/>
    <h3>Five boards, one run</h3>
    <ol className="instructions">
      {boards.map(board=><li key={board.name}><b>{board.name}.</b> {board.tip}</li>)}
    </ol>
    <p>Walls push you inward safely. Watch for arrows before a gust. After Chaos Core the boards repeat and blocks arrive faster.</p>
  </>
}
