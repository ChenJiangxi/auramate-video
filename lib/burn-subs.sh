#!/usr/bin/env bash
# burn-subs.sh — 把 gen-subs.py / gen-callouts.py 产出的 PNG 序列按时间窗 overlay 到成片上
# （保留原音轨）。不需要 libass。
#
# 用法: burn-subs.sh <in.mp4> <out.mp4> [--project <工程目录>] [--manifest subs/manifest.tsv] [--crf 19]
#
# --manifest 可以给**多次**，一次压多层、只编码一遍：
#   burn-subs.sh in.mp4 out.mp4 --manifest subs/manifest.tsv --manifest callouts/manifest.tsv
# 顺序 = 图层顺序，后给的画在上面。字幕在底、标注在中上，两层不打架。
set -euo pipefail
FF=${FF:-ffmpeg}; FP=${FP:-ffprobe}
IN="${1:-}"; OUT="${2:-}"; shift 2 2>/dev/null || true
[ -f "${IN:-}" ] && [ -n "${OUT:-}" ] || { echo "用法: burn-subs.sh <in.mp4> <out.mp4> [--manifest ...]" >&2; exit 2; }
MANS=(); CRF=19; PROJ=""
while [ $# -gt 0 ]; do
  case "$1" in
    --manifest) MANS+=("$2"); shift 2;;
    --project) PROJ="$2"; shift 2;;
    --crf) CRF="$2"; shift 2;;
    *) echo "unknown arg: $1" >&2; exit 2;;
  esac
done
[ ${#MANS[@]} -gt 0 ] || MANS=("$(dirname "$IN")/subs/manifest.tsv")
for m in "${MANS[@]}"; do
  [ -f "$m" ] || { echo "manifest 不存在: ${m}（先跑 lib/gen-subs.py 或 lib/gen-callouts.py）" >&2; exit 2; }
done

V="fps=30,setsar=1,format=yuv420p"
inputs=(-i "$IN"); fc=""; prev="0:v"; i=1
for m in "${MANS[@]}"; do
  while IFS=$'\t' read -r png s e; do
    [ -n "${png:-}" ] || continue
    [ -f "$png" ] || { echo "叠加图不存在: $png" >&2; exit 3; }
    inputs+=(-i "$png")
    fc+="[$prev][$i:v]overlay=0:0:enable='between(t,$s,$e)'[v$i];"
    prev="v$i"; i=$((i+1))
  done < "$m"
done
[ "$i" -gt 1 ] || { echo "manifest 是空的" >&2; exit 3; }
fc+="[$prev]$V[vout]"

# 有音轨就带上，没有就只出视频（-map 0:a? 里的 ? = optional）
"$FF" -nostdin -y -v error "${inputs[@]}" -filter_complex "$fc" \
  -map "[vout]" -map 0:a? -c:v libx264 -crf "$CRF" -pix_fmt yuv420p -c:a copy \
  -movflags +faststart "$OUT"

# 绑定实际输出与本次烧录输入，供 audit-video.sh 拒绝旧片和错字幕版本。
/usr/bin/env python3 - "$IN" "$OUT" "$PROJ" "${MANS[@]}" <<'PY'
import hashlib, json, os, subprocess, sys
source, output, explicit_project = sys.argv[1:4]
manifest_args = sys.argv[4:]
output_dir = os.path.dirname(os.path.abspath(output))
source_dir = os.path.dirname(os.path.abspath(source))
candidates = [source_dir, output_dir, os.path.dirname(output_dir), os.path.abspath(os.getcwd())]
if explicit_project:
    project = os.path.abspath(explicit_project)
    if not os.path.isdir(project):
        raise SystemExit(f'工程目录不存在: {project}')
else:
    project = next((candidate for candidate in candidates
                    if os.path.isfile(os.path.join(candidate, 'clips.json'))
                    or os.path.isdir(os.path.join(candidate, 'subs'))), None)
    if project is None:
        raise SystemExit('无法从输入/输出路径确定工程目录；请显式传 --project <工程目录>')
def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()
def rel(path):
    try:
        return os.path.relpath(os.path.abspath(path), project)
    except ValueError:
        return os.path.abspath(path)
def probe(path):
    return float(subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_entries', 'format=duration',
        '-of', 'default=noprint_wrappers=1:nokey=1', path], text=True).strip())
result = {
    'version': 1,
    'output': rel(output),
    'output_sha256': sha(output),
    'duration': probe(output),
    'source_video': {'path': rel(source), 'sha256': sha(source)},
    'manifests': {rel(path): sha(path) for path in manifest_args},
}
clips_path = os.path.join(project, 'clips.json')
if os.path.isfile(clips_path):
    clips = json.load(open(clips_path, encoding='utf-8'))
    result['clips_sha256'] = sha(clips_path)
    result['audio'] = {}
    for clip in clips:
        audio = os.path.join(project, 'audio', clip['name'] + '.mp3')
        if os.path.isfile(audio):
            result['audio'][clip['name']] = sha(audio)
subtitle_json = os.path.join(project, 'subs/manifest.json')
if os.path.isfile(subtitle_json):
    result['subtitle_manifest_sha256'] = sha(subtitle_json)
    subtitle = json.load(open(subtitle_json, encoding='utf-8'))
    result['expected_duration'] = subtitle.get('duration')
    result['expected_frames'] = subtitle.get('frames')
style_builds = {}
for path in sorted(__import__('glob').glob(os.path.join(project, 'html/styles/*/style-build.json'))):
    style_builds[rel(path)] = sha(path)
if style_builds:
    result['style_builds'] = style_builds
    # 字幕 manifest 已含统一时间轴；不要在多个样式构建之间猜一个来源。
    if result.get('expected_duration') is None:
        if len(style_builds) != 1:
            raise SystemExit('无法从源视频确定唯一样式构建；请先生成字幕 manifest 或明确指定来源')
        only_path = next(iter(style_builds))
        if not os.path.isabs(only_path): only_path = os.path.join(project, only_path)
        only = json.load(open(only_path, encoding='utf-8'))
        result['expected_duration'] = only.get('duration')
        result['expected_frames'] = only.get('frames')
with open(output + '.delivery.json', 'w', encoding='utf-8') as handle:
    json.dump(result, handle, ensure_ascii=False, indent=2)
PY

echo "burned $((i-1)) overlays（${#MANS[@]} 层）-> $OUT  ($($FP -v error -show_entries format=duration -of csv=p=0 "$OUT")s)"
