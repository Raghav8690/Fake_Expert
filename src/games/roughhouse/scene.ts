import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import type {DropSnapshot} from '../../../shared/roughhouse/drop'
import {Shapes} from './shapes'
import {attractions, course, goldenStar, playground} from './playground'
import {addToys} from './toys'
import {carousel} from '../../../services/roughhouse/src/fairground'
import {controls, type Input} from './controls'
import {arena, pieces, prizes} from '../../../services/roughhouse/src/course'

const tau = Math.PI * 2
type Brush = CanvasRenderingContext2D

function paint(width: number, height: number, draw: (c: Brush) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

function sky() {
  return paint(1536,1024,c => {
    const g = c.createLinearGradient(0,0,0,670)
    g.addColorStop(0,'#2782ff')
    g.addColorStop(.45,'#4edfff')
    g.addColorStop(.78,'#ffc2df')
    g.addColorStop(1,'#ffeed2')
    c.fillStyle=g
    c.fillRect(0,0,1536,1024)
    for(let i=0;i<130;i++) {
      const x=(i*379.3+53)%1536, y=60+240*Math.sin(i*7.7)+164
      const r=1.5+1.8*(1+Math.sin(i*5))
      const glow=c.createRadialGradient(x,y,0,x,y,r*6)
      glow.addColorStop(0,'#ffe9aa58')
      glow.addColorStop(1,'#fff2cd00')
      c.fillStyle=glow
      c.fillRect(x-6*r,y-6*r,12*r,12*r)
      c.fillStyle='#fff9cf'
      c.beginPath()
      c.ellipse(x,y,r*.31,r*.76,0,0,tau)
      c.ellipse(x,y,r*.65,r*.32,0,0,tau)
      c.fill()
    }
  })
}

function floor() {
  const map = paint(arena.width*72,arena.depth*72,c => {
    const {width,depth}=arena
    c.scale(c.canvas.width/width,c.canvas.height/depth)
    c.translate(width/2,depth/2)
    c.fillStyle='#ffd83c'
    c.fillRect(-width/2,-depth/2,width,depth)
    c.save()
    c.beginPath()
    c.roundRect(-width/2+.22,-depth/2+.22,width-.44,depth-.44,.33)
    c.clip()
    c.fillStyle='#1599ca'
    c.fillRect(-width/2,-depth/2,width,depth)
    for (let z=-depth/2;z<depth/2;z+=2) for(let x=-width/2;x<width/2;x+=2) {
      c.fillStyle=(x+z)%4 ? '#27c6df':'#31cede'
      c.beginPath()
      c.roundRect(x+.012,z+.012,1.976,1.976,.055)
      c.fill()
      for (let j=0;j<4;j++) {
        c.fillStyle='#a0f8ed'
        c.beginPath()
        c.arc(x+.17+j%2*1.66,z+.17+Math.floor(j/2)*1.66,.034,0,tau)
        c.fill()
      }
    }
    c.restore()
    function rim(size: number, colour: string, thickness: number, radius: number, fill?: string) {
      c.beginPath()
      c.roundRect(-3+size,-2.5+size,6-2*size,5-2*size,radius)
      if(fill) {c.fillStyle=fill;c.fill()}
      c.strokeStyle=colour
      c.lineWidth=thickness
      c.stroke()
    }
    rim(-.04,'#2c56bf',.12,.62)
    rim(0,'#ffca2f',.1,.57,'#5942d9')
    rim(.13,'#aea0ef',.036,.51)
    c.setLineDash([.12,.085])
    c.lineCap='round'
    rim(.24,'#ffe3c1',.026,.43)
    c.setLineDash([])
    for(let i=0;i<8;i++){
      const angle=tau*i/8
      c.save()
      c.translate(Math.sin(angle)*1.96,Math.cos(angle)*1.68)
      c.rotate(-angle+.4)
      c.fillStyle='#9681f9'
      c.beginPath()
      for(let k=0;k<10;k++){
        const r=k%2 ? .065:.135
        c.lineTo(Math.cos(k*Math.PI/5)*r,Math.sin(k*Math.PI/5)*r)
      }
      c.fill()
      c.restore()
    }
    for(const [r,colour,w] of [[1.11,'#9d94ed',.046],[.99,'#cdc0fc',.025]] as const) {
      c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=colour;c.lineWidth=w;c.stroke()
    }
    // Static soft contact shadows under the décor. Distances stay in metres.
    for (const p of pieces) {
      const {x, z} = p
      const w = p.width*.78 + .38, d=p.depth*.78 + .38
      c.save()
      c.translate(x,z);c.scale(w,d)
      const g=c.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,'#222463bb');g.addColorStop(.56,'#2f297a70');g.addColorStop(1,'#33267100')
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
    }
  })
  map.anisotropy=4
  const top = new T.Mesh(new T.PlaneGeometry(arena.width-.025,arena.depth-.025), new T.MeshLambertMaterial({map}))
  top.rotation.x=-Math.PI/2
  return top
}

