import test from 'node:test'
import assert from 'node:assert/strict'
import {mergeLists,parseList,steamSnapshot} from './sync.mjs'
test('albums deduplicated, external image domains excluded',()=>{
 const track={id:1,name:'x',ar:[],al:{id:3,name:'Y',picUrl:'http://p1.music.126.net/foo.jpg'}}
 const pl=parseList({code:200,playlist:{tracks:[track,{...track,al:{id:4,picUrl:'https://example.com/x'}}]}},'55')
 assert.equal(pl.records.length,1)
 assert.equal(mergeLists([pl,pl]).length,1)
 assert.equal(pl.records[0].pic,'https://p1.music.126.net/foo.jpg?param=320y320')
 assert.throws(()=>parseList({code:200,playlist:{tracks:[]}},'55'))
})
test('Steam sort independent for both periods, same date updates do not double count',()=>{
 const games=[{appid:12,name:'a',playtime_forever:720},{appid:16,name:'b',playtime_forever:1200}]
 const recent={games:[{appid:12,playtime_2weeks:30}]}
 let s=steamSnapshot({games},recent,null,'2026-08-01')
 assert.equal(s.top[0].id,16)
 assert.equal(s.latest[0].id,12)
 s=steamSnapshot({games},{total_count:0},s,'2026-08-01')
 assert.equal(s.history.length,1)
 assert.equal(s.total,1920)
 assert.equal(s.latest.length,0)
 assert.throws(()=>steamSnapshot({},recent,s,'2026-08-02'))
})
test('Recent includes shared games and owned minutes independently',()=>{
 const games=[{appid:1,name:'a',playtime_forever:20,playtime_2weeks:12}]
 const s=steamSnapshot({games},{games:[{appid:'2',name:'b',playtime_2weeks:30}]},null,'2026-12-29')
 assert.deepEqual(s.latest.map(g=>g.id),[2,1])
 assert.equal(s.total,20)
 assert.equal(steamSnapshot({games},null,null,'2026-12-29').latest[0].week,12)
})
test('Separate public total from recent titles across year boundaries',async()=>{
 const {publicActivity}=await import('./sync.mjs')
 const html='4.7 hours past 2 weeks<div class="recent_game_content"><a href="/app/1">last played on 27 Dec</a><div class="game_name"><a>Title</a></div>'
 const a=publicActivity(html,'2027-01-02')
 assert.equal(a.hours,4.7)
 assert.deepEqual(a.games,[{id:1,name:'Title',last:'2026-12-27'}])
})
test('Lifetime rank merges recent-only games before top six and keeps them after two weeks',()=>{
 const games=[800,90,30,20,10,5].map((n,i)=>({appid:i+1,name:'title '+i,playtime_forever:n*60}))
 const recent={games:[{appid:1091500,name:'Cyberpunk 2077',playtime_forever:3000,playtime_2weeks:281}]}
 const a=steamSnapshot({games},recent,null,'2026-12-29')
 assert.deepEqual(a.top.map(g=>g.minutes),[48000,5400,3000,1800,1200,600])
 const b=steamSnapshot({games},{total_count:0},a,'2027-01-18')
 assert.equal(b.top[2].id,1091500)
 assert.equal(b.latest.length,0)
 const c=steamSnapshot({games:[...games,...recent.games]},recent,b,'2027-01-19')
 assert.equal(c.total,a.total)
 assert.equal(c.extra.length,0)
})
