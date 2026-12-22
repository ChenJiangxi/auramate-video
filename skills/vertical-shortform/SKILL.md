---
name: vertical-shortform
description: 竖版短视频（抖音/小红书 1080×1920，40–60s）的完整执行管线——从 clips.json 到交付包。包含逐拍编码、audio-driven 时间轴、concat、mux 的可直接复制脚本。触发词：竖版、抖音、小红书、短视频、60秒、90秒、出一条片、混剪成片。
---

# vertical-shortform — 竖版短视频完整管线

这是主干 skill。先读 `skills/video-master/SKILL.md` 和 `skills/lingban-video-director/SKILL.md`，
完成完整稿与审批后再回来执行。命理／玄学题材另外必读 `skills/compliance-redlines/`。

**输出规格**：1080×1920 / 30fps / yuv420p / H.264 CRF 19 / AAC 192k / `+faststart`

---

## 项目目录结构（照建，脚本按这个找文件）

```
<project>/
├── script.md           # ① 审稿源：完整连续稿／知识观点文章
├── clips.json          # ② 生产源：text=字幕，say=朗读
├── approval.json       # ③ 用户审批：单篇双指纹或明确系列授权
├── topic.md            # 选题：中心问题 + 为什么值得做 + 安全框
├── audio/              # ② 配音 c01.mp3 c02.mp3 ...
│   └── samples/        #    音色候选采样（给人类挑）
├── footage/            # ③ 素材
│   ├── ext/            #    外部真人切片（yt-dlp 下的）
│   └── rec/            #    产品录屏
├── html/               # ④ 动效卡源码 + render.js
├── assets/             # ⑤ 品牌角标 / 补丁图 / 封面
├── work/               # ⑥ 中间产物（逐拍 vNN.mp4、concat 清单）
├── subs/               # ⑦ 字幕 png + manifest.tsv（或 subs.ass）
├── build.sh            # 合成脚本
├── burn-subs.sh        # 烧字幕
└── deliver-<slug>/     # ⑧ 交付包内容
```

初始化：

```bash
lib/init-project.sh <project-dir>
```

---

## 阶段 ① 选题 → `topic.md`

写清三件事，缺一不可：

```markdown
## 钩子候选（完整稿完成后重写）
他三天没回。你点开他的朋友圈，第十七次。

## 为什么这条能火
点破「刚动心就偷偷查对方」这个人人做过、没人明说的隐秘行为。

## 落到什么功能
缘分匹配 /play/fate-match —— 合盘评分 + 多维度拆解，跟「他到底喜不喜欢我」严丝合缝。
```

**选题→功能必须对得上。** 讲财运就落财运报告，不是随手一个别的功能。这条被专门挑过。

**命理 / 玄学题材：选题定了先过合规。** 这条片子必须落在「技术框 / 文化框 / 产品框 / 心理框」
其中之一，不能滑向「提供占卜服务」。判定标准和词表见 `skills/compliance-redlines/`。

---

## 阶段 ② 完整稿 → 草案 → 审批

先按 director 判断 `script_type`，写完整 `script.md`。知识／观点片先写文章，测评片先锁数据；
全文完成后重写封面标题与首句。然后机械拆 `clips.json` 草案：

```json
[
 {"name":"c01","text":"第一句完整字幕。","say":"第一句实际朗读。"},
 {"name":"c02","text":"第二句完整字幕。","say":"第二句实际朗读。"}
]
```

- `text` 按顺序完整覆盖 `## 正文`；`say` 只适配数字读法、标点、空白和读音。
- 一个 clip 是一段配音；获批后一个 clip 可以规划多个镜头，不能先定画面长度让文稿凑。
- 单句理想 ≤ 30 字、一拍理想 ≤ 8s，但不是所有题材的固定结构；长句要有自然标点。
- 目标时长只作估算，最终用真实音频校准；不强制 8–12 句或品牌收尾。
- `say` 写他／她，不写 `ta`。首句诚实具体，最迟 15 秒内开始兑现。

送审前运行：

