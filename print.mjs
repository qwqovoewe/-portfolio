import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage();await p.goto(new URL('print.html',import.meta.url).href)
await p.pdf({path:'resume.pdf',format:'A4',printBackground:true})
await b.close()
