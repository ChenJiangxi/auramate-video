#!/usr/bin/env bash
# init-project.sh — 建一个新视频工程的标准目录 + 模板文件。
# 用法: init-project.sh <project-dir> [--slug <slug>]
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"   # 打印真实路径，别让读的人自己猜 <repo> 是什么
DIR="${1:-}"; [ -n "$DIR" ] || { echo "用法: init-project.sh <project-dir> [--slug xxx]" >&2; exit 2; }
shift
SLUG="$(basename "$DIR")"
[ "${1:-}" = "--slug" ] && SLUG="$2"

mkdir -p "$DIR"/{audio/samples,footage/ext,footage/rec,html/cards,html/beats,assets,work,subs}
[ -f "$DIR/assets/official-logo.jpg" ] || cp "$REPO/assets/brand/auramate-logo-official-1024.jpg" "$DIR/assets/official-logo.jpg"
cd "$DIR"

[ -f topic.md ] || cat > topic.md <<'EOF'
## 钩子候选（全文写完后重写，不限定句式）
<先记录一个可能的开头；最终首句从完整稿最强的真实结果、冲突或场景中选出>

## 为什么这条能火
<点破了什么隐秘行为 / 反直觉在哪 / 情绪落点是什么>

## 落到什么功能
<选题必须和这个功能严丝合缝，不能随手挑一个>

## 调性 / 音色
<知识严肃 = presenter_male @1.28 | 情感年轻 = female-tianmei @1.24 | 营销轻快 = female-shaonv>
EOF

[ -f script.md ] || cat > script.md <<'EOF'
---
script_type: knowledge
platform: douyin
cover_title: 待填写
target_duration: 40-60 秒
series:
---

# 待填写

中心问题：这篇到底回答什么？
中心论点：用一句完整的话回答中心问题。

## 正文

第一段在这里写完整口播，不要先拆镜头。

继续写完全文，再回到封面标题和首句。

## 出处

- 列出数字、引语和事实来源；此节不读出来。
EOF

[ -f clips.json ] || cat > clips.json <<'EOF'
[
 {"name":"c01","text":"第一段在这里写完整口播，不要先拆镜头。","say":"第一段在这里写完整口播，不要先拆镜头。"},
 {"name":"c02","text":"继续写完全文，再回到封面标题和首句。","say":"继续写完全文，再回到封面标题和首句。"}
]
EOF

[ -f .gitignore ] || cat > .gitignore <<'EOF'
work/
audio/
footage/
subs/
*.mp4
*.webm
*.zip
EOF

cat <<EOF
建好了: $(pwd)
repo:   ${REPO}

写内容（真实工程必须按这个顺序）:
  1. 读 ${REPO}/skills/lingban-video-director/SKILL.md，再写 topic.md 和完整 script.md
  2. 全文完成后重写封面与首句，再机械拆 clips.json；text 管字幕，say 管实际朗读
  3. 送审前检查:
       python3 ${REPO}/skills/lingban-video-director/scripts/check-craft.py --project .
       /usr/bin/python3 ${REPO}/lib/check-script.py     --project . --target 40-60
       /usr/bin/python3 ${REPO}/lib/check-compliance.py --project .
  4. 请用户明确批准完整 script.md 与 clips.json。批准后记录双指纹:
       shasum -a 256 script.md clips.json
     approval.json 的格式见 director skill；agent 自己写批准文件不算获批。
  5. 获批后才规划 shots.tsv、找素材和生图。占位粗剪也不能冒充批准或交付:
       ${REPO}/lib/make-placeholders.sh . --footage
     （examples 的合成 fixture 只用于管线演示，不是真实内容审批例外。）

有 key 之后（gen-voice 会再次强制检查审批与双指纹）:
  6. 音色采样让人挑: node ${REPO}/lib/gen-voice.mjs --project . --sample --out audio/samples/
     采样默认用首个获批 say/text；--text 也只能逐字引用获批句。
  7. 全量配音:       node ${REPO}/lib/gen-voice.mjs --project . --clips clips.json --out audio/ --voice <选定> --speed 1.28 --force
  8. 配音自检:       ${REPO}/lib/verify-audio.sh audio clips.json --require-fingerprint   # 全部成功后 gen-voice 自动删除 .placeholder

素材（按目录约定摆，audit 靠它统计画面构成）:
  footage/ext/ 真实切片   footage/rec/ 产品录屏   html/beats/ 卡片
  外部切片: ${REPO}/lib/fetch-clip.sh search "关键词" → get → probe（抽帧看水印！）→ fit-vertical.sh
  产品录屏: ${REPO}/lib/rec-page.js → ${REPO}/lib/zoom-crop.sh
  动效卡:   写 storyboard.json → node ${REPO}/lib/storyboard.js --project .

出片:
  9. 合成:   ${REPO}/lib/build-vertical.sh --project . --out ${SLUG}-nosub.mp4
 10. 字幕:   /usr/bin/python3 ${REPO}/lib/gen-subs.py --project .
             ${REPO}/lib/burn-subs.sh ${SLUG}-nosub.mp4 ${SLUG}-v1.mp4
 11. 验收:   ${REPO}/lib/audit-video.sh --project . --video ${SLUG}-v1.mp4 --target 40-60
             （机器项全过 ≠ 能发，人工那张清单必须真的过一遍）
 12. 交付:   ${REPO}/lib/package-delivery.sh --video ${SLUG}-v1.mp4 --cover cover.png --caption caption.txt
EOF
