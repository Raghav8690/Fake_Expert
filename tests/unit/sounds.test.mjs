import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import test from 'node:test'
import { cast } from '../../shared/characters.ts'
import { characterClips, clips, isClip } from '../../shared/sounds.ts'

test('each room reaction has a deployable MP3 and each signature belongs to a selectable character',()=>{
  const files=readdirSync(new URL('../../public/Audios/',import.meta.url))
  assert.deepEqual(Object.keys(clips).map(id=>id+'.mp3').sort(),files.sort())
  assert.equal(characterClips.size,5)
  for(const [id,clip] of characterClips){
    assert.ok(cast.some(([character])=>character===id),id)
    assert.ok(isClip(clip),clip)
  }
  for(const invalid of [null,'toString','unknown','../logo.png'])assert.equal(isClip(invalid),false)
})
