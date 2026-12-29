import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const browser=await chromium.launch({channel:'chrome'})
const entries=JSON.parse(fs.readFileSync('moments.json'))
try{
 for(const width of [390,1280]){
  const p=await browser.newPage({viewport:{width,height:900}})
  p.setDefaultTimeout(40000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(new URL('dist/index.html',import.meta.url).href,{waitUntil:'domcontentloaded'})
  await p.click('#life')
  await p.waitForTimeout(2100)
  const f=p.frameLocator('#night')
  await f.locator('#games .period button').last().click()
  console.log(width,await f.locator('.library').innerText())
  assert.equal(await f.locator('.livePins').count(),0)
  for(const [idx,e] of entries.entries()){
   if(!e.videos)continue
   await f.locator('#moments select').selectOption(String(idx))
   assert.equal(await f.locator('.mRoll img').count(),9)
   await f.locator('.mRoll img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())))
   assert.equal(await f.locator('.mRoll .hasLive').count(),e.videos.filter(Boolean).length)
   if(e.videos.some(Boolean)){
    await f.locator('.mRoll .hasLive').first().click()
    await f.locator('.mCover video:not([hidden])').waitFor()
   }
   if(e.videos.includes(null)){
    await f.locator('.mRoll button:not(.hasLive)').first().click()
    assert.equal(await f.locator('.weekLive').count(),0)
   }
  }
  await f.locator('.mCover').click()
  await f.locator('dialog video:not([hidden])').waitFor()
  await p.keyboard.press('ArrowRight')
  assert.equal(await f.locator('dialog span').innerText(),'2 / 9')
  await p.keyboard.press('Escape')
  await f.locator('#mAll').click()
  assert.equal(await f.locator('.mGrid > :visible').count(),4680)
  await f.locator('#mAll').click()
  await f.locator('.mGrid button').first().click()
  assert(await f.locator('.mAlbum').isHidden())
  assert.deepEqual(errors,[])
  console.log(width,'OK')
  await p.close()
 }
}finally{await browser.close()}
