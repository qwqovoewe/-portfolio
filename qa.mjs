import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage();p.setDefaultTimeout(30000);let errors=[]
p.on('pageerror',e=>errors.push(e.message))
for(const width of [1440,390,320,980]){
 await p.setViewportSize({width,height:960})
 await p.goto(new URL('index.html',import.meta.url).href)
 await p.waitForTimeout(260)
 assert.equal(await p.locator('details[open]').count(),2)
 assert.equal(await p.locator('.post:not(.pinned)').count(),4)
 await p.screenshot({path:'../cvsite'+width+'.png'})
 await p.click('#expand');assert.equal(await p.locator('details[open]').count(),7)
 if(width>900) await p.click('[data-view=two]')
 console.log(width,await p.evaluate(()=>[innerWidth,document.body.scrollWidth,Array.from(document.querySelectorAll('summary')).filter(e=>e.clientWidth<e.scrollWidth).length]))
 await p.click('#expand');assert.equal(await p.locator('details[open]').count(),0)
}
const [file]=await Promise.all([p.waitForEvent('download'),p.locator('.primary').first().click()])
assert(fs.readFileSync(await file.path()).equals(fs.readFileSync('resume.pdf')))
await p.click('#life');await p.waitForTimeout(1950)
assert.equal(await p.frameLocator('#night').locator('.belt').count(),2)
await p.click('#work');await p.waitForTimeout(1900)
assert(await p.locator('main').isVisible());assert.deepEqual(errors,[]);console.log('ok')
}finally{await b.close()}
