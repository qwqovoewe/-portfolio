import {music,steam} from './generated.json'
const safe=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const el=document.querySelector.bind(document)
const examples=[['赛博朋克 2077',186,6.2],['Counter-Strike 2',124,9.5],['艾尔登法环',79,0],['极限竞速：地平线 5',42,1.7]].map(([name,m,w])=>({name,minutes:60*m,week:w*60}))
export function mount(){
const wall=el('#music')
el('.player').after(wall)
wall.innerHTML=`<div class="wallhead"><div><small>NETEASE CLOUD MUSIC　/　${music.demo?'公开歌单示例':'公开歌单'}</small><h2>MY COLLECTION <em>专辑墙</em></h2></div><button id="freeze">Ⅱ　暂停滚动</button></div>
<div class="sleeves"></div><div class="lists">${music.lists.map(l=>`<a href="https://music.163.com/#/playlist?id=${l.id}" target="_blank" rel="noopener noreferrer">${safe(l.name.split('|')[0])} ↗</a>`).join('')}</div>`
const group=el('.sleeves')
const data=music.records
if(data.length<8)group.classList.add('sparse')
for(let parity=0;parity<(data.length<8?1:2);parity++){
 const part=data.length<8?data:data.filter((v,i)=>i%2===parity)
 const copies=data.length<8?1:Math.ceil(9/part.length)*2
 const row=document.createElement('div')
 row.className='belt'
 row.innerHTML=Array.from({length:copies},(_,repeat)=>part.map((a,i)=>`<a href="https://music.163.com/#/album?id=${a.album}" target="_blank" rel="noopener noreferrer" ${repeat?'tabindex="-1" aria-hidden="true"':''} title="${safe(a.title)} · ${safe(a.artist)}"><div class="sleeve" style="--h:${(i*43+parity*66)%360}"><b>${safe(a.title.slice(0,14))}</b><img alt="" referrerpolicy="no-referrer" data-src="${safe(a.pic)}"></div><strong>${safe(a.title)}</strong><span>${safe(a.artist)}</span></a>`).join('')).join('')
 row.style.animationDuration=Math.max(40,part.length*copies*3.2)+'s'
 group.append(row)
}
group.querySelectorAll('img').forEach(im=>{im.onerror=()=>im.remove();})
function loadCovers(){group.querySelectorAll('img[data-src]').forEach(im=>{im.src=im.dataset.src;delete im.dataset.src})}
window.addEventListener('message',e=>{if(e.source===parent&&e.data==='start')loadCovers()})
if(parent===window)loadCovers()
let stopped=matchMedia('(prefers-reduced-motion: reduce)').matches
function freeze(){group.classList.toggle('still',stopped);el('#freeze').textContent=stopped?'▶　继续滚动':'Ⅱ　暂停滚动'}
el('#freeze').onclick=()=>{stopped=!stopped;freeze()}
if(data.length<8)el('#freeze').hidden=true
freeze()
const games=el('#games')
games.innerHTML=`<div class="wallhead"><div><small>STEAM　/　${steam?(steam.scope==='profile'?'最近玩过 · ':'同步于 ')+steam.date:'示例时长'}</small><h2>PLAYTIME <em>游戏时长</em></h2></div><div class="period"><button>累计</button>${steam&&steam.latest==null?'':'<button>近两周</button>'}</div></div><div class="library"></div>`
function period(index){
const key=index?'week':'minutes'
const rows=steam?(index?steam.latest:steam.top):examples.filter(g=>g[key]).sort((a,b)=>b[key]-a[key])
games.querySelectorAll('button').forEach((b,i)=>b.ariaPressed=String(i===index))
if(index&&!rows.length&&steam?.activity){
 const {hours,games}=steam.activity
 el('.library').innerHTML='<strong>近两周共 '+hours+' 小时</strong>'+games.map(g=>`<div class="game"><div class="flex"><a target="_blank" rel="noopener" href="https://store.steampowered.com/app/${g.id}/">${safe(g.name)} ↗</a><small>最后游玩 ${g.last}</small></div></div>`).join('')
 return
}
el('.library').innerHTML=rows.map((g,i)=>`<div class="game"><div class="flex"><span>${g.id?`<a target="_blank" rel="noopener" href="https://store.steampowered.com/app/${g.id}/">${safe(g.name)} ↗</a>`:safe(g.name)}</span><small>${g[key]<60?g[key]+' 分钟':+(g[key]/60).toFixed(1)+' 小时'}</small></div><i style="--w:${100*g[key]/rows[0][key]}%"></i></div>`).join('')||'Steam 暂未返回近两周时长'
}
games.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>period(i))
period(0)
}
