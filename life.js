import {mountMoments} from './moments.js'
import {mount} from './collection.js'
import { css, injectGlobal } from "@emotion/css";
import { profile } from "./data.json";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  Mail,
  X,
  FileText,
  CodeXml,
  BookOpen,
  Folder,
  ChevronRight,
  Layers,
  Cat,
} from "lucide";
const icon = (obj, size = 18) =>
  `<svg width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">${obj
    .map(
      ([tag, attrs]) =>
        `<${tag} ${Object.entries(attrs)
          .map(([k, v]) => k + '="' + v + '"')
          .join(" ")}/>`,
    )
    .join("")}</svg>`;
const mail = "mailto:" + profile.contact.email;
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const svg = (inner, v = "0 0 600 400") =>
  `<svg aria-hidden="true" viewBox="${v}" width="100%">${inner}</svg>`;
import { animate, stagger } from "motion";
import {
  Play,
  Pause,
  SkipForward,
  Volume2,
  VolumeX,
  Disc3,
  Activity,
} from "lucide";
import anton from "@fontsource/anton/files/anton-latin-400-normal.woff2";
import marker from "@fontsource/permanent-marker/files/permanent-marker-latin-400-normal.woff2";
import beat from "./beat.mp3";
const yellow = "#ecff00",
  pink = "#ff2979",
  blue = "#31edff",
  colors = [yellow, blue, pink];
const $ = (s) => document.querySelector(s);
const link = (u, t) =>
  `<a target="_blank" rel="noopener" href="${u}">${t} ${icon(ArrowUpRight, 16)}</a>`;
