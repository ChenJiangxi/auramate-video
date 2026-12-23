#!/usr/bin/env python3
"""gen-subs.py — 从 clips.json + 配音时长生成字幕 PNG 序列 + manifest.tsv。

为什么是 PNG 不是 ASS：很多 Homebrew ffmpeg 构建**不带 libass**（`ffmpeg -filters | grep ass`
返回空），`subtitles=`/`ass=` 滤镜直接报 "No such filter"。PNG overlay 路线零依赖、
所见即所得，代价是每行一张图 + 一条 overlay 链。想用 ASS 见 --emit-ass。

时间轴规则（必须和 build-vertical.sh 用同一个 GAP，否则整体漂移）：
    第 i 句起点 = Σ(前面每句配音时长 + GAP)
    句内按标点切子句，每个子句分到的时间 ∝ 它的字数

用法:
    /usr/bin/python3 lib/gen-subs.py --project <dir>
        [--y 1400] [--font-size 60] [--font "/System/Library/Fonts/STHeiti Medium.ttc"]
        [--gap 0.25] [--max-chars 15] [--skip c02,c03] [--w 1080] [--h 1920]
        [--emit-ass]

注意 macOS 上要用 **/usr/bin/python3**（系统 python 带 Pillow），
homebrew 的 python3 通常没装 PIL。
"""
import argparse, hashlib, json, os, re, subprocess, sys
from timeline import build_timeline

AP = argparse.ArgumentParser()
AP.add_argument('--project', required=True)
AP.add_argument('--audio-dir', default=None, help='默认 <project>/audio')
AP.add_argument('--out', default=None, help='默认 <project>/subs')
AP.add_argument('--w', type=int, default=1080)
AP.add_argument('--h', type=int, default=1920)
AP.add_argument('--y', type=int, default=1400, help='字幕基线 Y。竖版下三分之一 ≈1400，别贴底')
AP.add_argument('--font-size', type=int, default=60)
AP.add_argument('--font', default=None,
                help='字体文件。不给就自动找本机的中文字体（见 lib/_fonts.py）')
AP.add_argument('--font-index', type=int, default=0)
AP.add_argument('--gap', type=float, default=0.25)
AP.add_argument('--max-chars', type=int, default=0,
                help='一行最多几个字。默认 0 = 不按字数、按**渲染像素宽度**断行（中英混排时字数不代表宽度）')
AP.add_argument('--max-width', type=float, default=0.86,
                help='一行最多占画幅宽度的比例，默认 0.86（1080 → 929px）')
AP.add_argument('--min-chars-line', type=int, default=5,
                help='比这个短的行算碎句，会尝试并进相邻行')
AP.add_argument('--no-merge', action='store_true',
                help='不合并短子句 —— 每个标点就是一次断行；按首句节奏与可读性选择，不是所有片子的默认值')
AP.add_argument('--skip', default='', help='仅当这些 clip 的完整 text 全程可见才不叠字幕；audit 须传同一 --visible-text 名单')
AP.add_argument('--stroke', type=int, default=7, help='黑描边宽度，竖版 60px 字用 7 刚好')
AP.add_argument('--ffprobe', default='ffprobe')
AP.add_argument('--emit-ass', action='store_true', help='额外产出 subs.ass（需要 ffmpeg 带 libass 才能烧）')
A = AP.parse_args()

P = os.path.abspath(A.project)
AUD = A.audio_dir or os.path.join(P, 'audio')
OUT = A.out or os.path.join(P, 'subs')
os.makedirs(OUT, exist_ok=True)
SKIP = {s.strip() for s in A.skip.split(',') if s.strip()}

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    sys.exit('缺 Pillow。macOS 上用 /usr/bin/python3 跑这个脚本（系统 python 自带 Pillow）；'
             '或 pip install Pillow')

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _fonts import find_font                       # noqa: E402

FONT_PATH = find_font('sans', A.font)
try:
    FONT = ImageFont.truetype(FONT_PATH, A.font_size, index=A.font_index)
except OSError:
    sys.exit(f'字体打不开: {FONT_PATH}')


def dur(path):
    return float(subprocess.check_output(
        [A.ffprobe, '-v', 'error', '-show_entries', 'format=duration',
         '-of', 'csv=p=0', path]).decode().strip())


LIMIT_PX = A.w * A.max_width


def _w(t):
    """这段文字渲染出来多宽（像素）。中英混排时字数完全不代表宽度 ——
    「而 auramate」10 个字符只有 6 个汉字宽，按字数断行会把它单独扔成一行。"""
    try:
        return FONT.getlength(t)
    except AttributeError:                      # 老 Pillow
        return FONT.getsize(t)[0]


def _fits(t):
    return (len(t) <= A.max_chars) if A.max_chars else (_w(t) <= LIMIT_PX)


