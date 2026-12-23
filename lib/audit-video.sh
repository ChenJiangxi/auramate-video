#!/usr/bin/env bash
# audit-video.sh — 交付前一条命令跑完所有机械检查，出一份报告。
#
# 用法:
#   audit-video.sh --project <dir> [--video <成片.mp4>]
#        [--target 40-60] [--rate 6.35] [--w 1080] [--h 1920] [--fps 30]
#        [--gap 0.25] [--strict] [--visible-text c01,c02]
#        [--fixture 仅限明确合成样例：跳过审批与真实音频指纹]
#        [--original-audio 仅限 edit 原素材原声、无新增 TTS]
#
# 检查什么（机器能判的全在这）:
#   ① 审批+脚本 production-gate + check-script（fixture / 原声 edit 走显式例外）
#   ② 合规      check-compliance.py 封建迷信红线，有 BLOCK 直接失败
#   ③ 配音      verify-audio.sh     每句非空 / 时长合理 / 当前 clips 音频指纹 / 非占位
#   ④ 分镜      shots.tsv 覆盖每一拍，素材存在且够长
#   ⑤ 画面构成  按素材来源统计 卡片 / 真实切片 / 产品录屏 各占多少时长
#   ⑤b 清晰度    每拍源分辨率 → 放大倍数（>2× 判失败，>1.3× 提示）
#   ⑥ 字幕      manifest.json 绑定 clips / 音频 / GAP，并与实际烧录 TSV 逐行一致
#   ⑦ 成片      画幅 / 帧率 / 音轨 / faststart / 时长区间 / **静音段 + 末尾有没有声**
#   ⑧ 交付提示  文件名版本号、同目录封面／文案；故事板和 zip 由交付流程另验
#
# 判不了的（只有人能判）会单独列成一张清单，别把它们当成「已通过」。
#
# 退出码: 0 全过 / 1 有硬失败 / 2 用法错
set -uo pipefail
FP=${FP:-ffprobe}
HERE="$(cd "$(dirname "$0")" && pwd)"
PY=/usr/bin/python3
[ -x "$PY" ] || PY=python3

PROJECT=""; VIDEO=""; TARGET="40-60"; RATE=6.35; W=1080; H=1920; FPS=30; GAP=0.25; STRICT=0; FIXTURE=0; ORIGINAL=0; VISIBLE=""
while [ $# -gt 0 ]; do
  case "$1" in
    --project) PROJECT="$2"; shift 2;;
    --video) VIDEO="$2"; shift 2;;
    --target) TARGET="$2"; shift 2;;
    --rate) RATE="$2"; shift 2;;
    --w) W="$2"; shift 2;;
    --h) H="$2"; shift 2;;
    --fps) FPS="$2"; shift 2;;
    --gap) GAP="$2"; shift 2;;
    --strict) STRICT=1; shift;;
    --fixture) FIXTURE=1; shift;;
    --original-audio) ORIGINAL=1; shift;;
    --visible-text) VISIBLE="$2"; shift 2;;
    -h|--help) sed -n '2,22p' "$0"; exit 0;;
    *) echo "unknown arg: $1" >&2; exit 2;;
  esac
done
[ -n "$PROJECT" ] && [ -d "$PROJECT" ] || { echo "需要 --project <dir>" >&2; exit 2; }
PROJECT="$(cd "$PROJECT" && pwd)"
if [ -n "$VIDEO" ] && [ ! -f "$VIDEO" ]; then
  if [ -f "$PROJECT/$VIDEO" ]; then
    VIDEO="$PROJECT/$VIDEO"
  else
    echo "  ✗ 指定的成片不存在：${VIDEO}（PROJECT 相对路径也找不到）" >&2
    exit 2
  fi
fi
[ "$FIXTURE" = 1 ] && [ "$ORIGINAL" = 1 ] && { echo "--fixture 与 --original-audio 不能同时使用" >&2; exit 2; }

hard=0; soft=0
sec(){ printf '\n\033[1m── %s\033[0m\n' "$1"; }
ok(){  printf '  ✓ %s\n' "$1"; }
bad(){ printf '  ✗ %s\n' "$1"; hard=1; }
warn(){ printf '  ! %s\n' "$1"; soft=$((soft+1)); }
skip(){ printf '  ○ %s\n' "$1"; }

