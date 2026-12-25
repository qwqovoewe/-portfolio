import {visits,localActivity} from './visits.js'
import {routePages} from './routes.js'
import './atmosphere.js'
import './neko.ts'
import {animate} from 'motion'
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
let pause=reduced,life=false,inFlight=false,loaded=false
const body=document.body,night=$('#night'),art=$('.art'),canvas=$('canvas'),ctx=canvas.getContext('2d')
function view(v){
body.classList.toggle('two',v==='two')
all('[data-view]').forEach(e=>e.ariaPressed=String(e.dataset.view===v))
highlight()
}
all('[data-view]').forEach(e=>e.onclick=()=>{view(e.dataset.view);if(!reduced)$('main').animate([{opacity:.2,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:310})})
const items=all('details')
function update(){let open=items.every(e=>e.open);$('#expand').textContent=open?'全部收起  −':'全部展开  ＋'}
update();items.forEach(e=>e.ontoggle=()=>{update();if(e.open&&!reduced)e.lastElementChild.animate([{opacity:.4,transform:'translateY(-4px)'},{opacity:1,transform:'none'}],{duration:210})})
$('#expand').onclick=()=>{let next=!items.every(e=>e.open);items.forEach(e=>e.open=next);update()}
function highlight(){
let key='about'
for(let s of all('section'))if(s.getBoundingClientRect().top<170)key=s.id
if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)key='contact'
all('nav a').forEach(e=>e.classList.toggle('active',e.hash==='#'+key))
}
window.addEventListener('scroll',highlight,{passive:true})
view(location.hash==='#two'?'two':'one')
all('nav a').forEach(e=>e.onclick=()=>{e.parentElement.scrollLeft=e.offsetLeft-50})
function reflect(){body.classList.toggle('paused',pause);$('#motion').ariaLabel=pause?'播放动效':'暂停动效'}
reflect();$('#motion').onclick=()=>{pause=!pause;reflect()}
canvas.width=1440;canvas.height=1080;ctx.scale(2,2)
let t=0,x=0,y=0,tx=0,ty=0,last=0,burst=0
art.onpointermove=e=>{let r=art.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5}
art.onpointerleave=()=>tx=ty=0
function workCamera(){
return {angle:.74+.07*Math.sin(t*.6)+x*.6,tilt:.46+y*.18,gap:85+8*Math.sin(1.8*t),center:258+Math.sin(t*1.5)*6}
}
function draw(pose){
const {sin,cos,PI}=Math
const {angle:a,tilt:d,center,gap}=pose||workCamera(),c=cos(a),s=sin(a)
let pos=(u,v,h)=>[360+c*u-s*v,center+(u*s+v*c)*d-h]
function line(points,stroke,w=1,fill){
ctx.beginPath();for(let p of points)ctx.lineTo(...p);if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke()
}
function dot(p,r,color){ctx.beginPath();ctx.arc(...p,r,0,7);ctx.fillStyle=color;ctx.fill()}
ctx.clearRect(0,0,720,540)
ctx.save()
if(!pose){let grad=ctx.createRadialGradient(360,260,140,360,260,360)
grad.addColorStop(0,'#4186c24f');grad.addColorStop(1,'#4186c200')
for(let i=-9;i<=9;i++)for(let f of [-1,1]){
let py=u=>260+44*i+(u-360)*f*.46
line([[0,py(0)],[720,py(720)]],grad,1.5)
let u=(t*84+i*131+3000+f*99)%700+10
if(py(u)>55&&py(u)<477){
line([[u,py(u)],[u-36,py(u-36)]],'#459df478',2)
dot([u,py(u)],2.5,'#71c3ff')
}}
}
const coords=[[-165,-165],[165,-165],[165,165],[-165,165]]
for(let j=2;j>=0;j--){
let h=(1-j)*gap,blue=['#b9e3ff','#73b9ff','#5393e9'][j]
let top=coords.map(([u,v])=>pos(u,v,h)),bottom=coords.map(([u,v])=>pos(u,v,h-32))
for(let k=0;k<4;k++){
let l=(k+1)%4,[u,v]=coords[k]
if(j){line([top[k],pos(u,v,h+53)],'#82c5fc77',1.7);dot(pos(u,v,h+(t*48+k*18)%50),3,blue)}
if(top[k][0]<top[l][0])continue
const point=(i,z)=>[top[k][0]+(top[l][0]-top[k][0])*i,top[k][1]+(top[l][1]-top[k][1])*i+z]
line([top[k],bottom[k],bottom[l],top[l]],blue,1.4,k%2?'#152b46':'#091b32')
ctx.shadowColor='#4096ff';ctx.shadowBlur=16;line([point(.015,29),point(.985,29)],blue,2);ctx.shadowBlur=0
for(let q=1;q<26;q++)if(q<6)dot(point(q*.034,15),3.3,sin(t*4+q)>0?blue:'#386395');else if(q>11)line([point(q/27,9),point(q/27,20)],'#5788b9',2.5)
}
let g=ctx.createLinearGradient(180,155,520,380)
g.addColorStop(0,j?'#1b3d61':'#93d5ff');g.addColorStop(.55,j?'#102540':'#468fea');g.addColorStop(1,j?'#0b182c':'#2564bc')
line(top,blue,2,g)
for(let u=-150;u<=150;u+=15)for(let v=-150;v<=150;v+=15)dot(pos(u,v,h),1.1,j?'#7fbeff91':'#caebff94')
line(coords.map(([u,v])=>pos(u*.91,v*.91,h)).concat([pos(-150,-150,h)]),blue+'99',1.6)
if(j)continue
ctx.save();ctx.translate(...pos(0,0,h+5));ctx.transform(c,s*d,-s,c*d,0,0)
ctx.strokeStyle='#f4fbff';ctx.lineWidth=9;ctx.lineJoin='round'
for(let i=-1;i<2;i++){
ctx.beginPath();ctx.ellipse(0,i*40,69,25,0,0,PI);ctx.stroke()
}
ctx.beginPath();ctx.ellipse(0,-40,69,25,0,PI,PI*2);ctx.moveTo(-69,-40);ctx.lineTo(-69,40);ctx.moveTo(69,-40);ctx.lineTo(69,40);ctx.stroke();ctx.restore()
}
ctx.restore()
}
function loop(now){let dt=Math.min(.05,(now-last)/1000);last=now
if(!inFlight&&!life&&!pause&&art.getBoundingClientRect().bottom>0){
t+=dt;x+=(tx-x)*.07;y+=(ty-y)*.07;draw()}
requestAnimationFrame(loop)}
draw();requestAnimationFrame(loop)
function send(cmd){night.contentWindow.postMessage(cmd,'*')}
night.onload=()=>{loaded=true;send(life?'start':'stop')}
night.srcdoc=new TextDecoder().decode(Uint8Array.from(atob(night.dataset.src),s=>s.charCodeAt(0)))
$('#lifeMotion').onclick=()=>{pause=!pause;reflect();send('toggle')}
const film=document.createElement('canvas')
film.id='film';film.hidden=true;film.ariaHidden='true';body.append(film)
const ink=film.getContext('2d')
const root=document.documentElement
const prop=(key,value)=>root.style.setProperty('--'+key,value)
// Draw the same three boards above the spectral film throughout the switch.
function sharedHero(forward){
 const scene=night.contentWindow.turntable,disc=night.contentDocument?.getElementById('deck')
 if(!scene||!disc)return
 function box(isLife){
   const r=(isLife?disc:canvas).getBoundingClientRect()
   const w=Math.min(r.width,r.height*4/3)
   return {x:r.left+r.width/2,y:r.top+r.height/2+(isLife?night.getBoundingClientRect().top:0),w}
 }
 const start=box(!forward),initial=forward?workCamera():scene.camera()
 let end=start
 if(start.y<-start.w*.32||start.y>innerHeight+start.w*.32)return
 canvas.style.visibility=disc.style.visibility='hidden'
 const smooth=p=>{p=Math.min(1,Math.max(p,0));return p*p*(3-2*p)}
 function paint(p){
   const u=smooth(p),q=forward?u:1-u
   const mix=(a,b)=>a+(b-a)*u
   const peak=Math.sin(Math.PI*u)**2
   const dest=forward?scene.camera():workCamera()
   const rotation=smooth((p-.065)/.88)
   const pose={
    angle:mix(initial.angle,dest.angle)+(forward?1:-1)*Math.PI*2*rotation,
    tilt:mix(initial.tilt,dest.tilt)+.086*peak,
    gap:mix(initial.gap,dest.gap)+18*peak,
    center:mix(initial.center,dest.center),
    record:smooth((q-.29)/.5),spin:(q-1)*Math.PI*2
   }
   const x=mix(start.x,end.x),track=mix(start.y,end.y)
   const w=mix(start.w,end.w)*(1+.21*peak),h=w*.75
   const y=Math.max(68+h*.47,track-16*peak)
   const alpha=smooth((q-.22)/.53)
   ink.save()
   ink.globalCompositeOperation='source-over'
   ink.globalAlpha=1
   if(alpha<1){
     draw(pose)
     ink.drawImage(canvas,x-w/2,y-h/2,w,h)
   }
   if(alpha>0){
     scene.render(pose)
     ink.globalAlpha=alpha
     ink.drawImage(disc,x-w/2,y-h/2,w,h)
   }
   ink.restore()
 }
 return {paint,measure(){end=box(forward)},finish(){
  canvas.style.visibility=disc.style.visibility=''
  if(!life)draw()
 }}
}

