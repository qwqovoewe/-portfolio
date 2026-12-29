import {mergeLists} from './sync.mjs'
const load=f=>JSON.parse(readFileSync(f,'utf8'))
const music=load(existsSync('snapshot/music.json')?'snapshot/music.json':'baseline-music.json')
const steam=existsSync('snapshot/steam.json')?load('snapshot/steam.json'):load('baseline-steam.json')
const records=mergeLists(music.lists)
const lists=music.lists.map(({id,name})=>({id,name}))
writeFileSync('generated.json',JSON.stringify({music:{demo:music.demo,records,lists},steam:steam&&{scope:steam.scope,date:steam.date,top:steam.top,latest:steam.latest,activity:steam.activity}}))
import { build } from "esbuild";
import { readFileSync,writeFileSync,existsSync } from "node:fs";
const moments=load('moments.json').map(m=>({...m,photos:m.photos.map(name=>name.startsWith('live/')?name:'data:image/jpeg;base64,'+readFileSync('photos/'+name).toString('base64'))}))
writeFileSync('moments.generated.json',JSON.stringify(moments))
const result = await build({
  entryPoints: ["life.js"],
  bundle: true,
  loader: { ".mp3": "dataurl", ".woff2": "dataurl" },
  write: false,
  minify: true,
});
writeFileSync(
  "life.html",
  '<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>王睿轩 · Query After Dark</title><style>'+readFileSync('wall.css','utf8')+readFileSync('visits.css','utf8')+'</style><body><main></main><dialog></dialog><script>' +
    result.outputFiles[0].text +
    "</script></body></html>",
);
