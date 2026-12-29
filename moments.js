import entries from './moments.generated.json'
const start=Date.UTC(2004,10,21),week=604800000
const number=t=>Math.floor((t-start)/week)
const iso=t=>new Date(t).toISOString().slice(0,10).replaceAll('-','.')
const now=number(Date.now())
export function mountMoments(){
 const root=document.querySelector('#moments'), q=s=>root.querySelector(s)
 root.innerHTML=`<div class="wallhead"><div><small>LIFE IN WEEKS　/　${entries.length} 个时刻</small><h2>MOMENTS <em>人生周历</em></h2></div></div>
 <div class="mLayout"><div class="mCalendar">
 <div class="mBar"><span>每格一周 · 每行 52 周</span><button id="mAll" aria-expanded="false">展开 90 年 ＋</button></div>
 <div class="mScroll"><div class="mGrid"></div></div>
 <div class="mKey"><span>已度过</span><span>有记录</span><span>有照片</span><span>本周</span></div>
 <div class="mBar"><button id="mPrev" aria-label="上一个时刻">←</button><select aria-label="选择时刻"></select><button id="mNext" aria-label="下一个时刻">→</button></div>
 </div><div class="mStory"><small></small><h3 aria-live="polite"></h3><p></p>
 <div class="mAlbum"><button class="mCover" aria-label="放大照片"><img alt=""><b></b></button><div class="mRoll"></div></div></div></div>`
 const grid=q('.mGrid'), select=q('select'), album=q('.mAlbum'), viewer=document.querySelector('dialog')
 const latest=entries.findLastIndex(x=>x.source==='wechat')
 const current=latest>=0?latest:entries.findIndex(x=>x.photos.length)
 let selected=0,pic=0
 const cells=new Map()
 entries.forEach((e,i)=>{
   e.w=number(Date.parse(e.date))
   select.add(new Option((e.dateLabel||e.date)+' · '+e.title,i))
   if(!cells.has(e.w))cells.set(e.w,[])
   cells.get(e.w).push(i)
 })
 const rows=Math.ceil(Math.max(now+1,...entries.map(e=>e.w+1))/52)
 for(let w=0;w<90*52;w++){
   const group=cells.get(w)||[],e=entries[group.at(-1)],el=document.createElement(e?'button':'i')
   el.className=w===now?'today':w<now?'past':''
   el.title=iso(start+w*week)+' — '+iso(start+(w+1)*week-1)
   if(e){
     el.title+=' · '+group.map(i=>entries[i].title).join(' / ')
     el.setAttribute('aria-label',el.title)
     el.classList.add(group.some(i=>entries[i].photos.length)?'photo':'record')
     el.onclick=()=>{
       const pos=group.indexOf(selected)
       show(pos<0?group.at(-1):group[(pos+1)%group.length])
     }
   }
   if(w>=rows*52)el.classList.add('later')
   grid.append(el)
 }
 q('#mAll').onclick=ev=>{
   const full=grid.classList.toggle('full')
   ev.currentTarget.ariaExpanded=String(full)
   ev.currentTarget.textContent=full?'收起 −':'展开 90 年 ＋'
   if(!full)q('.mScroll').scrollTop=0
 }
 let active=null,hold,pressed=false
 function stopLive(){
   clearTimeout(hold)
   if(!active)return
   active.pause()
   active.remove()
   active=null
 }
 function playLive(){
   const src=entries[selected].videos?.[pic]
   if(!src)return
   stopLive()
   const v=document.createElement('video')
   v.playsInline=true
   v.muted=true
   v.className='weekLive'
   v.src=src
   v.hidden=true
   active=v
   const target=viewer.open?viewer:q('.mCover')
   const img=target.querySelector('img')
   img.after(v)
   v.onended=v.onerror=()=>{if(active===v)stopLive()}
   v.onplaying=()=>{v.hidden=false}
   v.play().catch(v.onerror)
 }
 window.addEventListener('message',ev=>{if(ev.data==='stop')stopLive()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopLive()})
 viewer.addEventListener('close',stopLive)
 const cover=q('.mCover')
 cover.onpointerdown=ev=>{
   pressed=false
   if(!ev.isPrimary||ev.button!==0||!entries[selected].videos?.[pic])return
   cover.setPointerCapture(ev.pointerId)
   hold=setTimeout(()=>{pressed=true;playLive()},280)
 }
 cover.onpointerup=cover.onpointercancel=()=>{clearTimeout(hold);if(pressed)stopLive()}
 function change(n){
   stopLive()
   const e=entries[selected], images=e.photos
   pic=(n+images.length)%images.length
   const label=(pic+1)+' / '+images.length
   for(const img of [q('.mCover img'),viewer.querySelector('img')].filter(Boolean)){
     img.src=images[pic];img.alt=e.title+' '+label
     img.classList.toggle('previewOnly',!!e.videos&&!e.videos[pic])
   }
   const live=e.videos?.[pic]
   q('.mCover b').textContent=(live?'◎ LIVE · 长按播放　':e.videos?'缩略图　':'')+label+'　↗'
   if(viewer.open){
     viewer.querySelector('.playLive').hidden=!live
     if(live)playLive()
   }
   q('.mRoll').querySelectorAll('button').forEach((b,i)=>b.ariaPressed=String(pic===i))
   if(viewer.open)viewer.querySelector('span').textContent=label
 }
 function show(n){
   stopLive()
   selected=(n+entries.length)%entries.length
   const e=entries[selected], cell=grid.children[e.w]
   select.value=String(selected)
   grid.querySelector('[aria-pressed=true]')?.removeAttribute('aria-pressed')
   cell.ariaPressed='true'
   const box=q('.mScroll'),y=cell.getBoundingClientRect().top-box.getBoundingClientRect().top
   if(y<0||y>box.clientHeight-15)box.scrollTop+=y-box.clientHeight/2
   const group=cells.get(e.w)
   const order=group.length>1?'　·　本周 '+(group.indexOf(n)+1)+' / '+group.length:''
   q('.mStory small').textContent= (e.dateLabel||iso(Date.parse(e.date)))+'　/　WEEK '+(e.w+1)+order+(e.source==='wechat'?'　·　朋友圈':'')
   q('.mStory h3').textContent=e.title
   q('.mStory p').textContent=e.description
   q('.mStory .tripRead')?.remove()
   if(e.guide){
     const link=document.createElement('a')
     link.href=e.guide;link.className='tripRead';link.target='_blank';link.rel='noopener noreferrer'
     link.textContent='北阿达西游记~~　↗'
     q('.mStory').append(link)
   }
   album.hidden=!e.photos.length
   q('.mRoll').replaceChildren()
   e.photos.forEach((url,i)=>{
     const b=document.createElement('button'),img=new Image()
     img.alt='查看第 '+(i+1)+' 张照片';img.src=url;b.append(img)
     if(e.videos?.[i]){
       b.classList.add('hasLive')
       img.alt+='，实况'
     }
     b.onclick=()=>{change(i);playLive()};q('.mRoll').append(b)
   })
   if(e.photos.length){
     change(0)
     if(e.videos?.[0] && !matchMedia('(prefers-reduced-motion: reduce)').matches &&
        cover.getBoundingClientRect().top < innerHeight && cover.getBoundingClientRect().bottom>0)playLive()
   }
 }
 select.onchange=()=>show(+select.value)
 q('#mPrev').onclick=()=>show(selected-1)
 q('#mNext').onclick=()=>show(selected+1)
 cover.onclick=ev=>{
   if(pressed&&ev.detail){pressed=false;return}
   viewer.className='mViewer'
   viewer.setAttribute('aria-label',entries[selected].title)
   viewer.innerHTML='<img alt=""><div><button aria-label="上一张">←</button><span></span><button aria-label="下一张">→</button><button class="playLive">重播</button><button>关闭 ×</button></div>'
   const [prev,next,replay,close]=viewer.querySelectorAll('button')
   replay.onclick=playLive
   prev.onclick=()=>change(pic-1);next.onclick=()=>change(pic+1);close.onclick=()=>viewer.close()
   viewer.onkeydown=e=>{if(e.key==='ArrowLeft')prev.click();if(e.key==='ArrowRight')next.click()}
   viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
   viewer.showModal();change(pic)
 }
 show(Math.max(0,current))
}