echo "audit: $PROJECT"

# ---------------------------------------------------------------- ① 审批 + 脚本
sec "① 审批 / 脚本"
if [ "$FIXTURE" = 0 ] && [ "$ORIGINAL" = 0 ]; then
  if "$PY" "$HERE/../skills/lingban-video-director/scripts/check-production-gate.py" \
      --project "$PROJECT" >/tmp/av-au-gate.log 2>&1; then
    ok "完整稿、clips 覆盖与审批指纹有效"
  else
    bad "production gate 未通过"; sed -n '1,12p' /tmp/av-au-gate.log | sed 's/^/    /'
  fi
elif [ "$ORIGINAL" = 1 ]; then
  skip "edit 原素材原声、无新增 TTS：按 director 例外不检查新增旁白审批与音频指纹"
else
  skip "明确合成 fixture：不检查内容审批与真实音频指纹"
fi
if [ "$FIXTURE" = 0 ] && [ "$ORIGINAL" = 0 ]; then
  if ! "$PY" - "$PROJECT" "$HERE" <<'PY'
import hashlib, os, sys
project, lib = sys.argv[1:]
actual = os.path.join(project, 'assets/official-logo.jpg')
expected = os.path.join(lib, '../assets/brand/auramate-logo-official-1024.jpg')
def sha(path): return hashlib.sha256(open(path, 'rb').read()).hexdigest()
if not os.path.isfile(actual) or sha(actual) != sha(expected):
    print('  ✗ 缺官方 logo 或文件被替换：assets/official-logo.jpg')
    raise SystemExit(1)
PY
  then bad "官方 logo 文件无效"; fi
fi
if [ -f "$PROJECT/clips.json" ]; then
  if "$PY" "$HERE/check-script.py" --project "$PROJECT" --rate "$RATE" --target "$TARGET" >/tmp/av-au-s.log 2>&1; then
    ok "$(grep -m1 '句 ·' /tmp/av-au-s.log | sed 's/^ *//')"
    n=$(grep -c '^  ! ' /tmp/av-au-s.log || true)
    [ "$n" -gt 0 ] && warn "脚本有 $n 条提示（自己看 check-script 输出判断）"
  else
    bad "脚本有硬错误"; grep '✗' /tmp/av-au-s.log | sed 's/^/    /'
  fi
elif [ "$ORIGINAL" = 1 ]; then
  skip "edit 原素材没有新增旁白 clips.json"
else bad "缺 clips.json"; fi

# ---------------------------------------------------------------- ② 合规
sec "② 合规"
if "$PY" "$HERE/check-compliance.py" --project "$PROJECT" >/tmp/av-au-c.log 2>&1; then
  ok "$(grep -m1 'BLOCK ' /tmp/av-au-c.log | sed 's/^ *//')"
  grep -q '框定话术 无' /tmp/av-au-c.log && warn "旁白没有框定话术；前 15 秒或全片常驻角标必须补上"
  n=$(grep -c '^  ! WARN' /tmp/av-au-c.log || true)
  [ "$n" -gt 0 ] && warn "有 ${n} 条 WARN 需人工确认"
else
  if [ "$ORIGINAL" = 1 ] && grep -q '没东西可查' /tmp/av-au-c.log; then
    skip "edit 原素材无新增旁白或平台文案可供词表扫描；语义仍须人工审"
  else
    bad "合规有 BLOCK —— 必须改完才能发"; grep 'BLOCK \[' /tmp/av-au-c.log | sed 's/^/    /'
  fi
fi

# ---------------------------------------------------------------- ③ 配音
sec "③ 配音"
if [ "$ORIGINAL" = 1 ]; then
  skip "使用原素材内嵌音轨；无新增 TTS，不检查 audio/*.mp3"
