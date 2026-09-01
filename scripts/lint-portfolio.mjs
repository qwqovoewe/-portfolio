#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];

function fail(message) {
  failures.push(message);
}

function read(path) {
  return readFileSync(join(root, path), 'utf8');
}

function assertUnique(items, label) {
  const seen = new Set();
  for (const item of items) {
    if (seen.has(item)) fail(`${label} 重复: ${item}`);
    seen.add(item);
  }
}

async function loadModule(path) {
  const source = read(path);
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const encoded = Buffer.from(output, 'utf8').toString('base64');
  return import(`data:text/javascript;base64,${encoded}#${Date.now()}`);
}

function publicFileExists(publicPath) {
  if (!publicPath.startsWith('/')) return false;
  return existsSync(join(root, 'public', publicPath.slice(1)));
}

const nvmrc = read('.nvmrc').trim();
const packageJson = JSON.parse(read('package.json'));
if (!packageJson.engines?.node?.includes(nvmrc)) {
  fail(`package.json engines.node 应包含 .nvmrc 版本 ${nvmrc}`);
}

const astroConfig = read('astro.config.mjs');
if (!astroConfig.includes("base: '/-portfolio'")) {
  fail("astro.config.mjs 必须保留 GitHub Pages base: '/-portfolio'");
}

const { projects, articles } = await loadModule('src/data/content.ts');
const { lifeRecords } = await loadModule('src/data/lifeRecords.ts');

assertUnique(projects.map((project) => project.slug), 'project.slug');
for (const project of projects) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug)) {
    fail(`project.slug 格式非法: ${project.slug}`);
  }
  if (!project.name || !project.description || !project.techStack?.length) {
    fail(`项目缺少必要展示字段: ${project.slug}`);
  }
}

for (const article of articles) {
  if (!article.url || article.url.startsWith('http')) continue;

  if (article.url.startsWith('/blog/')) {
    const articleSlug = article.url.replace(/^\/blog\//, '').replace(/\/$/, '');
    if (!existsSync(join(root, 'src/pages/blog', `${articleSlug}.md`))) {
      fail(`内部文章链接缺少对应 Markdown: ${article.url}`);
    }
    continue;
  }

  if (article.url.startsWith('/wechat/')) {
    if (!publicFileExists(article.url)) {
      fail(`内部微信文章链接缺少对应 HTML: ${article.url}`);
    }
    continue;
  }

  fail(`内部文章链接必须以 /blog/ 或 /wechat/ 开头: ${article.url}`);
}

assertUnique(lifeRecords.map((record) => record.id), 'lifeRecords.id');
for (const record of lifeRecords) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(record.date) || Number.isNaN(new Date(`${record.date}T00:00:00`).getTime())) {
    fail(`Life 记录日期非法: ${record.id} (${record.date})`);
  }
  if (!['career', 'life'].includes(record.type)) {
    fail(`Life 记录类型非法: ${record.id} (${record.type})`);
  }
  if (!['intern', 'student', 'life'].includes(record.category)) {
    fail(`Life 记录分类非法: ${record.id} (${record.category})`);
  }
  if (!record.title || !record.description || !Array.isArray(record.tags) || !Array.isArray(record.images)) {
    fail(`Life 记录缺少必要字段: ${record.id}`);
  }

  for (const image of record.images) {
    if (!['image', 'heic', 'live-photo'].includes(image.kind)) {
      fail(`Life 媒体类型非法: ${record.id} (${image.kind})`);
    }
    if (!image.src || !publicFileExists(image.src)) {
      fail(`Life 媒体文件不存在: ${record.id} ${image.src || '(empty)'}`);
    }
    if (image.originalSrc && !publicFileExists(image.originalSrc)) {
      fail(`Life 原始媒体文件不存在: ${record.id} ${image.originalSrc}`);
    }
    if (image.videoSrc && !publicFileExists(image.videoSrc)) {
      fail(`Life 视频媒体文件不存在: ${record.id} ${image.videoSrc}`);
    }
  }
}

if (failures.length > 0) {
  console.error('portfolio lint failed:');
  for (const message of failures) console.error(`- ${message}`);
  process.exit(1);
}

console.log('portfolio lint passed');