```bash
python3 skills/lingban-video-director/scripts/check-craft.py --project <工程目录>
/usr/bin/python3 lib/check-script.py     --project <工程目录> --target 40-60
/usr/bin/python3 lib/check-compliance.py --project <工程目录>
```

`FAIL 0` 后把完整 `script.md` 和 `clips.json` 交给用户明确批准，按 director 写入 `approval.json`。
单篇用 `shasum -a 256 script.md clips.json` 记录双指纹；agent 自己写批准文件不算获批。
获批后才进入风格、分镜、素材和配音。

---

## 阶段 ③ 素材 → `footage/`

每段台词都要有对应画面。可执行模板从 `skills/visual-styles/` 选择；完整选型与制作规则见
`docs/visual-style-playbook.md`。获批后再列镜头表、找素材：

| clip | 台词要点 | 画面 | 来源 |
|---|---|---|---|
| c01 | DeepSeek 排八字 | 模型输出界面切片 | `footage/ext/ai-deepseek.mp4` |
| c05 | 排盘差了一天 | 命盘界面 | 产品录屏 |

三种来源分别跳去：`skills/real-clip-mashup/` · `skills/product-demo/` · `skills/html-motion-cards/`

动效卡走 storyboard（填模板 + 渲染 + 直接产出 shots.tsv，时长自动跟配音对齐）：

```bash
node lib/storyboard.js --project .        # 读 storyboard.json，渲染到 html/beats/
```

产品录屏走这几步（**先盘点已有素材，别一上来就开浏览器**）：

```bash
lib/zoom-crop.sh rec.webm out.mp4 --ss 8 --grid            # 导网格样帧量坐标
lib/zoom-crop.sh rec.webm work/v05.mp4 --dur 4.2 --ss 6 --zoom 1.5 --cy 0.45
# 以下两步含 URL，仅平台明确允许时使用；抖音默认裁掉地址栏，不套浏览器壳
/usr/bin/python3 lib/browser-chrome.py --url <域名> --path " / <路径>" --out assets/chrome.png
lib/wrap-chrome.sh rec.mp4 work/v05.mp4 --chrome assets/chrome.png --dur 4.2 --freeze
```

外部切片走这两步（**体检那步别跳，contact 图必须打开看**）：

```bash
lib/fetch-clip.sh search "关键词" -n 8
lib/fetch-clip.sh get <url> -o footage/ext/x.mp4     # 默认强制 h264
lib/fetch-clip.sh probe footage/ext/x.mp4 --need 4.2 # 抽 9 帧拼图看水印/构图/挑起始点
lib/fit-vertical.sh footage/ext/x.mp4 work/v03.mp4 --dur 4.2 --ss 12
```

**素材长度必须 ≥ 对应配音时长**，不然那一拍会黑屏。不够长就放慢（`setpts`），别切别的画面凑。
`fit-vertical.sh` 会直接拦住并告诉你还差几秒。

### 填完 shots.tsv，先核对再合成

```bash
lib/preview-shots.sh --project .        # 每拍抽一帧拼成 contact 图 + 打印「台词 ↔ 画面」对照
```

**agent 看不见画面，按秒数猜框必然「说 A 显 B」**——这是被打回最多的一类问题。
先看 contact 图确认每个时间窗里真有台词说的东西，再去合成，比出片后返工便宜得多。

`shots.tsv` **加第 6 列写「这一拍画面是什么」**，`preview-shots.sh` 和 `audit-video.sh`
都会把它和台词并排打出来。写不出来通常意味着还没想清楚这拍要显什么。

```
c03	motion	footage/rec/report.webm	14	--move punch-in --to 640:850:40:180	成段中文解读（说「读成人话」→ 显人话）
```

---

## 阶段 ④ 配音 → `audio/cNN.mp3`

见 `skills/tts-voiceover/`。要点：

```bash
# 获批后出音色采样给人类挑；默认用首个获批 say/text
node lib/gen-voice.mjs --project . --sample --out audio/samples/

# 定了音色再全量生成；gen-voice 强制检查审批，实际朗读 say
MINIMAX_API_KEY=... node lib/gen-voice.mjs --project . --clips clips.json --out audio/ --voice presenter_male --speed 1.28 --force
```

