export function routePages(switchMode){
 const dialog=document.querySelector('#reader'),paper=document.querySelector('#paper')
 const aliases={projects:'intern',articles:'posts',timeline:'now',hero:'about',blog:'posts'}
 const original=document.title
 let lastPage=''
 function route(){
  let key=location.hash.slice(1)
  if(Object.hasOwn(aliases,key)){
   key=aliases[key];history.replaceState(null,'','#'+key)
  }
  const page=document.getElementById('page-'+key)
  if(page?.content){
   switchMode(false)
   lastPage=key
   paper.replaceChildren(page.content.cloneNode(true))
   document.title=paper.querySelector('h1').textContent+' · 王睿轩'
   dialog.showModal()
   dialog.scrollTop=0
   return
  }
  const closing=dialog.open
  if(closing)dialog.close()
  document.title=original
  if(['life','collection','moments','travel'].includes(key)){switchMode(true);return}
  switchMode(false)
  if(closing && Number.isFinite(history.state?.readerY)){
   const y=history.state.readerY
   scrollTo(0,y)
   requestAnimationFrame(()=>{if(!dialog.open&&location.hash.slice(1)===key)scrollTo(0,y)})
  }else if(key && key!=='two'){
   document.getElementById(key)?.scrollIntoView()
  }
 }
 function back(){
  if(history.state?.fromWork)history.back()
  else location.hash=lastPage==='knowledge'||lastPage.startsWith('blog/')?'posts':/health-miniapp|code-knowledge/.test(lastPage)?'campus':'intern'
 }
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  const a=e.target.closest('a[href^="#"]')
  if(!a?.hash||!document.getElementById('page-'+a.hash.slice(1)))return
  e.preventDefault()
  history.replaceState({...history.state,readerY:scrollY},'')
  history.pushState({fromWork:true},'',a.hash)
  route()
 })
 dialog.querySelector('button').onclick=back
 dialog.oncancel=e=>{e.preventDefault();back()}
 dialog.onclick=e=>{if(e.target===dialog)back()}
 addEventListener('hashchange',route)
 route()
}
