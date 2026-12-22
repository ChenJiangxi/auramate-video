#!/usr/bin/env node
// gen-voice.mjs — MiniMax T2A v2 批量生成口播配音。
//
// 用法:
//   node lib/gen-voice.mjs --project . --clips clips.json --out audio/ \
//        [--voice presenter_male] [--speed 1.28] [--model speech-2.5-hd-preview] [--force]
//
//   # 获批后做音色候选采样；文本必须来自 clips.json 中已批准的 say/text
//   node lib/gen-voice.mjs --project . --sample --text "已批准的第一句。" --out audio/samples/
//
// MINIMAX_API_KEY 由密钥管理器注入环境；MINIMAX_API_BASE 可选。
// 返回的 data.audio 是 hex 字符串，不是 base64。

import { writeFileSync, mkdirSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const argv = process.argv.slice(2);
const arg = (k, d = null) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const has = (k) => argv.includes(k);
const sha256 = (text) => createHash('sha256').update(text).digest('hex');

const PROJECT = resolve(arg('--project', process.cwd()));
const clipsPath = resolve(PROJECT, arg('--clips', 'clips.json'));
const scriptPath = resolve(PROJECT, arg('--script', 'script.md'));
const approvalPath = resolve(PROJECT, arg('--approval', 'approval.json'));
const OUT = resolve(PROJECT, arg('--out', 'audio'));
const REPO = fileURLToPath(new URL('../', import.meta.url));
const gateArgs = [
  join(REPO, 'skills/lingban-video-director/scripts/check-production-gate.py'),
  '--script', scriptPath, '--clips', clipsPath, '--approval', approvalPath,
];
if (arg('--type')) gateArgs.push('--type', arg('--type'));
if (arg('--transcript')) gateArgs.push('--transcript', resolve(PROJECT, arg('--transcript')));
const gate = spawnSync('python3', gateArgs, { stdio: 'inherit' });
if (gate.error) { console.error('无法运行配音前检查：', gate.error.message); process.exit(2); }
if (gate.status !== 0) { console.error('配音前检查未通过；不调用 TTS。'); process.exit(gate.status || 1); }

const KEY = process.env.MINIMAX_API_KEY;
if (!KEY) { console.error('缺 MINIMAX_API_KEY（见 SECRETS-CHECKLIST.md）'); process.exit(2); }
const API = (process.env.MINIMAX_API_BASE || 'https://api.minimax.io/v1') + '/t2a_v2';
const MODEL = arg('--model', 'speech-2.5-hd-preview');
const rawClips = readFileSync(clipsPath, 'utf8');
const clips = JSON.parse(rawClips);
mkdirSync(OUT, { recursive: true });

const SAMPLE_VOICES = ['presenter_male', 'female-tianmei', 'female-shaonv'];

async function tts(text, voice_id, speed) {
  const r = await fetch(API, {
    method: 'POST',
    headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      text,
      voice_setting: { voice_id, speed: Number(speed), vol: 1.0, pitch: 0 },
      audio_setting: { sample_rate: 32000, bitrate: 128000, format: 'mp3', channel: 1 },
      language_boost: 'Chinese',
      subtitle_enable: false,
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (j?.base_resp?.status_code !== 0) {
    const br = j?.base_resp || j;
    console.error('  ERR', JSON.stringify(br).slice(0, 200));
    if (br?.status_code === 1008) console.error('  → 1008: 充 pay-as-you-go 余额（credits 池不给 TTS 用）');
    if (br?.status_code === 2042) console.error('  → 2042: 这个 key 没有该 voice_id 权限');
    if (br?.status_code === 2049) console.error('  → 2049: key 和区域对不上，检查 MINIMAX_API_BASE');
    return null;
  }
  return j?.data?.audio || null;
}

function warnText(t, name) {
  if (/(^|[^A-Za-z])ta([^A-Za-z]|$)/i.test(t)) console.warn(`  ⚠ ${name}: 文本里有 "ta"，TTS 会念成 T-A —— 改成 他/她`);
  if (t.length > 30) console.warn(`  ⚠ ${name}: ${t.length} 字，单句偏长，建议 ≤30 字`);
  if (/<#[\d.]+#>/.test(t)) console.warn(`  ⚠ ${name}: 带显式停顿标记，建议改用自然标点`);
}

if (has('--sample')) {
  const text = arg('--text') || (clips[0].say ?? clips[0].text);
  if (!clips.some((c) => (c.say ?? c.text) === text)) {
    console.error('采样文本必须逐字来自已批准 clips.json 的 say/text；改稿须先重新审批。');
    process.exit(2);
  }
  const speed = arg('--speed', '1.28');
  warnText(text, 'sample');
  let okN = 0, failN = 0;
  for (const v of SAMPLE_VOICES) {
    process.stdout.write(`[sample] ${v} @${speed} ... `);
    const hex = await tts(text, v, speed);
    if (!hex) { console.log('FAIL'); failN++; continue; }
    const o = join(OUT, `sample-${v}-${speed}.mp3`);
    writeFileSync(o, Buffer.from(hex, 'hex'));
    console.log('ok ->', o);
    okN++;
  }
  console.log(`\n[sample] ${okN} ok / ${failN} fail`);
  if (failN) console.error('有音色采样失败；不要按缺失候选继续自动制作。');
  else console.log('把这几个采样发给人类挑一个，别自己拍板。');
  process.exit(failN ? 1 : 0);
}

const VOICE = arg('--voice');
if (!VOICE) { console.error('需要 --voice <voice_id>（先用 --sample 让人类挑）'); process.exit(2); }
const SPEED = arg('--speed', '1.28');
const clipsSha256 = sha256(rawClips);
const fingerprint = sha256(JSON.stringify({ clipsSha256, voice: VOICE, model: MODEL, speed: String(SPEED) }));
const sidecar = join(OUT, '.tts-fingerprint.json');
let previous = null;
try { previous = JSON.parse(readFileSync(sidecar, 'utf8')); } catch { /* 无指纹或损坏一律重配 */ }
const reusable = !has('--force') && previous?.fingerprint === fingerprint;
if (!reusable) rmSync(sidecar, { force: true });

let okN = 0, failN = 0;
for (const c of clips) {
  const o = join(OUT, `${c.name}.mp3`);
  if (reusable && existsSync(o) && previous?.audio?.[c.name] === sha256(readFileSync(o))) {
    console.log('[skip: fingerprint]', c.name); okN++; continue;
  }
  const spoken = c.say ?? c.text;
  warnText(spoken, c.name);
  process.stdout.write(`[gen] ${c.name} (${spoken.length}字) ... `);
  const hex = await tts(spoken, VOICE, SPEED);
  if (!hex) { console.log('FAIL'); failN++; continue; }
  writeFileSync(o, Buffer.from(hex, 'hex'));
  console.log('ok');
  okN++;
}

if (failN === 0) {
  const audio = Object.fromEntries(clips.map((c) => [
    c.name, sha256(readFileSync(join(OUT, `${c.name}.mp3`))),
  ]));
  writeFileSync(sidecar, JSON.stringify({
    version: 1, clips_sha256: clipsSha256, fingerprint, audio,
    voice: VOICE, model: MODEL, speed: String(SPEED),
  }) + '\n');
  rmSync(join(OUT, '.placeholder'), { force: true });
} else {
  rmSync(sidecar, { force: true });
}
console.log(`\n[done] ${okN} ok / ${failN} fail`);
console.log('下一步必须跑: lib/verify-audio.sh ' + OUT + ' ' + clipsPath + ' --require-fingerprint');
process.exit(failN ? 1 : 0);
