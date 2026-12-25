import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1380,height:800}})
const errors=[]
p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
p.setDefaultTimeout(45000)
await p.goto(new URL('index.html#intern',import.meta.url).href)
assert.equal(await p.locator('#theme').count(),0)
assert.match(await p.locator('#campus').innerText(),/前后端共 20 多名正式成员/)
const pos=()=>p.evaluate(()=>scrollY)
const delay=ms=>p.waitForTimeout(ms)
const iframe=p.frameLocator('#night')
const lifeY=()=>iframe.locator('body').evaluate(el=>el.ownerDocument.defaultView.scrollY)
for(const width of [1380,390]){
 await p.setViewportSize({width,height:800})
 if(width===390)await p.emulateMedia({reducedMotion:'reduce'})
 for(const [selector,action] of [['#posts .pinned','button'],['#posts a[href^="#blog"]','escape'],['#campus .more','browser'],['#now a[href^="#blog"]','button']]){
 const a=p.locator(selector).first()
 await a.evaluate(el=>el.scrollIntoView({block:'center'}));await delay(200)
 const y=await pos()
 await a.click();await p.locator('#reader[open]').waitFor()
 await p.locator('#reader').evaluate(el=>el.scrollTop=450)
 if(action==='escape')await p.keyboard.press('Escape')
 else if(action==='browser')await p.goBack()
 else await p.click('#reader button')
 await p.locator('#reader').waitFor({state:'hidden'});await delay(250)
 console.log(width,selector,action,y,await pos())
 assert(y>0&&Math.abs(await pos()-y)<=2)
 }
 const workY=await pos()
 await p.click('#life');await delay(1900)
 await iframe.locator('#games').evaluate(el=>el.scrollIntoView({block:'center'}))
 await delay(600)
 const y=await lifeY()
 await p.click('#work');await delay(1900)
 console.log('WORK',workY,await pos())
 assert(Math.abs(await pos()-workY)<3)
 await p.click('#life');await delay(1900)
 console.log('LIFE',y,await lifeY())
 assert(y>0&&Math.abs(await lifeY()-y)<3)
 await p.click('#work');await delay(1900)
}
assert.deepEqual(errors,[])
}finally{await b.close()}
