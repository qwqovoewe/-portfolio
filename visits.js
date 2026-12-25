const endpoint='https://events.vercount.one/api/v2/log'
const rootURL=location.origin+'/-portfolio/'
const hosted=location.protocol==='https:' && location.hostname==='qwqovoewe.github.io' && location.pathname.startsWith('/-portfolio/')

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
  if(!hosted)return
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
      const response=await fetch(endpoint,{
        method:'POST',headers:{'Content-Type':'application/json'},
        credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal,
        body:JSON.stringify({url:rootURL,isNewUv})
      })
      if(!response.ok)return
      const json=await response.json()
      if(json.status==='error')return
      const data=json.data??json
      const uv=Number(data.site_uv),pv=Number(data.page_pv)
      if(!Number.isSafeInteger(uv)||!Number.isSafeInteger(pv)||uv<1||pv<1)return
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
export function activity(night){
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
  const paths=['cv','post','wiki','life'].map(event=>rootURL+'metrics/'+event)
  const pending=new Set()
  const totals=labels.map(()=>null)
  let loading=false,refresh=0
  if(!hosted)read()
  function render(){
    if(!active)return
    const offline=persistent?'本机统计 · 仅当前浏览器':'本次访问 · 未保存'
    const failed=totals.some(value=>value===null)
    active.querySelector('small').textContent=hosted
      ? '全站统计 · '+(loading?'同步中…':failed?'部分数据暂不可用':'跨设备累计')
      : offline
    const counts=hosted?totals:fields
    active.querySelectorAll('dd').forEach((el,i)=>el.textContent=counts[i]==null?'—':counts[i].toLocaleString('zh-CN'))
  }
  async function query(i,write=false){
    const url=paths[i]
    const options={credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)}
    const response=write
      ? await fetch(endpoint,{...options,method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({url,isNewUv:false})})
      : await fetch(endpoint+'?url='+encodeURIComponent(url),{...options,cache:'no-store'})
    if(!response.ok)throw Error('counter unavailable')
    const data=await response.json()
    const count=(data.data??data).page_pv
    if(data.status==='error'||!Number.isSafeInteger(count)||count<0)throw Error('invalid response')
    return count
  }
  async function syncPanel(){
    const run=++refresh
    loading=true
    render()
    await Promise.allSettled([...pending])
    if(!active||run!==refresh)return
    const results=await Promise.allSettled(paths.map((_,i)=>query(i)))
    if(!active||run!==refresh)return
    results.forEach((res,i)=>totals[i]=res.status==='fulfilled'?res.value:null)
    loading=false
    render()
  }
  function record(i){
    if(hosted){
      const task=query(i,true).then(count=>{
        totals[i]=Math.max(totals[i]??0,count)
      }).catch(()=>{totals[i]=null}).finally(()=>{pending.delete(task);render()})
      pending.add(task)
      return
    }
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
    active.setAttribute('aria-label',hosted?'全站统计':'本机统计')
    active.innerHTML='<div><small></small><button type="button" aria-label="收起统计">收起 ↑</button></div><dl>'+labels.map(s=>'<div><dt>'+s+'</dt><dd></dd></div>').join('')+'</dl>'
    footer.after(active)
    if(hosted)syncPanel()
    else render()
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
  window.addEventListener('storage',e=>{if(!hosted&&e.key===storageKey){read();render()}})
  document.addEventListener('click',e=>{
    const t=e.target
    if(t.closest('#life,#work'))hide()
    if(t.closest('#life')&&!document.body.classList.contains('life'))record(3)
    if(t.closest('a[download]'))record(0)
    if(t.closest('a[href="#knowledge"]'))record(2)
    if(t.closest('a.post:not(.pinned),a[href^="#blog/"],.reading a[href^="https:"]'))record(1)
  },true)
}
