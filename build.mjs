import {archive,publishFiles} from './archive.mjs'
import {build} from 'esbuild'
const motionJS=(await build({entryPoints:['ui.js'],loader:{'.png':'dataurl'},bundle:true,write:false,minify:true})).outputFiles[0].text
import * as lib from 'lucide'
import fs from 'node:fs'
const read=f=>fs.readFileSync(f,'utf8')

const icon=(name,n=17)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${lib[name].map(([tag,attrs])=>`<${tag} ${Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')}/>`).join('')}</svg>`
const info=JSON.parse(read('career.json'))
const {jobs}=info
const more=slug=>slug?`<a class="more" href="#projects/${slug}">项目详情 ${icon('ArrowUpRight',14)}</a>`:''
const redPages=['slow-sql','binlog-sql','dts-conflict','redis-agent']
const target=url=>url.startsWith('#')?'':'target="_blank" rel="noopener"'

const gh='https://github.com/qwqovoewe',email='qq1729524191@163.com'
const links=[['about','UserRound','个人介绍'],['intern','BriefcaseBusiness','实习经历'],['campus','GraduationCap','校园经历'],['posts','BookOpen','技术文章'],['now','Telescope','最近在看'],['contact','Mail','简历与联系']]
const nav=links.map(([id,i,t])=>`<a href="#${id}">${icon(i)}${t}</a>`).join('')
const companies=jobs.map(({label,period,role,items},j)=>`<article><div class="company"><div class="logo ${j?'red':''}" aria-hidden="true">${j?'小红书':'<i></i><i></i><i></i><i></i>'}</div><div><h3>${label}</h3><p>后端开发实习 · ${role}</p></div><time>${period}</time></div>
<div class="projects">${items.map(({name,lead,points,core,tags,metric},idx)=>`<details ${core?'open':''}><summary>${icon('GitBranch',16)}<strong>${name}</strong>${core?'<small>核心项目</small>':''}<span class="result">${metric}</span>${icon('ChevronDown')}</summary><div class="desc"><p>${lead}</p>${points.map(([k,s])=>`<p><b>${k}</b> ${s}</p>`).join('')}<div class="tags">${tags.map(v=>`<code>${v}</code>`).join('')}${j?more(redPages[idx]):''}</div></div></details>`).join('')}</div></article>`).join('')
const campus=info.campus.map(([h,d,p],i)=>`<div class="school"><b>${h}</b><time>${d}</time><p>${p}</p>${more([null,'health-miniapp','code-knowledge'][i])}</div>`).join('')+`<div class="honors">${icon('Award',20)}<p>${info.awards}</p></div>`
const posts=info.posts.map(([d,h,url])=>`<a class="post" href="${url}" ${target(url)}><time>${d}</time><span>${h}</span>${icon('ArrowUpRight')}</a>`).join('')
const esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const now=read('Interest-Timeline.md').split(/^## /m).slice(1).map((section,i)=>{
 const [head,...lines]=section.trim().split('\n').filter(Boolean)
 const [date,...title]=head.split('　')
 const notes=[],links=[],body=[]
 for(const line of lines){
  const link=line.match(/^\[([^\]]+)\]\(((?:https:\/\/|#)[^\s"<>]+)\)$/)
  if(link) links.push(`<a href="${esc(link[2])}" ${target(link[2])}>${esc(link[1])} ${icon('ArrowUpRight',14)}</a>`)
  else if(line.startsWith('- ')){
   const [topic,...desc]=line.slice(2).split('｜')
   notes.push(`<div><dt>${esc(topic)}</dt><dd>${esc(desc.join('｜'))}</dd></div>`)
  }else body.push(`<p>${esc(line)}</p>`)
 }
 return `<div class="topic"><time>${esc(date)}</time><b>${esc(title.join('　'))}</b>${body.join('')}
 <div class="reading">${notes.length?`<button aria-expanded="false" aria-controls="notes-${i}">学习笔记 · ${notes.length} ${icon('ChevronDown',14)}</button>`:''}${links.join('')}</div>
 <dl hidden id="notes-${i}">${notes.join('')}</dl></div>`
}).join('')
const cv=`<!doctype html><html lang="zh"><meta charset="utf-8"><title>王睿轩 · 2027 届后端开发工程师</title><style>${read('resume.css')}</style><header><div><h1>王睿轩 <span>后端开发工程师</span></h1><p>华中农业大学（211 / 双一流） · 计算机科学与技术本科 · 2027 年 6 月毕业</p></div><address><a href="mailto:${email}">${email}</a><br><a href="${gh}">github.com/qwqovoewe</a></address><img alt="王睿轩" width="70" height="84" src="data:image/png;base64,${fs.readFileSync('portrait.png').toString('base64')}"></header><div class="stack">Go　/　Java　/　MySQL　/　Redis　/　Kafka　/　ClickHouse　/　Elasticsearch</div>
<h2>实习经历</h2>${jobs.map(({company,period,role,items})=>`<h3><time>${period}</time>${company}<span>后端开发实习 · ${role}</span></h3>${items.map(o=>`<p><b>${o.name}</b>　${o.brief.replace(/70% 以上|830 ms 降至 340 ms|12 MB\/s 提升至 25 MB\/s|37% 降至 32%|4 类签名问题|三分之一以上/g,'<strong>$&</strong>')}</p>`).join('')}`).join('')}
<h2>校园经历</h2>${info.campus.map(([h,d,p],i)=>`<p><b>${h}</b>${i?'':'（'+d+'）'}　${p}</p>`).join('')}
<h2>荣誉奖项</h2><div class="awards">${info.awards.split(" · ").map(s=>"<div>"+s+"</div>").join("")}</div></html>`
fs.writeFileSync('print.html',cv)
const content=['# 王睿轩 · 后端开发工程师 · 2027 届','## 个人介绍',info.education,info.employers,info.intro,'两段实习经历',info.internships.map((text,i)=>(i+1)+'. '+text).join('\n'),'## 实习经历',...jobs.flatMap(j=>['### '+j.company+' · '+j.period,j.role,...j.items.flatMap(p=>['#### '+p.name+'　'+p.metric,p.lead,...p.points.map(([k,v])=>'- **'+k+'**　'+v)])]),'## 校园经历',...info.campus.map(([h,d,p],i)=>'**'+h+'**　'+d+'\n\n'+p),info.awards,'## 技术文章','- 置顶　[我的知识库 · '+info.wikiTopics.length+' 个一级目录]('+info.wikiSpace+')',...info.posts.map(([d,h,u])=>'- '+d+'　['+h+']('+u+')'),'## 我的知识库',...info.notes.map(([tag,h,intro,u])=>'- '+tag+' · ['+h+']('+u+')'),'## 最近在看',read('Interest-Timeline.md').split('\n').slice(1).join('\n').replaceAll('## ','### '),'## 简历与联系方式',`[下载简历](resume.pdf) · [${email}](mailto:${email}) · [GitHub](${gh})`]
fs.writeFileSync('profile.md',content.join('\n\n'))

if(!fs.existsSync('resume.pdf'))process.exit()
const download=`<a class="button primary" href="data:application/pdf;base64,${fs.readFileSync('resume.pdf').toString('base64')}" download="王睿轩-后端开发-公开版.pdf">${icon('Download',16)}下载简历</a>`
const html=`<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>王睿轩 · 后端开发工程师</title><style>@font-face{font-family:Geist;src:url("data:font/woff2;base64,${fs.readFileSync('geist.woff2').toString('base64')}")}${read('style.css')}${read('visits.css')}</style>
<body><header><div class="bar"><a href="#about" class="brand">${icon('SquareTerminal',26)}<b>qwqovoewe</b><span>/</span><strong>portfolio</strong></a>
<div class="modes"><button id="work" aria-pressed="true">${icon('BriefcaseBusiness')} 求职</button><button id="life" aria-pressed="false">${icon('Headphones')} 生活</button></div><div class="switch"><button data-view="one">${icon('Rows2',16)}纵向单栏</button><button data-view="two">${icon('PanelLeft',16)}左侧固定</button></div>
<div class="tools"><button id="lifeMotion" aria-label="暂停或开启动效">${icon('Activity')}</button><a href="${gh}" target="_blank" rel="noopener">GitHub ${icon('ArrowUpRight',15)}</a></div></div></header>
<main><aside id="about"><div class="hero"><div class="profile">
<div class="status"><i></i>2027 届 · 后端开发工程师</div>
<h1>王睿轩 <span>Ruixuan Wang</span></h1>
<div class="bio"><p>${icon('GraduationCap',18)}${info.education}</p><p>${icon('Building2',18)}${info.employers}</p></div>
<div class="intro">${info.intro}<div class="intro-title">两段实习经历</div><ol>${info.internships.map(text=>`<li>${text}</li>`).join('')}</ol></div>
<div class="actions">${download}<a class="button" href="mailto:${email}">${icon('Mail',16)}邮件联系</a></div>
</div><div class="art"><canvas aria-hidden="true"></canvas><button id="motion" aria-label="暂停动效">${icon('Pause',14)}${icon('Play',14)}</button></div></div><nav>${nav}</nav></aside>
<div class="content"><nav>${nav}</nav>
<section id="intern"><div class="heading"><h2>实习经历</h2><button id="expand"></button></div>${companies}</section>
<section id="campus"><h2>校园经历</h2><div class="campus">${campus}</div></section>
<section id="posts"><div class="heading"><h2>技术文章</h2></div><a class="post pinned" href="#knowledge" aria-haspopup="dialog"><span class="pinLabel">${icon('Pin',14)}置顶</span><span class="pinCopy"><strong>我的知识库</strong><small>${info.wikiTopics.length} 个一级目录</small><span class="topicList">${info.wikiTopics.map(t=>`<span>${esc(t)}</span>`).join('')}</span></span>${icon('ArrowUpRight')}</a>${posts}</section>
<section id="now"><h2>最近在看</h2>${now}</section>
<section id="contact"><h2>简历与联系方式</h2><div class="actions">${download}<a href="mailto:${email}">${email}</a><a href="${gh}">GitHub ↗</a></div></section>
<footer><div class="visits" hidden><span>${icon('UsersRound',16)}累计访客 <strong></strong></span><span>${icon('Eye',16)}累计浏览 <strong></strong></span><small hidden>本地示例</small></div><a href="#about">${icon('ArrowUp',16)}回到顶部</a></footer></div></main>
${archive(info.posts)}<template id="page-knowledge"><small>飞书　/　打怪升级之路</small><div class="shelf"><h1 id="readerTitle">我的知识库</h1><a class="button" href="${esc(info.wikiSpace)}" target="_blank" rel="noopener noreferrer">浏览完整知识库 ${icon('ArrowUpRight',15)}</a></div><p class="shelfIntro">这五篇里，前三篇来自同一个代码存储库项目，分别记录导出、检索和并发处理。后两篇是我排查慢 SQL 和学习存储引擎时的笔记。</p><h2>精选笔记</h2><div class="noteIndex">${info.notes.map(([tag,h,intro,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener"><small>${tag}</small><strong>${h} ${icon('ArrowUpRight',15)}</strong><span>${intro}</span></a>`).join('')}</div></template><iframe id="night" title="生活模式" data-src="${fs.readFileSync('life.html').toString('base64')}"></iframe><script>${motionJS}</script></body></html>`
fs.writeFileSync('index.html',html)

publishFiles(html)
for(const entry of JSON.parse(read('moments.json'))){
 for(const path of [...entry.photos,...(entry.videos||[])].filter(x=>x?.startsWith('live/'))){
  if(!/^live\/\d{2}-\d{2}\.(jpg|mp4)$/.test(path))throw Error('Invalid moment media')
  fs.mkdirSync('dist/live',{recursive:true})
  fs.copyFileSync(path,'dist/'+path)
 }
}
