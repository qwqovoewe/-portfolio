// Keep the map and its markers in the same normalized coordinate system.
export function atlas(map,world,onPoint){
 const layer=map.querySelector('.terrain')
 const controls=map.parentElement.querySelector('.zoomTools')
 const tip=map.querySelector('.provinceTip')
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
 let k=1,x=0,y=0,drag=false,highlight
 const fingers=new Map()
 function render(){
  x=clamp(x,1-k,0); y=clamp(y,1-k,0)
  layer.style.transform='translate('+100*x+'%,'+100*y+'%) scale('+k+')'
  layer.style.setProperty('--inv',1/k)
  controls.querySelector('[data-zoom="reset"]').textContent=Math.round(k*100)+'%'
  map.classList.toggle('zoomed',k>1)
  clear()
 }
 function zoom(next,u=.5,v=.5){
  const scale=clamp(next,1,10)
  x=u-(u-x)*scale/k; y=v-(v-y)*scale/k
  k=scale; render()
 }
 function coords(e){
  const r=map.getBoundingClientRect()
  return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]
 }
 function clear(){
  tip.hidden=true; highlight?.classList.remove('hovered');highlight=null
 }
 function inspect(e){
  const [u,v]=coords(e)
  if(world){onPoint([(u-x)/k*980,(v-y)/k*490]);return}
  clear()
  const pin=e.target.closest('[data-region]')
  highlight=pin?layer.querySelector('[data-area^="'+pin.getAttribute('aria-label')+'"]'):e.target.closest('[data-area]')
  if(!highlight?.dataset.area)return
  highlight.classList.add('hovered')
  tip.textContent=highlight.dataset.area
  tip.hidden=false
  tip.style.left=clamp(u*map.clientWidth+12,4,map.clientWidth-tip.offsetWidth-4)+'px'
  tip.style.top=(v*map.clientHeight<45? v*map.clientHeight+15:v*map.clientHeight-42)+'px'
 }
 controls.onclick=e=>{
  const action=e.target.dataset.zoom
  if(action)zoom(action==='reset'?1:k*(action==='in'?1.5:1/1.5))
 }
 map.onwheel=e=>{
  if((k===1&&e.deltaY>0)||(k===10&&e.deltaY<0))return
  e.preventDefault()
  zoom(k*Math.exp(-e.deltaY*(e.deltaMode ? .05 : .002)),...coords(e))
 }
 map.ondblclick=e=>zoom(k*2,...coords(e))
 map.onpointerleave=clear
 map.onpointerdown=e=>{
  if(e.button!==0)return
  if(!fingers.size)drag=false
  fingers.set(e.pointerId,e)
  if(k>1||e.pointerType==='touch')e.target.setPointerCapture(e.pointerId)
 }
 map.onpointerup=map.onpointercancel=map.onlostpointercapture=e=>fingers.delete(e.pointerId)
 map.onpointermove=e=>{
  const prev=fingers.get(e.pointerId)
  if(!prev||k===1&&fingers.size===1){inspect(e);return}
  const other=[...fingers.values()].find(p=>p.pointerId!==e.pointerId)
  const [u,v]=coords(prev),[a,b]=coords(e)
  if(!drag&&!other&&Math.hypot(e.clientX-prev.clientX,e.clientY-prev.clientY)<4)return
  drag=true
  if(other){
   const dist=p=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY)
   if(dist(prev)>0)zoom(k*dist(e)/dist(prev),...coords(other))
  }else{x+=a-u;y+=b-v;render()}
  fingers.set(e.pointerId,e)
 }
 map.onclick=e=>{if(!drag)inspect(e)}
 map.onpointerout=e=>{if(!e.relatedTarget||!map.contains(e.relatedTarget))fingers.delete(e.pointerId)}
 map.addEventListener('click',blockDrag,true)
 function blockDrag(e){if(drag&&e.detail){e.stopImmediatePropagation();drag=false}}
 render()
 return {
  reset(){zoom(1)},
  dispose(){map.removeEventListener('click',blockDrag,true)},
  focus(pin){
   if(k===1)return
   x=.5-k*parseFloat(pin.style.left)/100
   y=.5-k*parseFloat(pin.style.top)/100
   render()
  }
 }
}