elif [ -d "$PROJECT/audio" ] && [ -f "$PROJECT/clips.json" ]; then
  verify_cmd=("$HERE/verify-audio.sh" "$PROJECT/audio" "$PROJECT/clips.json")
  [ "$FIXTURE" = 0 ] && [ "$ORIGINAL" = 0 ] && verify_cmd+=(--require-fingerprint)
  if "${verify_cmd[@]}" >/tmp/av-au-a.log 2>&1; then
    ok "$(grep -m1 '配音总时长' /tmp/av-au-a.log | sed 's/^ *//')"
  else bad "配音有问题"; grep '✗' /tmp/av-au-a.log | sed 's/^/    /'; fi
  if [ -f "$PROJECT/audio/.placeholder" ]; then
    if [ "$FIXTURE" = 1 ]; then
      warn "合成 fixture 使用占位配音，不能作为真实内容交付"
    else
      bad "audio/ 里仍是占位配音 —— 真实工程禁止交付，必须用 gen-voice.mjs 成功重配"
    fi
  fi
else
  [ "$FIXTURE" = 1 ] && skip "fixture 还没配音（audio/ 为空）" || bad "缺 audio/ 或 clips.json，真实交付无法核对配音"
fi

# ---------------------------------------------------------------- ③b 样式构建
sec "③b 视觉模板构建"
if [ "$ORIGINAL" = 1 ]; then
  skip "edit 原素材不经过视觉模板构建"
elif "$PY" - "$PROJECT" "$FIXTURE" "$GAP" >/tmp/av-au-style.log 2>&1 <<'PYEOF'
import glob, hashlib, json, os, subprocess, sys
P, fixture, gap = sys.argv[1], sys.argv[2] == '1', float(sys.argv[3])
def sha(path): return hashlib.sha256(open(path, 'rb').read()).hexdigest()
def duration(path):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
        '-of', 'default=noprint_wrappers=1:nokey=1', path], text=True).strip())
errors = []
clips_path = os.path.join(P, 'clips.json')
raw_clips = open(clips_path, 'rb').read() if os.path.isfile(clips_path) else b''
clips_hash = hashlib.sha256(raw_clips).hexdigest() if raw_clips else ''
for build_path in sorted(glob.glob(os.path.join(P, 'html/styles/*/style-build.json'))):
    folder = os.path.dirname(build_path)
    try:
        build = json.load(open(build_path, encoding='utf-8'))
        if build.get('clips_sha256') != clips_hash: errors.append(f'{folder}: clips 已变化')
        if build.get('config_sha256') != sha(os.path.join(folder, 'config.js')): errors.append(f'{folder}: config.js 已变化')
        if build.get('template_sha256') != sha(os.path.join(folder, 'index.html')): errors.append(f'{folder}: 模板源码已变化')
        if build.get('gap') != gap: errors.append(f'{folder}: GAP 不一致')
        for clip in json.loads(raw_clips):
            audio = os.path.join(P, 'audio', clip['name'] + '.mp3')
            if build.get('audio', {}).get(clip['name']) != sha(audio): errors.append(f'{folder}: {clip["name"]} 音频已变化')
        master = build.get('visual_master')
        if not fixture and not master:
            errors.append(f'{folder}: 尚未生成无声视觉母版')
        elif master:
            video = os.path.join(P, master)
            if build.get('visual_sha256') != sha(video): errors.append(f'{folder}: 视觉母版已替换')
            if abs(duration(video) - float(build.get('visual_duration', -1))) > 0.05:
                errors.append(f'{folder}: 视觉母版时长与交付记录不一致')
            if abs(duration(video) - float(build.get('duration', -1))) > 0.05:
                errors.append(f'{folder}: 视觉母版时长与音频时间轴不一致')
        shots_name = build.get('shots_tsv')
        if shots_name:
            shots_path = os.path.join(P, shots_name)
            rows = [line.split('\t') for line in open(shots_path, encoding='utf-8').read().splitlines() if line.strip()]
            if len(rows) != len(build.get('scenes', [])): errors.append(f'{folder}: shots.tsv 场景数不一致')
            for row, scene in zip(rows, build.get('scenes', [])):
                if len(row) < 4 or row[0] != scene['name'] or row[1] != 'full' or row[2] != master \
                        or abs(float(row[3]) - scene['start']) > 0.001:
                    errors.append(f'{folder}: shots.tsv 与视觉母版时间轴不一致')
        subtitle_path = os.path.join(P, 'subs/manifest.json')
        if os.path.isfile(subtitle_path):
            subtitle = json.load(open(subtitle_path, encoding='utf-8'))
            if subtitle.get('y') != build.get('caption_y'):
                errors.append(f'{folder}: 字幕基线与 caption_y 不一致')
    except (OSError, ValueError, KeyError, json.JSONDecodeError) as exc:
        errors.append(f'{build_path}: {exc}')
