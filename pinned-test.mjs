import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const groups=JSON.parse(fs.readFileSync('pinned.json'))
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const width of [390,1280]){
  const p=await browser.newPage({viewport:{width,height:850}})
  p.setDefaultTimeout(30000)
  await p.goto(new URL('dist/index.html',import.meta.url).href)
  await p.click('#life')
  await p.waitForTimeout(1700)
  const frame=p.frameLocator('#night')
  const tabs=frame.locator('.pinTabs button')
  assert.equal(await tabs.count(),groups.length)
  for(const [i,g] of groups.entries()){
   console.log(width,i);await tabs.nth(i).click()
   const row=frame.locator('.pinRow')
   await row.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>{i.loading='eager';return i.decode()})))
   assert.equal(await row.locator('button').count(),g.files.length)
   await row.locator('button').last().click()
   await row.locator('video:not([hidden])').waitFor()
   assert(await row.locator('video').last().evaluate(v=>v.muted&&v.videoWidth>0))
  }
  console.log(width,'ok')
  await p.close()
 }
}finally{await browser.close()}
