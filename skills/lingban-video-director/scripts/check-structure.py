#!/usr/bin/env python3
"""check-structure.py — 灵伴短视频「有没有戏」结构闸门。

跟 video-master 的 check-compliance.py 是互补关系：
  那个查【词】（转运/改命/化解），这个查【结构】（对抗/节奏/结论形状/个人命例）。
🔴 被抖音判违规那一版，词表检查全绿 —— 所以结构合规仍需单独检查。
新片默认不执行旧的全部形式闸；按下方兼容说明使用。

用法:
  python3 check-structure.py --project <dir>          # 读 dir/clips.json (+ shots.tsv)
  python3 check-structure.py --project . --strict     # 兼容保留；不再把旧形式提示升级为失败
退出码: 0 全过 / 1 有 FAIL

兼容说明（2026-12-20）：新片先按 SKILL.md 完成完整稿与审批，再运行 check-production-gate.py。
本脚本默认只把结构性合规问题作为硬错误；旧开场、字数和胜负规则降为提示，不再拦截新文章型稿件。
"""
import argparse, json, os, re, sys

# ── 闸 1：开局对抗 ────────────────────────────────────────────
VERSUS = re.compile(r'(准还是|还是.{0,6}准|谁准|谁更准|谁赢|看谁|哪个更|比一比|对打|vs|VS|反而|相反|翻了|打脸)')
# 具名对手：模型名 / 门派名 / 版本号
NAMED = re.compile(r'(盲派|子平|紫微|Claude|Gemini|DeepSeek|Qwen|GPT|MiniMax|Opus|Flash|Pro版|Pro 版|R1|V4|V3|老款|新版)')

# ── 闸 3：结论形状 ────────────────────────────────────────────
NOCONCLUSION = re.compile(r'(测不出|没有显著|不显著|都差不多|没有数据支持|无法判断|说不清|没有结论)')
HASVERDICT   = re.compile(r'(最高|最低|反而|翻|赢|输|差.{0,4}道|高出|低.{0,4}道|多对|少对)')

# ── 闸 6：合规结构红线 ───────────────────────────────────────
REDLINES = [
    # ⚠ 这条曾漏报：xuanxue-loop 写的是「生辰是公历 1998 年 3 月 15 日上午 10 点」，
    #   没有「出生」二字。判违规看的是「有没有给出可排盘的具体生辰」，不是措辞。
    (re.compile(r'(生辰|八字|命主|此命|命盘).{0,30}((一九|二零|19|20)\d{2}|\d{4})\s*年'
                r'|((一九|二零|19|20)\d{2}|\d{4})\s*年.{0,16}(月|日).{0,20}'
                r'(出生|生的|生于|时出生|点|時|时辰|男命|女命)'),
     "出现可排盘的真实生辰 —— 用具体命例推算个人，是被判违规的直接原因"),
    (re.compile(r'(婚姻状况|哪年结婚|何时离婚|哪年离世|什么时候结婚|子女情况|父母.{0,3}情况).{0,20}(答案|选|是)'),
     "对个人人生结果作推算并给「正确答案」"),
    (re.compile(r'(大运换柱|正冲本宫|合动本宫|填实|伏吟).{0,20}(优先|排序|打分|依次)'),
     "教可照做的推算步骤 —— 命中「教授手段」"),
    (re.compile(r'(盘里的?信息.{0,8}(真|确实).{0,6}读|命理.{0,4}(确实|真的).{0,4}(有效|准|管用))'),
     "为术数有效性背书"),
    (re.compile(r'算命\s*AI|算命应用|占卜\s*AI'),
     "自称「算命 AI」并主张准确性"),
]
FRAME = re.compile(r'(只作参考|仅作.{0,10}参考|仅供.{0,10}参考|认识自己的参考|不作.{0,6}依据|不属于科学|传统文化里的一套说法|能打分的推理任务)')

def load(proj):
    p = os.path.join(proj, 'clips.json')
    try:
        with open(p, encoding='utf-8') as f:
            clips = json.load(f)
    except (OSError, json.JSONDecodeError) as exc:
        sys.exit(f"clips.json 无法读取：{exc}")
    if not isinstance(clips, list) or not clips:
        sys.exit("clips.json 必须是非空数组")
    texts = []
    for i, clip in enumerate(clips):
        if not isinstance(clip, dict) or not isinstance(clip.get('text'), str):
            sys.exit(f"clips[{i}] 必须是含字符串 text 的对象")
        texts.append(clip['text'])
    return texts

