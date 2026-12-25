import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(new URL('index.html#now',import.meta.url).href)
 const now=p.locator('#now')
 assert.equal(await now.locator('.topic').count(),4)
 assert.equal(await now.locator('a').count(),4)
 for(const width of [1440,390,320]){
  await p.setViewportSize({width,height:1200})
  await now.scrollIntoViewIfNeeded()
  if(width===1440)await now.screenshot({path:'../timeline.png'})
  for(const btn of await now.locator('button').all())await btn.click()
  assert.equal(await now.locator('dd:visible').count(),14)
  assert.equal(await p.locator('#intern details[open]').count(),2)
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
  for(const btn of await now.locator('button').all())await btn.click()
  assert.equal(await now.locator('dd:visible').count(),0)
  console.log(width,'OK')
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