injectGlobal`
@font-face{font-family:Wide;src:url(${anton})}
@font-face{font-family:Tag;src:url(${marker})}
*{box-sizing:border-box}body{margin:0;background:#09090e;color:#f3f3eb;font:15px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}
body:before{content:"";position:absolute;inset:0 0 auto;height:760px;pointer-events:none;background:radial-gradient(ellipse at 78% 42%,#31112e88,transparent 49%),repeating-linear-gradient(90deg,#ffffff05 0 1px,transparent 1px 72px),repeating-linear-gradient(0deg,#ffffff04 0 1px,transparent 1px 72px);mask-image:linear-gradient(#000 65%,transparent)}
main{width:min(1210px,90%);margin:auto;position:relative}
a,button{cursor:pointer;color:inherit;display:inline-flex;align-items:center;gap:8px;font:inherit;background:none;border:0;padding:0;text-decoration:none;text-align:left}
a:hover,button:hover{color:${yellow}}h1,h2,h3,p,figure{margin:0}
header,nav,.flex,.line,footer,.player,.meta{display:flex;align-items:center;gap:24px}
header,footer,.line,.meta{justify-content:space-between}
header{height:83px;border-bottom:1px solid #ffffff2b;font-size:14px}
.logo{font:24px Wide;letter-spacing:.4px;transform:skew(-9deg);gap:0}.logo span{background:${yellow};color:#09090e;padding:1px 6px;margin-right:6px}
small,.mono,.meta{font:12px Menlo,monospace;letter-spacing:.06em}
nav{gap:32px}.hero{display:grid;grid-template-columns:43% 57%;align-items:center;padding:34px 0 28px}
.kicker{color:${blue};display:flex;align-items:center;gap:12px}
.kicker:before{content:'';width:32px;height:10px;background:repeating-linear-gradient(110deg,currentColor 0 3px,transparent 3px 6px)}
h1{font:clamp(85px,9.35vw,136px)/1.015 Wide;letter-spacing:-.025em;transform:skew(-7deg);margin:21px 0 20px 12px;position:relative}
h1 b{display:block;color:${yellow};font-weight:normal}h1 i{font: .46em/.9 Tag;position:absolute;color:${pink};left:3.35em;bottom:.32em;transform:rotate(-12deg);text-shadow:3px 3px #09090e;white-space:nowrap}
h1 i:after{content:"";position:absolute;left:0;right:0;bottom:-9px;height:8px;background:currentColor;clip-path:polygon(0 66%,65% 0,100% 38%,43% 65%,7% 100%)}
.bio p{color:#bebec8;font-size:16px;line-height:1.8;margin:0 0 23px;max-width:430px}
.bio p b{color:white}.primary{background:${yellow};color:black;font-weight:700;font-size:14px;padding:14px 22px;clip-path:polygon(0 0,100% 0,100% calc(100% - 11px),calc(100% - 11px) 100%,0 100%)}
.primary:hover{color:black;background:white}
figure{position:relative;cursor:pointer;isolation:isolate}
canvas{width:100%;display:block}
#city{position:absolute;z-index:-1;inset:0;mask-image:radial-gradient(ellipse closest-side,#000 48%,transparent 103%)}
.meta{color:#a8a7ba;position:absolute;left:4%;right:2%;bottom:0;font-size:11px}
.meta span{color:${blue}}
.player{padding:15px 24px;border:1px solid #40404b;background:linear-gradient(105deg,#191922,#101017);position:relative}
.player:before{content:'';position:absolute;top:-1px;left:0;width:80px;background:${yellow};height:3px}
#play{background:${yellow};color:#08090b;border-radius:50%;width:48px;height:48px;justify-content:center;flex-shrink:0}
#play:hover{background:white}#play svg{fill:currentColor}
.track{display:grid;gap:3px}.track b{font:18px Wide;letter-spacing:1px}.track small{color:#b2b2c0;font-size:11px}
#wave{flex:1;min-width:50px;height:44px;position:relative;cursor:pointer}
#wave canvas,#wave input{position:absolute;inset:0;height:100%;width:100%;margin:0}
#wave input{opacity:0;cursor:pointer}#wave:focus-within{outline:1px solid white}
#time{color:${yellow}}.bpm{color:${blue}}.line{margin:42px 0 18px}.line a{font-size:14px}
h2{font:30px Wide;display:flex;align-items:center;gap:14px}
h2 em{font:600 17px sans-serif;color:#b2b3c3}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.tile{display:block;padding:22px;background:#111118;border:1px solid #32323c;position:relative;transition:background .3s,border-color .3s}
.tile small{color:var(--c)}.tile svg{float:right}.tile h3{font-size:20px;margin:20px 0 12px}.tile b{font:28px Wide;letter-spacing:.04em;color:var(--c)}
.tile p{margin-top:6px;color:#b8b9c6;font-size:13px}
.tile.on,.tile:hover{border-color:var(--c);background:linear-gradient(120deg,#14141c 42%,color-mix(in srgb,var(--c) 10%,#101015));color:white}
.tile.on:after{content:'';position:absolute;bottom:0;right:0;width:44px;height:10px;background:repeating-linear-gradient(110deg,var(--c) 0 3px,transparent 3px 7px)}
.post{width:100%;border-top:1px solid #30303a;padding:19px 0;gap:24px}.post small,footer{color:#a3a2b1}.post svg{margin-left:auto;flex-shrink:0}
footer{padding:48px 0;font-size:14px}
dialog{background:#14141d;border:1px solid #555564;color:white;width:min(92vw,560px);padding:30px}
dialog::backdrop{background:#06060cc9;backdrop-filter:blur(6px)}dialog button{float:right}dialog h3{font-size:24px;margin:24px 0}dialog a,dialog small{color:${yellow}}dialog p{color:#cdced8;line-height:1.8;margin:16px 0}
@media(max-width:980px){.hero{grid-template-columns:46% 54%}h1{font-size:9.5vw}.bio p{font-size:14px}.player{gap:15px}.grid{gap:10px}.tile{padding:14px}.tile h3{font-size:16px}.bpm{display:none}}
@media(max-width:760px){header{height:64px}nav{gap:15px}nav a:last-child{display:none}.logo{font-size:19px}.hero{display:flex;align-items:stretch;flex-direction:column;padding:30px 0 18px}.kicker{font-size:11px}h1{font-size:min(20vw,110px);margin:15px 0 16px 9px}.bio p{margin-bottom:16px}.primary{padding:12px 18px}figure{width:min(106%,490px);align-self:center}.player{padding:12px;gap:12px}#play{width:39px;height:39px}.track b{font-size:15px}.track small{font-size:9px}.meta{font-size:10px}.grid{grid-template-columns:1fr}.tile{padding:20px}.line{margin:28px 0 15px}h2{font-size:23px}h2 em{font-size:14px}.post{gap:10px;font-size:14px}#time{display:none}.post small{font-size:10px}.flex{font-size:14px}footer{font-size:12px;gap:10px}}
`;
const names = [
    "慢 SQL 治理平台",
    "全量 SQL 分析系统",
    "Redis 告警根因定位 Agent",
  ],
  ids = ["DRUMS", "BASS", "MELODY"];
