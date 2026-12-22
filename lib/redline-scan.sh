#!/usr/bin/env bash
# redline-scan.sh —— 视频线平台红线扫描（词表层 + OCR 层）
#
# 图文线只有「正文 + 图」两个面；视频线有 **四个面**，每个面都要单独扫：
#   ① 旁白稿   clips.json（会被念出来，也会变成字幕）
#   ② 标题文案 caption.txt + out/ 里的交付文件名（文件名会露在分享卡和下载页上）
#   ③ 片内字幕 subs/*.srt|ass|vtt|manifest.tsv，以及**烧进画面的字**（抽帧 OCR）
#   ④ 封面     cover*.png（OCR）
# topic.md 一类只在内部流转的文档单独归「内部」面，报告但不判失败。
#
# 平台会 OCR 你的画面 —— 画面里出现 = 正文出现，一样判。目检漏得太多，必须机器过。
#
# 用法:
#   lib/redline-scan.sh --project <工程目录>                    # 默认按小红书口径（最严）
#   lib/redline-scan.sh --project . --platform douyin           # 抖音口径
#   lib/redline-scan.sh --project . --video out/x.mp4           # 指定成片
#   lib/redline-scan.sh --project . --text-only                 # 只扫文字，秒回（改稿时用）
#   lib/redline-scan.sh --project . --fps 2                     # 抽帧密一点（默认 1fps）
#   lib/redline-scan.sh --project . --allow-url                 # 这条片子获准片内出现品牌网址
#   lib/redline-scan.sh <图/视频/文本> ...                       # 临时扫几个文件
#
# 平台口径（三平台分工是 Jessy 定的，别用一把尺子量所有片）:
#   xhs        小红书 —— 最严。八字/命理/算命/占卜/排盘 这些词进画面就屏蔽
#   douyin     抖音 —— 判的是**结构**不是词：画面持续出现 宜忌/运势/签文 = 提供占卜服务；
#              敏感期任何一帧都不许有网址/地址栏/二维码
#   shipinhao  视频号 —— 可以更专业国学，十神/大运这类术语降为灰名单
#   bilibili   B站 —— 同视频号口径（长片被抖音判过的，改投这里）
#
# 退出码: 0 干净 / 1 有硬违禁 / 2 用法错误
#
# 局限（写在明处，别高估它）：
#   - tesseract 中文 OCR 会认错字：✅ 不等于绝对安全，🔴 也可能是误报 —— 看一眼命中的字再说。
#   - 只查词和几个句式，查不了语义。整体在「替人决断」却没用到这些词的片子它拦不住。
#   - 封建迷信语义层是另一套：lib/check-compliance.py（本脚本末尾会自动串跑一次）。
set -uo pipefail

PROJ="" ; VIDEO="" ; FPS=1 ; TEXT_ONLY=0 ; ALLOW_URL=0 ; PLATFORM=xhs ; EXTRA=()
while [ $# -gt 0 ]; do
  case "$1" in
    --project)  PROJ="$2"; shift 2 ;;
    --video)    VIDEO="$2"; shift 2 ;;
    --platform) PLATFORM="$2"; shift 2 ;;
    --fps)      FPS="$2"; shift 2 ;;
    --text-only|--no-video) TEXT_ONLY=1; shift ;;
    --allow-url) ALLOW_URL=1; shift ;;
    -h|--help)  sed -n '2,32p' "$0"; exit 2 ;;
    *)          EXTRA+=("$1"); shift ;;
  esac
