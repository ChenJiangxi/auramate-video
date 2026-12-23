#!/usr/bin/env node
// render-style.js — 渲染 skills/visual-styles/templates/<style>/index.html。
// 模板实现 window.STYLE = {width,height,outputWidth,outputHeight,duration,ready,render}.
// 只关闭本脚本启动的浏览器；不扫描或清理其他 Chrome 进程。
const fs = require('fs');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const { once } = require('events');
const { pathToFileURL } = require('url');
const crypto = require('crypto');

let chromium;
try { ({ chromium } = require('playwright')); }
catch {
  try { ({ chromium } = require(path.resolve(__dirname, '../../../node_modules/playwright'))); }
  catch { console.error('缺 playwright: 先运行仓库 setup.sh，或用 NODE_PATH 指向其 node_modules'); process.exit(2); }
}

const argv = process.argv.slice(2);
const arg = (k, d = null) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const has = (k) => argv.includes(k);
const PROJECT = arg('--project') ? path.resolve(arg('--project')) : null;
const GAP = Number(arg('--gap', 0.25));
if (!Number.isFinite(GAP) || GAP < 0) throw new Error('gap 必须是非负有限数值');
const TEMPLATE = arg('--template') ? path.resolve(PROJECT || process.cwd(), arg('--template')) : null;
const OUT = arg('--out');
const PNG = arg('--png');
if (!TEMPLATE || (!OUT && !PNG)) {
  console.error('用法: node render-style.js --template <目录或index.html> --out <无声母版.mp4> [--project 工程] [--fps 30] [--shots shots.tsv] [--force]');
  console.error('     node render-style.js --template <目录或index.html> --png <预览.png> [--time 秒]');
  console.error('真实工程先跑 build-style-config.js，再传 --project；音频由 build-vertical.sh 合成，不支持 --audio。');
  process.exit(2);
}
const HTML = fs.existsSync(TEMPLATE) && fs.statSync(TEMPLATE).isDirectory()
  ? path.join(TEMPLATE, 'index.html') : TEMPLATE;
if (!fs.existsSync(HTML)) { console.error('模板不存在:', HTML); process.exit(2); }
const FPS = Math.max(1, Number(arg('--fps', 30)));
const TIME = Math.max(0, Number(arg('--time', 0)));
if (!Number.isFinite(FPS) || FPS <= 0 || !Number.isFinite(TIME)) throw new Error('fps/time 必须是有限数值');
if (arg('--audio')) {
  console.error('样式渲染只输出无声视觉母版；请把 shots.tsv 交给 build-vertical.sh 合成真实音频');
  process.exit(2);
}
const CHROME = arg('--chrome', process.env.CHROME_PATH || null);
const resolveOut = (value) => path.resolve(PROJECT || process.cwd(), value);
if (OUT) fs.mkdirSync(path.dirname(resolveOut(OUT)), { recursive: true });
if (PNG) fs.mkdirSync(path.dirname(resolveOut(PNG)), { recursive: true });