生成后**必须逐个检查文件非空**——TTS 失败会写出 0 字节文件，后面 concat 悄悄少一拍：

```bash
lib/verify-audio.sh audio/ clips.json
```

---

## 阶段 ⑤ 合成 → `<slug>-nosub.mp4`

核心是 **audio-driven**：先量配音时长，再决定每一拍视频多长。

```bash
GAP=0.25
for c in c01 c02 c03 ...; do
  dc=$(ffprobe -v error -show_entries format=duration -of csv=p=0 audio/$c.mp3)
  eval "T_$c=$(echo "$dc+$GAP" | bc)"
done
```

### 四个逐拍编码器（按素材类型选一个）

统一后缀 `V="fps=30,setsar=1,format=yuv420p"`。**每个都必须 `-an`**（音轨最后统一拼，
逐拍带音轨会导致 concat 音画错位）。

**A. 静态卡 / 已经是竖版的渲染物**

```bash
enc_card(){ ffmpeg -nostdin -y -v error -i "$1" -t "$2" \
  -vf "scale=1080:1920:flags=lanczos,$V" -an -c:v libx264 -crf 19 -pix_fmt yuv420p "$3"; }
# 用法: enc_card html/beats/bench.webm $T_c02 work/v02.mp4
```

**B. 横屏真人切片 → 竖版**（模糊背景垫底 + 主体等比居中，保留源水印字幕 = 真实混剪质感）

```bash
enc_celeb(){ ffmpeg -nostdin -y -v error -ss "$4" -t "$2" -i "$1" -vf \
  "split=2[a][b];\
   [a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=26:3,eq=brightness=-0.34:saturation=0.66[bg];\
   [b]scale=1080:820:force_original_aspect_ratio=decrease,unsharp=5:5:0.6[fg];\
   [bg][fg]overlay=(W-w)/2:440,$V" \
  -an -c:v libx264 -crf 19 -pix_fmt yuv420p "$3"; }
# 用法: enc_celeb footage/ext/ai-deepseek.mp4 $T_c01 work/v01.mp4 2   # 最后一个 = 起始秒
```

**B1. 产品录屏用 `motion`（带镜头运动，产品片的主力）**

```
c05	motion	footage/rec/report.mp4	6	--move locate --to 1400:1500:380:420
```

`locate` = **停 → 移 → 停**，先让观众看清整页再走到目标。这是产品段的默认选择；
`punch-in` 是匀速版，节奏快的拍才用。

第 5 列原样传给 `lib/motion.sh`。静态框放录屏字读不清也呆板，
**推拉把注意力带过去**才是产品演示片的样子，见 `skills/product-demo/` 三·五。

**B2. 拿不准源多大就用 `fit`（推荐默认）**

```
c06	fit	footage/rec/x.webm	6
```

转交 `lib/fit-vertical.sh`，按 `--max-upscale`（默认 1.6）自动决定「铺满」还是
「模糊垫底 + 前景保持清晰」。**低分辨率源用 `full` 会闷头拉满、糊得没法看**，
用 `fit` 至少不会糊过头。

**C. 竖版录屏 / 竖版素材，整屏铺满**

```bash
enc_full(){ ffmpeg -nostdin -y -v error -ss "$4" -t "$2" -i "$1" \
  -vf "scale=1080:1920:flags=lanczos,unsharp=7:7:0.9,$V" \
  -an -c:v libx264 -crf 19 -pix_fmt yuv420p "$3"; }
```

**D. 录屏 + 打补丁 + 裁切放大**（盖旧域名、裁掉留白）

```bash
enc_patch(){ ffmpeg -nostdin -y -v error -ss 2 -t "$2" -i "$1" -i assets/url-patch.png \
  -filter_complex "[0:v][1:v]overlay=428:576[p];\
                   [p]crop=1080:1000:0:440,pad=1080:1920:0:250,unsharp=5:5:0.6,$V[v]" \
  -map "[v]" -an -c:v libx264 -crf 19 -pix_fmt yuv420p "$3"; }
```