import china from './china.json'
import {geoConicEqualArea,geoArea,geoNaturalEarth1,geoPath,geoGraticule10} from 'd3-geo'
import {feature} from 'topojson-client'
import land from 'world-atlas/land-110m.json'
import {BriefcaseBusiness,Headphones,MapPin,Gamepad2,Globe2} from 'lucide'
import regions from './travel.json'
injectGlobal`
[hidden]{display:none!important}html{scroll-padding-top:94px}
header{position:sticky;top:0;z-index:5;background:#09090ef2;backdrop-filter:blur(15px);height:74px}
header:before{content:'';position:absolute;inset:0 -5vw;background:inherit;z-index:-1}
#mode{padding:5px;display:flex;border-radius:30px;background:#191923;border:1px solid #3a3944;gap:0;position:relative}
#mode:before{content:'';position:absolute;left:5px;top:5px;width:calc(50% - 5px);bottom:5px;background:${yellow};border-radius:24px;transition:transform .45s cubic-bezier(.2,.8,.18,1),background .35s}
#mode span{display:flex;align-items:center;justify-content:center;gap:8px;width:94px;height:34px;position:relative;color:#babac8;font-weight:600}
#mode span:first-child,.life #mode span:last-child{color:#07070b}
.life #mode:before{transform:translateX(100%);background:${blue}}.life #mode span:first-child{color:#babac8}
.life .logo span{background:${blue}}.life:before{background:radial-gradient(ellipse at 78% 30%,#0e354280,transparent 58%)}
#work h1{font:850 clamp(58px,6vw,92px)/1.15 sans-serif;transform:none;margin:22px 0 10px;letter-spacing:.01em}
#work h1 i{position:static;font:normal 24px Wide;color:#b0b0bd;display:inline-block;margin-left:16px;letter-spacing:.02em}
#work h1 i:after{display:none}
#work .bio h3{color:${yellow};font-size:29px;margin-bottom:15px}
#work .bio p{max-width:465px;margin-bottom:15px}
#work .bio .flex{margin-top:24px}
#work .hero{padding:8px 0 0}
#work .tile p{line-height:1.75;color:#b9b9c6;font-size:14px;min-height:56px;margin:0 0 14px}
#work .tile h3{margin-top:18px}
#work .tile b{font-size:24px;display:inline-block}
#work .tile span{color:#bbbcca;margin-right:12px;font-size:13px}
.line h2{font:700 25px sans-serif}.line h2 em{font:17px Wide;letter-spacing:.04em;color:#858698}
.entry{display:grid;grid-template-columns:200px 1fr;gap:28px;padding:24px 0;border-top:1px solid #343442}
.entry small{color:${blue};padding-top:7px}.entry p,.muted{color:#b0b1c1;line-height:1.8}.entry p{margin-top:8px;max-width:760px}
.notice{display:inline-block;font-size:12px;color:#d3c399;padding:4px 8px;border:1px solid #554b38;background:#211e18;border-radius:5px}
#life{padding-top:35px}.passport{display:grid;grid-template-columns:29% 71%;align-items:center;background:linear-gradient(115deg,#171522,#0a1923);border:1px solid #344149;position:relative;overflow:hidden}
.stamp{padding:28px 0 28px 30px;z-index:1}
.stamp h1{font-size:clamp(60px,6.5vw,98px);margin:17px 0 26px 6px;letter-spacing:-.02em}.stamp b{color:${blue}}
#map{position:relative;aspect-ratio:2/1;margin-right:12px}
#map svg{display:block;width:100%}
#map button{position:absolute;width:32px;height:32px;transform:translate(-50%,-50%);justify-content:center}
#map button:before{content:'';width:8px;height:8px;border-radius:50%;background:#fff;box-shadow:0 0 9px #49efff}
#map button.on:before{background:${yellow};width:11px;height:11px;box-shadow:0 0 12px ${yellow}}
#map .on:after{content:'';position:absolute;inset:4px;border:1px solid ${yellow};border-radius:50%;animation:ping 1.7s infinite}
@keyframes ping{to{transform:scale(1.8);opacity:0}}
#cityInfo{min-height:110px}
#cityInfo h3{font-size:24px;margin:8px 0}#cityInfo small{color:${yellow}}
#cities{display:flex;flex-wrap:wrap;gap:9px;margin:16px 0 5px}
#cities button{font-size:14px;border:1px solid #323a48;padding:8px 16px;color:#cecfda}
#cities button.on{color:${blue};border-color:${blue};background:#0d2027}
.twins{display:grid;grid-template-columns:1fr 1fr;gap:32px}
.album,.library{padding:22px;background:#14141e;border:1px solid #353542}
.album{display:flex;align-items:center;gap:24px;padding:15px 22px;border-bottom:none}
.cover{background:repeating-radial-gradient(circle closest-side,#121019 0 2px,#262432 2px 3px);width:102px;aspect-ratio:1;flex:none;border-radius:50%;display:grid;place-items:center;animation:rotate 6s linear infinite;animation-play-state:paused}
.playing .cover{animation-play-state:running}
.cover b{font:20px Tag;display:grid;place-items:center;background:${pink};height:53px;width:53px;border-radius:50%;color:black}
@keyframes rotate{to{transform:rotate(360deg)}}
.album h3{margin:8px 0}.album small{color:#ff78a8}.album p,.library small{font-size:13px}
.game+.game{margin-top:19px}.game .flex{justify-content:space-between;font-size:15px}
.game small{color:${blue}}.game i{display:block;background:#323242;margin-top:9px;height:6px}
.game i:before{content:'';display:block;width:var(--w);height:100%;background:linear-gradient(90deg,#3b76ff,${blue});transform-origin:left}
.life .game i:before{animation:grow .8s ease-out}
@keyframes grow{from{transform:scaleX(0)}}
#life .player{padding:15px;gap:12px}#life .track b{font-size:15px}
#life .line .notice{white-space:nowrap}
.noFx *,.noFx *:after,.noFx *:before{animation:none!important;transition:none!important}
@media(max-width:1050px){.twins{grid-template-columns:1fr;gap:0}#work h1 i{display:block;margin:8px 0;font-size:21px}nav{gap:14px}.stamp{padding-left:20px}.stamp h1{font-size:54px}.entry{grid-template-columns:155px 1fr}}
@media(max-width:800px){header nav{display:none}#mode span{width:71px;font-size:13px}header{height:66px;gap:8px}#work .hero{padding-top:28px}#work h1{font-size:48px;margin:15px 0 8px}#work h1 i{display:inline-block;font-size:19px;margin-left:12px}#work .bio h3{font-size:22px}#work .bio .flex{margin-top:12px}#work .tile p{min-height:0}.entry{grid-template-columns:1fr;gap:10px}.passport{display:flex;flex-direction:column}.stamp{width:100%;padding:22px 20px 0}.stamp h1{font-size:41px;margin:10px 0 14px}.stamp b{display:inline}.stamp b:before{content:' '}#map{width:100%;margin:0 0 12px}#cityInfo{min-height:86px}#cityInfo h3{font-size:20px;margin:5px 0}#cities button{padding:7px 11px}#life{padding-top:18px}.line h2{font-size:21px;gap:8px}.line h2 em{font-size:14px}.album{gap:15px;padding:16px}.cover{width:75px}.album p{font-size:12px}#life .player{padding:12px 10px;gap:9px}.twins{min-width:0;grid-template-columns:minmax(0,1fr)}.logo{font-size:17px}#fx{font-size:11px;gap:3px}#work .line{margin-top:24px}}
`
const title=(cn,en,extra='',id='')=>`<div class="line" id="${id}"><h2>${cn}<em>${en}</em></h2>${extra}</div>`
const note=t=>`<span class="notice">${t}</span>`
$('main').innerHTML=`<header hidden><button id="fx"></button></header><section class="hero"><div class="bio"></div><figure><canvas id="city" aria-hidden="true"></canvas><canvas id="deck" role="button" tabindex="0" aria-label="切换设备层"></canvas><div class="meta"><span id="layer"></span><small>点击切层　+　移动旋转</small></div></figure></section>
<div id="life" hidden>
<section class="passport" id="travel"><div class="stamp"><div class="atlas" role="group" aria-label="旅行地图"><button data-atlas="cn">中国</button><button data-atlas="world">世界</button></div><small class="kicker"></small><h1>OFF<b>DUTY</b></h1><div id="cityInfo"></div></div><div class="mapFrame"><div id="map"></div><div class="zoomTools"><button aria-label="缩小" data-zoom="out">−</button><button aria-label="重置地图" title="重置地图" data-zoom="reset"></button><button aria-label="放大" data-zoom="in">+</button></div></div></section>
<div id="cities"></div>
<section id="music"><div class="player"><button id="play"></button><div class="track"><b>QUERY AFTER DARK</b><small>ORIGINAL BEAT　/　96 BPM</small></div><div id="wave"><canvas width="1300" height="88"></canvas><input aria-label="播放位置" type="range" min="0" max="19.99" step=".01" value="0"></div><small id="time">00:00</small><button id="mute" aria-label="静音">${icon(Volume2)}</button></div></section>
<section id="games"></section><section id="moments"></section>
</div>
<footer><a href="${mail}">${icon(Mail)} 邮件联系</a>${link(profile.contact.github.url,'GitHub')}<a href="#">回到顶部 ↑</a></footer>`

