// Count one top-level page load. WORK and LIFE only render the same response.
export function visits(night) {
  const host = document.querySelector('.visits')
  const demo = location.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname)
  let totals
  function show(parent) {
    if (!totals || !parent) return
    parent.hidden = false
    parent.querySelector('small').hidden = !demo
    const fields = parent.querySelectorAll('strong')
    const render = ratio => fields.forEach((field,i) => {
      field.textContent = Math.round(totals[i]*ratio).toLocaleString('zh-CN')
    })
    render(1)
    const observer = new IntersectionObserver(([entry])=>{
      if (!entry.isIntersecting) return
      observer.disconnect()
      if (document.body.classList.contains('paused') || matchMedia('(prefers-reduced-motion:reduce)').matches) return
      const start=performance.now()
      function tick(t){
        const progress=Math.min(1,Math.max(0,(t-start)/650))
        render(1-(1-progress)**3)
        if(progress<1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    observer.observe(parent)
  }
  function syncLife(){
    const foot = night.contentDocument?.querySelector('footer')
    if (!foot || !totals || foot.querySelector('.visits')) return
    const copy=host.cloneNode(true)
    foot.prepend(copy)
    show(copy)
  }
  night.addEventListener('load',syncLife)
  function display(uv,pv){
    totals=[uv,pv]
    show(host)
    syncLife()
  }
  if (demo) {display(1286,3742);return}
  if(location.protocol!=='https:' || location.hostname!=='qwqovoewe.github.io' || !location.pathname.startsWith('/-portfolio/'))return
  // Vercount's public client protocol. Submit only the canonical site URL.
  const name='vercount_uv_'+location.host.replace(/[^a-zA-Z0-9_-]/g,'_')
  function marked(){
    try{return document.cookie.split('; ').includes(name+'=1')}catch{return false}
  }
  async function report(){
    // Recheck after the first tab finishes setting its cookie.
    const isNewUv=!marked()
    const controller=new AbortController()
    const timer=setTimeout(()=>controller.abort(),8000)
    try{
      const response=await fetch('https://events.vercount.one/api/v2/log',{
        method:'POST',headers:{'Content-Type':'application/json'},
        credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal,
        body:JSON.stringify({url:location.origin+'/-portfolio/',isNewUv})
      })
      if(!response.ok)return
      const json=await response.json()
      if(json.status==='error')return
      const data=json.data??json
      const uv=Number(data.site_uv),pv=Number(data.site_pv)
      if(!Number.isSafeInteger(uv)||!Number.isSafeInteger(pv)||uv<1||pv<uv)return
      if(isNewUv)try{document.cookie=name+'=1; Path=/-portfolio/; Max-Age=31536000; SameSite=Lax; Secure'}catch{}
      display(uv,pv)
    }finally{clearTimeout(timer)}
  }
  async function count(){
    if(document.prerendering)await new Promise(done=>document.addEventListener('prerenderingchange',done,{once:true}))
    if(!marked()&&navigator.locks){
      await navigator.locks.request('portfolio:first-visit',report)
    }else{
      await report()
    }
  }
  count().catch(()=>{})
}

// Local activity only. The sequence is a UI shortcut, never an access credential.
export function localActivity(night){
  const labels=['简历下载点击','文章点击','知识库打开','生活页切换']
  const storageKey='portfolio:activity:v1'
  const fields=labels.map(()=>0)
  let persistent=true,active=null
  function read(){
    try{
      const saved=JSON.parse(localStorage.getItem(storageKey))
      if(Array.isArray(saved))fields.forEach((_,i)=>{
        fields[i]=Number.isSafeInteger(saved[i])&&saved[i]>=0?saved[i]:0
      })
    }catch{persistent=false}
  }
  read()
  function render(){
    if(!active)return
    active.querySelector('small').textContent=persistent?'本机统计 · 仅当前浏览器':'本次访问 · 未保存'
    active.querySelectorAll('dd').forEach((el,i)=>el.textContent=fields[i].toLocaleString('zh-CN'))
  }
  function record(i){
    if(persistent)read()
    fields[i]++
    try{localStorage.setItem(storageKey,JSON.stringify(fields))}catch{persistent=false}
    render()
  }
  function hide(){active?.remove();active=null}
  function toggle(){
    if(active){hide();return}
    const doc=document.body.classList.contains('life')?night.contentDocument:document
    const footer=doc?.querySelector('footer')
    if(!footer)return
    active=doc.createElement('section')
    active.className='localActivity'
    active.setAttribute('aria-label','本机统计')
    active.innerHTML='<div><small></small><button type="button" aria-label="收起本机统计">收起 ↑</button></div><dl>'+labels.map(s=>'<div><dt>'+s+'</dt><dd></dd></div>').join('')+'</dl>'
    footer.after(active)
    render()
    active.querySelector('button').onclick=hide
    doc.addEventListener('keydown',escapePanel,{capture:true})
    const reduced=document.body.classList.contains('paused')||matchMedia('(prefers-reduced-motion:reduce)').matches
    active.scrollIntoView({block:'end',behavior:reduced?'instant':'smooth'})
  }
  function escapePanel(e){if(e.key==='Escape')hide()}
  function shortcut(doc){
    const seq='80808080'
    let index=0,last=0
    doc.addEventListener('keydown',e=>{
      if(e.repeat)return
      if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.target.isContentEditable||e.target.closest('input,select,textarea,dialog')){
        index=0;return
      }
      if(e.timeStamp-last>4000)index=0
      last=e.timeStamp
      if(index===seq.length&&e.key==='ArrowDown'){
        e.preventDefault();index=0;toggle();return
      }
      index=e.key===seq[index]?index+1:e.key==='8'?1:0
    })
  }
  shortcut(document)
  night.addEventListener('load',()=>shortcut(night.contentDocument))
  window.addEventListener('storage',e=>{if(e.key===storageKey){read();render()}})
  document.addEventListener('click',e=>{
    const t=e.target
    if(t.closest('#life,#work'))hide()
    if(t.closest('#life')&&!document.body.classList.contains('life'))record(3)
    if(t.closest('a[download]'))record(0)
    if(t.closest('a[href="#knowledge"]'))record(2)
    if(t.closest('a.post:not(.pinned),a[href^="#blog/"],.reading a[href^="https:"]'))record(1)
  },true)
}
