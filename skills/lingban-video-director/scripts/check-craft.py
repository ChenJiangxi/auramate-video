#!/usr/bin/env python3
"""Check cover-title clarity and the spoken first sentence before script approval."""

import argparse
import json
import re
import sys
from pathlib import Path

GENERIC_OPENING = re.compile(
    r"^(大家好|各位好|各位朋友|哈喽|嗨|hello|欢迎(收看|观看|来到)|"
    r"今天[，,]?(我们|我)?(要|想)?(来)?(给大家|带大家|和大家|和你|跟大家|跟你|给你)?(讲|聊|了解|分享)|"
    r"今天[，,]?我们(要|想)?(来)?看(一个|一下|看)?|"
    r"今天[，,]?(我们|我)?(要|想)?(来)?看(一个|一下|看)|"
    r"今天[，,]?(我们|我)?(来)?说(说|一下|一个|几句)|"
    r"这期(视频)?[，,]?\s*(我们|我)?(来)?(讲|聊|说|看)|本期(视频)?[，,]?\s*(我们|我)?(来)?(讲|聊|说|看)|"
    r"咱们[，,]?\s*(今天)?(来)?(讲|聊|说|看)|"
    r"我是.{0,16}[，,](今天|这期|本期)|"
    r"你知道吗|你相信吗|你有没有想过|随着.{0,20}(发展|到来|进步)|在这个.{0,20}时代)",
    re.I
)
CLICKBAIT = re.compile(r"震惊|不看后悔|史上最强|彻底颠覆|全网都在看|紧急通知|那些事儿|不得不说的秘密|你必须知道")
CLICKBAIT_WARNING = re.compile(r"必看")
GENERIC_COVER = re.compile(
    r"^(八字分析|八字|命理|命理分析|大运流年|大运|流年|五行|十神|天干地支|紫微斗数|星座|算命|"
    r"AI\s*算命|视频脚本|知识分享|科普|干货分享)$",
    re.I
)
PLACEHOLDER = re.compile(r"^(标题|视频标题|封面标题|待填写|待定)$")


def frontmatter(text):
    if not text.startswith("---\n"):
        return {}
    end = text.find("\n---", 4)
    if end < 0:
        return {}
    data = {}
    for line in text[4:end].splitlines():
        if ":" in line and not line.startswith((" ", "\t")):
            key, value = line.split(":", 1)
            data[key.strip()] = value.strip().strip('"\'')
    return data


def visible_len(text):
    return len(re.sub(r"[\s*_`#｜|]", "", text))


def first_sentence(text):
    text = text.strip()
    pairs = {"“": "”", "「": "」", "『": "』", "《": "》", "‘": "’", "（": "）", "(": ")", "【": "】", '"': '"'}
    closing = []
    for index, char in enumerate(text):
        if closing and char == closing[-1]:
            closing.pop()
            continue
        if char in pairs:
            closing.append(pairs[char])
            continue
        if not closing and char in "。！？!?":
            return text[:index + 1]
    return text


def quoted_example(text, hit=None):
    if (re.match(r"^\s*大家好[，,]?\s*(不是|并不是|为何不是|为什么不是)", text)
            or re.match(r"^\s*那些事儿[，,]?\s*(?:(?:为什么|为何)(?:不是)?|不是|并非)", text)
            or re.match(r"^\s*不看后悔[，,]?\s*为什么不是", text)):
        return True
    for match in re.finditer(r"[“「『《‘\"].+?[”」』》’\"]", text):
        if hit is not None and hit not in match.group(0):
            continue
        if text[:match.start()].strip() or text[match.end():].strip():
            return True
    return False


