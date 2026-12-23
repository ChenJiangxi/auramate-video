#!/usr/bin/env node
// build-style-config.js — 用获批 clips + 真实音频生成视觉模板配置与源指纹。
// 只有生产门和逐文件音频指纹都通过时才写文件；示例模板本身仍可单独预览。
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const { validate } = require('./validate-style-config.js');

const argv = process.argv.slice(2);
const arg = (k, d = null) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const has = (k) => argv.includes(k);
const REPO = path.resolve(__dirname, '../../..');
const PROJECT = path.resolve(arg('--project', process.cwd()));
const TEMPLATE = path.resolve(PROJECT, arg('--template', ''));
const CLIPS = path.resolve(PROJECT, arg('--clips', 'clips.json'));
const SCRIPT = path.resolve(PROJECT, arg('--script', 'script.md'));
const APPROVAL = path.resolve(PROJECT, arg('--approval', 'approval.json'));
const AUDIO = path.resolve(PROJECT, arg('--audio-dir', 'audio'));
const DATA = arg('--data') ? path.resolve(PROJECT, arg('--data')) : null;
const GAP = Number(arg('--gap', 0.25));
const FIXTURE = has('--fixture');
if (!Number.isFinite(GAP) || GAP < 0) { console.error('--gap 必须是非负数'); process.exit(2); }
if (!TEMPLATE || !fs.existsSync(path.join(TEMPLATE, 'index.html'))) {
  console.error('需要 --template <含 index.html 的模板目录>'); process.exit(2);
}
const STYLE = path.basename(TEMPLATE);
const OUT = path.resolve(PROJECT, arg('--out', path.join('html/styles', STYLE)));
if (OUT === PROJECT || OUT === TEMPLATE || !OUT.startsWith(PROJECT + path.sep)) {
  console.error('--out 必须是工程内、不同于源模板的子目录'); process.exit(2);
}

