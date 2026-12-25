import fs from 'node:fs'
import {marked} from 'marked'
const projects=JSON.parse(fs.readFileSync('project-pages.json','utf8'))
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const paths={about:'about',projects:'intern',timeline:'now',blog:'posts',knowledge:'knowledge',life:'moments'}
const page=(id,category,title,body)=>`<template id="page-${id}"><small>${category}</small><h1 id="readerTitle">${esc(title)}</h1>${body}</template>`
export function archive(posts){
 let html=''
 for(const [date,title,url] of posts){
  if(!url.startsWith('#blog/'))continue
  const id=url.slice(1)
  paths[id]=id
  const md=fs.readFileSync('posts/'+id.split('/')[1]+'.md','utf8').replace(/^---[\s\S]*?\n---\s*/,'')
  html+=page(id,date+'　 /　 技术文章',title,marked.parse(md))
 }
 for(const p of projects){
  const id='projects/'+p.slug
  paths[id]=id
  html+=page(id,'项目详情',p.name,`<p>${esc(p.overview)}</p><div class="tags">${p.techStack.map(t=>'<code>'+esc(t)+'</code>').join('')}</div><h2>实现细节</h2><ul>${p.highlights.map(t=>'<li>'+esc(t)+'</li>').join('')}</ul>`)
 }
 return html+'<dialog id="reader" aria-labelledby="readerTitle"><div class="readbar"><button type="button">← 返回主页</button><a href="#posts">技术文章</a></div><div id="paper"></div></dialog>'
}
export function publishFiles(html){
 const dir='dist/'
 fs.mkdirSync(dir,{recursive:true})
 fs.writeFileSync(dir+'index.html',html)
 fs.writeFileSync(dir+'.nojekyll','')
 fs.copyFileSync('resume.pdf',dir+'resume.pdf')
 for(const [route,hash] of Object.entries(paths)){
   const url='../'.repeat(route.split('/').length)+'index.html#'+hash
   fs.mkdirSync(dir+route,{recursive:true})
   fs.writeFileSync(dir+route+'/index.html',`<!doctype html><html lang="zh"><meta charset="utf-8"><title>王睿轩 · 个人主页</title><meta http-equiv="refresh" content="0;url=${url}"><a href="${url}">进入新版主页</a></html>`)
 }
 fs.writeFileSync(dir+'404.html','<!doctype html><html lang="zh"><meta charset="utf-8"><title>页面未找到</title><style>body{background:#0d1117;color:white;text-align:center;margin:24vh auto;font:18px system-ui}a{color:#80c6ff}</style><h1>404</h1><a href="/-portfolio/">返回王睿轩的主页</a></html>')
}