if errors:
    print('\n'.join('  ✗ ' + error for error in errors))
    raise SystemExit(1)
if not glob.glob(os.path.join(P, 'html/styles/*/index.html')):
    print('  ○ 未使用 visual-styles 模板')
elif not glob.glob(os.path.join(P, 'html/styles/*/style-build.json')):
    if not fixture:
        print('  ✗ 使用 visual-styles 模板但缺 style-build.json；先运行 build-style-config.js')
        raise SystemExit(1)
else:
    print('  ✓ 样式配置、源码、音频与视觉母版指纹一致')
PYEOF
  then ok "视觉模板构建记录有效"
  else bad "视觉模板构建记录失效"; sed -n '1,15p' /tmp/av-au-style.log | sed 's/^/    /'; fi

# ---------------------------------------------------------------- ④⑤ 分镜 + 画面构成
sec "④ 分镜覆盖 / ⑤ 画面构成"
if [ -f "$PROJECT/shots.tsv" ] && [ -f "$PROJECT/clips.json" ]; then
  "$PY" - "$PROJECT" "$GAP" <<'PYEOF' >/tmp/av-au-sh.log 2>&1
import json, os, subprocess, sys
P, GAP = sys.argv[1], float(sys.argv[2])
clips = json.load(open(os.path.join(P, 'clips.json'), encoding='utf-8'))
shots = {}
for line in open(os.path.join(P, 'shots.tsv'), encoding='utf-8'):
    f = line.rstrip('\n').split('\t')
    if len(f) >= 3 and f[0]:
        shots[f[0]] = (f[1], f[2], float(f[3]) if len(f) > 3 and f[3] else 0.0)

def dur(p):
    try:
        return float(subprocess.check_output(
            ['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
             '-of', 'csv=p=0', p]).decode().strip())
    except Exception:
        return None

# 素材来源约定：html/ = 卡片，footage/ext = 真实切片，footage/rec 或 recordings = 产品录屏
def bucket(path, kind):
    p = path.replace('\\', '/')
    if kind == 'card' or '/beats/' in p or p.startswith('html/'): return '卡片'
    if '/ext/' in p: return '真实切片'
    if '/rec/' in p or 'recording' in p: return '产品录屏'
    return '其它'

errs, warns, totals, total = [], [], {}, 0.0
for c in clips:
    name = c['name']
    a = os.path.join(P, 'audio', f'{name}.mp3')
    beat = (dur(a) or 0) + GAP if os.path.exists(a) else None
    if name not in shots:
        errs.append(f'{name}: shots.tsv 里没有这一拍'); continue
    kind, src, ss = shots[name]
    sp = src if os.path.isabs(src) else os.path.join(P, src)
    if not os.path.exists(sp):
        errs.append(f'{name}: 素材不存在 {src}'); continue
    if beat is not None:
        sd = dur(sp)
        if sd is not None and sd - ss < beat - 0.05:
            errs.append(f'{name}: 素材从 {ss}s 起只剩 {sd-ss:.2f}s，这一拍要 {beat:.2f}s')
        b = bucket(src, kind)
        totals[b] = totals.get(b, 0.0) + beat
        total += beat
extra = [c for c in shots if c not in {x['name'] for x in clips}]
if extra: warns.append('shots.tsv 有多余的行: ' + ', '.join(extra))

for e in errs: print('ERR ' + e)
for w in warns: print('WARN ' + w)
if total > 0:
    parts = ' / '.join(f'{k} {v/total*100:.0f}%' for k, v in
                       sorted(totals.items(), key=lambda x: -x[1]))
    print(f'MIX {total:.1f}s  {parts}')
    card = totals.get('卡片', 0) / total
    prod = totals.get('产品录屏', 0) / total
    if card > 0.6: print(f'WARN 卡片占 {card*100:.0f}% —— 「整片都是卡」被明确否过，换真实素材')
    if prod and prod < 0.5: print(f'WARN 产品录屏占 {prod*100:.0f}% —— 产品片要求 ≥50%')