def split_lines(text, limit=None):
    """按标点切子句再合并成行。

    两个关键点（都是踩出来的）：
    1. **切分要保留标点**。早先用 re.split(r'[，。！？、；：]') 把分隔符吃掉了，
       结果「排盘差了一整天，等于把这个人，算成了另一个人。」合并成
       「排盘差了一整天等于把这个人」—— 一串没有停顿的字，读者断不开句。
       现在用 lookbehind 切分，标点留在行内，只把**行尾**标点去掉（屏幕上不需要）。
    2. **按渲染宽度断行，不按字数**。见 _w()。
    """
    text = text.replace('——', '，').replace('—', '，')
    parts = [p for p in re.split(r'(?<=[，。！？、；：])', text) if p.strip()]
    if not parts:
        return ['']
    if A.no_merge:
        return [p.rstrip('，。！？、；：').strip() for p in parts]

    merged = []
    for p in parts:
        if merged and _fits(merged[-1] + p):
            merged[-1] += p
        else:
            merged.append(p)

    # 碎句回收：太短的行并进相邻行（宽度还够的话），免得出现孤零零一行
    i = 0
    while i < len(merged):
        cur = merged[i].rstrip('，。！？、；：').strip()
        if len(cur) < A.min_chars_line and len(merged) > 1:
            if i + 1 < len(merged) and _fits(merged[i] + merged[i + 1]):
                merged[i] = merged[i] + merged[i + 1]
                del merged[i + 1]
                continue
            if i > 0 and _fits(merged[i - 1] + merged[i]):
                merged[i - 1] = merged[i - 1] + merged[i]
                del merged[i]
                continue
        i += 1

    return [m.rstrip('，。！？、；：').strip() for m in merged] or ['']


def render(text, fn):
    img = Image.new('RGBA', (A.w, A.h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.text((A.w // 2, A.y), text, font=FONT,
           fill=(245, 241, 233, 255), stroke_width=A.stroke,
           stroke_fill=(0, 0, 0, 235), anchor='mm')
    img.save(fn)


clips_path = os.path.join(P, 'clips.json')
raw_clips = open(clips_path, 'rb').read()
clips = json.loads(raw_clips)
clips_sha256 = hashlib.sha256(raw_clips).hexdigest()
timeline_data = build_timeline(clips_path, AUD, A.gap, 30)
timings = {scene['name']: scene for scene in timeline_data['scenes']}
man_path = os.path.join(OUT, 'manifest.tsv')
man = open(man_path, 'w')
events = []          # for --emit-ass
records = []         # manifest.json：audit 逐 clip 核对完整文本，不靠估算行数
idx = 0

for c in clips:
    name = c['name']
    timing = timings[name]
    if name in SKIP:
        continue
    lines = split_lines(c['text'])
    tot = sum(len(l) for l in lines) or 1
    D = timing['speechDuration']
    s = timing['speechStart']
    for i, l in enumerate(lines):
        seg = D * len(l) / tot
        if _w(l) > LIMIT_PX:
            print(f'  ⚠ {name} 第{i+1}行超宽 {_w(l):.0f}px > {LIMIT_PX:.0f}px：{l}')
        end = timing['speechEnd'] if i == len(lines) - 1 else s + seg
        fn = os.path.join(OUT, f's{idx:03d}.png')
        render(l, fn)
        man.write(f'{fn}\t{s:.3f}\t{end:.3f}\n')
        events.append((s, end, l))
        records.append({'clip': name, 'text': l, 'start': round(s, 3), 'end': round(end, 3), 'png': fn})
        s += seg
        idx += 1

man.close()
with open(os.path.join(OUT, 'manifest.json'), 'w', encoding='utf-8') as f:
    json.dump({
        'version': 2,
        'clips_sha256': clips_sha256,
        'gap': A.gap,
        'fps': timeline_data['fps'],
        'frames': timeline_data['frames'],
        'duration': timeline_data['duration'],
        'y': A.y,
        'audio': timeline_data['audio'],
        'skipped': sorted(SKIP),
        'events': records,
    }, f, ensure_ascii=False, indent=2)
print(f'rendered {idx} sub lines -> {man_path}  (末尾 {timeline_data["duration"]:.2f}s)')

if A.emit_ass:
    def ts(t):
        h = int(t // 3600); m = int((t % 3600) // 60); sec = t % 60
        return f'{h}:{m:02d}:{sec:05.2f}'
    # PlayResX/Y 必须写，否则 libass 默认 PlayResY=288，字号被隐式缩到看不见
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {A.w}
PlayResY: {A.h}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,PingFang SC,{A.font_size - 2},&H00FFFFFF,&H000000FF,&H00000000,&H90000000,-1,0,0,0,100,100,0.5,0,1,3.5,1.5,2,100,100,{A.h - A.y},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    body = '\n'.join(f'Dialogue: 0,{ts(a)},{ts(b)},Default,,0,0,0,,{t}' for a, b, t in events)
    ass_path = os.path.join(OUT, 'subs.ass')
    open(ass_path, 'w').write(header + body + '\n')
    print(f'ass ok -> {ass_path}')
