# AGENTS.md — 做视频

你现在这个目录是一个**视频工程**。做视频的全部规矩和脚本在：

```
__REPO__
```

`__REPO__/skills/` 下每个目录是一个 skill（一份 `SKILL.md`），`__REPO__/lib/` 下是可直接跑的脚本。
**需要哪份就 `cat` 哪份**，别凭印象干。

---

## 开工前

```bash
__REPO__/setup.sh --check        # 看你现在具备哪些能力（剪辑/字幕/配音/录屏/扒素材）
```

缺能力不等于不能干：**合成 fixture 只要「剪辑合成 + 字幕 + 占位配音」就能跑通全流程**。
真实项目先完成完整稿和用户审批，再用占位粗剪验证节奏；真配音需要 `MINIMAX_API_KEY`，
产品录屏需要 playwright + 目标站凭据。

---

## 第一件事：读总纲

```bash
cat __REPO__/skills/video-master/SKILL.md
cat __REPO__/skills/lingban-video-director/SKILL.md
```

它们分别负责制作总纲和「完整稿 → 审批 → 制作」顺序。**下面这几条违反必被打回**：

1. **合规优先于一切**（命理/玄学题材）。宣扬封建迷信必违规；讲 AI 算命、讲产品功能不违规。
   选题定了先跑 `check-compliance.py`，有 BLOCK 就别往下做。
2. **真实证据不能用生成画面冒充。** 产品与真人证据用真实素材；历史、哲学和数据叙事可按
   `docs/visual-style-playbook.md` 做风格化动画，但不能整片都是静态字卡与循环推拉。
3. **数字绝不编。** 测评分数、统计数字只用真跑出来的值。
4. **完整稿获批后才制作。** 知识／观点片先写 `script.md` 文章，其他原创片写连续稿；
   `clips.json` 草案的 `text` 完整覆盖正文，`say` 只适配朗读。单篇双指纹，改稿重新审批。
5. **音频驱动时间轴。** 获批后先配音，用 `ffprobe` 量每句时长，视频每一拍 = 这句配音 + 0.25s。
   反过来做必然出现「画面停在那儿死寂几秒」。
6. **别升采样过头。** 源比目标窄多少就要放大多少，>1.3× 开始糊、>2× 没法看。
   拿不准就用 `fit` 编码器（自动封顶）。
7. **字幕在下三分之一（Y≈1400），1:1 跟每一句，不许漏行。** 具体位置按平台安全区调整。
8. **交付前跑 `audit-video.sh`**，并把它输出的「只有人能判的」那张清单原样交给人类。
   机器项全过 ≠ 能发。

---

## 路由：我要做 X → 读哪份

| 要做的事 | `cat` 这个 |
|---|---|
| 选题 / 写口播稿 | `__REPO__/skills/lingban-video-director/SKILL.md` → `__REPO__/skills/topic-and-script/SKILL.md` |
| 选择画面风格 / 使用模板 | `__REPO__/skills/visual-styles/SKILL.md` → `__REPO__/docs/visual-style-playbook.md` |
| 确认题材能不能做 | `__REPO__/skills/compliance-redlines/SKILL.md` |
| 竖版短视频完整管线 | `__REPO__/skills/vertical-shortform/SKILL.md` |
| 扒外部真实切片 | 原创片先读 `__REPO__/skills/lingban-video-director/SKILL.md` 并获批 → `__REPO__/skills/real-clip-mashup/SKILL.md` |
| 录自家产品界面 | 原创片先读 `__REPO__/skills/lingban-video-director/SKILL.md` 并获批 → `__REPO__/skills/product-demo/SKILL.md` |
| 大字卡 / 数据榜 | 原创片先读 `__REPO__/skills/lingban-video-director/SKILL.md` 并获批 → `__REPO__/skills/html-motion-cards/SKILL.md` |
| 配音 | `__REPO__/skills/tts-voiceover/SKILL.md` |
| 字幕 | `__REPO__/skills/subtitles/SKILL.md` |
| 封面 | `__REPO__/skills/cover-thumbnail/SKILL.md` |
| ffmpeg 参数记不清 | `__REPO__/skills/ffmpeg-cookbook/SKILL.md` |
| 交付前自审 | `__REPO__/skills/quality-gate/SKILL.md` |
| 打交付包 | `__REPO__/skills/delivery/SKILL.md` |

---

## 命令速查（在本工程目录里跑）

```bash
R=__REPO__

# 1. 建骨架（如果这个目录还是空的）
$R/lib/init-project.sh .

# 2. 写完整 script.md，再拆 clips.json 草案（text=字幕，say=朗读）
python3 $R/skills/lingban-video-director/scripts/check-craft.py --project .
/usr/bin/python3 $R/lib/check-script.py     --project . --target 40-60
/usr/bin/python3 $R/lib/check-compliance.py --project .

# 3. 请用户明确批准 script.md + clips.json，再记录双指纹
shasum -a 256 script.md clips.json
# approval.json 格式见 director skill；agent 不得替用户批准。

# 4. 获批后才做分镜/素材；合成 fixture 可用占位管线，但不能交付
$R/lib/make-placeholders.sh . --footage

# 5. 真配音（gen-voice 自动强制 production gate；采样也只能读获批句）
node $R/lib/gen-voice.mjs --project . --sample --out audio/samples/
node $R/lib/gen-voice.mjs --project . --clips clips.json --out audio/ --voice presenter_male --speed 1.28 --force
$R/lib/verify-audio.sh audio clips.json --require-fingerprint

# 4. 素材（按目录约定摆：footage/ext=真实切片 footage/rec=产品录屏 html/beats=卡）
$R/lib/fetch-clip.sh search "关键词" -n 8
$R/lib/fetch-clip.sh get <url> -o footage/ext/x.mp4
$R/lib/fetch-clip.sh probe footage/ext/x.mp4 --need 4.2   # 打开 contact 图看水印！
node $R/lib/storyboard.js --project .                     # 卡：写 storyboard.json 后渲染

# 5. 合成 → 字幕 → 审计
$R/lib/build-vertical.sh --project . --out draft-nosub.mp4
/usr/bin/python3 $R/lib/gen-subs.py --project .
# 只有完整 text 全程可见的拍才可 --skip；审计时传同一个 --visible-text 名单
$R/lib/burn-subs.sh draft-nosub.mp4 draft-v1.mp4 --manifest subs/manifest.tsv
$R/lib/audit-video.sh --project . --video draft-v1.mp4 --target 40-60

# 6. 交付
$R/lib/package-delivery.sh --video draft-v1.mp4 --cover cover.png --caption caption.txt
```

`shots.tsv` 每行：`clip <TAB> 编码器 <TAB> 素材路径 <TAB> 起始秒`
编码器：`card`（已是竖版的卡）· `fit`（拿不准就用它，自动防糊）· `full`（源够清晰的竖版）·
`celeb`（横屏切片，模糊垫底）· `patch`（录屏 + 图片补丁）

---

## 留给人类的审核点（别自己拍板）

- 完整稿：用户批准 `script.md` 与 `clips.json` 后才分镜、找素材、生图或配音
- 音色：获批后生成 3 个候选让人类挑
- 配音够不够有情绪：你听不到成品音
- 创意 / 这条能不能火：只能给方案

交付时把 `audit-video.sh` 的「只有人能判的」清单原样附上。
