// Adapted from the original RippleText and cursor glow. Keep the reading column clear.
const field=document.createElement('canvas')
field.id='atmosphere'
field.ariaHidden='true'
document.body.append(field)
const ctx=field.getContext('2d')
const staticMode=matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)')
let w,h,columns=[],frame=0,last=0,mouse=null,cat=null,raf
const body=document.body
const eggs=['0xFF','Go','{ }','SQL','01','JVM','CLI','^_^','Redis']
function resize(){
 w=innerWidth;h=innerHeight
 const scale=Math.min(devicePixelRatio,1.5)
 field.width=w*scale;field.height=h*scale;ctx.setTransform(scale,0,0,scale,0,0)
 const margin=Math.max(w*.05,(w-1040)/2)
 columns=Array.from({length:Math.floor(margin/26)*2},(_,i)=>({
   x:i%2?w-15-26*Math.floor(i/2):12+26*i/2,
   y:Math.random()*(h+300),speed:.45+Math.random()*.75,
   chars:Array.from({length:15},()=>Math.random()<.5?'1':'0'),
   word:eggs[i%eggs.length]
 }))
 refresh()
}
function draw(){
 ctx.clearRect(0,0,w,h)
 ctx.fillStyle='#88c7ff'
 ctx.font='11px Menlo,monospace';ctx.textAlign='center'
 for(const c of columns){
  const y=(c.y+frame*c.speed)%(h+300)
  for(let i=0;i<15;i++){
   const py=y-17*i
   if(py<0||py>h)continue
   const dist=Math.min(...[mouse,cat].map(p=>p?Math.hypot(c.x-p.x,py-p.y):999))
   const wave=dist<145?(1-dist/145):0
   ctx.globalAlpha=(i===0?.34:.17*(1-i/15))+.34*wave
   ctx.fillText(i===5&&c.x>28&&c.x<w-28?c.word:c.chars[i],c.x+wave*8*Math.sin(dist/16-frame/9),py)
  }
 }
 ctx.globalAlpha=1
}
function loop(t){
 if(t-last>49){
  const pos=window.NEKO_POSITION
  if(pos){cat=pos;body.style.setProperty('--cat-x',pos.x+'px');body.style.setProperty('--cat-y',pos.y+'px')}
  frame++;last=t;draw()
 }
 raf=requestAnimationFrame(loop)
}
function refresh(){
 cancelAnimationFrame(raf)
 if(document.hidden||body.matches('.life,.paused')||document.querySelector('#reader[open]')||staticMode.matches)return
 draw();raf=requestAnimationFrame(loop)
}
addEventListener('pointermove',e=>{
 if(body.matches('.life,.paused')||staticMode.matches)return
 mouse={x:e.clientX,y:e.clientY}
 field.style.setProperty('--mx',mouse.x+'px');field.style.setProperty('--my',mouse.y+'px')
},{passive:true})
const observer=new MutationObserver(refresh)
observer.observe(body,{attributes:true,attributeFilter:['class']})
observer.observe(document.querySelector('#reader'),{attributes:true,attributeFilter:['open']})
addEventListener('resize',resize)
document.addEventListener('visibilitychange',refresh)
staticMode.addEventListener('change',refresh)
resize()
