import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { openProfiles, profileKey } from '../app/model.ts'

test('published profile file contains only the encrypted v1 envelope',async()=>{
  const file=readFileSync(new URL('../public/profiles.enc.json',import.meta.url),'utf8')
  const data=JSON.parse(file)
  assert.deepEqual(Object.keys(data).sort(),['ciphertext','iv','salt','version'])
  assert.equal(data.version,1)
  for(const field of ['salt','iv','ciphertext']){
    assert.equal(Buffer.from(data[field],'base64').toString('base64'),data[field])
  }
  assert.equal(Buffer.from(data.iv,'base64').length,12)
  assert.ok(Buffer.from(data.salt,'base64').length>=16)
  const key=await profileKey(file,'test-only')
  assert.equal(key.extractable,false)
  assert.deepEqual(key.usages,['decrypt'])
  await assert.rejects(openProfiles(file,key))
})
