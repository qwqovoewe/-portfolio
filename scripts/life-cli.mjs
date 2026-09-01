#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const dataFile = path.join(root, 'src/data/lifeRecords.ts');
const imageRoot = path.join(root, 'public/life-images');

const command = process.argv[2];
const args = parseArgs(process.argv.slice(3));

function parseArgs(items) {
  const result = {};

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    if (!item.startsWith('--')) continue;

    const key = item.slice(2);
    const next = items[i + 1];
    if (!next || next.startsWith('--')) {
      result[key] = true;
      continue;
    }

    result[key] = next;
    i += 1;
  }

  return result;
}

function usage() {
  console.log(`
用法：
  npm run life:list
  npm run life:add -- --type life --category life --date 2026-06-17 --title "一次散步" --tags 散步,校园 --description "今天绕着学校走了一圈"
  npm run life:add -- --type career --category intern --date 2026-06-17 --title "面试复盘" --tags 面试,后端 --description "复盘今天的面试"

字段：
  --type         life 或 career。默认 career
  --category     intern(实习生阶段) / student(学生生涯) / life(生活)。默认按 type 推断：career→intern，life→life
  --date         YYYY-MM-DD，默认今天
  --title        记录标题，必填
  --description  记录描述，必填
  --tags         逗号分隔标签，例如 实习,后端,小红书
  --assets       逗号分隔本地资源路径，可选，支持 jpg/jpeg/png/webp/gif/heic/heif/mov/mp4
  --images       兼容旧参数，等同于 --assets
`);
}

function toSlug(text) {
  return String(text)
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'record';
}

function normalizeDate(value) {
  if (!value) return new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error('--date 需要使用 YYYY-MM-DD 格式');
  }
  return value;
}

function normalizeType(value) {
  if (!value) return 'career';
  if (!['career', 'life'].includes(value)) {
    throw new Error('--type 只能是 career 或 life');
  }
  return value;
}

function normalizeCategory(value, type) {
  if (value) {
    if (!['intern', 'student', 'life'].includes(value)) {
      throw new Error('--category 只能是 intern、student 或 life');
    }
    return value;
  }
  return type === 'life' ? 'life' : 'intern';
}

async function readRecordsSource() {
  return fs.readFile(dataFile, 'utf8');
}

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.heic', '.heif']);
const STATIC_IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const LIVE_VIDEO_EXTENSIONS = new Set(['.mov', '.mp4']);

function getMimeType(ext) {
  const map = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.heic': 'image/heic',
    '.heif': 'image/heif',
    '.mov': 'video/quicktime',
    '.mp4': 'video/mp4',
  };
  return map[ext] || 'application/octet-stream';
}

function getRecordsArrayText(source) {
  const marker = 'export const lifeRecords: LifeRecord[] = ';
  const start = source.indexOf(marker);
  if (start === -1) throw new Error('找不到 lifeRecords 导出');

  const assignStart = source.indexOf('=', start);
  const arrayStart = source.indexOf('[', assignStart);
  const arrayEnd = source.lastIndexOf('];');
  if (arrayStart === -1 || arrayEnd === -1 || arrayEnd < arrayStart) {
    throw new Error('lifeRecords 数据格式异常');
  }

  return {
    prefix: source.slice(0, arrayStart),
    arrayText: source.slice(arrayStart, arrayEnd + 1),
    suffix: source.slice(arrayEnd + 1),
  };
}

function parseRecords(source) {
  const { arrayText } = getRecordsArrayText(source);
  const jsonish = arrayText
    .replace(/([{,]\s*)([a-zA-Z_$][\w$]*)(\s*:)/g, '$1"$2"$3')
    .replace(/'/g, '"')
    .replace(/,\s*([}\]])/g, '$1');

  return JSON.parse(jsonish);
}

function formatValue(value, indent = 2) {
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    if (typeof value[0] === 'string') {
      return `[${value.map((item) => `'${escapeString(item)}'`).join(', ')}]`;
    }

    const nextIndent = ' '.repeat(indent + 2);
    const currentIndent = ' '.repeat(indent);
    return `[\n${value.map((item) => `${nextIndent}${formatObject(item, indent + 2)}`).join(',\n')}\n${currentIndent}]`;
  }

  if (value === null) return 'null';
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (typeof value === 'undefined') return "''";
  return `'${escapeString(value)}'`;
}

