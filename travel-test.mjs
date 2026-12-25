import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.setDefaultTimeout(30000)
 const data=JSON.parse(fs.readFileSync('travel.json'))
 const url=data.at(-1).guide
 await p.goto(new URL('index.html#travel',import.meta.url).href)
 const f=p.frameLocator('#night')
 await f.locator('#cities .tripLink').first().waitFor()
 await p.waitForTimeout(500)
 for(const width of [1280,390,320]){
 await p.setViewportSize({width,height:1040})
 await f.locator('#travel').evaluate(x=>x.scrollIntoView())
 await p.waitForTimeout(320)
 if(width===1280)await p.screenshot({path:'../liaoning.png'})
 await f.locator('#cities .regionList button').filter({hasText:'广东'}).click()
 assert.equal(await f.locator('#cityInfo h3').innerText(),'深圳')
 assert.match(await f.locator('#cityInfo').innerText(),/团建/)
 await f.locator('#travel').evaluate(x=>x.scrollIntoView())
 await p.waitForTimeout(250)
 await p.screenshot({path:'../shenzhen'+width+'.png'})
 const palette=await f.locator('#map path.visited').evaluateAll(paths=>paths.map(x=>getComputedStyle(x).fill))
 assert.equal(new Set(palette).size,data.length)
 assert.equal(await f.locator('#map path.visited.here').count(),1)
 const summary=await f.locator('#cities').evaluate(c=>{
 const r=[]
 for(const b of c.querySelectorAll('.regionList button')){
  b.click()
  for(const t of c.querySelectorAll('#stops button')){
   t.click()
   r.push(c.ownerDocument.querySelector('#cityInfo h3').textContent)
  }
 }
 return r
 })
 assert.deepEqual(await f.locator('#stops button').allTextContents(),['乌鲁木齐','阿勒泰','伊宁','博州'])
 assert.equal(await f.locator('[data-scenic]').count(),3)
 await f.locator('[data-scenic="天山天池"]').click()
 assert.equal(await f.locator('#cityInfo h3').innerText(),'天山天池')
 assert.equal(await f.locator('#stops .on').count(),0)
 assert.equal(await f.locator('#map .on span').textContent(),'天山天池')
 await f.locator('[data-scenic="喀纳斯"]').click()
 assert.equal(await f.locator('#stops .on').textContent(),'阿勒泰')
 await f.locator('.regionList button').filter({hasText:'陕西'}).click()
 assert.doesNotMatch(await f.locator('#cities').innerText(),/到访待确认/)
 assert.equal(await f.locator('[data-scenic]').count(),5)
 const positions=await f.locator('#cities').evaluate(c=>['兵马俑','大雁塔','华清宫','西安城墙'].map(name=>{
  c.querySelector('[data-scenic="'+name+'"]').click()
  const marker=c.ownerDocument.querySelector('#map .on')
  if(marker.textContent!==name||c.querySelector('#stops .on').textContent!=='西安')throw Error(name)
  return marker.style.left+','+marker.style.top
 }))
 assert.equal(new Set(positions).size,4)
 await f.locator('#travel').evaluate(x=>x.scrollIntoView())
 await p.waitForTimeout(350)
 await p.screenshot({path:'../xian'+width+'.png'})
 await f.locator('[data-scenic="华山"]').click()
 assert.equal(await f.locator('#cityInfo h3').innerText(),'华山')
 await f.locator('[data-zoom=in]').click()
 assert.equal(await f.locator('[data-zoom=reset]').innerText(),'150%')
 await f.locator('[data-zoom=reset]').click()
 await f.locator('#cities .regionList button').filter({hasText:'新疆'}).click()
 assert.deepEqual(summary,data.flatMap(r=>r.places.map(p=>p.name)))
 assert.deepEqual(await f.locator('.tripLink').evaluateAll(links=>links.map(a=>a.href)),data.filter(r=>r.guide).map(r=>r.guide))
 await f.locator('#travel').evaluate(x=>x.scrollIntoView())
 await p.waitForTimeout(350)
 if(width===1280){
  await f.locator('[data-area="新疆维吾尔自治区"]').hover()
  assert.equal(await f.locator('.provinceTip').innerText(),'新疆维吾尔自治区')
  await p.mouse.wheel(0,-300)
  await p.waitForTimeout(240)
  assert.notEqual(await f.locator('[data-zoom=reset]').innerText(),'100%')
  await f.locator('[data-zoom=reset]').click()
  await f.locator('[data-area="新疆维吾尔自治区"]').hover()
 }
 await p.screenshot({path:'../xinjiang'+width+'.png'})
 assert(await f.locator('body').evaluate(e=>e.scrollWidth<=e.clientWidth))
 await f.locator('[data-atlas=world]').click()
 assert(await f.locator('#cities').isHidden())
 assert.match(await f.locator('#cityInfo').innerText(),/还没出过国/)
 await f.locator('[data-atlas=cn]').click()
 assert.equal(await f.locator('#cityInfo h3').innerText(),'阿勒泰')
 console.log(width,'OK')
 }
 await f.locator('.mGrid button[aria-label*="新疆"]').evaluate(e=>e.click())
 assert.equal(await f.locator('.tripRead').getAttribute('href'),url)
 assert.deepEqual(errors,[])
}finally{await b.close()}