def strip_markup(text):
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"\1", text)
    text = re.sub(r"__([^_]+)__", r"\1", text)
    text = re.sub(r"(?<!\*)\*([^*\n]+)\*(?!\*)", r"\1", text)
    text = re.sub(r"`([^`]+)`", r"\1", text)
    text = re.sub(r"(?m)^\s{0,3}#{1,6}\s+", "", text)
    text = re.sub(r"(?m)^\s*>\s?", "", text)
    return re.sub(r"^\s*(?:[-+*]|\d+[.)])\s+", "", text.strip())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", required=True)
    parser.add_argument("--max-cover", type=int, default=20, help="封面标题提示字数，默认 20")
    parser.add_argument("--strict", action="store_true", help="提示也视为失败")
    args = parser.parse_args()
    root = Path(args.project).expanduser().resolve()
    failures, warnings = [], []

    try:
        script = (root / "script.md").read_text(encoding="utf-8")
        meta = frontmatter(script)
    except OSError as exc:
        print(f"FAIL 无法读取 script.md：{exc}", file=sys.stderr)
        return 1
    try:
        clips = json.loads((root / "clips.json").read_text(encoding="utf-8"))
        first = first_sentence(strip_markup(clips[0]["text"]))
    except (OSError, json.JSONDecodeError, KeyError, IndexError, TypeError, AttributeError) as exc:
        print(f"FAIL 无法读取首个口播句：{exc}", file=sys.stderr)
        return 1

    cover = meta.get("cover_title", "").strip()
    heading = re.search(r"(?m)^#\s+(.+)$", script)
    title = heading.group(1).strip() if heading else ""
    if not cover:
        failures.append("script.md frontmatter 缺少 cover_title；先写一个能独立说清主旨的封面标题")
    elif PLACEHOLDER.fullmatch(cover):
        failures.append(f"封面标题仍是占位符「{cover}」")
    elif GENERIC_COVER.fullmatch(cover):
        warnings.append(f"封面「{cover}」只有题材，没有说明具体要讲什么")
    if visible_len(cover) > args.max_cover:
        warnings.append(f"封面标题 {visible_len(cover)} 字，超过 {args.max_cover} 字提示线；删修饰词，只留一个主旨")
    if re.search(r"[；;｜]|——", cover):
        warnings.append("封面标题含多个分句或副标题痕迹；只留一个主旨，排版换行不等于再加一个标题")
    if not title:
        warnings.append("script.md 没有一级标题")
    elif PLACEHOLDER.fullmatch(title):
        failures.append("视频标题仍是占位符，必须换成能点明主旨的标题")
    elif GENERIC_COVER.fullmatch(title):
        warnings.append(f"视频标题「{title}」只有题材，没有说明具体要讲什么")

    opening_probe = first.lstrip("“”「」『』《》‘’\"'")
    opening_match = GENERIC_OPENING.search(opening_probe)
    if opening_match:
        if quoted_example(first, opening_match.group(0)):
            warnings.append(f"首句引用反例进行评价，需人工确认：「{first}」")
        else:
            failures.append(f"首句是问候、报题或空泛铺垫：「{first}」")
    if re.search(r"到底(准不准|是什么|好不好)|真的假的", first) and visible_len(first) < 28:
        warnings.append(f"首句可能是抽象大问题：「{first}」；换成具体结果、人物动作或冲突")
    if visible_len(first) > 60:
        warnings.append(f"首句 {visible_len(first)} 字，信息可能过多；只留下最抓人的一个信息点")
    for label, text in (("封面标题", cover), ("视频标题", title), ("首句", first)):
        clickbait_match = CLICKBAIT.search(text)
        if clickbait_match:
            if quoted_example(text, clickbait_match.group(0)):
                warnings.append(f"{label}引用反例进行评价，需人工确认：「{text}」")
            else:
                failures.append(f"{label}含夸张点击诱饵词：「{text}」")
        if CLICKBAIT_WARNING.search(text):
            warnings.append(f"{label}含「必看」，确认是真实推荐还是否定语境：「{text}」")

    print(f"封面：{cover or '（缺失）'}")
    print(f"首句：{first}")
    for message in failures:
        print(f"FAIL  {message}")
    for message in warnings:
        print(f"WARN  {message}")
    print(f"\nFAIL {len(failures)} · WARN {len(warnings)}")
    print("机械检查不能判断悬念是否诚实、封面与正文是否跑题；仍须按验收清单人工审读。")
    return 1 if failures or (args.strict and warnings) else 0


if __name__ == "__main__":
    sys.exit(main())