> `overlay=428:576` 和 `crop` 的坐标是**每个素材单独量出来的**，不是通用值。
> 量法：`ffmpeg -ss 3 -i src.mp4 -frames:v 1 /tmp/probe.png` 然后看图取坐标。

### concat 视频

```bash
> work/vl.txt
for i in 01 02 03 04 05 06 07 08 09; do echo "file 'work/v$i.mp4'" >> work/vl.txt; done
ffmpeg -nostdin -y -v error -f concat -safe 0 -i work/vl.txt \
  -c:v libx264 -crf 19 -pix_fmt yuv420p work/video.mp4
```

> concat demuxer 要求所有片段**编码参数完全一致**（分辨率/fps/pix_fmt/SAR）。
> 上面四个编码器都统一到了 `$V`，所以能直接 concat。
> 路径里有中文/空格时用绝对路径 + `-safe 0`。

### 拼音轨（每句 pad 到 `T_cNN`，让音画对齐）

```bash
ffmpeg -nostdin -y -v error \
  -i audio/c01.mp3 -i audio/c02.mp3 ... \
  -filter_complex "\
   [0:a]aresample=44100,volume=4dB,apad,atrim=0:$T_c01[a0];\
   [1:a]aresample=44100,volume=4dB,apad,atrim=0:$T_c02[a1];\
   ...
   [a0][a1]...concat=n=N:v=0:a=1[a]" -map "[a]" work/voice.m4a
```

`apad` + `atrim=0:$T_cNN` 是关键：把每句补静音补到 `配音时长+GAP`，
于是第 N 句音频的起点 == 第 N 拍视频的起点。**不加 apad 会逐拍累积漂移。**

### mux

```bash
ffmpeg -nostdin -y -v error -i work/video.mp4 -i work/voice.m4a \
  -c:v copy -c:a aac -b:a 192k -shortest <slug>-nosub.mp4
```

**整套已经写成可参数化脚本**：

```bash
lib/build-vertical.sh --project <dir> --shots shots.tsv --out <slug>-nosub.mp4
```

`shots.tsv` 每行：`clip<TAB>编码器<TAB>素材路径<TAB>起始秒<TAB>额外参数<TAB>画面说明<TAB>入场转场`
（后三列可留空）

```
c01	celeb	footage/ext/ai-deepseek.mp4	2
c02	card	html/beats/bench.webm	0
c05	patch	footage/rec/mingpan.mp4	2
c09	full	footage/rec/dialogue.webm	16
```

### 转场

默认就是开的：`--xfade 0.22 --xfade-type auto`。auto 的规则只有一条 ——
**前后两拍是同一个素材文件就硬切，换了素材才叠化**。同一段素材自己跟自己叠化
只会糊成一团，那不是转场，是重影。

第 7 列逐拍指定「进入这一拍」用什么：

```
c04	motion	footage/rec/top3x.mp4	0	--move locate --to 300:520:390:980	推到八个字	fadeblack
c05	card	html/beats/point.webm	0			cut
c06	full	footage/rec/read.mp4	4			slideup:0.35
```

`cut` 硬切，其余是 xfade 的类型名（`fade` / `fadeblack` / `dissolve` /
`smoothup` / `slideup` / `circleopen` / `pixelize` …），`:0.35` 追加自定义时长。
全片一刀切用 `--xfade-type fadeblack`，全片硬切用 `--no-xfade`。

**为什么可以放心开**：转场整个落在上一拍句末的 GAP 静音里，
终点正好是下一句开口的那一刻。所以
① 总时长不变 ② 每句开口那一帧和硬切版**一模一样** ③ 音频不用做交叉淡化。
推导见 `skills/ffmpeg-cookbook/`「转场」，回归测试在 `tests/transitions-test.sh`。

转场时长必须 ≤ GAP（0.25s），超了会盖住上一句的话尾，脚本会警告。
超过上一拍时长会自动降级成硬切。

选型别贪：**默认 `fade` 0.22s 是对的**。段落真的换了（从产品页切到结论卡）
可以用一次 `fadeblack`；`slideup` 之类有方向感的一片里最多用一两次，
用多了每一刀都在抢戏。