const audio = new Audio(beat);
audio.loop = true;
audio.volume = 0.72;
let ac,
  an,
  buf,
  fx = !matchMedia("(prefers-reduced-motion: reduce)").matches;
const play = $("#play"),
  mute = $("#mute"),
  wave = $("#wave canvas").getContext("2d"),
  seek = $("input");
function controls() {
 document.body.classList.toggle("noFx",!fx);
  play.innerHTML = icon(audio.paused ? Play : Pause, 21);
  play.ariaLabel = audio.paused ? "播放伴奏" : "暂停伴奏";
  $("#fx").innerHTML = icon(Activity, 15) + (fx ? "暂停动效" : "开启动效");
}
controls();
play.onclick = async () => {
  if (!audio.paused) {
    audio.pause();
    return;
  }
  if (!ac) {
    ac = new AudioContext();
    an = ac.createAnalyser();
    an.fftSize = 1024;
    an.smoothingTimeConstant = 0.55;
    buf = new Uint8Array(an.frequencyBinCount);
    ac.createMediaElementSource(audio).connect(an);
    an.connect(ac.destination);
  }
  await ac.resume();
  await audio.play();
};
audio.onplay = audio.onpause = controls;
mute.onclick = () => {
  audio.muted = !audio.muted;
  mute.innerHTML = icon(audio.muted ? VolumeX : Volume2);
  mute.ariaLabel = audio.muted ? "取消静音" : "静音";
};
seek.oninput = () => {
  audio.currentTime = +seek.value;
};
$("#fx").onclick = () => {
  fx = !fx;
  dirty = true;
  controls();
};
const tiles = [...document.querySelectorAll(".tile")],
  dialog = $("dialog");
let dirty = true,
  active = 0,
  t = 0,
  turn = 0,
  next = 4,
  x = 0,
  y = 0,
  tx = 0,
  ty = 0,
  last = 0,
  spin = 0;