function player() {
  const s = new Shapes()
  const colour = '#ff9211'
  s.puff([0,1.17,0],[.225,.23,.225],colour,32)
  s.puff([0,.964,0],[.113,.122,.113],colour)
  s.puff([0,.66,0],[.215,.337,.185],colour,24)
  const figure = new T.Group()
  figure.add(s.mesh(82))
  const limbs = [-1,1].map(side => {
    s.tube([[0,0,0],[side*.04,-.21,.003],[side*.047,-.432,.018]],.098,colour,10)
    s.puff([side*.047,-.432,.018],[.098,.098,.098],colour)
    const leg = s.mesh(82)
    leg.position.set(side*.091,.53,0)
    s.tube([[0,0,0],[side*.156,-.109,0],[side*.302,-.275,.031]],.103,colour,12)
    s.puff([side*.302,-.275,.031],[.104,.103,.104],colour)
    const arm = s.mesh(82)
    arm.position.set(side*.085,.826,0)
    // Bent elbows outline the head, with the mittens touching the sides of the toy.
    s.tube([[side*.12,.81,0],[side*.394,1.08,.065],[side*.35,1.38,.05],[side*.259,1.55,.02]],.094,colour,18)
    s.puff([side*.259,1.55,.02],[.107,.114,.103],colour)
    const raised=s.mesh(82)
    raised.visible=false
    figure.add(leg,arm,raised)
    return {leg,arm,raised,side}
  })
  for (const child of figure.children) child.castShadow = true
  function pose(stride: number, airborne: boolean, carry: boolean) {
    for (const {leg,arm,raised,side} of limbs) {
      leg.rotation.x = side*stride*.61
      raised.visible=carry
      arm.visible=!carry
      arm.rotation.x = -side*stride*.68
      arm.rotation.z = airborne ? side*.75 : 0
    }
  }
  return {figure,pose}
}

