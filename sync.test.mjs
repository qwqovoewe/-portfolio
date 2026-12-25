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