function select(i) {
  dirty = true;
  active = i;
  next = t + 5;
  tiles.forEach((e, k) => e.classList.toggle("on", i === k));
  $("#layer").textContent = "CH. 0" + (i + 1) + "   //   " + ids[i];
  $("#layer").style.color = colors[i];
}
select(0);
const deck = $("#deck");
deck.onpointermove = (e) => {
  const r = deck.getBoundingClientRect();
  tx = ((e.clientX - r.left) / r.width) * 2 - 1;
  ty = ((e.clientY - r.top) / r.height) * 2 - 1;
};
deck.onpointerleave = () => (tx = ty = 0);
deck.onclick = () => {
  turn = fx ? 1 : 0;
  select((active + 1) % 3);
};
deck.onkeydown = (e) => {
  if (["Enter", " "].includes(e.key)) {
    e.preventDefault();
    deck.click();
  }
};
function surface(el) {
  el.width = 1440;
  el.height = 1080;
  let c = el.getContext("2d");
  c.scale(2, 2);
  return c;
}
let seed = 31;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const bg = surface($("#city")),
  ctx = surface(deck);
let haze = bg.createLinearGradient(40, 200, 690, 200);
haze.addColorStop(0, "#135c75");
haze.addColorStop(0.68, "#882563");
haze.addColorStop(1, "#ff266e");
bg.fillStyle = haze;
bg.fillRect(0, 0, 720, 540);
for (let j = 0; j < 3; j++) {
  for (let u = 0; u < 720;) {
    let w = 10 + rand() * 48,
      h = 70 + j * 87 + rand() * 180;
    bg.fillStyle = ["#281b4880", "#18112bc0", "#0c0d1c"][j];
    bg.fillRect(u, h, w, 540);
    bg.fillRect(u + w * 0.5, h - rand() * 52, 2, 55);
    for (let xx = u + 4; xx < u + w - 2; xx += 6)
      for (let yy = h + 8; yy < 510; yy += 8)
        if (rand() > 0.68) {
          bg.fillStyle = rand() > 0.5 ? "#ff489988" : "#63ebff77";
          bg.fillRect(xx, yy, 3, 2);
        }
    bg.fillStyle = rand() > 0.5 ? pink : blue;
    bg.fillRect(u + 2, h, 2, rand() * 98);
    u += w + 3;
  }
}
const { sin, cos, PI } = Math,
  tau = PI * 2;