function run(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8' });
  if (result.error) { console.error(result.error.message); process.exit(2); }
  if (result.status !== 0) {
    process.stderr.write((result.stdout || '') + (result.stderr || ''));
    process.exit(result.status || 1);
  }
  return result.stdout.trim();
}
function sha(file) { return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'); }
function shaText(text) { return crypto.createHash('sha256').update(text).digest('hex'); }
function json(file) { return JSON.parse(fs.readFileSync(file, 'utf8')); }

const gate = [
  path.join(REPO, 'skills/lingban-video-director/scripts/check-production-gate.py'),
  '--script', SCRIPT, '--clips', CLIPS, '--approval', APPROVAL,
];
if (arg('--type')) gate.push('--type', arg('--type'));
if (arg('--transcript')) gate.push('--transcript', path.resolve(PROJECT, arg('--transcript')));
if (!FIXTURE) {
  run('python3', gate);
  run(path.join(REPO, 'lib/verify-audio.sh'), [AUDIO, CLIPS, '--require-fingerprint']);
}

const rawClips = fs.readFileSync(CLIPS, 'utf8');
const clips = JSON.parse(rawClips);
if (!Array.isArray(clips) || !clips.length) { console.error('clips.json 不能为空'); process.exit(2); }
const configPath = path.join(TEMPLATE, 'config.js');
const sandbox = vm.createContext({ window: {} });
vm.runInContext(fs.readFileSync(configPath, 'utf8'), sandbox, { filename: configPath });
const config = sandbox.window.STYLE_CONFIG;
if (!config || !Array.isArray(config.scenes) || !config.scenes.length) {
  console.error('模板 config.js 必须提供非空 scenes'); process.exit(2);
}
const payload = DATA ? json(DATA) : {};
if (payload.data) config.data = payload.data;
else if (payload.teams) config.data = payload;
const payloadScenes = Array.isArray(payload.scenes) ? payload.scenes : [];
if (!payload.data && !payload.teams && ['broadcast', 'pixel'].includes(STYLE) && !FIXTURE) {
  console.error(`${STYLE} 必须提供 --data <已锁定数据.json>，不能沿用示例比分`);
  process.exit(2);
}

function splitTitle(text) {
  const sentences = String(text).split(/(?<=[。！？!?；;])/).filter(Boolean);
  if (sentences.length > 1) return [sentences[0], sentences.slice(1).join('')];
  const chars = [...String(text)], middle = Math.ceil(chars.length / 2);
  return [chars.slice(0, middle).join(''), chars.slice(middle).join('')];
}
const SCENE_STRUCTURE = new Set([
  'start', 'end', 'duration', 'speechStart', 'speechEnd', 'name', 'caption', 'say', 'approvedText',
  'kind', 'arena', 'subject', 'asset', 'crop', 'focal', 'camera', 'transition', 'accent', 'theme',
  'anchors', 'colors', 'preview', 'previewLane', 'seed', 'defaults', 'style', 'width', 'height',
  'outputWidth', 'outputHeight', 'pixelated', 'brand', 'disclaimer', 'layout', 'variant', 'mode', 'seriesTitle',
]);
const SIMPLE_TEXT = new Set(['dialog', 'quote', 'fogText']);
function mapSceneContent(base, clip, payloadScene, payload, index) {
  const errors = [];
  for (const key of Object.keys(base)) {
    if (SCENE_STRUCTURE.has(key)) continue;
    if (key === 'title') {
      const title = payloadScene.title || payload.seriesTitle || base.seriesTitle || (FIXTURE ? clip.text : '');
      base.title = Array.isArray(base.title) ? splitTitle(title) : title;
      continue;
    }
    if (key === 'subtitle' || key === 'lede') { base[key] = payloadScene[key] || ''; continue; }
    if (SIMPLE_TEXT.has(key)) { base[key] = payloadScene[key] || (FIXTURE ? clip.text : ''); continue; }
    if (key === 'kicker') { base[key] = payloadScene[key] || `第${index + 1}幕`; continue; }
    if (key === 'data' && payload.data) { base.data = payload.data; continue; }
    if (key === 'text' && payload.text) { base.text = payload.text; continue; }
    if (Object.prototype.hasOwnProperty.call(payloadScene, key)) base[key] = payloadScene[key];
    else errors.push(`${base.name || clip.name}: 缺 ${key}`);
  }
  base.name = clip.name;
  base.approvedText = clip.text;
  base.caption = '';
  base.say = clip.say;
  return errors;
}
const CONFIG_STRUCTURE = new Set([
  'duration', 'scenes', 'brand', 'disclaimer', 'preview', 'previewLane', 'seed', 'theme', 'anchors',
  'colors', 'style', 'width', 'height', 'outputWidth', 'outputHeight', 'pixelated', 'defaults',
  'layout', 'variant', 'mode', 'seriesTitle', 'requiredAssets', 'captionY',
]);
function mapConfigContent(config, payload) {
  const errors = [];
  for (const key of Object.keys(config)) {
    if (CONFIG_STRUCTURE.has(key)) continue;
    if (key === 'data') {
      if (payload.data) config.data = payload.data;
      else if (!payload.teams) errors.push(`顶层 data 未提供`);
      continue;
    }
    if (key === 'text') {
      if (payload.text) config.text = payload.text;
      else errors.push('顶层 text 未提供');
      continue;
    }
    if (Object.prototype.hasOwnProperty.call(payload, key)) config[key] = payload[key];
    else errors.push(`顶层 ${key} 未提供`);
  }
  return errors;
}
const timeline = JSON.parse(run('python3', [
  path.join(REPO, 'lib/timeline.py'), '--clips', CLIPS, '--audio-dir', AUDIO, '--gap', String(GAP), '--fps', '30',
]));
const scriptText = fs.existsSync(SCRIPT) ? fs.readFileSync(SCRIPT, 'utf8') : '';
const heading = scriptText.match(/^#\s+(.+)$/m);
if (Object.prototype.hasOwnProperty.call(config, 'seriesTitle')) {
  if (arg('--title')) config.seriesTitle = arg('--title');
  else if (heading) config.seriesTitle = heading[1].trim();
  else if (FIXTURE) config.seriesTitle = '合成预览';
  else { console.error('script.md 缺一级标题，无法设置 seriesTitle；也可用 --title 指定'); process.exit(2); }
}
function retimeValue(value, key, oldStart, oldDuration, newStart, newDuration, parent = null) {
  if (Array.isArray(value)) {
    if (key === 'at' && value.length === 2 && value.every(item => typeof item === 'number' && item >= 0 && item <= 1)) {
      return value;
    }
    return value.map(item => retimeValue(item, key, oldStart, oldDuration, newStart, newDuration, parent));
  }
  if (value && typeof value === 'object') {
    const entries = [];
    Object.entries(value).forEach(([childKey, childValue]) => {
      entries.push([childKey, retimeValue(childValue, childKey, oldStart, oldDuration, newStart, newDuration, value)]);
    });
    return Object.fromEntries(entries);
  }
  if (typeof value !== 'number' || !Number.isFinite(value) || oldDuration <= 0) return value;
  const ratio = newDuration / oldDuration;
  if (key === 'from' || key === 'to') {
    const hasText = parent && (parent.text || parent.speaker || parent.label || parent.note || parent.title);
    if (!hasText) return value;
    if (value >= 0 && value <= oldDuration) return value * ratio;
    return newStart + (value - oldStart) * ratio;
  }
  if (['at', 'noteAt', 'resultAt', 'fillAt', 'reviewAt', 'stampAt', 'actionAt', 'timelineAt', 'revealAt'].includes(key)) {
    return newStart + (value - oldStart) * ratio;
  }
  if (key === 'duration' && value > 0 && value <= oldDuration) return value * ratio;
  return value;
}
function retimeScene(scene, timing) {
  const oldDuration = Number.isFinite(scene.duration) ? scene.duration : scene.end - scene.start;
  return retimeValue(scene, '', scene.start, oldDuration, timing.start, timing.duration);
}
const scenes = [];
const sceneErrors = mapConfigContent(config, payload);
const originalDuration = config.duration;
const headingTitle = arg('--title') || (heading ? heading[1].trim() : (FIXTURE ? '合成预览' : ''));
for (let i = 0; i < clips.length; i++) {
  const clip = clips[i], timing = timeline.scenes[i];
  const base = FIXTURE
    ? retimeScene(config.scenes[i % config.scenes.length], timing)
    : JSON.parse(JSON.stringify(config.scenes[i % config.scenes.length]));
  base.seriesTitle = headingTitle || config.seriesTitle;
  Object.assign(base, {
    start: timing.start, end: timing.end, duration: timing.duration,
    speechStart: timing.speechStart, speechEnd: timing.speechEnd,
  });
  sceneErrors.push(...mapSceneContent(base, clip, payloadScenes[i] || {}, payload, i));
  scenes.push(base);
}
if (sceneErrors.length && !FIXTURE) {
  console.error(`生产内容 payload 不完整：\n${sceneErrors.join('\n')}`);
  process.exit(1);
}
if (FIXTURE && !payload.data && config.data) {
  config.data = retimeValue(config.data, 'data', 0, originalDuration, 0, timeline.duration);
  if (Array.isArray(config.data.rounds)) {
    config.data.rounds.forEach((round, index) => {
      const scene = scenes[index];
      const totals = [0, 0];
      for (const event of config.data.events.filter(e => e.at >= scene.start && e.at < scene.end)) {
        totals[event.team] += event.points;
      }
      round.values = totals;
    });
  }
}
if (FIXTURE) {
  for (const key of ['document', 'evidence', 'links', 'events', 'highlights', 'annotations', 'routes', 'timeline', 'candles',
    'panels', 'items', 'cards', 'sections', 'notes', 'stamps', 'photos', 'envelopes', 'exhibits', 'labels']) {
    if (config[key]) config[key] = retimeValue(config[key], key, 0, originalDuration, 0, timeline.duration);
  }
}
config.scenes = scenes;
config.duration = timeline.duration;
config.preview = FIXTURE;
config.brand = config.brand || {};
config.disclaimer = arg('--disclaimer', '相关内容与数据以实际来源为准');

const validationErrors = validate(config, STYLE);
if (validationErrors.length) {
  console.error(validationErrors.map(error => `  ✗ ${error}`).join('\n'));
  process.exit(1);
}

if (!FIXTURE) for (const required of config.requiredAssets || []) {
  const assetPath = typeof required === 'string' ? required : required.path;
  if (!assetPath || path.isAbsolute(assetPath) || /^[a-z][a-z\d+.-]*:/i.test(assetPath)) {
    console.error(`素材路径必须是 index.html 的相对路径：${assetPath}`); process.exit(2);
  }
  if (!path.resolve(OUT, assetPath).startsWith(PROJECT + path.sep)) {
    console.error(`素材不能跳出工程目录：${assetPath}`); process.exit(2);
  }
  if (!fs.existsSync(path.resolve(TEMPLATE, assetPath))) {
    console.error(`缺真实素材：${assetPath}；预览占位不能用于生产`); process.exit(2);
  }
}

const logoSource = path.join(REPO, 'assets/brand/auramate-logo-official-1024.jpg');
const logoDest = path.join(PROJECT, 'assets/official-logo.jpg');
if (fs.existsSync(logoDest) && sha(logoDest) !== sha(logoSource) && !has('--force')) {
  console.error('工程已有不同 assets/official-logo.jpg；确认替换请用 --force'); process.exit(2);
}
config.brand.logo = path.relative(OUT, logoDest).split(path.sep).join('/');

if (fs.existsSync(OUT)) {
  if (!has('--force')) { console.error(`输出目录已存在：${OUT}；确认重建请用 --force`); process.exit(2); }
  fs.rmSync(OUT, { recursive: true, force: true });
}
fs.cpSync(TEMPLATE, OUT, { recursive: true });
const outputIndex = path.join(OUT, 'index.html');
let outputHtml = fs.readFileSync(outputIndex, 'utf8');
for (const runtime of ['plate-runtime.js', 'footage-runtime.js']) {
  if (outputHtml.includes(`../../lib/${runtime}`)) {
    outputHtml = outputHtml.replaceAll(`../../lib/${runtime}`, `./lib/${runtime}`);
    fs.mkdirSync(path.join(OUT, 'lib'), { recursive: true });
    fs.copyFileSync(path.join(REPO, 'skills/visual-styles/lib', runtime), path.join(OUT, 'lib', runtime));
  }
}
fs.writeFileSync(outputIndex, outputHtml);
fs.mkdirSync(path.dirname(logoDest), { recursive: true });
fs.copyFileSync(logoSource, logoDest);
const outputConfig = `window.STYLE_CONFIG = ${JSON.stringify(config, null, 2)};\n`;
const outputConfigPath = path.join(OUT, 'config.js');
fs.writeFileSync(outputConfigPath, outputConfig);
const build = {
  version: 1,
  fixture: FIXTURE,
  style: STYLE,
  clips_sha256: shaText(rawClips),
  config_sha256: shaText(outputConfig),
  template_sha256: sha(path.join(OUT, 'index.html')),
  gap: GAP,
  fps: timeline.fps,
  frames: timeline.frames,
  duration: timeline.duration,
  caption_y: Number.isFinite(config.captionY) ? config.captionY : 1400,
  audio: timeline.audio,
  brand_logo: config.brand.logo,
  scenes: scenes.map(scene => ({
    name: scene.name, start: scene.start, end: scene.end,
    speechStart: scene.speechStart, speechEnd: scene.speechEnd, duration: scene.duration,
  })),
};
fs.writeFileSync(path.join(OUT, 'style-build.json'), JSON.stringify(build, null, 2) + '\n');
console.log(`STYLE CONFIG ${OUT}`);
console.log(`时长 ${timeline.duration.toFixed(3)}s · ${timeline.frames} 帧 · ${scenes.length} 段 · logo ${config.brand.logo}`);
console.log('下一步：node skills/visual-styles/lib/render-style.js --template <输出目录> --project <工程目录> --out <无声母版>');
console.log(`再运行 build-vertical.sh 合成真实音频，gen-subs.py 使用 --y ${Number.isFinite(config.captionY) ? config.captionY : 1400}`);
