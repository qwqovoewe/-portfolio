# 王睿轩 · WORK / LIFE

浏览器打开 index.html，切到生活，点击音乐。带 #collection 的地址直达专辑墙。每一张卡片跳到网易云专辑页，墙下按钮打开对应公开歌单。封面来自网易云图片域名，失效时改用文字封面。示例取自三张公开歌单，无听歌排名或个人收藏推断。仅获取歌单元数据，未导入网易云音频。播放器保留原 Demo 的独立伴奏。

## 整站替换

Node 24 环境下运行 npm ci、npm run lint、npm run build。发布整个 dist/ 目录。单独上传 index.html 会丢失旧地址兼容页。npm run verify 另需本机 Chrome。源文件包不含飞书凭据、个人令牌或聊天记录。上线前检查简历、文章、项目和 Moments 的公开范围。

- 旧站 /blog/ 下两篇正文由 posts/*.md 生成，技术文章和时间线都使用 #blog/… 打开内嵌阅读页。
- /projects/ 下六个项目由 project-pages.json 生成。/life/ 打开 Moments，/timeline/ 对应最近在看，/about/、/blog/、/projects/ 对应首页各区。原有 #hero、#projects、#timeline、#articles 锚点继续有效。
- /knowledge/ 是站内精选索引，条目在 career.json 的 notes。链接指向公开的飞书原文。更新时请用未登录浏览器核验正文，无需把 CLI 或登录配置放进网站。
- 静态入口沿用 /-portfolio/，未知地址的 404 页也返回该路径。切换域名时更新 archive.mjs 的 404 返回地址。
- 工作页背景在 atmosphere.js 与 style.css 中维护。暂停动效、进入生活页、打开文章或标签页不可见时，停止代码雨。

## 用自己的数据构建
使用 Node 24，在解压目录执行 npm ci，再依次执行 node --test sync.test.mjs、node sync.mjs、node life.mjs、node build.mjs。首次无配置时使用随附快照，sample-music.json 提供离线构建样本。career.json 和 Interest-Timeline.md 是求职内容来源，profile.md 是生成的文案预览，travel.json 保存旅行足迹。下载简历使用脱敏版 resume.pdf。

## GitHub Actions
在仓库 Settings → Pages 将发布来源设为 GitHub Actions。将源码放在 main 根目录，deploy.yml 在推送、手动触发和每天北京时间 05:21 时运行，构建并发布 dist。sync-life.yml 供手动预览。源码已附带当前歌单和 Steam 最近玩过的三款游戏快照。离线构建执行 npm run build。
- 在 Settings → Secrets and variables → Actions → Secrets 分别创建 STEAM_ID（17 位 SteamID64）和 STEAM_API_KEY（Steam Web API Key）。密钥只传给同步步骤。两项都为空时使用随附快照。
- 网易云默认取本次选出的 6 张公开歌单，可用 Actions 变量 NETEASE_PLAYLIST_IDS 指定最多 6 个以英文逗号分隔的歌单 ID。公开接口可能只返回部分曲目。按专辑去重，最多 48 张。
- Steam 取累计和近两周各前六项。接口故障时使用同一账号或歌单的缓存。更换账号请同步替换 baseline 文件及默认歌单，清理旧缓存。发布目录只含静态站点。
- 在 Actions → Deploy to GitHub Pages → Run workflow 手动刷新。定时任务使用 UTC 21:21，实际启动时间取决于队列。
- 可用 node --import ./offline.mjs sync.mjs 模拟断网，使用前请在独立副本测试。前端仅嵌入清理后的必要字段。

## 求职版更新
在 career.json 维护实习项目、简历摘要和文章。更新文案后运行 node life.mjs && node build.mjs && node print.mjs && node build.mjs，重新生成并嵌入一页公开简历。print.mjs 需要本地 Chrome 及中文字体。提交前同时更新 resume.pdf。Actions 日常同步只构建 HTML，沿用仓库中的 PDF。

## 照片和小猫
portrait.png 来自新版简历，仅用于下载版 PDF。公开部署会同时公开证件照。neko.ts 和 neko-orange.png 来自原站的 Oneko 组件。桌面端点击小猫切换跟随与回位，拖动可移动，暂停动效时隐藏。触屏为主或系统开启减少动态效果时不加载小猫。运行 node neko-test.mjs 验证。

## Moments
在 moments.json 维护日期、标题、描述和 photos/ 下的文件名。按日期升序填写，沿用旧站 2004-11-21 起算的 52 周网格，同一周的照片放在同一条记录。运行 node life.mjs && node build.mjs 后可用 node moments-test.mjs 检查。生成的 HTML 和源码包均含生活记录与照片，发布前请检查可见内容。

## 旅行足迹
默认打开中国地图。在 travel.json 里按省份维护 places，每项只写城市或地区的 name、lng、lat 和可选 caption。城市下的 sites 数组 记录到访的 5A 景区及其坐标，省份下的 sites 数组记录单独展示的 5A 景区。滚轮或按钮缩放，放大后拖动，点击百分比复位。#travel 可直达地图。西安和新疆攻略直接链接飞书原文，周历入口在 moments.json。世界地图仅查询经纬度，未记录境外旅行。中国省级轮廓来自 [阿里云 DataV.GeoAtlas](https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json)，保存在 china.json，世界陆地轮廓使用 world-atlas。执行 node life.mjs && node build.mjs 后，运行 node travel-test.mjs 检查。

## 最近在看
编辑 Interest-Timeline.md，每段用二级标题，日期和标题之间放一个全角空格。正文下的「- 主题｜内容」会显示在可展开的学习笔记里，单独一行的 Markdown HTTPS 链接显示为文章入口。运行 node build.mjs 与 node timeline-test.mjs 验证。公开文件只写可对外分享的内容。

### 完整知识库
career.json 的 wikiSpace 指向飞书知识库首页。知识库弹窗同时展示整库入口与五篇精选笔记。站点没有镜像飞书正文，页面是否可读由飞书权限决定。新建或移动页面时留意父级权限继承，尤其是内部资料、录屏、截图和附件。上线前可用无登录窗口抽查整库入口和文章链接。运行 node shelf-test.mjs 可验证入口与窄屏布局。

## 页脚统计

公开计数仅在 https://qwqovoewe.github.io/-portfolio/ 下启用。visits.js 按 Vercount 的公开客户端协议提交站点根地址及浏览器是否首次访问的标记。访客会与 events.vercount.one 通信，服务可收到请求 IP 等网络信息。浏览器 Cookie 标记有效期一年，清理 Cookie 或更换设备会影响去重。统计由第三方保存，依赖服务可用性和站点标识，同域其他项目也可能影响站点总量。单页内切换模式、打开文章不会重复上报。请求失败时隐藏计数。file、localhost、127.0.0.1 使用带标识的示例，不请求计数服务。

线上按 80808080 后再按 ↓ 可读四个跨设备累计点击数，Esc 收起。Vercount 为简历下载、文章、知识库和生活页分别记录 metrics/cv、post、wiki、life 四个路径的 page_pv。请求只传固定地址和 isNewUv=false。页脚读站点 UV 和主页 page_pv，防止点击增加主页浏览量。Vercount 的读写接口公开，快捷键只隐藏入口。早期本机记录保留在原浏览器。离线打开使用本地统计。