function path(pts, col, width = 1, fill) {
  ctx.beginPath();
  pts.forEach((p) => ctx.lineTo(...p));
  if (fill) {
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = col;
  ctx.lineWidth = width;
  ctx.stroke();
}
function disc(r, color) {
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, tau);
  ctx.fillStyle = color;
  ctx.fill();
}
function camera(bass=0){
 return {angle:.63+.21*sin(t*.9)+x*.72+turn*1.57,tilt:.45+.05*sin(t)+y*.14,gap:83+sin(t*1.6)*9+bass*11+sin(turn*PI)*24,center:254+sin(t*2)*6}
}
window.turntable={camera,render(pose){draw(0,pose)}}
function draw(bass,pose) {
  ctx.clearRect(0, 0, 720, 540);
  const {angle:a,tilt,gap:D,center}=pose||camera(bass)
  const c=cos(a),s=sin(a),record=pose?.record??(1-turn)
  const at=(u,v,h)=>[360+u*c-v*s,center+(u*s+v*c)*tilt-h]
  if(!pose){
  for (let i = 0; i < 86; i++) {
    let x = (i * 177.7 + t * 33) % 720,
      y = (i * 57 + t * 184) % 530;
    path(
      [
        [x, y],
        [x + 2, y + 12],
      ],
      i % 3 ? "#ff4d9a70" : "#31eeff80",
      1,
    );
  }
  for (let i = 0; i < 4; i++) {
    let u = i % 2 ? 655 : 65,
      v = i > 1 ? 466 : 55;
    path(
      [
        [u + (i % 2 ? -18 : 18), v],
        [u, v],
        [u, v + (i > 1 ? -18 : 18)],
      ],
      i % 2 ? pink : blue,
      2,
    );
  }
  }
  const corners = [
    [-165, -165],
    [165, -165],
    [165, 165],
    [-165, 165],
  ];
  for (let j = 2; j >= 0; j--) {
    let h = (1 - j) * D,
      col = colors[j],
      on = active === j,
      top = corners.map(([u, v]) => at(u, v, h)),
      bottom = corners.map(([u, v]) => at(u, v, h - 33));
    for (let k = 0; k < 4; k++) {
      let l = (k + 1) % 4,
        [u, v] = corners[k];
      if (j > 0) {
        path([top[k], at(u, v, h + D - 33)], col + "77", 1.5);
        path(
          [at(u, v, h + ((t * 70) % 40)), at(u, v, h + ((t * 70) % 40) + 9)],
          col,
          3,
        );
      }
      if (top[k][0] < top[l][0]) continue;
      const f = (i, z) => [
        top[k][0] + (top[l][0] - top[k][0]) * i,
        top[k][1] + (top[l][1] - top[k][1]) * i + z,
      ];
      path(
        [top[k], bottom[k], bottom[l], top[l]],
        col + "aa",
        1,
        k % 2 ? "#171828" : "#090a15",
      );
      ctx.shadowBlur = on ? 25 : 7;
      ctx.shadowColor = col;
      path([f(0.01, 29), f(0.99, 29)], col, on ? 4 : 1.5);
      ctx.shadowBlur = 0;
      for (let i = 1; i < 47; i++) {
        let l = i / 47,
          val =
            5 +
            13 * (0.5 + 0.5 * sin(t * 5 + i * 0.3 + j)) * (0.7 + bass * 0.3);
        path(
          [f(l, 22), f(l, 22 - val)],
          i % 11 === 0 ? "white" : on ? col : col + "83",
          2.4,
        );
      }
    }
    path(top, col, 1.6, j ? "#121223" : "#23232f");
    for (let i = 0; i < 9; i++) {
      let r = 152 - i * 14;
      path(
        [at(-r, -r, h), at(r, -r, h), at(r, r, h), at(-r, r, h), at(-r, -r, h)],
        col + "55",
      );
    }
    if (j) continue;
    ctx.save();
    ctx.translate(...at(0, 0, h + 6));
    ctx.scale(Math.max(.01,record),tilt*Math.max(.01,record));
    ctx.shadowColor = "#000";
    ctx.shadowBlur = 15;
    disc(161, "#030306");
    ctx.shadowBlur = 0;
    let g = ctx.createConicGradient(0.4 + sin(t) * 0.25, 0, 0);
    [
      "#0a0913",
      "#43435a",
      "#161624",
      "#080812",
      "#151422",
      "#646276",
      "#191831",
      "#080814",
      "#0a0913",
    ].forEach((v, k) => g.addColorStop(k / 8, v));
    disc(156, g);
    for (let r = 61; r < 157; r += 2) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, tau);
      ctx.strokeStyle = r % 13 === 0 ? "#000" : "#03020b99";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.rotate(spin+(pose?.spin||0));
    for (let k = 0; k < 96; k++) {
      ctx.rotate(tau / 96);
      ctx.fillStyle = k % 4 ? "#acabbc" : yellow;
      ctx.fillRect(157, 0, 4, k % 4 ? 1 : 4);
    }
    disc(58 + 5 * bass, yellow);
    ctx.fillStyle = "#07070b";
    ctx.font = "38px Wide";
    ctx.textAlign = "center";
    ctx.fillText("RW", 0, -6);
    ctx.font = "bold 12px Menlo";
    ctx.fillText("SIDE  /  B", 0, 29);
    disc(6, "#04040b");
    ctx.restore();
    for (let [u, v] of corners) {
      ctx.save();
      ctx.translate(...at(u * 0.864, v * 0.864, h + 4));
      ctx.scale(1, tilt);
      disc(12, "#030409");
      disc(8, col);
      disc(5, "#252535");
      ctx.restore();
    }
    const arm = [
      at(144, -144, h + 16),
      at(148, 12, h + 24),
      at(107, 50, h + 24),
    ];
    ctx.globalAlpha=record;path(arm, "#030308", 12);
    path(arm, "#cccddb", 6);
    path([arm[2], at(89, 61, h + 25)], pink, 12);ctx.globalAlpha=1;
  }
}
function elScroll(){$('#music').scrollIntoView()}
function frame(now) {
  let dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if(!fx && audio.paused && !dirty){requestAnimationFrame(frame);return} if (an) an.getByteFrequencyData(buf);
  let bass = audio.paused ? 0 : buf[1] / 255;
  if (fx && !dialog.open && deck.getBoundingClientRect().bottom > 0) {
    t += dt;
    turn *= Math.exp(-dt * 3);
    x += (tx - x) * 0.085;
    y += (ty - y) * 0.085;
    spin += dt * (audio.paused ? 0.38 : 1.95);
    if (t > next && !tiles.some((e) => e.matches(":hover,:focus")))
      select((active + 1) % 3);
  }
  if (
    dirty ||
    (fx && !dialog.open && deck.getBoundingClientRect().bottom > 0)
  ) {
    if(deck.style.visibility!=="hidden")draw(fx ? bass : 0);
    dirty = false;
  }
  if($("#life").hidden){ requestAnimationFrame(frame);return }
 let time = audio.currentTime;
  seek.value = time;
  $("#time").textContent = "00:" + String(Math.floor(time)).padStart(2, "0");
  wave.clearRect(0, 0, 1300, 88);
  for (let i = 0; i < 130; i++) {
    let h =
      fx && !audio.paused
        ? 6 + 0.31 * buf[Math.floor(i * 1.5)]
        : 8 + 62 * Math.abs(sin(i * 0.124) * cos(i * 2.46) * cos(i * 0.3));
    wave.fillStyle = i < time * 6.5 ? yellow : i % 4 ? "#848394" : "#d0d0d9";
    wave.fillRect(i * 10, 44 - h / 2, 5, h);
  }
  requestAnimationFrame(frame);
}
import {atlas} from './atlas.js'
let view
const map=$('#map'), cities=$('#cities'), stamp=$('.stamp')
const world=geoNaturalEarth1().scale(176).translate([490,250])
const worldPath=geoPath(world)
const terrain=worldPath(feature(land,land.objects.land))
// DataV uses the opposite winding to D3 for exterior rings.
for(const f of china.features){
 const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates
 for(const rings of polys) if(geoArea({type:'Polygon',coordinates:rings})>2*Math.PI) rings.forEach(r=>r.reverse())
}
const domestic=geoConicEqualArea().parallels([25,47]).rotate([-105,0]).center([0,35]).fitExtent([[35,16],[945,474]],china)
const outline=geoPath(domestic).digits(1)
const dots='<defs><pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.55" fill="#61d9e3"/></pattern></defs>'
const regionColors={辽宁:'#ff729e',山东:'#ffb658',湖北:'#46e8c6',陕西:'#bb93ff',北京:'#ff825c',广东:'#5eacff',新疆:'#45dfea'}
const cnShape=china.features.map(f=>{
 const name=f.properties.name
 const visited=regions.find(r=>name.startsWith(r.name))
 const style=visited?`class="visited" style="--visited:${regionColors[visited.name]}"`:''
 return `<path data-area="${name}" ${style} d="${outline(f)}" fill="url(#dots)" stroke="#58abba" stroke-width="1.1"></path>`
}).join('')
const worldShape=`<path d="${worldPath(geoGraticule10())}" stroke="#3c697b" stroke-width=".55" opacity=".65" fill="none"/><path d="${terrain}" fill="#143945"/><path d="${terrain}" fill="url(#dots)"/>`
let chosen=0
const selected=regions.map(()=>0)