let desired=life,workY=0,nightY=0,workHash=''
function commit(next){
 if(next){workY=scrollY}
 else if(loaded){nightY=night.contentWindow.scrollY}
 life=next;burst=0;body.classList.toggle('life',life)
 $('#life').ariaPressed=String(life);$('#work').ariaPressed=String(!life)
 if(loaded)send(life?'start':'stop')
 if(life){
  if(loaded)night.contentWindow.scrollTo(0,nightY)
 }else{
  scrollTo(0,workY);draw();highlight()
 }
}
function ripple(cx,cy,R,reverse){
 const {sin,cos,PI,pow}=Math,TAU=PI*2
 const w=innerWidth,h=innerHeight,scale=Math.min(1.45,devicePixelRatio,1850/w)
 film.width=w*scale;film.height=h*scale;ink.scale(scale,scale)
 const m=Math.min(w,h),band=Math.min(126,m*.18)
 const tint=reverse?195:302
 const bubbles=Array.from({length:17},(_,i)=>({
   angle:(i*.61803398875%1)*PI,dist:.12+((i*17%23)/23)*.72,size:(.008+.043*((i*7%13)/13))*m
 }))
 function orb(x,y,r,a,angle){
   if(r<1||x<-r||x>w+r||y>h+r)return
   ink.save();ink.translate(x,y);ink.globalAlpha=a
   let glow=ink.createRadialGradient(0,0,0,0,0,r)
   glow.addColorStop(0,'#a9e1ff00');glow.addColorStop(.68,'#93c8ff0a');glow.addColorStop(.87,'#e1acff30');glow.addColorStop(1,'#b8ebff93')
   ink.beginPath();ink.arc(0,0,r,0,TAU);ink.fillStyle=glow;ink.fill()
   ink.lineWidth=Math.max(1,r*.05)
   for(let k=0;k<3;k++){ink.beginPath();ink.arc(0,0,r*.96,angle+k*2.1,angle+k*2.1+1.2);ink.strokeStyle=['#ffc6ef','#85fcfe','#fff9cc'][k];ink.stroke()}
   ink.beginPath();ink.ellipse(-r*.36,-r*.67,r*.24,r*.07,-.52,0,TAU);ink.fillStyle='#ffffffdc';ink.fill();ink.restore()
 }
 return p=>{
   let q=p*p*(3-2*p),r=(R+band*2)*(.38*p+.62*q)-band*.55
   let strength=Math.min(1,p*7,(1-p)*6)
   const spread=band*(.86+.32*sin(PI*p))
   prop('inner',Math.max(0,r-spread)+'px');prop('outer',Math.max(.01,r+spread)+'px')
   prop('tone',((reverse?-1:1)*q*112)+'deg');prop('sat',1+q*.95)
   prop('lens',1+.09*q);prop('focus',1+.082*(1-q))
   ink.clearRect(0,0,w,h);ink.globalCompositeOperation='source-over'
   if(r<=0)return
   const glow=ink.createRadialGradient(cx,cy,0,cx,cy,r+spread*2)
   const edge=r/(r+spread*2)
   glow.addColorStop(0,'#5b56ff00')
   glow.addColorStop(edge*.76,'#7058ec0f')
   glow.addColorStop(edge*.94,reverse?'#9f82ff45':'#ff36ae45')
   glow.addColorStop(edge,'#c2eaff36')
   glow.addColorStop(edge+(1-edge)*.42,'#41bcff20')
   glow.addColorStop(1,'#886dff00')
   ink.globalAlpha=strength;ink.fillStyle=glow;ink.fillRect(0,0,w,h)
   ink.globalCompositeOperation='lighter'
   const rainbow=ink.createConicGradient(p*1.8,cx,cy)
   for(let k=0;k<=16;k++)rainbow.addColorStop(k/16,`hsl(${tint+110*sin(k*PI/4)+p*50} 100% 68%)`)
   const steps=Math.min(360,Math.ceil(r*.55)+66)
   for(let j=0;j<22;j++){
     const z=j/21
     ink.beginPath()
     for(let k=0;k<=steps;k++){
       const a=k/steps*TAU
       const wave=sin(a*3+q*6)+.56*sin(a*7-q*8)+.28*sin(a*13+q*7)
       const offset=(z-.5)*(.4+.26*sin(a*5+p*12))+.11*sin(a*4+z*4+p*10)
       const len=r+Math.min(spread,r*.55)*(.22*wave+offset)
       ink.lineTo(cx+cos(a)*len,cy+sin(a)*len)
     }
     ink.closePath()
     ink.strokeStyle=rainbow;ink.lineWidth=spread*.2;ink.globalAlpha=strength*.026;ink.stroke()
     ink.strokeStyle=j===11?'#eefcff':rainbow
     ink.lineWidth=j%5===1?1.35:3.5;ink.globalAlpha=strength*(j===11?.74:j%5===1?.42:.06);ink.stroke()
   }
   ink.globalCompositeOperation='source-over'
   for(let b of bubbles){
     let k=(r/R-b.dist+.095)/.31
     if(k<=0||k>=1)continue
     let a=b.angle+.05*sin(k*4),l=(b.dist+k*.077)*R
     orb(cx+cos(a)*l,cy+sin(a)*l-42*k,b.size*sin(k*PI)**.7,.64*sin(k*PI)*strength,a+k*2)
   }
 }
}
async function mode(next){
 desired=next
 if(life===next||inFlight)return
 inFlight=true
 if(!next)send('stop')
 const rect=$(next?'#life':'#work').getBoundingClientRect()
 const cx=rect.x+rect.width/2,cy=rect.y+rect.height/2
 const R=Math.hypot(Math.max(cx,innerWidth-cx),Math.max(cy,innerHeight-cy))
 prop('cx',cx+'px');prop('cy',cy+'px')
 let vt,hero
 try{
  if(pause||reduced){commit(next);return}
  const paint=ripple(cx,cy,R,!next)
  hero=sharedHero(next)
  film.hidden=false;paint(0);hero?.paint(0)
  if(document.startViewTransition){
   vt=document.startViewTransition(()=>{commit(next);hero?.measure()})
   await vt.ready
  }else{
   commit(next);hero?.measure()
   const dest=life?night:$('main')
   dest.animate([{opacity:.15,filter:'hue-rotate(85deg)'},{opacity:1,filter:'none'}],{duration:1000})
  }
  await animate(0,1,{duration:1.45,ease:"linear",onUpdate(p){
    paint(p)
    hero?.paint(p)
  }})
 }catch(e){if(life!==next)commit(next)}
 finally{
  hero?.finish();vt?.skipTransition();film.hidden=true;film.width=1;film.height=1
  inFlight=false
  if(desired!==life)mode(desired)
 }
}
$('#life').onclick=()=>{
 if(desired)return
 workHash=location.hash
 history.replaceState(history.state,'','#life');mode(true)
}
$('#work').onclick=()=>{
 if(!desired)return
 history.replaceState(history.state,'',workHash||location.href.split('#')[0]);mode(false)
}
if(['#life','#collection','#moments','#travel'].includes(location.hash)){desired=true;commit(true)}
routePages(next=>{if(next!==life)mode(next)})

all('.reading button').forEach(button=>{
 button.onclick=()=>{
  const notes=document.getElementById(button.getAttribute('aria-controls'))
  notes.hidden=!notes.hidden
  button.setAttribute('aria-expanded',String(!notes.hidden))
  if(!notes.hidden&&!reduced&&!pause)notes.animate([{opacity:.25,transform:'translateY(-4px)'},{opacity:1,transform:'none'}],{duration:170})
 }
})

visits(night)
localActivity(night)