function formatObject(record, indent = 2) {
  const currentIndent = ' '.repeat(indent);
  const nextIndent = ' '.repeat(indent + 2);
  const fields = Object.keys(record);
  const lines = ['{'];

  for (const field of fields) {
    lines.push(`${nextIndent}${field}: ${formatValue(record[field], indent + 2)},`);
  }

  lines.push(`${currentIndent}}`);
  return lines.join('\n');
}

function formatRecords(records) {
  return `[\n${records.map((record) => `  ${formatObject(record, 2)}`).join(',\n')},\n]`;
}

function escapeString(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function parseAssetInputs() {
  const raw = args.assets || args.images || '';
  return String(raw)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function getStem(filePath) {
  return path.basename(filePath, path.extname(filePath));
}

function getExtension(filePath) {
  return path.extname(filePath).toLowerCase();
}

async function copyBinary(inputPath, outputPath) {
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.copyFile(inputPath, outputPath);
  return outputPath;
}

async function ingestStaticImage(inputPath, outputBase, title, index) {
  const resolved = path.resolve(inputPath.replace(/^~(?=$|\/|\\)/, process.env.HOME || '~'));
  const stat = await fs.stat(resolved);
  if (!stat.isFile()) throw new Error(`不是图片文件：${inputPath}`);

  const ext = path.extname(resolved).toLowerCase();
  const safeTitle = toSlug(title);
  const fileBase = `${safeTitle}-${String(index + 1).padStart(2, '0')}`;
  await fs.mkdir(outputBase, { recursive: true });

  if (ext === '.png') {
    const output = path.join(outputBase, `${fileBase}.png`);
    await sharp(resolved).png({ compressionLevel: 9, adaptiveFiltering: true, palette: false }).toFile(output);
    return {
      kind: 'image',
      src: output,
      mimeType: 'image/png',
    };
  }

  if (ext === '.webp') {
    const output = path.join(outputBase, `${fileBase}.webp`);
    await sharp(resolved).webp({ lossless: true, effort: 6 }).toFile(output);
    return {
      kind: 'image',
      src: output,
      mimeType: 'image/webp',
    };
  }

  if (['.jpg', '.jpeg', '.gif'].includes(ext)) {
    const outputExt = ext === '.gif' ? '.gif' : '.jpg';
    const outputPath = path.join(outputBase, `${fileBase}${outputExt}`);
    if (ext === '.gif') {
      await copyBinary(resolved, outputPath);
      return {
        kind: 'image',
        src: outputPath,
        mimeType: 'image/gif',
      };
    }

    await sharp(resolved).jpeg({ quality: 100, mozjpeg: true }).toFile(outputPath);
    return {
      kind: 'image',
      src: outputPath,
      mimeType: 'image/jpeg',
    };
  }

  throw new Error(`不支持的静态图片格式：${inputPath}`);
}

async function ingestHeicImage(inputPath, outputBase, title, index) {
  const resolved = path.resolve(inputPath.replace(/^~(?=$|\/|\\)/, process.env.HOME || '~'));
  const ext = path.extname(resolved).toLowerCase();
  const safeTitle = toSlug(title);
  const fileBase = `${safeTitle}-${String(index + 1).padStart(2, '0')}`;
  await fs.mkdir(outputBase, { recursive: true });

  try {
    const output = path.join(outputBase, `${fileBase}.jpg`);
    await sharp(resolved).jpeg({ quality: 100, mozjpeg: true }).toFile(output);
    return {
      kind: 'image',
      src: output,
      mimeType: 'image/jpeg',
    };
  } catch {
    const originalOutput = path.join(outputBase, `${fileBase}${ext}`);
    await copyBinary(resolved, originalOutput);
    return {
      kind: 'heic',
      src: originalOutput,
      originalSrc: originalOutput,
      mimeType: getMimeType(ext),
    };
  }
}

async function ingestLivePhoto(imageInput, videoInput, outputBase, title, index) {
  const imageResolved = path.resolve(imageInput.replace(/^~(?=$|\/|\\)/, process.env.HOME || '~'));
  const videoResolved = path.resolve(videoInput.replace(/^~(?=$|\/|\\)/, process.env.HOME || '~'));
  const safeTitle = toSlug(title);
  const fileBase = `${safeTitle}-${String(index + 1).padStart(2, '0')}`;
  const videoExt = getExtension(videoResolved);

  const still = await ingestStaticImage(imageResolved, outputBase, title, index);
  const videoOutput = path.join(outputBase, `${fileBase}${videoExt}`);
  await copyBinary(videoResolved, videoOutput);

  return {
    kind: 'live-photo',
    src: still.src,
    alt: title,
    caption: '',
    mimeType: still.mimeType,
    videoSrc: videoOutput,
    stillImageTime: 1.5,
  };
}

function toPublicUrl(filePath) {
  return `/${path.relative(path.join(root, 'public'), filePath).split(path.sep).join('/')}`;
}

async function ingestAssets(inputs, recordImageDir, title) {
  const groups = new Map();

  inputs.forEach((input, order) => {
    const ext = getExtension(input);
    const stem = getStem(input);
    if (!groups.has(stem)) {
      groups.set(stem, { order, items: [] });
    }
    groups.get(stem).items.push({ input, ext });
  });

  const orderedGroups = [...groups.entries()].sort((a, b) => a[1].order - b[1].order);
  const medias = [];
  let index = 0;

  for (const [, group] of orderedGroups) {
    const staticImage = group.items.find((item) => STATIC_IMAGE_EXTENSIONS.has(item.ext));
    const heicImage = group.items.find((item) => item.ext === '.heic' || item.ext === '.heif');
    const liveVideo = group.items.find((item) => LIVE_VIDEO_EXTENSIONS.has(item.ext));

    if (staticImage && liveVideo) {
      const media = await ingestLivePhoto(staticImage.input, liveVideo.input, recordImageDir, title, index);
      medias.push({
        ...media,
        src: toPublicUrl(media.src),
        videoSrc: toPublicUrl(media.videoSrc),
      });
      index += 1;
      continue;
    }

    for (const item of group.items) {
      if (!IMAGE_EXTENSIONS.has(item.ext)) continue;

      const ingested = item.ext === '.heic' || item.ext === '.heif'
        ? await ingestHeicImage(item.input, recordImageDir, title, index)
        : await ingestStaticImage(item.input, recordImageDir, title, index);

      medias.push({
        kind: ingested.kind,
        src: toPublicUrl(ingested.src),
        alt: title,
        caption: '',
        mimeType: ingested.mimeType,
        ...(ingested.originalSrc ? { originalSrc: toPublicUrl(ingested.originalSrc) } : {}),
      });
      index += 1;
    }
  }

  return medias;
}

async function addRecord() {
  const type = normalizeType(args.type);
  const category = normalizeCategory(args.category, type);
  const date = normalizeDate(args.date);
  const title = args.title;
  const description = args.description;

  if (!title || !description) {
    usage();
    throw new Error('--title 和 --description 必填');
  }

  const source = await readRecordsSource();
  const records = parseRecords(source);
  const idBase = `${date}-${toSlug(title)}`;
  let id = idBase;
  let suffix = 2;

  while (records.some((record) => record.id === id)) {
    id = `${idBase}-${suffix}`;
    suffix += 1;
  }

  const recordImageDir = path.join(imageRoot, id);
  const assetInputs = parseAssetInputs();
  const images = await ingestAssets(assetInputs, recordImageDir, title);

  records.unshift({
    id,
    type,
    category,
    date,
    title,
    description,
    tags: args.tags ? String(args.tags).split(',').map((tag) => tag.trim()).filter(Boolean) : [],
    images,
  });

  const { prefix, suffix: fileSuffix } = getRecordsArrayText(source);
  const nextSource = `${prefix}${formatRecords(records)}${fileSuffix}`;
  await fs.writeFile(dataFile, nextSource, 'utf8');

  console.log(`已新增记录：${title}`);
  console.log(`类型：${type === 'career' ? '就业' : '生活'}`);
  console.log(`日期：${date}`);
  if (images.length > 0) console.log(`媒体：${images.length} 项，已写入 public/life-images/${id}`);
}

async function listRecords() {
  const records = parseRecords(await readRecordsSource());
  for (const record of records) {
    console.log(`${record.date} [${record.type}] ${record.title} #${record.tags.join(' #')}`);
  }
}

try {
  if (command === 'add') {
    await addRecord();
  } else if (command === 'list') {
    await listRecords();
  } else {
    usage();
  }
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
