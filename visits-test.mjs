import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({reducedMotion:'reduce'})
 const html=fs.readFileSync('index.html','utf8')
 const url='https://qwqovoewe.github.io/-portfolio/'
 const requests=[],errors=[]
 const stats={cv:12,post:10,wiki:5,life:8}
 let valid=true
 await p.context().route('**/*',r=>{
  const u=r.request().url()
  if(u.startsWith("file:"))return r.continue()
  if(u===url)return r.fulfill({contentType:'text/html',body:html})
  if(u.startsWith('https://events.vercount.one/')){
   const headers={'Access-Control-Allow-Origin':'*'}
   if(r.request().method()==='OPTIONS')return r.fulfill({headers:{...headers,'Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'GET,POST,OPTIONS'}})
   const write=r.request().method()==='POST'
   const body=write?r.request().postDataJSON():null
   const path=write?body.url:new URL(u).searchParams.get('url')
   if(write)requests.push(body)
   const event=path.split('/').at(-1)
   if(event){
    if(!Object.hasOwn(stats,event))return r.abort()
    if(write)stats[event]++
    return r.fulfill({headers,json:{status:'success',data:{site_uv:421,site_pv:1333,page_pv:stats[event]}}})
   }
   return r.fulfill({headers,json:{status:'success',data:{site_uv:valid?420:-1,site_pv:1400,page_pv:1160}}})
  }
  return r.abort()
 })
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(40000)
 const bar=p.locator('footer .visits'), panel=p.locator('.localActivity')
 async function open(){
  for(const key of '80808080')await p.keyboard.press(key)
  await p.keyboard.press('ArrowDown')
 }
 await p.goto(url)
 await bar.waitFor()
 assert.deepEqual(requests,[{url,isNewUv:true}])
 assert.equal(await bar.locator('strong').last().textContent(),'1,160')
 assert(await bar.locator('small').isHidden())
 await p.click('.pinned');await p.keyboard.press('Escape')
 await p.locator('#reader').waitFor({state:'hidden'})
 await p.click('#life')
 const life=p.frameLocator('#night')
 assert.equal(await life.locator('.visits strong').first().textContent(),'420')
 await life.locator('#games h2').click()
 await open()
 await life.locator('.localActivity').waitFor()
 await p.click('#work')
 assert.equal(requests.length,3)
 assert.deepEqual(requests.slice(1),['wiki','life'].map(key=>({url:url+'metrics/'+key,isNewUv:false})))
 await open()
 await panel.locator('small').filter({hasText:'跨设备累计'}).waitFor()
 assert.deepEqual(await panel.locator('dd').allTextContents(),['12','10','6','9'])
 await p.keyboard.press('Escape')
 assert.equal(await panel.count(),0)
 stats.cv++ // Another device
 valid=false
 await p.reload()
 assert.equal(requests[3].isNewUv,false)
 assert(await bar.isHidden())
 await open()
 await panel.locator('small').filter({hasText:'跨设备累计'}).waitFor()
 assert.deepEqual(await panel.locator('dd').allTextContents(),['13','10','6','9'])
 console.log('hosted response, dedup, failure, local persistence OK')
 await p.goto(new URL('index.html#contact',import.meta.url).href)
 assert.equal(requests.length,4)
 assert(await bar.locator('small').isVisible())
 await p.keyboard.press('ArrowDown')
 assert.equal(await panel.count(),0)
 await open()
 for(const width of [1440,390,320]){
  await p.setViewportSize({width,height:850})
  await p.evaluate(()=>scrollTo(0,document.body.scrollHeight))
  await p.waitForTimeout(180)
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
  await p.screenshot({path:'../footer'+width+'.png',clip:{x:0,y:width>640?525:425,width,height:width>640?325:425}})
 }
 await open()
 assert.equal(await panel.count(),0)
 assert.deepEqual(errors,[])
 // Two initial tabs share an origin. Delay the first reply until both have loaded.
 const fresh=await b.newContext({reducedMotion:'reduce'})
 const flags=[]
 let release
 const gate=new Promise(resolve=>{release=resolve})
 await fresh.route('**/*',async r=>{
  const href=r.request().url()
  if(href===url)return r.fulfill({contentType:'text/html',body:html})
  if(!href.startsWith('https://events.vercount.one/'))return r.abort()
  flags.push(r.request().postDataJSON().isNewUv)
  await gate
  await r.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:{data:{site_uv:8,site_pv:25,page_pv:13}}})
 })
 const tabs=await Promise.all([fresh.newPage(),fresh.newPage()])
 await Promise.all(tabs.map(tab=>tab.goto(url,{waitUntil:'domcontentloaded'})))
 await tabs[0].waitForTimeout(350)
 release()
 await Promise.all(tabs.map(tab=>tab.locator('footer .visits').waitFor({timeout:15000})))
 assert.deepEqual(flags,[true,false])
 await fresh.close()
 console.log('Concurrent first visits OK')
 console.log('keyboard, mobile OK')
}finally{await b.close()}
