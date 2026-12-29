import fs from 'node:fs'
import assert from 'node:assert/strict'
const json=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const projects=json('project-pages.json'), content=json('career.json')
const ids=projects.map(x=>x.slug)
assert.equal(new Set(ids).size,ids.length)
assert(ids.every(x=>/^[a-z0-9-]+$/.test(x)))
for(const slug of ['slow-sql','binlog-sql','dts-conflict','redis-agent','health-miniapp','code-knowledge'])assert(ids.includes(slug))
for(const [,,url] of content.posts){
 if(url.startsWith('#blog/'))assert(fs.existsSync('posts/'+url.slice(6)+'.md'))
 else assert(url.startsWith('https://'))
}
for(const [,,,url] of content.notes)assert.equal(new URL(url).hostname,'qwqovoewe.feishu.cn')
for(const m of json('moments.json')){
 assert.equal(new Date(m.date).toISOString().slice(0,10),m.date)
 if(m.videos)assert.equal(m.videos.length,m.photos.length)
 for(const file of [...m.photos,...(m.videos||[])].filter(Boolean)){
  assert(fs.existsSync(file.startsWith('live/')?file:'photos/'+file))
 }
}
assert(fs.existsSync('resume.pdf'))
