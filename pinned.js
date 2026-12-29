import pins from './pinned.json'

export function mountPinned(root, items=pins){
  if(!items.length)return
  const strip=document.createElement('section')
  strip.className='livePins'
  strip.setAttribute('aria-label','置顶实况')
  strip.innerHTML='<div><strong>置顶实况</strong><small>点击播放 · 长按预览</small></div><div class="pinTabs"></div><div class="pinRow"></div>'
  root.querySelector('.wallhead').after(strip)
  let active, timer, held=false
  const stop=()=>{
    clearTimeout(timer)
    if(!active)return
    const old=active
    active=null
    old.pause()
    old.hidden=true
    old.parentElement.setAttribute('aria-pressed','false')
  }
  const tabs=strip.querySelector('.pinTabs')
  const row=strip.lastElementChild
  items.forEach(({title,files},index)=>{
    const tab=document.createElement('button')
    tab.textContent=title+' · '+files.length
    tab.setAttribute('aria-pressed','false')
    tab.onclick=()=>{
      stop()
      for(const t of tabs.children)t.setAttribute('aria-pressed',String(t===tab))
      row.replaceChildren()
      files.forEach(addClip)
      row.scrollLeft=0
    }
    tabs.append(tab)
    if(!index)tab.click()
  })
  function addClip(id){
    const b=document.createElement('button')
    b.type='button'
    b.setAttribute('aria-label','播放置顶实况 '+Number(id.slice(-2)))
    b.setAttribute('aria-pressed','false')
    b.innerHTML='<img loading="lazy" alt=""><video muted playsinline hidden preload="none"></video><span>◎ LIVE</span>'
    const v=b.querySelector('video')
    const path='live/'+id
    b.querySelector('img').src=path+'.jpg'
    v.muted=true
    v.onended=()=>{if(active===v)stop()}
    v.onerror=()=>{if(active===v)stop();b.querySelector('span').textContent='暂时无法播放'}
    const play=()=>{
      stop()
      active=v
      if(!v.src)v.src=path+'.mp4'
      v.currentTime=0
      b.setAttribute('aria-pressed','true')
      v.play().then(()=>{if(active===v)v.hidden=false}).catch(()=>{if(active===v)stop()})
    }
    b.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return
      held=false
      b.setPointerCapture(e.pointerId)
      timer=setTimeout(()=>{held=true;play()},300)
    }
    b.onpointerup=b.onpointercancel=()=>{clearTimeout(timer);if(held)stop()}
    b.onclick=e=>{
      if(held&&e.detail){held=false;return}
      active===v?stop():play()
    }
    b.querySelector('span').textContent='◎ LIVE  '+id.slice(-2)
    row.append(b)
  }
  window.addEventListener('message',e=>{if(e.data==='stop')stop()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop()}).observe(strip)
}