function run(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error((result.stdout || '') + (result.stderr || '') || `${command} 失败`);
  return result.stdout.trim();
}
function sha(file) { return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'); }
let production = null, productionBuildPath = null, productionShotsPath = null;
if (PROJECT) {
  const templateDir = path.dirname(HTML);
  productionBuildPath = path.join(templateDir, 'style-build.json');
  productionShotsPath = resolveOut(arg('--shots', 'shots.tsv'));
  if (fs.existsSync(productionShotsPath) && !has('--force')) {
    throw new Error(`shots.tsv 已存在；确认用视觉母版重建请加 --force：${productionShotsPath}`);
  }
  const buildPath = productionBuildPath;
  if (!fs.existsSync(buildPath)) throw new Error('真实工程缺 style-build.json；先运行 build-style-config.js');
  production = JSON.parse(fs.readFileSync(buildPath, 'utf8'));
  if (production.fixture) throw new Error('style-build.json 是合成 fixture，不能用于真实生产');
  const clipsPath = path.resolve(PROJECT, arg('--clips', 'clips.json'));
  const scriptPath = path.resolve(PROJECT, arg('--script', 'script.md'));
  const approvalPath = path.resolve(PROJECT, arg('--approval', 'approval.json'));
  const repo = path.resolve(__dirname, '../../..');
  if (path.isAbsolute(production.brand_logo) || /^[a-z][a-z\d+.-]*:/i.test(production.brand_logo)) {
    throw new Error('brand.logo 必须是模板文档的相对路径，不能是绝对路径或 URL');
  }
  const logoPath = path.resolve(templateDir, production.brand_logo);
  if (!logoPath.startsWith(PROJECT + path.sep)) throw new Error('brand.logo 不能跳出工程目录');
  const officialLogo = path.join(repo, 'assets/brand/auramate-logo-official-1024.jpg');
  if (sha(logoPath) !== sha(officialLogo)) throw new Error('brand.logo 不是仓库提供的官方 AuraMate logo');
  const gate = [path.join(repo, 'skills/lingban-video-director/scripts/check-production-gate.py'),
    '--script', scriptPath, '--clips', clipsPath, '--approval', approvalPath];
  if (arg('--type')) gate.push('--type', arg('--type'));
  if (arg('--transcript')) gate.push('--transcript', path.resolve(PROJECT, arg('--transcript')));
  run('python3', gate);
  run(path.join(repo, 'lib/verify-audio.sh'), [path.resolve(PROJECT, arg('--audio-dir', 'audio')), clipsPath, '--require-fingerprint']);
  const clips = JSON.parse(fs.readFileSync(clipsPath, 'utf8'));
  if (production.version !== 1 || production.clips_sha256 !== sha(clipsPath)) throw new Error('clips 已变化；重新生成 style-build.json');
  if (production.config_sha256 !== sha(path.join(templateDir, 'config.js'))) throw new Error('config.js 已变化；重新生成 style-build.json');
  if (production.template_sha256 !== sha(HTML)) throw new Error('模板源码已变化；重新生成 style-build.json');
  if (Number(production.gap) !== GAP) throw new Error(`GAP ${production.gap} 与渲染 GAP ${GAP} 不一致`);
  if (!production.brand_logo) throw new Error('真实工程必须配置官方 logo');
  if (FPS !== Number(production.fps)) throw new Error(`真实工程必须使用 style-build 的 FPS ${production.fps}`);
  const scenes = production.scenes || [];
  if (scenes.length !== clips.length) throw new Error('style-build 场景数与 clips 不一致');
  let cursor = 0;
  scenes.forEach((scene, index) => {
    if (scene.name !== clips[index].name || Math.abs(scene.start - cursor) > 0.001) throw new Error('场景顺序或起点与音频时间轴不一致');
    const duration = scene.end - scene.start;
    if (duration <= 0 || Math.abs(duration - scene.duration) > 0.001) throw new Error(`${scene.name} 场景时长不一致`);
    const audioPath = path.resolve(PROJECT, arg('--audio-dir', 'audio'), `${scene.name}.mp3`);
    if (production.audio[scene.name] !== sha(audioPath)) throw new Error(`${scene.name} 音频已变化；重新生成 style-build.json`);
    cursor = scene.end;
  });
  if (Math.abs(cursor - production.duration) > 0.001) throw new Error('style-build 总时长与场景合计不一致');
}

async function frame(page, t, output = null) {
  const data = await page.evaluate(async ({ time, output }) => {
    await window.STYLE.render(time);
    const canvas = document.getElementById('stage');
    if (!canvas) throw new Error('模板缺 canvas#stage');
    if (output && (canvas.width !== output.outputWidth || canvas.height !== output.outputHeight)) {
      const scaled = document.createElement('canvas');
      scaled.width = output.outputWidth; scaled.height = output.outputHeight;
      const ctx = scaled.getContext('2d');
      ctx.imageSmoothingEnabled = !output.pixelated;
      ctx.drawImage(canvas, 0, 0, scaled.width, scaled.height);
      return scaled.toDataURL('image/png').split(',')[1];
    }
    return canvas.toDataURL('image/png').split(',')[1];
  }, { time: t, output });
  return Buffer.from(data, 'base64');
}
run('node', [path.join(__dirname, 'validate-style-config.js'), '--template', path.dirname(HTML)]);

(async () => {
  let browser;
  try {
    const launch = { headless: true, args: ['--allow-file-access-from-files'] };
    if (CHROME) launch.executablePath = CHROME;
    browser = await chromium.launch(launch);
    const context = await browser.newContext({
      viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    await page.goto(pathToFileURL(path.resolve(HTML)).href, { waitUntil: 'load', timeout: 30000 });
    await page.evaluate(async () => {
      if (!window.STYLE) throw new Error('模板必须提供 window.STYLE');
      await window.STYLE.ready;
      if (typeof window.STYLE.render !== 'function') throw new Error('模板必须提供 window.STYLE.render(t)');
    });
    const meta = await page.evaluate(() => ({
      width: Number(window.STYLE.width), height: Number(window.STYLE.height),
      outputWidth: Number(window.STYLE.outputWidth || window.STYLE.width),
      outputHeight: Number(window.STYLE.outputHeight || window.STYLE.height),
      duration: Number(window.STYLE.duration),
      pixelated: Boolean(window.STYLE.pixelated),
    }));
    for (const [key, value] of Object.entries({
      width: meta.width, height: meta.height, outputWidth: meta.outputWidth, outputHeight: meta.outputHeight,
    })) {
      if (!Number.isInteger(value) || value <= 0) throw new Error(`${key} 必须是正整数`);
      if ((key.startsWith('output') && value % 2) || (key === 'width' && meta.width % 2) || (key === 'height' && meta.height % 2)) {
        throw new Error(`${key} 必须为偶数，才能输出 yuv420p`);
      }
    }
    if (production && Math.abs(meta.duration - production.duration) > 0.001) {
      throw new Error(`模板时长 ${meta.duration} 与 style-build ${production.duration} 不一致`);
    }
    if (production) {
      const branding = await page.evaluate(() => ({
        logo: window.STYLE_CONFIG && window.STYLE_CONFIG.brand && window.STYLE_CONFIG.brand.logo,
        text: window.STYLE_CONFIG && window.STYLE_CONFIG.brand && window.STYLE_CONFIG.brand.text,
        disclaimer: window.STYLE_CONFIG && window.STYLE_CONFIG.disclaimer,
      }));
      if (!branding.logo || branding.text !== 'AuraMate 灵伴') throw new Error('真实工程必须使用官方 logo 和精确品牌文字 AuraMate 灵伴');
      if (/视觉模板演示|非正式成片|FICTIONAL|EXAMPLE SCORES/i.test(branding.disclaimer || '')) {
        throw new Error('真实工程仍带示例免责声明');
      }
    }
    if (PNG) {
      const t = Math.min(TIME, Math.max(0, meta.duration - 1 / FPS));
      fs.writeFileSync(resolveOut(PNG), await frame(page, t, meta));
      console.log(`PNG ${resolveOut(PNG)}  t=${t.toFixed(3)}s`);
      await context.close();
      return;
    }

    const duration = Number(arg('--duration', meta.duration));
    if (!Number.isFinite(duration) || duration <= 0) throw new Error('duration 必须是正数');
    if (production && Math.abs(duration - production.duration) > 0.001) {
      throw new Error('真实工程不能用 --duration 改写音频时间轴；预览才允许截短或冻结末尾');
    }
    const count = production ? production.frames : Math.ceil(duration * FPS);
    const scale = `scale=${meta.outputWidth}:${meta.outputHeight}:flags=${meta.pixelated ? 'neighbor' : 'lanczos'}`;
    const ffargs = ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', 'pipe:0'];
    ffargs.push('-vf', scale, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
      '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', resolveOut(OUT));
    const ffmpeg = spawn('ffmpeg', ffargs, { stdio: ['pipe', 'ignore', 'inherit'] });
    let ffmpegSettled = false;
    ffmpeg.once('exit', () => { ffmpegSettled = true; });
    ffmpeg.stdin.on('error', () => {}); // 退出状态在 finished 统一处理，避免 EPIPE 成为未捕获异常
    const finished = new Promise((resolve, reject) => {
      ffmpeg.once('error', reject);
      ffmpeg.once('exit', (code) => code === 0 ? resolve() : reject(new Error(`ffmpeg exit ${code}`)));
    });
    for (let i = 0; i < count; i++) {
      if (ffmpegSettled) throw new Error('ffmpeg 在全部帧提交前退出，视觉母版不完整');
      const buffer = await frame(page, i / FPS);
      if (!ffmpeg.stdin.write(buffer)) await Promise.race([once(ffmpeg.stdin, 'drain'), finished]);
      if ((i + 1) % Math.max(1, Math.round(FPS)) === 0 || i + 1 === count) {
        console.log(`render ${i + 1}/${count} frames`);
      }
    }
    ffmpeg.stdin.end();
    await finished;
    const probe = JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries',
      'stream=width,height,nb_frames:format=duration', '-of', 'json', resolveOut(OUT)]));
    const stream = probe.streams[0];
    const actualDuration = Number(probe.format.duration);
    if (stream.width !== meta.outputWidth || stream.height !== meta.outputHeight
        || (stream.nb_frames && Number(stream.nb_frames) !== count)
        || Math.abs(actualDuration - count / FPS) > Math.max(0.02, 1 / FPS)) {
      throw new Error(`输出探测不一致：${stream.width}x${stream.height} / ${actualDuration}s`);
    }
    if (production) {
      const rows = production.scenes.map(scene => [
        scene.name, 'full', path.relative(PROJECT, resolveOut(OUT)), scene.start.toFixed(3), '',
        `视觉母版 ${production.style} · ${scene.name}`,
      ].join('\t'));
      fs.writeFileSync(productionShotsPath, rows.join('\n') + '\n');
      production.visual_master = path.relative(PROJECT, resolveOut(OUT));
      production.visual_sha256 = sha(resolveOut(OUT));
      production.visual_duration = actualDuration;
      production.visual_frames = count;
      production.shots_tsv = path.relative(PROJECT, productionShotsPath);
      fs.writeFileSync(productionBuildPath, JSON.stringify(production, null, 2) + '\n');
    }
    await context.close();
    console.log(`VIDEO ${OUT}  ${(count / FPS).toFixed(3)}s  ${meta.outputWidth}x${meta.outputHeight}`);
  } finally {
    if (browser) await browser.close();
  }
})().catch((error) => { console.error('FATAL', error.stack || error.message); process.exit(1); });