sys.exit(1 if errs else 0)
PYEOF
  rc=$?
  grep '^MIX ' /tmp/av-au-sh.log | sed 's/^MIX /  画面构成: /'
  while IFS= read -r l; do bad "${l#ERR }"; done < <(grep '^ERR ' /tmp/av-au-sh.log)
  while IFS= read -r l; do warn "${l#WARN }"; done < <(grep '^WARN ' /tmp/av-au-sh.log)
  [ "$rc" = 0 ] && ok "每一拍都有素材，且素材够长"
else skip "还没有 shots.tsv"; fi

# ---------------------------------------------------------------- ⑤b 清晰度
sec "⑤b 清晰度（源分辨率 → 放大倍数）"
if [ -f "$PROJECT/shots.tsv" ]; then
  blur=0
  while IFS=$'\t' read -r clip kind src ss extra; do
    [ -n "$clip" ] || continue
    case "$src" in /*) sp="$src";; *) sp="$PROJECT/$src";; esac
    [ -f "$sp" ] || continue
    sw="$("$FP" -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$sp" 2>/dev/null | head -1)"
    [ -n "$sw" ] || continue
    up="$(awk -v s="$sw" -v w="$W" 'BEGIN{printf "%.2f", w/s}')"
    if awk -v u="$up" 'BEGIN{exit !(u>2.0)}'; then
      bad "${clip}: 源宽 ${sw}px → 放大 ${up}× —— 太糊，换高分辨率源或重录"; blur=1
    elif awk -v u="$up" 'BEGIN{exit !(u>1.3)}'; then
      warn "${clip}: 源宽 ${sw}px → 放大 ${up}× —— 偏糊，能换源就换"
    fi
  done < "$PROJECT/shots.tsv"
  [ "$blur" = 0 ] && ok "没有超过 2× 的升采样"
  echo "  录制分辨率倒推：要在 ${W} 宽上做 1.5× 特写，源至少要 $(( W * 3 / 2 )) 宽"
else skip "还没有 shots.tsv"; fi

# ---------------------------------------------------------------- ⑥ 字幕
sec "⑥ 字幕"
MAN="$PROJECT/subs/manifest.tsv"
if [ -f "$MAN" ] && [ -f "$PROJECT/subs/manifest.json" ]; then
  if "$PY" - "$PROJECT" "$VISIBLE" "$GAP" >/tmp/av-au-sub.log 2>&1 <<'PYEOF'
import hashlib, json, os, re, sys
P, visible, gap = sys.argv[1], set(x for x in sys.argv[2].split(',') if x), float(sys.argv[3])
clips_path = os.path.join(P, 'clips.json')
raw_clips = open(clips_path, 'rb').read()
clips = json.loads(raw_clips)
meta = json.load(open(os.path.join(P, 'subs/manifest.json'), encoding='utf-8'))
if not isinstance(meta, dict):
    print('  ✗ manifest.json 不是 v2 对象；重跑 gen-subs.py')
    raise SystemExit(1)
events = meta.get('events', [])
skipped = set(meta.get('skipped', [])) if isinstance(meta, dict) else set()
by_clip = {}
for event in events:
    by_clip.setdefault(event.get('clip'), []).append(event)
errors = []
if not isinstance(meta, dict) or meta.get('version') != 2:
    errors.append('manifest.json 不是 v2；重跑 gen-subs.py 绑定 clips、音频、GAP 和 TSV')
if meta.get('clips_sha256') != hashlib.sha256(raw_clips).hexdigest():
    errors.append('clips.json 已变化或换序；字幕 manifest 过期')
if meta.get('gap') != gap:
    errors.append(f"字幕 GAP {meta.get('gap')} 与审计 GAP {gap} 不一致")
audio_meta = meta.get('audio', {}) if isinstance(meta, dict) else {}
for c in clips:
    name = c['name']
    path = os.path.join(P, 'audio', name + '.mp3')
    try:
        actual = hashlib.sha256(open(path, 'rb').read()).hexdigest()
    except OSError:
        errors.append(f'{name}: 找不到字幕时间轴对应的音频')
        continue
    if audio_meta.get(name) != actual:
        errors.append(f'{name}: 音频已变化；字幕时间轴过期')
clip_names = {c['name'] for c in clips}
for name in sorted(visible - clip_names):
    errors.append(f'{name}: --visible-text 指定的 clip 不存在')
for name in sorted(skipped - clip_names):
    errors.append(f'{name}: manifest.skipped 指定的 clip 不存在')
normalize = lambda s: re.sub(r'[^\w]+', '', s, flags=re.UNICODE)
for c in clips:
    name = c['name']
    rows = by_clip.get(name, [])
    if not rows:
        if name in visible and name in skipped:
            continue
        errors.append(f'{name}: 没有字幕记录，且不在有效 visible-text/skipped 名单中')
        continue
    if name in skipped:
        errors.append(f'{name}: manifest.skipped 与现有字幕记录冲突')
    expected = normalize(c['text'])
    actual = normalize(''.join(str(row.get('text', '')) for row in rows))
    if actual != expected:
        errors.append(f'{name}: 字幕文本与当前 text 不一致；重跑 gen-subs.py')
    for row in rows:
        if not isinstance(row.get('start'), (int, float)) or not isinstance(row.get('end'), (int, float)) \
                or row['start'] < 0 or row['end'] <= row['start']:
            errors.append(f'{name}: 字幕时间窗无效')
            break
for name in sorted(set(by_clip) - clip_names):
    errors.append(f'{name}: 字幕里出现 clips.json 不存在的分段')
for name in sorted(skipped - visible):
    errors.append(f'{name}: gen-subs 使用了 --skip，但审计未声明 --visible-text')
# burn-subs.sh 实际只读 TSV；逐行核对它与我们验证过的 JSON 完全一致。
tsv_path = os.path.join(P, 'subs/manifest.tsv')
try:
    lines = [line for line in open(tsv_path, encoding='utf-8').read().splitlines() if line.strip()]
except OSError as exc:
    lines = []
    errors.append(f'无法读取 manifest.tsv：{exc}')
if len(lines) != len(events):
    errors.append(f'manifest.tsv 有 {len(lines)} 行，manifest.json 有 {len(events)} 行')
for i, (line, event) in enumerate(zip(lines, events), 1):
    fields = line.split('\t')
    if len(fields) != 3:
        errors.append(f'TSV 第 {i} 行不是 png/start/end 三列')
        continue
    png, start, end = fields
    if png != event.get('png') or start != f"{event.get('start', -1):.3f}" or end != f"{event.get('end', -1):.3f}":
        errors.append(f'TSV 第 {i} 行与 manifest.json 不一致')
    png_path = png if os.path.isabs(png) else os.path.join(P, png)
    if not os.path.isfile(png_path):
        errors.append(f'TSV 第 {i} 行的字幕图片不存在：{png}')
if errors:
    print('\n'.join('  ✗ ' + e for e in errors))
    raise SystemExit(1)
print(f'  ✓ clips、音频、GAP、JSON 与 TSV 一致；{len(events)} 行字幕完整，{len(visible)} 个 visible-text 拍交人工复核')
PYEOF
  then ok "字幕文本逐段完整；--visible-text 拍须人工确认完整文字全程可见"
  else bad "字幕完整性检查失败"; sed -n '1,12p' /tmp/av-au-sub.log | sed 's/^/    /'; fi
elif [ "$ORIGINAL" = 1 ]; then
  skip "edit 原素材原声：字幕若已内嵌由原素材负责"
elif [ "$FIXTURE" = 1 ] && [ -f "$MAN" ]; then
  warn "旧 fixture 只有 manifest.tsv；重跑 gen-subs.py 生成 manifest.json 后才能逐段核对"
elif [ "$FIXTURE" = 1 ]; then
  skip "fixture 还没生成字幕"
else
  bad "缺 subs/manifest.tsv 或 manifest.json —— 重跑 gen-subs.py，不能只凭估算行数放行"
fi

# ---------------------------------------------------------------- ⑦ 成片
sec "⑦ 成片"
if [ -n "$VIDEO" ] && [ -f "$VIDEO" ]; then
  tmin="${TARGET%-*}"; tmax="${TARGET#*-}"
  if "$HERE/verify-output.sh" "$VIDEO" --expect-w "$W" --expect-h "$H" --fps "$FPS" \
        --min-dur "$tmin" --max-dur "$tmax" >/tmp/av-au-v.log 2>&1; then
    ok "$(sed -n '2p' /tmp/av-au-v.log | sed 's/^ *//')"
  else bad "成片不合格"; grep '✗' /tmp/av-au-v.log | sed 's/^/    /'; fi
  # 交付文件必须对应实际烧录记录，不能拿旧 MP4 配一份新 sidecar。
  if [ "$ORIGINAL" = 1 ]; then
    skip "edit 原素材以原始视频和音频为准，不要求 burn 交付指纹"
  elif [ -f "$VIDEO.delivery.json" ]; then
    if "$PY" - "$PROJECT" "$VIDEO" >/tmp/av-au-delivery.log 2>&1 <<'PYEOF'