done
if [ -z "$PROJ" ] && [ ${#EXTRA[@]} -eq 0 ]; then
  echo "用法: $0 --project <工程目录> [--platform xhs|douyin|shipinhao|bilibili] [--text-only]"; exit 2
fi

TMPD=$(mktemp -d); trap 'rm -rf "$TMPD"' EXIT
DUMP="$TMPD/dump"; mkdir -p "$DUMP"
n=0
put() {  # put <面> <标签> <文件>：把一段文本收进待扫池
  [ -s "$3" ] || return 0
  n=$((n+1)); printf '%s\n%s\n' "$1" "$2" > "$DUMP/$(printf '%03d' $n).meta"
  cp "$3" "$DUMP/$(printf '%03d' $n).txt"
}

ocr() {  # ocr <图> → stdout 文本。放大 + 灰度 + 提对比度，暗底小字才认得出
  # 先删残留：单图输出时 ffmpeg 会为「文件名不是序列模式」报警并 exit 1，文件其实写了。
  # 不删的话，某一帧真失败时会拿上一帧的 OCR 冒充这一帧。
  rm -f "$TMPD/ocr.png"
  ffmpeg -hide_banner -loglevel error -y -i "$1" \
    -vf "scale=iw*1.5:ih*1.5,format=gray,eq=contrast=1.5" -update 1 -frames:v 1 "$TMPD/ocr.png" 2>/dev/null
  [ -f "$TMPD/ocr.png" ] || { echo "(OCR 失败: $1)" >&2; return 0; }
  tesseract "$TMPD/ocr.png" - -l chi_sim --psm 6 2>/dev/null
}

# ── 收集：工程目录的四个面 ────────────────────────────────────────────
if [ -n "$PROJ" ]; then
  P=$(cd "$PROJ" && pwd)

  # ① 旁白稿（会被念出来 + 变成字幕，这是真正上平台的文本）
  if [ -f "$P/clips.json" ]; then
    /usr/bin/python3 -c '
import json,sys
d=json.load(open(sys.argv[1],encoding="utf-8"))
for c in d:
    print("%s:text: %s" % (c.get("name","?"), c.get("text","")))
    if c.get("say") and c.get("say") != c.get("text"):
        print("%s:say: %s" % (c.get("name","?"), c["say"]))' "$P/clips.json" > "$TMPD/c" 2>/dev/null \
      && put 旁白 clips.json "$TMPD/c"
  fi
  [ -f "$P/pron.txt" ] && put 旁白 pron.txt "$P/pron.txt"

  # ② 标题 / 文案 / 交付文件名
  for f in caption.txt out/caption.txt out/抖音文案.txt out/小红书文案.txt; do
    [ -f "$P/$f" ] && put 标题文案 "$f" "$P/$f"
  done
  ls "$P/out" 2>/dev/null | sed 's/^/文件名: /' > "$TMPD/fn"; put 标题文案 "out/ 文件名" "$TMPD/fn"

  # ③ 片内字幕（文本形态那部分；烧进画面的走抽帧 OCR）
  for f in "$P"/subs/*.srt "$P"/subs/*.ass "$P"/subs/*.vtt "$P"/subs/manifest.tsv "$P"/subs/*.json; do
    [ -f "$f" ] && put 字幕 "subs/$(basename "$f")" "$f"
  done

  # 内部文档：只报告不判失败（选题稿天然会写满红线词，它不上平台）
  for f in topic.md script.md; do [ -f "$P/$f" ] && put 内部 "$f" "$P/$f"; done

  [ -z "$VIDEO" ] && VIDEO=$(ls -t "$P"/out/*.mp4 2>/dev/null | head -1)
fi

# 临时模式：命令行直接给的文件
IMGS=(); VIDS=()
for a in "${EXTRA[@]:-}"; do
  [ -z "$a" ] && continue
  case "$a" in
    *.png|*.jpg|*.jpeg) IMGS+=("$a") ;;
    *.mp4|*.mov)        VIDS+=("$a") ;;
    *)                  [ -f "$a" ] && put 指定 "$(basename "$a")" "$a" ;;
  esac
done

# ── OCR：封面 + 成片抽帧 ──────────────────────────────────────────────
if [ "$TEXT_ONLY" -eq 0 ]; then
  # ④ 封面（out/cover*.png 优先，没有就扫 cover/cover-*.png；跳过缩略图）
  if [ -n "$PROJ" ]; then
    while IFS= read -r c; do [ -n "$c" ] && IMGS+=("$c"); done < <(
      ls "$P"/out/cover*.png "$P"/cover/cover-*.png 2>/dev/null | grep -v -- '-thumb' | head -8)
  fi
  for img in "${IMGS[@]:-}"; do
    [ -f "$img" ] || continue
    ocr "$img" > "$TMPD/o"; put 封面 "$(basename "$img")" "$TMPD/o"
  done

  # ③b 片内画面 + 烧进去的字幕：按 fps 抽帧逐帧 OCR
  [ -n "$VIDEO" ] && [ -f "$VIDEO" ] && VIDS+=("$VIDEO")
  for v in "${VIDS[@]:-}"; do
    [ -f "$v" ] || continue
    FR="$TMPD/frames"; rm -rf "$FR"; mkdir -p "$FR"
    ffmpeg -hide_banner -loglevel error -y -i "$v" -vf "fps=$FPS" "$FR/f%04d.png" 2>/dev/null
    cnt=$(ls "$FR" 2>/dev/null | wc -l | tr -d ' ')
    echo "抽帧 OCR: $(basename "$v") —— $cnt 帧 @ ${FPS}fps（约 0.5 秒一帧）" >&2
    for f in "$FR"/*.png; do
      ocr "$f" > "$TMPD/o"; put 片内画面 "$(basename "$v" .mp4)#$(basename "$f" .png)" "$TMPD/o"
    done
  done
fi

# ── 判定 ─────────────────────────────────────────────────────────────
/usr/bin/python3 - "$DUMP" "$PLATFORM" "$ALLOW_URL" <<'PY'
import os, re, sys, collections
D, PLAT, ALLOW_URL = sys.argv[1], sys.argv[2], sys.argv[3] == '1'

# ── 词表 ──────────────────────────────────────────────────────────────
# 命理术语类：小红书硬违禁（2026-09-04 cs-auramate 实测被屏蔽）；抖音/视频号看语境
TERMS = """八字 命理 算命 占卜 命格 命主 紫微 紫薇斗数 排盘 看相 面相 手相 盲派 因果 业力
伤官 月柱""".split()
# 效果承诺 / 引流 / 神化：所有平台都是硬的
PROMISE = "改运 转运 招财 旺夫 化解 破解 灵验 准爆 必准 包灵验 100%准 神准 包准 百分百准 必定应验".split()
DRAIN   = "私信我 加我V 加微信 评论区扣 评论区告诉我 主页置顶 找我看 免费测算 扫码进群".split()
ROLE    = "大师 师傅 神婆 仙人指路".split()          # 小红书硬；别的平台灰
HYPE    = "全球首个 重磅".split()                    # 小红书硬（夸大）；别的平台灰
META    = ["迷信"]                                   # 加引号、加否定、划掉都一样判
COMPET  = {"抖音": "douyin", "快手": None, "小红书": "xhs", "视频号": "shipinhao", "B站": "bilibili"}
# 替人决断的句式：一个违禁词都没有也会被人工审下架（cs-auramate 被屏蔽的真主因）
TONE = ["起一卦","只答一个问题","该不该","还有没有戏","替你决定","帮你决定","告诉你答案",
        "要不要分手","要不要辞职","要不要接"]
# 灰名单：扫描器不报、人工审要下架；能换就换
GRAY = """命运 命运图谱 正缘 暗黑面 命盘 四柱 大运 生辰 前世 神煞 干支 十神 正官 偏财 劫财 七杀
食神 正印 偏印 比肩 桃花 流年 日主 用神 喜神 忌神 风水 玄学 运势 灵签 签文 缘分 贵人 五行 时柱
微信 宜忌""".split()

FIX = {"八字":"出生时间数据 / 你的盘","命理":"古典文化解读 / 东方智慧框架","算命":"AI 解读 / 节律分析",
 "占卜":"直接删掉这两个字，没有安全替换","排盘":"生成你的专属画像","命格":"你的盘 / 深度版",
 "命主":"你 / 本人","改运":"删掉，不替换（承诺类没有安全说法）","转运":"删掉，不替换",
 "化解":"删掉，不替换","灵验":"跟现实对得上","大师":"AI 助手 / 你的灵伴","师傅":"AI 助手 / 你的灵伴",
 "抖音":"🫘 或「另一个平台」","正缘":"适合你的人 / 这段关系 / 感情的节奏",
 "命运":"只说具体功能名（遇见正缘 / 事业罗盘），别带「命运」栏目前缀",
 "暗黑面":"说具体行为：「你自己都不想承认的那种反应」","生辰":"出生时间",
 "运势":"看语境；画面里持续出现 = 抖音判「不适宜公开」的结构信号",
 "算":"解读 / 推演 / 计算","准不准":"贴不贴合 / 像不像你"}

# 平台口径：TERMS / ROLE / HYPE 在小红书是硬的，别处降灰
strict_terms = PLAT == 'xhs'
hard_words, gray_words = {}, {}
for w in PROMISE + DRAIN + META + TONE: hard_words[w] = 1
for w in TERMS + ROLE + HYPE:
    (hard_words if strict_terms else gray_words)[w] = 1
for w, own in COMPET.items():
    if own != PLAT: hard_words[w] = 1      # 竞品平台名：本平台除外，一律硬
for w in GRAY:
    if w not in hard_words: gray_words[w] = 1

URL_RE   = re.compile(r'(https?://\S+|www\.[a-z0-9.-]+|[a-z0-9-]+\.(?:com\.cn|com|cn|net|app|io))', re.I)
OLDDOM   = re.compile(r'auramate\.(net|app)', re.I)
BIRTH_RE = re.compile(r'(19|20)\d{2}\s*[年\-/.]\s*\d{1,2}\s*[月\-/.]\s*\d{1,2}\s*日?[^0-9]{0,6}'
                      r'(\d{1,2}\s*[:：时点]|子时|丑时|寅时|卯时|辰时|巳时|午时|未时|申时|酉时|戌时|亥时)')

items = []
for meta in sorted(f for f in os.listdir(D) if f.endswith('.meta')):
    surf, label = open(os.path.join(D, meta), encoding='utf-8').read().split('\n')[:2]
    raw = open(os.path.join(D, meta[:-5] + '.txt'), encoding='utf-8', errors='ignore').read()
    items.append((surf, label, re.sub(r'\s+', '', raw)))

def ex(t, w, span=14):
    i = t.find(w); a, b = max(0, i - span), min(len(t), i + len(w) + span)
    return ('…' if a else '') + t[a:b] + ('…' if b < len(t) else '')

PUBLIC = ('旁白', '标题文案', '字幕', '封面', '片内画面', '指定')   # 会上平台的面
hard = collections.defaultdict(list); gray = collections.defaultdict(list)
inner = collections.defaultdict(list); extra = []; dens = collections.Counter()

for surf, label, flat in items:
    pub = surf in PUBLIC
    for w in hard_words:
        if w in flat:
            (hard if pub else inner)[(surf, w)].append((label, ex(flat, w)))
    for w in gray_words:
        if w in flat:
            (gray if pub else inner)[(surf, w)].append((label, ex(flat, w)))
            if surf in ('片内画面', '封面') and w in ('运势', '宜忌', '签文', '灵签'):
                dens[w] += 1
    if not pub:
        continue
    if surf in ('片内画面', '封面') and not ALLOW_URL:
        m = URL_RE.search(flat)
        if m:
            extra.append((surf, label, '片内出现网址', m.group(0),
                          '抖音敏感期口径：任何一帧都没有网址 / 地址栏 / 二维码，片尾落版也不行。'
                          '别的平台要留品牌网址，得是明确允许过的 —— 那时加 --allow-url 跑'))
    m = OLDDOM.search(flat)
    if m:
        extra.append((surf, label, '老域名', m.group(0),
                      '域名一律 auramate.com.cn —— 录屏地址栏里的也算，要打补丁盖掉'))
    m = BIRTH_RE.search(flat)
    if m:
        extra.append((surf, label, '完整生辰', m.group(0),
                      '不出现可排盘的完整生辰（年月日 + 时）—— 遮掉时辰或换成假数据'))

R, Y, B, G, N = '\033[0;31m', '\033[0;33m', '\033[0;36m', '\033[0;32m', '\033[0m'
order = ['旁白', '标题文案', '字幕', '封面', '片内画面', '指定', '内部']
key = lambda kv: order.index(kv[0][0]) if kv[0][0] in order else 9
print(f"平台口径 {PLAT} —— 扫了 {len(items)} 段文本：" + " / ".join(
    f"{s}:{sum(1 for i in items if i[0]==s)}" for s in order if any(i[0] == s for i in items)))
print()

for (surf, w), hits in sorted(hard.items(), key=key):
    print(f"{R}✗ 硬违禁 [{surf}]「{w}」{N} ({len(hits)} 处)")
    for label, e in hits[:3]: print(f"    {label}: {e}")
    if w in TONE: print("    → 「替人决断」的写法。改主语：别写「我们告诉你答案」，"
                        "写产品在算什么、让读者自己看结论")
    elif w in FIX: print(f"    → {FIX[w]}")
    print()

for surf, label, kind, hit, fix in extra:
    print(f"{R}✗ {kind} [{surf}] {label}{N}: {hit}")
    print(f"    → {fix}\n")

for (surf, w), hits in sorted(gray.items(), key=lambda kv: -len(kv[1]))[:14]:
    print(f"{Y}⚠ 灰名单 [{surf}]「{w}」{N} ({len(hits)} 处) {FIX.get(w, '')}")
    for label, e in hits[:2]: print(f"    {label}: {e}")

nframe = sum(1 for i in items if i[0] == '片内画面')
if dens and nframe:
    print(f"\n{Y}⚠ 画面级密度：{', '.join(f'{w}×{c}帧' for w, c in dens.most_common())}（共 {nframe} 帧）{N}")
    print("    → 抖音判「不适宜公开」看的是结构不是词：画面持续出现 宜忌/运势/签文 = 提供占卜服务")

if inner:
    ws = sorted({w for _, w in inner})
    print(f"\n{B}○ 内部文档命中（不判失败，选题稿本来就会写这些词）{N}: {' '.join(ws[:16])}")

nh = sum(len(v) for v in hard.values()) + len(extra)
ng = sum(len(v) for v in gray.values())
print("\n" + "─" * 46)
print(f"硬违禁 {nh} 处 · 灰名单 {ng} 处 · 文本段 {len(items)} · 口径 {PLAT}")
print(f"{R}不能发。替换表见 skills/compliance-redlines/SKILL.md{N}" if nh
      else f"{G}✓ 词表层通过{N}（OCR 会认错字，✅ 不等于绝对安全）")
print("""
脚本查不了的，人工过：
  □ 封面大字单独再看一遍 —— 玩法名 / 栏目名 / 神煞名最容易漏
  □ 通篇口吻不是「我们来告诉你答案」（这条不靠词，靠主语）
  □ 敏感艺名用单字代号或打码
  □ 片尾落版只有品牌，没有二维码 / 站外指令 / 引导私加
  □ 不预测疾病 / 死亡 / 灾祸
  □ 玄学藏在 AI / 工程 / 古典文化壳子里，不正面 push""")
sys.exit(1 if nh else 0)
PY
rc=$?

# 串跑封建迷信语义层（另一套词表，管的是「这条片子在干什么」）
HERE=$(cd "$(dirname "$0")" && pwd)
if [ -n "$PROJ" ] && [ -f "$HERE/check-compliance.py" ]; then
  echo; echo "── 封建迷信层 check-compliance.py ──"
  /usr/bin/python3 "$HERE/check-compliance.py" --project "$P" || rc=1
fi
exit $rc
