import fs from 'node:fs'
fs.mkdirSync('../review',{recursive:true})
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1440,height:950},reducedMotion:'reduce'})
await p.goto(new URL('index.html#posts',import.meta.url).href,{timeout:50000})
const first=p.locator('#posts .post').first()
assert.equal(await first.getAttribute('href'),'#knowledge')
assert.equal(await p.locator('#posts .post').count(),5)
for(const width of [1440,390,320,1440]){
 await p.setViewportSize({width,height:950})
 await p.locator('#posts').evaluate(x=>x.scrollIntoView())
 await p.waitForTimeout(220)
 assert(await first.evaluate(x=>x.scrollWidth<=x.clientWidth+1))
 await p.locator('#posts').screenshot({path:'../review/posts'+width+'.png'})
}
assert.deepEqual(await first.locator('.topicList span').allTextContents(),JSON.parse(fs.readFileSync('career.json','utf8')).wikiTopics)
await first.click()
await p.locator('#reader[open]').waitFor()
assert.equal(await p.locator('.noteIndex a').count(),5)
assert.equal(new URL(await p.locator('.shelf a').getAttribute('href')).pathname,'/wiki/space/7539371937986936834')
for(const width of [1440,390,320]){
 await p.setViewportSize({width,height:950})
 await p.waitForTimeout(300)
 assert(await p.locator('#reader').evaluate(e=>e.scrollWidth<=e.clientWidth))
 if(width===1440)await p.screenshot({path:'../review/knowledge.png'})
}
console.log('OK')
}finally{await b.close()}