def shots_types(proj):
    p = os.path.join(proj, 'shots.tsv')
    if not os.path.isfile(p):
        return []
    out = []
    for line in open(p, encoding='utf-8'):
        f = line.rstrip('\n').split('\t')
        if len(f) >= 3:
            out.append(os.path.basename(f[2]).split('.')[0][:3] if f[1] == 'plate' else f[1])
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--project', required=True)
    ap.add_argument('--strict', action='store_true')
    ap.add_argument('--platform', choices=['douyin','bilibili'], default='douyin',
                    help='字数区间按平台分档 —— 混着统计必然出错')
    a = ap.parse_args()
    if a.strict:
        print("提示：--strict 为兼容参数，不再把旧开场、字数、数据位置或结论提示升级为失败。")
    T = load(a.project)
    n_char = sum(len(t) for t in T)
    fails, warns = [], []

    # 四条爆款的共同点不是「对抗」，是「第一句就说死观众能拿到什么」。四种形态任一即可。
    head = ''.join(T[:3])
    IMPACT  = re.compile(r'[0-9零一二三四五六七八九十百]+\s*(个百分点|%|分|道)|差\s*[0-9零一二三四五六七八九十.]+')
    SUSPEND = re.compile(r'(听着离谱|离谱|真较了个真|能不能|追得上|追上|敢不敢|你敢)')
    MENU    = re.compile(r'([一二三四五六七八九十\d]+)\s*(件事|个玩法|个功能|个角度|个方面|件|条|种|张|类|款|样).{0,10}(并列|讲|说|盘|测|看|认领|选)'
                         r'|(看|讲|说|盘|测)\s*[一二三四五六七八九十\d]+\s*(件事|样|件|条|种|个方面|个角度)')  # 「就看四样：龙、水、砂、向」动词在前也算报菜单
    forms = []
    if VERSUS.search(head) and NAMED.search(head): forms.append('对抗')
    if IMPACT.search(head):  forms.append('冲击数字')
    if SUSPEND.search(head): forms.append('离谱悬念')
    if MENU.search(head):    forms.append('报菜单')
    if not forms:
        warns.append(("闸1 开局形态",
            "前 3 句不属于旧样本的对抗 / 冲击数字 / 离谱悬念 / 报菜单。"
            "这是提示，不是失败；按新规则检查观众能否知道具体收获，文章和人物叙事可用自己的开场。"))

    # 「数据」不止是百分比。xuanxue-loop（有流量）用的是定性胜负判定：
    # 「一字不差，全对」「排成了壬戌」「差了一整天」—— 比百分比更抓人，必须认。
    QUANT = re.compile(r'[0-9零一二三四五六七八九十百]+\s*(道|分|%|种|张|步|个)|百分之')
    VERDICT = re.compile(r'(全对|全错|一字不差|对了|错了|排错|差了|翻了|反超|最高|最低|赢|输)')
    first_data = next((i + 1 for i, t in enumerate(T)
                       if QUANT.search(t) or VERDICT.search(t)), None)
    if first_data is None:
        warns.append(("闸2 数据速度", "全片没有具体数字；知识/叙事片可不使用数字，测评片应检查证据是否充分"))
    elif first_data > 3:
        warns.append(("闸2 数据速度",
            f"首个数据句在第 {first_data} 句。旧测评模板要求 ≤ 3；新规则按题材判断，不让数据位置打断文章或人物叙事"))

    tail = ''.join(T[-6:])
    if NOCONCLUSION.search(tail) and not HASVERDICT.search(tail):
        warns.append(("闸3 结论形状",
            "结尾只有「测不出/不显著/都差不多」。测评片应换真实有差异的切面；"
            "知识/观点片回答中心问题即可，人物片完成叙事即可，不强行分输赢"))

    LO, HI = (332, 900) if a.platform == 'douyin' else (740, 1950)
    if not (LO <= n_char <= HI):
        warns.append(
            ("闸4 字数", f"{n_char} 字，旧 {a.platform} 历史样本区间 {LO}–{HI}。"
                        "这只是提示；按本片目标时长和真实配音判断，不为凑字数删论证或拉长文章"))

    st = shots_types(a.project)
    if st:
        run = mx = 1
        for i in range(1, len(st)):
            run = run + 1 if st[i] == st[i-1] else 1
            mx = max(mx, run)
        if mx >= 4:
            warns.append(("闸5 节奏", f"有连续 {mx} 拍同型画面。预录片每 30 秒要换一次视觉语法。"))

    full = '\n'.join(T)
    for rx, why in REDLINES:
        m = rx.search(full)
        if m:
            fails.append(("闸6 合规结构", f"{why}\n        命中：…{m.group(0)[:40]}…"))

    fpos = next((i + 1 for i, t in enumerate(T) if FRAME.search(t)), None)
    if fpos is None:
        warns.append(("闸7 框定", "全片没有框定话术。若画面有常驻角标可忽略。"))
    elif fpos > len(T) * 0.4:
        warns.append(("闸7 框定", f"框定在第 {fpos}/{len(T)} 句，偏后。结论之后的免责不构成框定 —— "
                                  "压进前 15 秒，或用常驻角标承担。"))

    print(f"\n== 结构闸门[{a.platform}] —— {len(T)} 句 · {n_char} 字 · 首个数据句 {first_data or '无'}"
          f" · 开局形态 {'/'.join(forms) or '✗无'}\n")
    for k, v in fails: print(f"  ✗ FAIL  [{k}] {v}")
    for k, v in warns: print(f"  ! WARN  [{k}] {v}")
    if not fails and not warns: print("  ✓ 七道闸全过")
    print(f"\n  FAIL {len(fails)} · WARN {len(warns)}")
    if fails: print("  → 有 FAIL，别进制作。改完再跑。")
    print("  ⚠ 默认仅结构合规 FAIL 会阻止制作；仍需运行项目的词表与平台合规检查。\n")
    sys.exit(1 if fails else 0)

if __name__ == '__main__':
    main()
