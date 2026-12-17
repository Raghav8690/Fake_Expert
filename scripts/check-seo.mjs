// Offline check of production HTML. The Claude SEO plugin stays outside the site build.
import {execFileSync} from 'node:child_process'
import {existsSync,readdirSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {games} from '../src/hub/catalogue.ts'

const home=process.env.CODEX_HOME || join(homedir(),'.codex')
const cache=join(home,'plugins/cache/agricidaniel-claude-seo/claude-seo')
const plugin=process.env.CLAUDE_PLUGIN_ROOT || (existsSync(cache) && join(cache,
  readdirSync(cache).filter(version=>/^\d+\.\d+\.\d+$/.test(version))
    .sort((a,b)=>b.localeCompare(a,'en',{numeric:true}))[0]??''))
if(!plugin || !existsSync(join(plugin,'scripts/claude-seo'))) {
  throw new Error('Install Claude SEO or set CLAUDE_PLUGIN_ROOT. See docs/seo.md.')
}
if(!existsSync('dist/index.html')) throw new Error('Run npm run build before the SEO check.')

for(const path of ['/',...games.map(game=>game.href)]) {
  const output=execFileSync(join(plugin,'scripts/claude-seo'),[
    'run','page_checks.py','--file',join('dist',path,'index.html'),
    '--base-url','https://playroom.gamingworld.workers.dev'+path,'--json',
  ],{env:{...process.env,CLAUDE_PLUGIN_ROOT:plugin},encoding:'utf8'})
  const {summary,findings}=JSON.parse(output)
  console.log(path,summary.checks_run,'checks,',summary.total,'findings')
  for(const finding of findings) console.log(' ',finding.severity,finding.id,finding.message)
  if(summary.Critical || summary.High) process.exitCode=1
}
