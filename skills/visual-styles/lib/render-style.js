#!/usr/bin/env node
// render-style.js — 渲染 skills/visual-styles/templates/<style>/index.html。
// 模板实现 window.STYLE = {width,height,outputWidth,outputHeight,duration,ready,render}.
// 只关闭本脚本启动的浏览器；不扫描或清理其他 Chrome 进程。
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { once } = require('events');
const { pathToFileURL } = require('url');

let chromium;
try { ({ chromium } = require('playwright')); }
catch { console.error('缺 playwright: npm i playwright && npx playwright install chromium'); process.exit(2); }

const argv = process.argv.slice(2);
const arg = (k, d = null) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const TEMPLATE = arg('--template');
const OUT = arg('--out');
const PNG = arg('--png');
if (!TEMPLATE || (!OUT && !PNG)) {
  console.error('用法: node render-style.js --template <目录或index.html> --out <.mp4> [--fps 30] [--duration 秒] [--audio 音轨]');
  console.error('     node render-style.js --template <目录或index.html> --png <预览.png> [--time 秒]');
  process.exit(2);
}
const HTML = fs.existsSync(TEMPLATE) && fs.statSync(TEMPLATE).isDirectory()
  ? path.join(TEMPLATE, 'index.html') : TEMPLATE;
if (!fs.existsSync(HTML)) { console.error('模板不存在:', HTML); process.exit(2); }
const FPS = Math.max(1, Number(arg('--fps', 30)));
const TIME = Math.max(0, Number(arg('--time', 0)));
const AUDIO = arg('--audio');
const CHROME = arg('--chrome', process.env.CHROME_PATH || null);
if (OUT) fs.mkdirSync(path.dirname(path.resolve(OUT)), { recursive: true });
if (PNG) fs.mkdirSync(path.dirname(path.resolve(PNG)), { recursive: true });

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
      if (!window.STYLE || typeof window.STYLE.render !== 'function') {
        throw new Error('模板必须提供 window.STYLE.render(t)');
      }
      await window.STYLE.ready;
    });
    const meta = await page.evaluate(() => ({
      width: Number(window.STYLE.width), height: Number(window.STYLE.height),
      outputWidth: Number(window.STYLE.outputWidth || window.STYLE.width),
      outputHeight: Number(window.STYLE.outputHeight || window.STYLE.height),
      duration: Number(window.STYLE.duration),
      pixelated: Boolean(window.STYLE.pixelated),
    }));
    if (!meta.width || !meta.height || !meta.outputWidth || !meta.outputHeight) {
      throw new Error('模板 width/height/outputWidth/outputHeight 必须是正数');
    }
    if (PNG) {
      const t = Math.min(TIME, Math.max(0, meta.duration - 1 / FPS));
      fs.writeFileSync(PNG, await frame(page, t, meta));
      console.log(`PNG ${PNG}  t=${t.toFixed(3)}s`);
      await context.close();
      return;
    }

    const duration = Number(arg('--duration', meta.duration));
    if (!Number.isFinite(duration) || duration <= 0) throw new Error('duration 必须是正数');
    const count = Math.ceil(duration * FPS);
    const scale = `scale=${meta.outputWidth}:${meta.outputHeight}:flags=${meta.pixelated ? 'neighbor' : 'lanczos'}`;
    const ffargs = ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', 'pipe:0'];
    if (AUDIO) ffargs.push('-i', path.resolve(AUDIO));
    ffargs.push('-vf', scale, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
      '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart');
    if (AUDIO) ffargs.push('-c:a', 'aac', '-b:a', '192k', '-shortest');
    ffargs.push(path.resolve(OUT));
    const ffmpeg = spawn('ffmpeg', ffargs, { stdio: ['pipe', 'ignore', 'inherit'] });
    ffmpeg.stdin.on('error', () => {}); // 退出状态在 finished 统一处理，避免 EPIPE 成为未捕获异常
    const finished = new Promise((resolve, reject) => {
      ffmpeg.once('error', reject);
      ffmpeg.once('exit', (code) => code === 0 ? resolve() : reject(new Error(`ffmpeg exit ${code}`)));
    });
    for (let i = 0; i < count; i++) {
      const buffer = await frame(page, i / FPS);
      if (!ffmpeg.stdin.write(buffer)) await Promise.race([once(ffmpeg.stdin, 'drain'), finished]);
      if ((i + 1) % Math.max(1, Math.round(FPS)) === 0 || i + 1 === count) {
        console.log(`render ${i + 1}/${count} frames`);
      }
    }
    ffmpeg.stdin.end();
    await finished;
    await context.close();
    console.log(`VIDEO ${OUT}  ${(count / FPS).toFixed(3)}s  ${meta.outputWidth}x${meta.outputHeight}`);
  } finally {
    if (browser) await browser.close();
  }
})().catch((error) => { console.error('FATAL', error.stack || error.message); process.exit(1); });