import hashlib, json, os, subprocess, sys
P, video = sys.argv[1], sys.argv[2]
def sha(path): return hashlib.sha256(open(path, 'rb').read()).hexdigest()
delivery_path = video + '.delivery.json'
delivery = json.load(open(delivery_path, encoding='utf-8'))
errors = []
if delivery.get('output_sha256') != sha(video): errors.append('MP4 已被替换，与 delivery.json 输出哈希不一致')
if os.path.basename(delivery.get('output', '')) != os.path.basename(video): errors.append('delivery.json 对应的文件名不同')
for label, expected in delivery.get('manifests', {}).items():
    path = os.path.join(P, label)
    if not os.path.isfile(path) or sha(path) != expected: errors.append(f'实际烧录清单已变化：{label}')
source_video = delivery.get('source_video')
if source_video:
    source_path = source_video.get('path', '')
    if not os.path.isabs(source_path): source_path = os.path.join(P, source_path)
    if not os.path.isfile(source_path) or sha(source_path) != source_video.get('sha256'):
        errors.append('源视频与交付记录不一致')
if delivery.get('clips_sha256') and delivery['clips_sha256'] != sha(os.path.join(P, 'clips.json')):
    errors.append('clips.json 与交付记录不一致')
for name, expected in delivery.get('audio', {}).items():
    path = os.path.join(P, 'audio', name + '.mp3')
    if not os.path.isfile(path) or sha(path) != expected: errors.append(f'{name}: 音频与交付记录不一致')