const locationStyle=({lng:u,lat:v})=>{
 const [x,y]=domestic([u,v])
 return `left:${x/9.8}%;top:${y/4.9}%`
}
function showCity(i,j=selected[i],site=null){
 chosen=i
 if(j!==null)selected[i]=j
 const region=regions[i], city=region.places[j]
 const point=site||city
 const name=point.name, caption=site?(city?city.name+' · ':'')+'国家 5A 级景区':city.caption
 $('#cityInfo').innerHTML=`<small>${region.places.length?region.name+'　/　':''}${region.title}</small><h3>${name}</h3>${caption?`<div class="tripCaption">${caption}</div>`:''}<p class="muted">${region.intro}</p>`
 const active=map.querySelector('[data-region="'+i+'"]')
 document.querySelectorAll('[data-region]').forEach(el=>{
   const idx=+el.dataset.region, on=idx===i
   el.classList.toggle('on',on);el.ariaPressed=String(on)
   if(map.contains(el)){
     el.style.cssText=locationStyle(on?point:regions[idx].places[0])
     el.querySelector('span').textContent=on?name:regions[idx].name
   }
 })
 map.querySelectorAll('[data-area]').forEach(el=>el.classList.toggle('here',el.dataset.area.startsWith(region.name)))
 if(active){active.style.zIndex='2';view?.focus(active)}
 else view?.reset()

 map.querySelectorAll('button:not(.on)').forEach(el=>el.style.zIndex='')
 const stops=$('#stops')
 if(stops.dataset.index!==String(i)){
  stops.dataset.index=i
  const sites=$('.scenic')
  const entries=region.places.flatMap((city,index)=>(city.sites||[]).map(point=>({point,index})))
  for(const point of region.sites||[])entries.push({point,index:null})
  sites.hidden=!entries.length
  sites.innerHTML='<strong>5A 景区</strong>'
  for(const {point,index} of entries){
   const button=document.createElement('button')
   button.dataset.scenic=point.name
   button.textContent=point.name
   if(index!==null){
    const label=document.createElement('small')
    label.textContent=region.places[index].name
    button.append(label)
   }
   button.onclick=()=>showCity(i,index,point)
   sites.append(button)
  }
  stops.innerHTML=region.places.map(({name:city},idx)=>`<button data-stop="${idx}">${icon(MapPin,13)}${city}</button>`).join('')
  stops.querySelectorAll('button').forEach(b=>b.onclick=()=>showCity(i,+b.dataset.stop))
 }
 cities.querySelectorAll('[data-scenic]').forEach(b=>b.ariaPressed=String(b.dataset.scenic===site?.name))
 stops.querySelectorAll('button').forEach(b=>{
  const on=+b.dataset.stop===j
  b.classList.toggle('on',on);b.ariaPressed=String(on)
 })
 if(fx)animate('#cityInfo',{opacity:[.3,1],y:[8,0]},{duration:.28})
}
function travelView(isWorld){
 stamp.querySelector('h1').innerHTML=isWorld?'WORLD<b>TOUR</b>':'CHINA<b>TRIP</b>'
 stamp.querySelector('.kicker').textContent=isWorld?'旅行足迹　/　世界':'旅行足迹　/　'+regions.length+' 省市区'
 document.querySelectorAll('[data-atlas]').forEach(b=>b.ariaPressed=String((b.dataset.atlas==='world')===isWorld))
 view?.dispose()
 map.innerHTML='<div class="terrain">'+svg(dots+(isWorld?worldShape:cnShape),'0 0 980 490')+'</div><span hidden class="provinceTip"></span>'
 if(!isWorld){
  map.querySelector('.terrain').insertAdjacentHTML('beforeend',regions.map((r,i)=>!r.places.length?'':r.places.map(place=>`<i class="tripDot" style="${locationStyle(place)}"></i>`).join('')+`<button data-region="${i}" aria-label="${r.name}"><span></span></button>`).join(''))
  const guides=regions.filter(r=>r.guide).map(r=>`<a class="tripLink" target="_blank" rel="noopener noreferrer" href="${r.guide}"><strong>${r.guideTitle}</strong>${r.guideDate?`<small>${r.guideDate}</small>`:''}<span>${r.guideLabel} ↗</span></a>`).join('')
  cities.innerHTML=`<div class="regionList">${regions.map((r,i)=>`<button data-region="${i}" style="--visited:${regionColors[r.name]}">${r.name}${r.places.length?'<small>'+r.places.length+'</small>':''}</button>`).join('')}</div><div id="stops"></div><div class="scenic"></div><div class="tripGuides">${guides}</div>`
 }
 cities.hidden=isWorld
 map.classList.toggle('globe',isWorld)
 view=atlas(map,isWorld,xy=>{
   const [x,y]=world.invert(xy)
   $('#cityInfo output').textContent=Math.abs(x)>180||Math.abs(y)>90||!Number.isFinite(x+y)?'在地图上查看经纬度':Math.abs(y).toFixed(1)+'° '+(y<0?'S':'N')+'　'+Math.abs(x).toFixed(1)+'° '+(x<0?'W':'E')
 })
 if(isWorld){
  $('#cityInfo').innerHTML='<small>境外足迹　/　0</small><h3>还没出过国</h3><p class="muted">第一站，待定。</p><output>在地图上查看经纬度</output>'
 }else{
  document.querySelectorAll('[data-region]').forEach(e=>e.onclick=()=>showCity(+e.dataset.region))

  showCity(chosen)
 }
 if(fx)animate(map,{opacity:[.25,1],scale:[.97,1]},{duration:.38})
}
document.querySelectorAll('[data-atlas]').forEach(b=>b.onclick=()=>travelView(b.dataset.atlas==='world'))
travelView(false)
$('#life').hidden=false
$('#life').prepend($('.hero'))
$('.hero .bio').innerHTML='<small class="kicker">RU IXUAN　 /　SIDE B</small><h1>OFF<b>DUTY</b><i>On Beat!</i></h1><p>听说唱，玩游戏，也去别的城市走走。</p><div class="flex"><a href="#travel">旅行 ↘</a><a href="#music">音乐 ↘</a><a href="#games">游戏 ↘</a><a href="#moments">Moments ↘</a></div>'.replace('RU IXUAN','RUIXUAN')