export function mountArena(host: HTMLElement, input: Input) {
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const canvas=renderer.domElement
  host.replaceChildren(canvas)
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(47,1,.1,65)
  const skyMap=sky()
  scene.background=skyMap
  scene.fog=new T.Fog('#b0eafe',15,44)
  const sunlight=new T.DirectionalLight(0xfff3dc,2.03)
  sunlight.position.set(-5,12,6)
  sunlight.castShadow=true
  sunlight.shadow.mapSize.set(1024,1024)
  sunlight.shadow.normalBias=.024
  sunlight.shadow.radius=3
  Object.assign(sunlight.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:.1,far:34})
  sunlight.shadow.camera.updateProjectionMatrix()
  const rim=new T.DirectionalLight(0xffc9de,1.17)
  rim.position.set(3,5,-6)
  scene.add(new T.HemisphereLight(0xfffaf4,0xd6c1f5,1.48),sunlight,rim)
  const mat=new T.Mesh(new RoundedBoxGeometry(arena.width,.5,arena.depth,3,.22),new T.MeshPhongMaterial({color:0xff764b}))
  mat.position.y=-.255
  const {figure,pose}=player()
  const top=floor()
  const toys=playground()
  const {fixed,ride,canopy,basket,balloonTop,roof}=attractions()
  const props=addToys(scene)
  const obstacles=[...course(),...fixed,canopy,balloonTop]
  const stars=prizes.map(goldenStar)
  const boxes=obstacles.map(mesh=>new T.Box3().setFromObject(mesh).expandByScalar(.16))
  top.receiveShadow=true
  for (const mesh of obstacles) mesh.castShadow=mesh.receiveShadow=true
  for (const toy of toys) toy.receiveShadow=true
  scene.add(mat,top,...toys,...obstacles,...stars,figure,ride,basket)
  const shadowMap=paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#251754f0')
    g.addColorStop(.65,'#39227981')
    g.addColorStop(1,'#39227900')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  const shadow=new T.Mesh(new T.PlaneGeometry(1.22,.84),new T.MeshBasicMaterial({
    map:shadowMap,transparent:true,depthWrite:false
  }))
  shadow.rotation.x=-Math.PI/2
  shadow.position.y=.008
  scene.add(shadow)
  let current: DropSnapshot | undefined
  const displayed=new T.Vector3(0,.7,0)
  const from=displayed.clone()
  const target=displayed.clone()
  const focus=new T.Vector3(), sightline=new T.Ray(), hit=new T.Vector3()
  const doorway=new T.Raycaster()
  let received=0, lastLanding=-1000, stride=0, frame=0, fromHeight=basket.position.y
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
  const controller=controls(canvas,draw,input)
  const {orbit}=controller
  function draw() {
    if (!frame) frame=requestAnimationFrame(render)
  }
  function resize() {
    const {clientWidth:width,clientHeight:height}=host
    if (!width || !height) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75))
    renderer.setSize(width,height,false)
    camera.aspect=width/height
    skyMap.repeat.x=Math.min(1,camera.aspect/1.5)
    skyMap.offset.x=(1-skyMap.repeat.x)/2
    camera.fov=54 + Math.max(0,1.35-camera.aspect)*16
    camera.updateProjectionMatrix()
    draw()
  }
  canvas.addEventListener('webglcontextrestored',draw)
  const observer=new ResizeObserver(resize)
  observer.observe(host)
  resize()
  function aim() {
    const {pitch, yaw, radius}=orbit
    const feet=figure.position.y
    focus.set(displayed.x,1.35+feet*.92,displayed.z)
    const horizontal=Math.cos(pitch)*radius
    const dx=Math.sin(yaw), dz=Math.cos(yaw)
    // Lift the boom near the perimeter instead of passing through the backdrop.
    const limit=(origin:number, direction:number, edge:number) =>
      direction === 0 ? Infinity : (edge-Math.sign(direction)*origin)/Math.abs(direction)
    const arm=Math.max(.2,Math.min(horizontal,limit(focus.x,dx,13),limit(focus.z,dz,dz<0 ? 22 : 11.1)))
    const lift=Math.max(0,horizontal-arm)
    camera.position.set(focus.x+arm*dx,Math.max(.45,focus.y+radius*Math.sin(pitch)+lift*.66),focus.z+arm*dz)
    camera.lookAt(focus)
    // Ghost only the pieces that cross the sightline to the toy.
    sightline.origin.copy(camera.position)
    sightline.direction.subVectors(displayed,camera.position).normalize()
    const range=camera.position.distanceTo(displayed)-.28
    obstacles.forEach((mesh,i)=>{
      const box=boxes[i]
      let obscured=box.containsPoint(camera.position) ||
        (!!sightline.intersectBox(box,hit) && camera.position.distanceTo(hit)<range)
      if (obscured && mesh===roof) {
        // The arch has an open centre inside the box. Check the actual triangles.
        doorway.ray.copy(sightline)
        doorway.far=range
        obscured=doorway.intersectObject(mesh,false).length>0
      }
      if (mesh.material.transparent!==obscured) {
        mesh.material.transparent=obscured
        mesh.material.depthWrite=!obscured
        mesh.material.opacity=obscured ? .2 : 1
        mesh.material.needsUpdate=true
      }
    })
    for (const star of stars) star.quaternion.copy(camera.quaternion)
  }
  function render(now:number) {
    frame=0
    const t=T.MathUtils.clamp((now-received)*.015,0,1)
    displayed.lerpVectors(from,target,t)
    const feet=displayed.y-.7
    const settle=(now-lastLanding)/340
    const squash=reduced.matches || settle>=1 || settle<0 ? 0 : Math.sin(settle*tau)*(1-settle)*.13
    figure.scale.set(1+squash/2,1-squash,1+squash/2)
    figure.position.set(displayed.x,feet,displayed.z)
    const dx=target.x-from.x, dz=target.z-from.z
    const run=Math.hypot(dx,dz)
    if (current) {
      const angle=(current.tick-2+2*t)*carousel.speed/30
      ride.rotation.y=canopy.rotation.y=angle
      basket.position.y=T.MathUtils.lerp(fromHeight,current.basket,t)
      balloonTop.position.y=basket.position.y+4.88
      boxes[boxes.length-1].setFromObject(balloonTop).expandByScalar(.15)
      props.render(current,t,displayed,orbit.yaw,orbit.pitch)
      if (current.held!==null) figure.rotation.y=orbit.yaw+Math.PI
      else if (run>.005) figure.rotation.y=Math.atan2(dx,dz)
      pose(reduced.matches || run<.005 ? 0 : Math.sin(stride+run*t*4.5),!current.settled,current.held!==null)
    }
    shadow.position.set(displayed.x,.008,displayed.z)
    shadow.visible=feet>=-.05 && Math.abs(displayed.z)<arena.depth/2
    shadow.material.opacity=.86-Math.max(feet,0)*.18
    shadow.scale.setScalar(1+feet*.17)
    aim()
    renderer.render(scene,camera)
    if (t<1 || settle<1) draw()
  }
  return {
    controller,
    update(next:DropSnapshot) {
      if (current && next.tick<=current.tick) return
      if (current?.settled && next.settled && next.drop===current.drop && next.height===current.height &&
          next.held===current.held && next.basket===current.basket && next.nearby===current.nearby &&
          next.z > -5 && next.props.every((p,i)=>p===current?.props[i] ||
            p?.every((value,j)=>value===current?.props[i]?.[j])) &&
          next.x===current.x && next.z===current.z && next.stars===current.stars) {
        if (!target.equals(from)) {
          from.copy(target)
          draw()
        }
        current=next
        return
      }
      if (current && !current.settled && next.settled) lastLanding=performance.now()
      props.update(next)
      fromHeight=basket.position.y
      stars.forEach((star,i)=>{star.visible=!(next.stars & (1<<i))})
      stride+=Math.hypot(target.x-from.x,target.z-from.z)*4.5
      target.set(next.x,next.height,next.z)
      if (next.drop!==current?.drop) {
        figure.rotation.y=0
        from.copy(target)
      } else from.copy(displayed)
      current=next
      received=performance.now()
      draw()
    },
    dispose() {
      controller.dispose()
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener('webglcontextrestored',draw)
      scene.traverse(obj=>{
        if(obj instanceof T.Mesh){
          obj.geometry.dispose()
          obj.material.map?.dispose()
          obj.material.dispose()
        }
      })
      skyMap.dispose()
      sunlight.shadow.dispose()
      renderer.dispose()
      canvas.remove()
    }
  }
}