if delivery.get('subtitle_manifest_sha256'):
    if delivery['subtitle_manifest_sha256'] != sha(os.path.join(P, 'subs/manifest.json')):
        errors.append('subs/manifest.json 与交付记录不一致')
for label, expected in delivery.get('style_builds', {}).items():
    path = os.path.join(P, label)
    if not os.path.isfile(path) or sha(path) != expected: errors.append(f'样式构建记录已变化：{label}')
probe = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries',
    'stream=nb_frames:format=duration', '-of', 'json', video], text=True))
actual = float(probe['format']['duration'])
expected = delivery.get('expected_duration')
if expected is not None and abs(actual - float(expected)) > 0.05:
    errors.append(f'成片时长 {actual:.3f}s 与预期 {float(expected):.3f}s 不一致')
if delivery.get('expected_frames') and probe.get('streams'):
    frames = probe['streams'][0].get('nb_frames')
    if frames and abs(int(frames) - int(delivery['expected_frames'])) > 1:
        errors.append(f'成片帧数 {frames} 与预期 {delivery["expected_frames"]} 不一致')
if abs(actual - float(delivery.get('duration', -1))) > 0.05:
    errors.append('成片时长与 delivery.json 自身记录不一致')
if errors:
    print('\n'.join('  ✗ ' + error for error in errors))
    raise SystemExit(1)