$('.hero').after($('.player'))
$('header').hidden=true
$('.meta small').textContent='点击切换声道'
mount()
mountMoments()
const style=document.createElement('style')
style.textContent=`
#life{padding:0}.hero{padding:8px 0 16px}.hero h1 i{left:3.3em}
#life .player{margin:8px 0 32px}#life .track b{font-size:20px}
.album{border:1px solid #353542;min-height:210px}.stamp h1{font-size:min(6vw,78px)}
@media(max-width:760px){.hero{padding-top:24px}.hero h1{font-size:19vw}.hero p{margin-bottom:6px}#life .track b{font-size:14px}.stamp h1{font-size:36px}.album{min-height:110px}}
`
document.head.append(style)
const channels=['DRUMS','BASS','MELODY']
const layer=$('#layer');layer.textContent='CH. 01 // DRUMS'
window.addEventListener('message',e=>{
if(e.source!==parent)return
if(e.data==='stop'){audio.pause();fx=false;turn=0}
if(e.data==='start'){fx=!parent.document.body.classList.contains('paused');if(parent.location.hash==='#travel'){requestAnimationFrame(()=>$('#travel').scrollIntoView())}else if(parent.location.hash==='#moments'){requestAnimationFrame(()=>$('#moments').scrollIntoView())}else if(parent.location.hash==='#collection'){elScroll()}turn=0;dirty=true}
if(e.data==='toggle'){fx=!fx;turn=0;dirty=true}
document.body.classList.toggle('noFx',!fx)
})
audio.addEventListener('play',()=>document.body.classList.add('playing'))
audio.addEventListener('pause',()=>document.body.classList.remove('playing'))

frame(0)

// Resolve local anchors within the srcdoc document.
document.addEventListener('click', e=>{
 const a=e.target.closest('a[href^="#"]')
 if(!a)return
 e.preventDefault()
 const target=document.getElementById(a.getAttribute('href').slice(1)) || document.body
 target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
})
