// Generate static link previews with the same local assets as the playable catalogue.
// Run from the project root with node --experimental-strip-types scripts/render-game-cards.mjs.
import {existsSync,mkdirSync,readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {games} from '../src/hub/catalogue.ts'

const brave='/snap/brave/current/opt/brave.com/brave/brave'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || (existsSync(brave)?brave:undefined)})
const data=(type,path)=>'data:'+type+';base64,'+readFileSync(path).toString('base64')
const titleFont=data('font/woff2','node_modules/@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2')
const textFont=data('font/woff2','node_modules/@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2')
const brand=data('image/webp','public/playroom-logo.webp')
mkdirSync('public/share',{recursive:true})

try {
  const page=await browser.newPage({viewport:{width:1200,height:630}})
  for(const game of [null,...games]) {
    const slug=game?game.art.slice(1,-4):'playroom'
    const art=(game?[game]:games.slice(0,4)).map(item=>data('image/svg+xml','public'+item.art))
    await page.setContent(`<!doctype html><style>
      @font-face {font-family:Title;src:url(${titleFont})}
      @font-face {font-family:Body;src:url(${textFont});font-weight:200 1000}
      * {box-sizing:border-box}
      body {margin:0;color:#211c2b;background:radial-gradient(#ebdfc8 2px,transparent 2px) center/24px 24px,#fff8e7;
        display:grid;grid-template-columns:490px 1fr;align-items:center;height:630px;padding:0 52px;gap:36px}
      .logo {width:188px;display:block}
      h1 {font:66px/.99 Title;letter-spacing:-4px;margin:18px 0 22px;text-wrap:balance}
      p {font:800 31px/1.2 Body;margin:0;text-wrap:pretty}
      section {transform:rotate(-4deg)}
      section img {display:block;width:100%;background:white;border:6px solid;border-radius:32px;box-shadow:8px 10px}
      .grid {display:grid;grid-template-columns:1fr 1fr;gap:22px}
      .grid img {height:192px;object-fit:cover}
      .grid img:nth-child(even) {transform:translateY(20px)}
    </style><main><img alt="" class="logo" src="${brand}"><h1></h1><p></p></main><section></section>`)
    await page.evaluate(async({game,art})=>{
      document.querySelector('h1').textContent=game?.name??'Free online games'
      document.querySelector('p').textContent=game?.hook??'Play solo or with friends. No downloads, no sign-up.'
      const shelf=document.querySelector('section')
      if(!game) shelf.className='grid'
      for(const src of art) {
        const image=new Image()
        image.src=src
        shelf.append(image)
      }
      await Promise.all([...document.images].map(image=>image.decode()))
      await document.fonts.ready
    },{game,art})
    await page.screenshot({path:'public/share/'+slug+'.png'})
  }
} finally {await browser.close()}