---

## 阶段 ⑥ 字幕 → `<slug>-v1.mp4`

见 `skills/subtitles/`。默认走 PIL overlay（不依赖 libass）：

```bash
python3 lib/gen-subs.py --project . --y 1400 --font-size 60
lib/burn-subs.sh <slug>-nosub.mp4 <slug>-v1.mp4
```

**时间轴必须和 build 用同一个 GAP**，否则字幕整体漂移。两边都从 `clips.json` + `ffprobe` 算，别手写时间。

画面自带大字时先调整卡片排版，完整字幕照常渲染。只有当前 clip 的完整 `text` 已在整个口播区间
清晰可见时才 `--skip`，并在审计中传同一个 `--visible-text` 名单接受逐拍人工确认；短标题不算。

---

## 阶段 ⑦ 封面 → `cover.png`

见 `skills/cover-thumbnail/`。标题来自获批 `cover_title`，一个主旨最多两行；画面匹配整片风格，
逐字核对后再加 logo、AuraMate 灵伴和必要声明，不套长副标或固定毛笔字模板。

---

## 阶段 ⑧ 交付

见 `skills/delivery/`。

```bash
/usr/bin/python3 lib/check-compliance.py --project .   # 交付前再跑一次，文案也要过
lib/package-delivery.sh --video <slug>-v3.mp4 --cover cover.png --caption caption.txt \
                        --out "<选题名>-v3-交付包.zip"
```

---

## 一条片子的完整 checklist

```
[ ] 合规 linter 无 BLOCK（口播稿定稿时 + 交付前各一次）
[ ] topic.md 写了钩子 / 为什么能火 / 落到什么功能
[ ] clips.json 字数对得上目标时长，无 "ta"，单拍不超过 ~10s
[ ] 镜头表列全，每句都有画面来源
[ ] 音色采样给人类挑过
[ ] audio/*.mp3 全部非空，verify-audio.sh 过
[ ] 逐拍 work/vNN.mp4 都存在且时长 == T_cNN
[ ] concat 后 video.mp4 时长 ≈ Σ(T_cNN)
[ ] mux 后有音轨，ffprobe 看得到 aac
[ ] manifest.json 覆盖所有非 visible-text 拍的当前 text；豁免拍完整文字全程可见
[ ] verify-output.sh 全绿
[ ] 交付包打好，文件名唯一带版本
```

---

## 失败症状 → 修法

| 症状 | 修法 |
|---|---|
| concat 报 `Non-monotonous DTS` / 画面跳 | 逐拍编码参数不一致 → 检查每拍都过了 `$V` |
| 音画越到后面越不同步 | 音轨没 `apad`+`atrim` 到 `T_cNN` |
| 最后一拍被切掉 | `-shortest` 且音轨比视频长 → 检查最后一拍 `T` 是否算漏 GAP |
| 某一拍黑屏 | 素材比 `T_cNN` 短 → 换素材或 `setpts` 放慢 |
| 产品段呆板、字读不清 | 用了静态框 | 改 `motion` 编码器加推拉 |
| 某几拍明显糊 | 源比目标窄，被升采样拉大了 | build 输出里看「放大N×」；>1.3× 改用 `fit`，根治靠提高录制分辨率 |
| 成片没声音 | 逐拍编码忘了 `-an`，或 mux 少了 `-map` |
| build 报「shots.tsv 里没有 cNN」 | 加了句子但 shots.tsv 没跟着加行 | `make-placeholders.sh --footage` 会补齐；手写时一句一行别漏 |
| `--out` 写相对路径结果文件跑到奇怪的地方 | 相对路径按**当前工作目录**解，不是按 `--project` | 要么用绝对路径，要么先 `cd` 到你想要的输出目录 |
| 配音是占位音却一路通过审计 | 旧审计只警告 `.placeholder` | 真实审计现在硬失败；用 `gen-voice.mjs` 全部重配并生成有效音频指纹，只有 `--fixture` 样例例外 |
| 字幕整体偏移固定值 | build 和 gen-subs 的 GAP 不一致 |
