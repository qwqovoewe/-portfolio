import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1440,height:920}})
const errors=[]
p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
p.setDefaultTimeout(30000)
const base=new URL('dist/',import.meta.url)
await p.goto(new URL('index.html',base).href)
await p.waitForTimeout(450)
await p.screenshot({path:'../bg.png'})
console.log('internal',await p.locator('a[href^="#projects/"]').count())
assert.equal(await p.locator('a[href*="github.io/-portfolio"]').count(),0)
for(const id of ['knowledge','blog/binlog-pipeline','blog/redis-agent','projects/code-knowledge']){
 await p.locator('a[href="#'+id+'"]').first().click()
 await p.locator('#reader[open]').waitFor()
 console.log(id,await p.locator('#paper').innerText().then(s=>s.length))
 if(id==='knowledge')assert.equal(await p.locator(".noteIndex a").count(),5)
 if(id==='knowledge')await p.screenshot({path:'../kb.png'})
 await p.keyboard.press('Escape')
 await p.locator('#reader').waitFor({state:'hidden'})
}
await p.setViewportSize({width:390,height:900})
for(const path of fs.readdirSync('dist',{recursive:true}).filter(x=>x.endsWith('/index.html'))){
 await p.goto(new URL(path,base).href)
 const slug=path.replace('/index.html','')
 if(slug.includes('/')){
  await p.locator('#reader[open]').waitFor()
  assert(p.url().endsWith('#'+slug))
  assert(await p.locator('#reader').evaluate(x=>x.scrollWidth<=x.clientWidth+1))
 }else if(slug==='life')await p.locator('body.life').waitFor()
 else await p.waitForFunction(()=>location.hash.length>1)
 console.log(slug,'OK')
}
assert.deepEqual(errors,[])
}finally{await b.close()}
