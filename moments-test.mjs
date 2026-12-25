import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage();p.setDefaultTimeout(6000)
p.on('pageerror',e=>console.error(e.message))
await p.goto(new URL('index.html',import.meta.url).href)
await p.locator('details').last().locator('summary').click()
assert.match(await p.locator('details').last().innerText(),/48.6/)
await p.click('#life');await p.waitForTimeout(1900)
const f=p.frameLocator('#night'),m=f.locator('#moments')
await f.locator('a[href="#moments"]').click()
await p.waitForTimeout(800)
console.log('offset',await m.boundingBox())
assert.equal(await f.locator('.mGrid button').count(),19)
await f.locator('.mRoll img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())))
await f.locator('.mCover').click()
await p.keyboard.press('ArrowRight')
assert.equal(await f.locator('dialog span').innerText(),'2 / 9')
await p.keyboard.press('Escape')
await f.locator('#mAll').click()
assert.equal(await f.locator('.mGrid > :visible').count(),4680)
await f.locator('#mAll').click()
await f.locator('.mGrid button').first().click()
assert(await f.locator('.mAlbum').isHidden())
await f.locator('.mGrid button.photo').click()
for(const width of [1320,390,320]){
 await p.setViewportSize({width,height:905});await p.waitForTimeout(250)
 await m.evaluate(el=>el.scrollIntoView())
 await p.waitForTimeout(500)
 console.log(width,await m.evaluate(el=>[el.ownerDocument.body.scrollWidth,el.clientWidth,el.scrollWidth]))
 await m.screenshot({path:'../moments'+width+'.png'})
}
}finally{await b.close()}
