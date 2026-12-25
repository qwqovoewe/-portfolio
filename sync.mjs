import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
const env=process.env,dir='snapshot'
const read=(key)=>{try{return JSON.parse(fs.readFileSync(dir+'/'+key+'.json','utf8'))}catch{return null}}
const write=(key,v)=>{fs.mkdirSync(dir,{recursive:true});const f=dir+'/'+key+'.json';fs.writeFileSync(f+'.tmp',JSON.stringify(v,null,2));fs.renameSync(f+'.tmp',f)}
const today=new Date().toISOString().slice(0,10)
const valid=id=>/^\d{1,18}$/.test(String(id))
const clean=v=>String(v||'').replace(/[<>]/g,'').slice(0,96)
async function get(url){
 const response=await fetch(url,{redirect:'error',headers:url.startsWith('https://music.')?{referer:'https://music.163.com/'}:{},signal:AbortSignal.timeout(15000)})
 if(!response.ok)throw Error('request')
 return response.json()
}
export function parseList(data,id){
 const pl=data.playlist
 if(data.code!==200||!Array.isArray(pl?.tracks)||!valid(id))throw Error('playlist')
 const records=[]
 for(const song of pl.tracks){
  const a=song.al
  if(!a||!valid(a.id)||!valid(song.id))continue
  const pic=String(a.picUrl||'').replace(/^http:/,'https:')
  if(!/^https:\/\/p\d+\.music\.126\.net\/[\w\/=.%+-]+$/.test(pic))continue
  records.push({album:a.id,song:song.id,title:clean(a.name||song.name),artist:clean(song.ar?.map(x=>x.name).join(' / ')),pic:pic+'?param=320y320'})
 }
 if(!records.length)throw Error('empty')
 return {id,name:clean(pl.name),records,date:today}
}
export function mergeLists(lists){
 const unique=new Map()
 for(let n=0;n<Math.max(0,...lists.map(l=>l.records.length));n++)for(let list of lists){
 const v=list.records[n];if(v&&!unique.has(v.album))unique.set(v.album,v)}
 return [...unique.values()].slice(0,48)
}
async function music(){
 const configured=env.NETEASE_PLAYLIST_IDS?.trim()||'2548627917,17641199078,13374617697,13362821907,12585703195,9415334977'
 const ids=[...new Set((configured).split(/[,，\s]+/).filter(valid))].slice(0,6)
 if(!ids.length)throw Error('invalid IDs')
 const old=read('music')||JSON.parse(fs.readFileSync('baseline-music.json','utf8'))
 const lists=[]
 for(let id of ids){
  try{lists.push(parseList(await get('https://music.163.com/api/v6/playlist/detail?id='+id+'&n=80'),id))}
  catch{const cache=old?.lists.find(l=>l.id===id);if(cache)lists.push(cache);console.warn('Playlist unavailable. Kept matching cached list if available.')}}
 if(!lists.length)throw Error('unavailable')
 write('music',{demo:!configured,lists})
 console.log(lists.length,'playlists,',mergeLists(lists).length,'albums')
}
export function steamSnapshot(owned,recent,old,date){
 if(!owned?.games?.length||(!Array.isArray(recent?.games)&&recent?.total_count!==0))throw Error('unavailable')
 const minute=n=>Number.isSafeInteger(n)&&n>0?n:0
 const two=new Map((recent.games||[]).map(g=>[g.appid,minute(g.playtime_2weeks)]))
 const all=owned.games.filter(g=>valid(g.appid)&&g.name&&minute(g.playtime_forever)).map(g=>({id:g.appid,name:clean(g.name),minutes:g.playtime_forever,week:two.get(g.appid)||0}))
 if(!all.length)throw Error('empty')
 const total=all.reduce((sum,g)=>sum+g.minutes,0)
 const history=[...(old?.history||[]).filter(v=>v.date!==date),{date,total}].slice(-366)
 const top=all.sort((a,b)=>b.minutes-a.minutes).slice(0,6)
 const latest=all.filter(g=>g.week).sort((a,b)=>b.week-a.week).slice(0,6)
 return {date,total,top,latest,history}
}
async function steam(){
 const {STEAM_ID:id,STEAM_API_KEY:key}=env
 if(!id&&!key){
  write('steam',JSON.parse(fs.readFileSync('baseline-steam.json','utf8')))
  console.log('Using bundled Steam snapshot')
  return
 }
 if(!/^\d{17}$/.test(id)||!key)throw Error('incomplete')
 const tag=createHash('sha256').update(id).digest('hex').slice(0,20)
 const old=read('steam')

 const api=async method=>{
 const url=new URL('https://api.steampowered.com/IPlayerService/'+method+'/v1/')
 url.search=new URLSearchParams({key,steamid:id,include_appinfo:'1',include_played_free_games:'1'})
 return (await get(url.href)).response}
 const [owned,recent]=await Promise.all(['GetOwnedGames','GetRecentlyPlayedGames'].map(api))
 write('steam',{tag,...steamSnapshot(owned,recent,old?.tag===tag?old:null,today)})
 console.log('Steam summary ready')
}
if(pathToFileURL(process.argv[1]).href===import.meta.url){
 for(const [key,run] of Object.entries({music,steam})){
  try{
   await run()
  }catch{
   console.warn(key+' refresh failed.')
   const cached=read(key)
   if(key==='steam'){
    const account=env.STEAM_ID
    const same=account&&cached?.tag===createHash('sha256').update(account).digest('hex').slice(0,20)
    if(!same||!env.STEAM_API_KEY)process.exitCode=1
   }else{
    process.exitCode=1
   }
  }
 }
}