print('  ✓ 输出文件、字幕清单、clips、音频与样式构建记录一致')
PYEOF
    then ok "交付文件与烧录记录一致"
    else bad "交付文件与烧录记录不一致"; sed -n '1,15p' /tmp/av-au-delivery.log | sed 's/^/    /'; fi
  elif [ "$FIXTURE" = 1 ]; then
    skip "合成 fixture 不要求 burn 交付指纹"
  else
    bad "缺 ${VIDEO}.delivery.json；重新运行 burn-subs.sh 绑定实际输出与字幕清单"
  fi
  # 「后半段没声音」这类问题肉眼看不出来（画面照常走），必须机器查
  nsil=$(ffmpeg -hide_banner -nostats -i "$VIDEO" -af silencedetect=noise=-45dB:d=1.5 -f null - 2>&1 \
         | grep -c silence_start || true)
  if [ "${nsil:-0}" -gt 0 ]; then
    bad "有 ${nsil} 段 ≥1.5s 的静音 —— 检查是不是某几拍配音缺失或 -shortest 把音轨截了"
    ffmpeg -hide_banner -nostats -i "$VIDEO" -af silencedetect=noise=-45dB:d=1.5 -f null - 2>&1 \
      | grep silence_start | head -5 | sed 's/^/    /'
  else ok "全程无长静音段"; fi
  tailv=$(ffmpeg -hide_banner -nostats -sseof -5 -i "$VIDEO" -af volumedetect -f null - 2>&1 \
          | awk -F': ' '/mean_volume/{print $2}' | awk '{print $1}')
  if [ -n "$tailv" ]; then
    awk -v v="$tailv" 'BEGIN{exit !(v < -45)}' \
      && bad "末 5 秒基本无声（${tailv}dB）—— 收尾那句配音没进片子" \
      || ok "末 5 秒有声（${tailv}dB）"
  fi
else skip "没给 --video，跳过成片检查"; fi

# ---------------------------------------------------------------- ⑧ 交付
sec "⑧ 交付"
if [ -n "$VIDEO" ] && [ -f "$VIDEO" ]; then
  base="$(basename "$VIDEO")"; name="${base%.*}"
  case "$name" in
    *final*|*output*|*video*|*test*) warn "文件名 '$base' 太通用 —— 同名文件会被前端缓存，对方永远看到第一版";;
  esac
  echo "$name" | grep -qE 'v[0-9]+' && ok "文件名带版本号：$base" || warn "文件名里没有版本号（建议 -v3）"
  d="$(dirname "$VIDEO")"
  for f in cover.png caption.txt; do
    [ -f "$d/$f" ] || warn "同目录没有 ${f}（这里只提示封面／文案；故事板和 zip 由交付流程另验）"
  done
else skip "没给 --video"; fi

# ---------------------------------------------------------------- 人工清单
sec "只有人能判的（机器一条都查不了）"
cat <<'EOF'
  [ ] 原创或新增旁白的 script.md 与 clips.json 已获批准；edit 原声例外确无新增 TTS
  [ ] 配音够不够有情绪 —— agent 听不到成品音
  [ ] 灵体/主视觉用的是不是「唤醒态」，不是休眠态
  [ ] 每段台词的画面「说什么显什么」，没有说 A 显 B 或原地循环
  [ ] 素材主题精准匹配（讲现代财运别用古钱币）
  [ ] 数字全是真跑出来的，没有编的
  [ ] 音色配题材（严肃用男主播，别用营销号女声）
  [ ] 封面标题简单直白、一个主旨最多两行，且与正文一致
  [ ] logo + AuraMate 灵伴贯穿全片，最后一帧仍在
  [ ] 框定话术在前 15 秒内出现，或由全片常驻角标承担；只在片尾不算
  [ ] --visible-text 的每一拍，当前完整 text 在整个口播区间都已清晰可见；否则不得 --skip
  [ ] 这条能不能火 —— 创意判断，只能人拍板
EOF

# ----------------------------------------------------------------
printf '\n'
if [ "$hard" = 0 ] && { [ "$soft" = 0 ] || [ "$STRICT" = 0 ]; }; then
  echo "AUDIT PASS（机器项全过，提示 ${soft} 条）"
  echo "→ 机器项过了不等于能发。上面那张人工清单必须真的过一遍。"
  exit 0
else
  [ "$hard" = 1 ] && echo "AUDIT FAIL —— 有硬失败，改完再跑" || echo "AUDIT FAIL（--strict：${soft} 条提示也算失败）"
  exit 1
fi
