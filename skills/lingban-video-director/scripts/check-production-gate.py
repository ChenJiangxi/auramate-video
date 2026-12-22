#!/usr/bin/env python3
"""Fail before TTS when the approved script or narration is missing or stale."""

import argparse
import hashlib
import json
import re
import sys
import unicodedata
from pathlib import Path

TYPES = ("knowledge", "opinion", "benchmark", "story", "list", "edit")
ORIGINAL_TYPES = tuple(t for t in TYPES if t != "edit")
NUMERALS = set("零〇一二三四五六七八九十百千万亿两")


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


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


def compact(text):
    return re.sub(r"\s+", "", text)


def protect_fenced_text(text, code_token):
    lines = text.splitlines(keepends=True)
    output = []
    index = 0
    while index < len(lines):
        marker = fence_opening(lines[index])
        if not marker:
            output.append(lines[index])
            index += 1
            continue
        index += 1
        content = []
        while index < len(lines) and not fence_closing(lines[index], marker):
            content.append(lines[index])
            index += 1
        closed = index < len(lines)
        if closed:
            index += 1
        token = code_token("".join(content))
        if closed and index < len(lines):
            token += "\n"
        output.append(token)
    return "".join(output)


def plain_markdown(text, compress=True):
    code_spans = []

    def code_token(code):
        code_spans.append(code)
        return f"\x00CODE{len(code_spans) - 1}\x01"

    def protect_code(match):
        return code_token(match.group(1))

    text = protect_fenced_text(text, code_token)
    text = re.sub(r"`([^`]+)`", protect_code, text)
    text = re.sub(r"<!--.*?-->", "", text, flags=re.S)
    text = re.sub(r"\[([^\]]+)\]\((?:[^()]|\([^()]*\))*\)", r"\1", text)
    text = re.sub(r"\*\*(.+?)\*\*", r"\1", text)
    text = re.sub(r"__([^_]+)__", r"\1", text)
    text = re.sub(r"(?<!\*)\*([^*\n]+)\*(?!\*)", r"\1", text)
    text = re.sub(r"(?m)^\s{0,3}#{2,6}\s+", "", text)
    text = re.sub(r"(?m)^\s*>\s?", "", text)
    text = re.sub(r"(?m)^\s{0,3}(?:[-*_]\s*){3,}$", "", text)
    text = re.sub(r"(?m)^\s*(?:[-+*]|\d+[.)])\s+", "", text)
    for index, code in enumerate(code_spans):
        text = text.replace(f"\x00CODE{index}\x01", code)
    return compact(text) if compress else text


FENCE_OPENING = re.compile(r"^\s{0,3}([`~]{3,})[^\n]*(?:\n|$)")


def fence_opening(line):
    match = FENCE_OPENING.match(line)
    return match.group(1) if match else None


def fence_closing(line, marker):
    char = re.escape(marker[0])
    return re.match(rf"^\s{{0,3}}{char}{{{len(marker)},}}\s*(?:\n|$)", line) is not None


def script_body(text):
    if text.startswith("---\n"):
        end = text.find("\n---", 4)
        if end >= 0:
            text = text[end + 4:]
    lines = []
    in_body = False
    in_fence = False
    fence = None
    for line in text.splitlines(keepends=True):
        marker = fence_opening(line)
        if in_fence:
            if in_body:
                lines.append(line)
            if marker and fence_closing(line, fence):
                in_fence = False
                fence = None
            continue
        if marker:
            if in_body:
                lines.append(line)
            in_fence = True
            fence = marker
            continue
        if not in_body and re.match(r"^##\s+正文\s*$", line.strip()):
            in_body = True
            continue
        if in_body and re.match(r"^\s{0,3}##\s+", line):
            break
        if in_body:
            lines.append(line)
    if not in_body:
        return None
    return plain_markdown("".join(lines))


CN_RANGE_CORE = r"[零〇一二两三四五六七八九十百千]+(?:点[零〇一二两三四五六七八九]+)?"
NUM_CORE = rf"(?:-?\d+(?:\.\d+)?|-?{CN_RANGE_CORE})"
RANGE_UNIT = re.compile(
    rf"(?<![0-9零〇一二两三四五六七八九十百千万亿])(?P<left>{NUM_CORE})\s*(?P<connector>[-—–~～]|到|至)\s*"
    rf"(?P<right>{NUM_CORE})\s*(?P<unit>万|亿|%)"
)
SHARED_PERCENT_RANGE = re.compile(
    rf"百分之(?P<left>{NUM_CORE})\s*(?P<connector>[-—–~～]|到|至)\s*"
    rf"(?!百分之)(?P<right>{NUM_CORE})(?![\d零〇一二两三四五六七八九十百千万亿%])"
)
COMMON_UNIT = r"m/s|km/h|摄氏度|°c|℃|kb|mb|gb|tb|字节|°|B|K|米每秒|公里每小时|毫秒|分钟|小时|摄氏度|公里|厘米|米|秒|天|年|元|字|句|条|次|个|道|分|岁|倍|ms|km|cm|m|s|kg|kw|kcal|°c|℃"
COMMON_RANGE = re.compile(
    rf"(?P<left>{NUM_CORE})(?:\s*(?P<left_unit>{COMMON_UNIT}))?\s*"
    rf"(?P<connector>[-—–~～]|到|至)\s*(?P<right>{NUM_CORE})\s*(?P<right_unit>{COMMON_UNIT})(?![A-Za-z])",
    re.I,
)
UNIT_RANGE = re.compile(
    r"(?<![A-Za-z])(m/s|km/h|米/秒|公里/小时|ms|km|cm|m|s|B|K|kg|kw|kcal|°c|℃|毫秒|公里|摄氏度)\s*[-—–~～]\s*"
    r"(?=-?(?:\d|[零〇一二两三四五六七八九十百千万亿]))",
    re.I,
)


def normalize_common_range(match):
    left_unit = match.group("left_unit")
    right_unit = match.group("right_unit")
    if right_unit == "分" and match.string[match.end():].startswith("之"):
        return match.group(0)
    if left_unit and left_unit.lower() != right_unit.lower():
        return match.group(0)
    return (match.group("left") + right_unit + "到"
            + match.group("right") + right_unit)


def normalize_model_ids(text):
    text = re.sub(
        r"(?<![A-Za-z])(?:[A-Za-z]\s+){1,}[A-Za-z](?![A-Za-z])",
        lambda m: m.group(0).replace(" ", ""),
        text,
    )
    text = re.sub(r"(?<=[A-Za-z])-(\d+)-(\d+)", r"-\1.\2", text)
    return re.sub(r"(?<=[A-Za-z])-(?=\d)", "", text)


def separate_chinese_version_parameters(text):
    return re.sub(
        rf"([{CN_ALL}]+点[{CN_SIMPLE}])([{CN_ALL}]+亿)",
        r"\1 \2",
        text,
    )


def normalize_model_and_units(text):
    text = separate_chinese_version_parameters(text)
    text = UNIT_RANGE.sub(lambda m: m.group(1) + "到", text)
    text = normalize_model_full_date(text)
    text = normalize_model_compact_date(text)
    text = normalize_model_month_day(text)
    text = normalize_model_parameters(text)
    text = normalize_model_date_suffix(text)
    return normalize_model_ids(text)


MODEL_PARAMETER = re.compile(
    r"([A-Za-z][A-Za-z_-]*\s*\d+(?:\.\d+)*)-(\d+(?:\.\d+)?B)(?![A-Za-z0-9_])",
    re.I,
)
MODEL_FULL_DATE = re.compile(
    r"([A-Za-z][A-Za-z0-9_. -]*?)-(\d{4})-(\d{2})-(\d{2})(?![A-Za-z0-9_])"
)
MODEL_COMPACT_DATE = re.compile(
    r"([A-Za-z][A-Za-z0-9_. -]*?)-(\d{8})(?![A-Za-z0-9_])"
)
MODEL_MONTH_DAY = re.compile(
    r"([A-Za-z][A-Za-z0-9_. -]*?)-(\d{2})-(\d{2})(?![A-Za-z0-9_])"
)
MODEL_DATE_SUFFIX = re.compile(r"([A-Za-z][A-Za-z0-9_. -]*\d+[A-Za-z]*)-((?:0\d|1[0-2])\d{2})(?![A-Za-z0-9_])")


def normalize_model_month_day(text):
    return MODEL_MONTH_DAY.sub(lambda m: m.group(1) + " 日期" + m.group(2) + m.group(3), text)


def normalize_model_compact_date(text):
    return MODEL_COMPACT_DATE.sub(lambda m: m.group(1) + " 日期" + m.group(2), text)


def normalize_model_full_date(text):
    return MODEL_FULL_DATE.sub(lambda m: m.group(1) + " 日期" + "".join(m.groups()[1:]), text)


def normalize_model_parameters(text):
    return MODEL_PARAMETER.sub(r"\1 \2", text)


def normalize_model_date_suffix(text):
    return MODEL_DATE_SUFFIX.sub(lambda m: m.group(1) + " 日期" + m.group(2), text)


CHINESE_DATE = re.compile(
    r"(\d{4}|[零〇一二两三四五六七八九十百千]+)\s*年\s*"
    r"(\d{1,2}|[零〇一二两三四五六七八九十]+)\s*月\s*"
    r"(\d{1,2}|[零〇一二两三四五六七八九十]+)\s*[日号]"
)


ARABIC_DATE = re.compile(r"(?<!\d)(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*[日号]")
ISO_DATE = re.compile(r"(?<!\d)(\d{4})-(\d{1,2})-(\d{1,2})(?!\d)")
DOT_DATE = re.compile(r"(?<!\d)(\d{4})\.(\d{1,2})\.(\d{1,2})(?!\d)")
SLASH_DATE = re.compile(r"(?<!\d)(\d{4})/(\d{1,2})/(\d{1,2})(?!\d)")
MONTH_DAY_DATE = re.compile(
    r"(?<![\d零〇一二两三四五六七八九])(\d{1,2}|[零〇一二两三四五六七八九十]+)\s*月\s*"
    r"(\d{1,2}|[零〇一二两三四五六七八九十]+)\s*[日号]"
)


def compact_date(year, month, day):
    year, month, day = int(year), int(month), int(day)
    if 1 <= month <= 12 and 1 <= day <= 31:
        return f"{year:04d}{month:02d}{day:02d}"
    return None


def normalize_chinese_dates(text):
    def number(value):
        if value.isdigit():
            return int(value)
        if all(char in CN_DIGITS for char in value):
            return int("".join(str(CN_DIGITS[char]) for char in value))
        return chinese_integer(value)

    def replace_chinese(match):
        value = compact_date(number(match.group(1)), number(match.group(2)), number(match.group(3)))
        return "日期" + value if value else match.group(0)

    def replace_arabic(match):
        value = compact_date(*match.groups())
        return "日期" + value if value else match.group(0)

    def replace_month_day(match):
        month, day = number(match.group(1)), number(match.group(2))
        if 1 <= month <= 12 and 1 <= day <= 31:
            return f"日期{month:02d}{day:02d}"
        return match.group(0)

    text = CHINESE_DATE.sub(replace_chinese, text)
    text = ARABIC_DATE.sub(replace_arabic, text)
    text = ISO_DATE.sub(replace_arabic, text)
    text = DOT_DATE.sub(replace_arabic, text)
    text = SLASH_DATE.sub(replace_arabic, text)
    return MONTH_DAY_DATE.sub(replace_month_day, text)


DATE_TOKEN = re.compile(r"日期(\d{8}|\d{4})")


def date_values(text):
    normalized = normalize_numeric_structure(unicodedata.normalize("NFKC", text))
    return DATE_TOKEN.findall(normalized)


def mask_date_numbers(text):
    return DATE_TOKEN.sub("x", text)


def normalize_numeric_structure(text):
    text = text.replace("千兆字节", "gb").replace("兆字节", "mb").replace("千字节", "kb").replace("吉字节", "gb").replace("太字节", "tb")
    text = text.replace("千克", "kg").replace("公斤", "kg").replace("千瓦", "kw").replace("千卡", "kcal").replace("千米", "公里")
    text = normalize_model_and_units(text)
    text = normalize_chinese_dates(text)
    text = re.sub(r"杠(?=日期\d{4,8})", "", text)
    text = normalize_model_parameters(text)
    text = re.sub(
        r"(?P<num>[一二两三四五六七八九])点[，,、\s]*(?P=num)",
        lambda m: m.group("num") + "点" + m.group("num"),
        text,
    )
    text = SHARED_PERCENT_RANGE.sub(
        lambda m: "百分之" + m.group("left") + m.group("connector")
        + "百分之" + m.group("right"),
        text,
    )
    text = re.sub(rf"负\s*百分之({NUM_CORE})", r"-\1%", text)
    text = re.sub(rf"零下\s*({NUM_CORE})", r"-\1", text)
    text = text.replace("百分之", "%")
    text = RANGE_UNIT.sub(
        lambda m: m.group("left") + m.group("unit") + m.group("connector")
        + m.group("right") + m.group("unit"),
        text,
    )
    text = COMMON_RANGE.sub(normalize_common_range, text)
    text = re.sub(r"负(?=[0-9零〇一二两三四五六七八九十百千万亿])", "-", text)
    edge = "0-9零〇一二两三四五六七八九十百千万亿%"
    text = re.sub(rf"(?<=[{edge}])\s*[-—–~～]\s*(?=-?[{edge}])", "到", text)
    text = re.sub(rf"(?<=[{edge}])\s*(?:到|至)\s*(?=-?[{edge}])", "到", text)
    return text


def spoken_key(text):
    """Ignore pronunciation-only number/punctuation changes, retain other wording."""
    text = normalize_fractions_speech(text)
    text = unicodedata.normalize("NFKC", text)
    text = UNIT_RANGE.sub(lambda m: m.group(1) + "到", text)
    text = re.sub(r"(?<=\d)\s*M(?![A-Za-z])", "兆", text)
    text = text.lower()
    text = re.sub(r"正(?=[0-9零〇一二两三四五六七八九十百千万亿])", "", text)
    text = normalize_numeric_structure(text)
    text = re.sub(r"\bo\s*(?=[0-9零〇一二两三四五六七八九十百千万亿])", "欧", text)
    text = re.sub(r"(?<=\d)o(?![a-z0-9])", "欧", text)
    text = re.sub(r"(?<=[零〇一二两三四五六七八九十百千万亿])\s*o(?![a-z0-9])", "欧", text)
    text = normalize_times(text)
    text = re.sub(r"(时长\d+(?:\.\d+)?)\s*[-—–~～]\s*(?=时长)", r"\1到", text)
    text = re.sub(r"(?<![\d+])\+(?=\d)", "", text)
    text = re.sub(r"正(?=[0-9零〇一二两三四五六七八九十百千万亿])", "", text)
    text = re.sub(r"-(?=[0-9零〇一二两三四五六七八九十百千万亿])", "负", text)
    ratio_edge = "0-9零〇一二两三四五六七八九十百千万亿"
    text = re.sub(rf"(?<=[{ratio_edge}])\s*[:：]\s*(?=[{ratio_edge}])", "比", text)
    text = re.sub(rf"(?<=[{ratio_edge}])\s*比\s*(?=[{ratio_edge}])", "比", text)
    text = text.replace("百分之", "%").replace("分之", "")
    unit_edge = "0-9零〇一二两三四五六七八九十百千万亿"
    text = re.sub(rf"(?<=[{unit_edge}])\s*(?:m/s|米/秒|米每秒)", "米每秒", text)
    text = re.sub(rf"(?<=[{unit_edge}])\s*(?:km/h|公里/小时|公里每小时)", "公里每小时", text)
    text = re.sub(rf"(?<=[{unit_edge}])\s*ms(?![a-z])", "毫秒", text)
    text = re.sub(rf"(?<=[{unit_edge}])\s*km(?![a-z])", "公里", text)
    text = re.sub(rf"(?<=[{unit_edge}])\s*cm(?![a-z])", "厘米", text)
    text = re.sub(rf"(?<=[{unit_edge}])\s*s(?![a-z])", "秒", text)
    text = re.sub(rf"(?<=[{unit_edge}])\s*m(?![a-z])", "米", text)
    text = re.sub(rf"(?<=[{unit_edge}])\s*b(?![a-z])", "亿", text)
    text = re.sub(rf"(?<=[{unit_edge}])\s*k(?![a-z])", "千", text)
    text = text.replace("兆", "百万")
    text = text.replace("°c", "摄氏度").replace("千米", "公里").replace("秒钟", "秒")
    text = re.sub(rf"(?<=[{unit_edge}])\s*°(?![a-z])", "度", text)
    decimal_edge = "0-9零〇一二两三四五六七八九十百千万亿"
    text = re.sub(rf"(?<=[{decimal_edge}])点(?=[{decimal_edge}])", "", text)
    out = []
    for char in text:
        category = unicodedata.category(char)
        if char == "%":
            out.append(char)
            continue
        if char.isspace() or category[0] in ("P", "Z", "C"):
            continue
        if char.isdigit() or char in NUMERALS:
            continue
        out.append(char)
    key = "".join(out)
    range_units = r"m/s|km/h|kb|mb|gb|tb|字节|度|米每秒|公里每小时|毫秒|分钟|小时|摄氏度|公里|厘米|米|秒|天|年|元|字|句|条|次|个|道|分|岁|倍|kg|kw|kcal|b|%"
    return re.sub(
        rf"(?P<left_neg>负)?(?P<unit>{range_units})到(?P<right_neg>负)?(?P=unit)(?!每秒|每小时|[A-Za-z])",
        lambda m: (m.group("left_neg") or "") + "到"
        + (m.group("right_neg") or "") + m.group("unit"),
        key,
    )


CN_DIGITS = {"零": 0, "〇": 0, "一": 1, "二": 2, "两": 2, "三": 3,
             "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9}
CN_UNITS = {"十": 10, "百": 100, "千": 1000, "万": 10000, "亿": 100000000}
CN_SIMPLE = "零〇一二两三四五六七八九"
CN_ALL = CN_SIMPLE + "十百千万亿"
NUMBER_TOKEN = re.compile(
    rf"-?\d+(?:\.\d+)?(?:[KkM兆](?![A-Za-z])|[十百千万亿]*[Bb兆]?)?|-?(?:[{CN_ALL}]+点[{CN_SIMPLE}]+[万亿]?[Bb兆]?|[{CN_ALL}]+[Bb兆]?)"
)


def chinese_integer(token):
    if not token:
        return 0
    if not any(char in CN_UNITS for char in token):
        return int("".join(str(CN_DIGITS[char]) for char in token))
    total = section = number = 0
    last_unit = 0
    explicit_zero = False
    for char in token:
        if char in CN_DIGITS:
            number = CN_DIGITS[char]
            if char in ("零", "〇") and last_unit:
                explicit_zero = True
            continue
        unit = CN_UNITS[char]
        if unit < 10000:
            section += (number if number else 1) * unit
        elif unit == 10000:
            section += number
            total += (section if section else 1) * unit
            section = 0
        else:
            section += number
            base = total + section if (total or section) else 1
            total = base * unit
            section = 0
        last_unit = unit
        explicit_zero = False
        number = 0
    if number and last_unit and not explicit_zero:
        number *= max(1, last_unit // 10)
    return total + section + number


def chinese_number(token):
    if "点" not in token:
        return chinese_integer(token)
    left, right = token.split("点", 1)
    whole = chinese_integer(left)
    if not right or any(char not in CN_DIGITS for char in right):
        return whole
    fraction = "".join(str(CN_DIGITS[char]) for char in right)
    from decimal import Decimal
    return Decimal(f"{whole}.{fraction}")


TIME_ARABIC = re.compile(
    r"(?:(上午|下午|晚上|凌晨|早上|中午)\s*)?(?<!\d)([01]?\d|2[0-3])\s*:\s*([0-5]\d)(?!\d)"
)
TIME_HOUR = rf"(?:\d+|[{CN_ALL}]+)"
TIME_MINUTE = rf"(?:\d+|[{CN_ALL}]+)"
TIME_CHINESE = re.compile(
    rf"(?:(上午|下午|晚上|凌晨|早上|中午)\s*)?({TIME_HOUR})\s*[点时]\s*(?:钟\s*)?(?:整\s*)?(?!\s*分)"
    rf"(?:(半)|({TIME_MINUTE})\s*分|(零[{CN_SIMPLE}]+|[{CN_ALL}]*十[{CN_ALL}]*|\d{{2}}))?(?![\d{CN_ALL}])"
)


PERIOD_RANGE = re.compile(
    rf"(?P<period>上午|下午|晚上|凌晨|早上|中午)(?P<first>\s*(?P<first_hour>{TIME_HOUR})\s*[点时]\s*(?:钟\s*)?(?:整\s*)?(?!\s*分)"
    rf"(?:半|{TIME_MINUTE}\s*分|零[{CN_SIMPLE}]+|[{CN_ALL}]*十[{CN_ALL}]*|\d{{2}})?)\s*(?:到|至|[-—–~～])\s*(?P<second>(?P<second_hour>{TIME_HOUR})\s*[点时])"
)


PERIOD_CLOCK_RANGE = re.compile(
    r"(?P<period>上午|下午|晚上|凌晨|早上|中午)(?P<first>\d{1,2}:\d{2})\s*"
    r"(?:到|至|[-—–~～])\s*(?P<second>\d{1,2}:\d{2})"
)


def inherit_time_period(text):
    def replace(match):
        period = match.group("period")
        second_period = period
        first_hour = time_number(match.group("first_hour"))
        second_hour = time_number(match.group("second_hour"))
        if (period == "晚上" and 0 <= second_hour <= 6
                and (first_hour == 12 or second_hour < first_hour)):
            second_period = "凌晨"
        return period + match.group("first") + "到" + second_period + match.group("second")
    text = PERIOD_RANGE.sub(replace, text)
    def replace_clock(match):
        period = match.group("period")
        second_period = period
        first_hour = int(match.group("first").split(":")[0])
        second_hour = int(match.group("second").split(":")[0])
        if period == "晚上" and 0 <= second_hour <= 6 and (first_hour == 12 or second_hour < first_hour):
            second_period = "凌晨"
        return period + match.group("first") + "到" + second_period + match.group("second")
    return PERIOD_CLOCK_RANGE.sub(replace_clock, text)


def time_number(value):
    return int(value) if value.isdigit() else chinese_integer(value)


def apply_time_period(period, hour):
    if period in ("下午", "晚上") and 1 <= hour <= 11:
        hour += 12
    if period in ("晚上", "凌晨") and hour == 12:
        hour = 0
    if period == "中午" and hour == 1:
        hour = 13
    return hour


def parse_time(match, chinese=False):
    if chinese:
        period = match.group(1)
        hour = apply_time_period(period, time_number(match.group(2)))
        if match.group(3):
            minute = 30
        elif match.group(4):
            minute_text = match.group(4)
            if minute_text.isdigit():
                minute = int(minute_text)
            else:
                if (not (len(minute_text) == 1 and minute_text in CN_DIGITS)
                        and "十" not in minute_text and not minute_text.startswith("零")):
                    return None
                minute = chinese_integer(minute_text)
        elif match.group(5):
            minute = time_number(match.group(5))
        else:
            minute = 0
    else:
        hour = apply_time_period(match.group(1), int(match.group(2)))
        minute = int(match.group(3))
    return (hour, minute) if 0 <= hour <= 23 and 0 <= minute <= 59 else None


def ratio_time_context(text, match):
    minute = match.groupdict().get("right") or match.group(3)
    if minute.startswith("0"):
        return False
    before = text[:match.start()]
    after = text[match.end():]
    prefix = re.search(r"(?:比例|画幅|竖屏|横屏|宽高比)(?:是|为|：|:)?\s*$", before)
    suffix = re.match(r"\s*的?(?:比例|画幅|竖屏|横屏|宽高比)", after)
    return bool(prefix or suffix)


def time_values(text):
    text = unicodedata.normalize("NFKC", text)
    text = mask_version_numbers(text)
    text = inherit_time_period(text)
    found = []
    for match in TIME_ARABIC.finditer(text):
        if ratio_time_context(text, match):
            continue
        value = parse_time(match)
        if value:
            found.append((match.start(), value))
    for match in TIME_CHINESE.finditer(text):
        value = parse_time(match, chinese=True)
        if value:
            found.append((match.start(), value))
    return [value for _, value in sorted(found)]


def normalize_times(text, mask=False):
    text = mask_version_numbers(text)
    text = inherit_time_period(text)
    def replace(match, chinese=False):
        if not chinese and ratio_time_context(text, match):
            return match.group(0)
        value = parse_time(match, chinese=chinese)
        if not value:
            return match.group(0)
        if mask:
            return "x" * len(match.group(0))
        return f"时间{value[0]:02d}{value[1]:02d}"
    text = TIME_ARABIC.sub(replace, text)
    return TIME_CHINESE.sub(lambda m: replace(m, chinese=True), text)


def mask_time_numbers(text):
    return normalize_times(unicodedata.normalize("NFKC", text), mask=True)


ARABIC_FRACTION = re.compile(r"(?<![\d/])(\d+(?:\.\d+)?)\s*/\s*(\d+(?:\.\d+)?)(?![\d/])")
CHINESE_FRACTION = re.compile(rf"(?!百分之)(\d+|[{CN_ALL}]+)分之(\d+|[{CN_ALL}]+)")


def fraction_number(value):
    from decimal import Decimal
    if value.isdigit() or re.fullmatch(r"\d+\.\d+", value):
        return Decimal(value).normalize()
    if "点" in value:
        return Decimal(str(chinese_number(value))).normalize()
    return Decimal(chinese_integer(value)).normalize()


def fraction_values(text):
    found = []
    for match in ARABIC_FRACTION.finditer(text):
        found.append((match.start(), (fraction_number(match.group(1)), fraction_number(match.group(2)))))
    for match in CHINESE_FRACTION.finditer(text):
        found.append((match.start(), (fraction_number(match.group(2)), fraction_number(match.group(1)))))
    return [value for _, value in sorted(found)]


def mask_fraction_numbers(text):
    text = ARABIC_FRACTION.sub("x", text)
    return CHINESE_FRACTION.sub("x", text)


def normalize_fractions_speech(text):
    text = ARABIC_FRACTION.sub("分数", text)
    return CHINESE_FRACTION.sub("分数", text)


def number_values(text):
    from decimal import Decimal
    text = mask_time_numbers(text)
    text = mask_version_numbers(text)
    text = mask_fraction_numbers(text)
    text = normalize_numeric_structure(text).replace("百分之", "").replace("分之", "")
    text = mask_date_numbers(text)
    text = mask_duration_numbers(text)
    text = mask_full_clock_numbers(text)
    text = mask_short_clock_numbers(text)
    text = re.sub(rf"(?<=[\d{CN_SIMPLE}])\s+([BbKkM])(?![A-Za-z])", r"\1", text)
    text = re.sub(r"(?<=[\d零〇一二两三四五六七八九])\s+(?=[万亿])", "", text)
    text = re.sub(rf"(?<=[万亿])\s+(?=[\d{CN_ALL}])", "", text)
    text = re.sub(r"(?<=\d),(?=\d{3}(?:\D|$))", "", text)
    values = []
    previous_end = None
    previous_unit = 0
    for match in NUMBER_TOKEN.finditer(text):
        raw = match.group(0)
        negative = raw.startswith("-")
        token = raw[1:] if negative else raw
        unsigned_raw = token
        factor = 1
        if token.endswith(("B", "b")):
            factor *= 1000000000
            token = token[:-1]
        elif token.endswith("兆"):
            factor *= 1000000
            token = token[:-1]
        elif token.endswith(("K", "k")):
            factor *= 1000
            token = token[:-1]
        elif token.endswith("M"):
            factor *= 1000000
            token = token[:-1]
        if token[0].isdigit() or "点" in token:
            suffix = re.search(r"[十百千万亿]+$", token)
            if suffix:
                unit_text = suffix.group(0)
                for unit_char in unit_text:
                    factor *= CN_UNITS[unit_char]
                token = token[:-len(unit_text)]
        value = Decimal(token) if token[0].isdigit() else Decimal(str(chinese_number(token)))
        value = (value * factor).normalize()
        if negative:
            value = -value
        if values and previous_unit and previous_end == match.start():
            if unsigned_raw in ("万", "亿") and previous_unit >= 10000:
                values[-1] = (values[-1] * CN_UNITS[unsigned_raw]).normalize()
            else:
                if (unsigned_raw[-1] not in CN_UNITS and len(unsigned_raw) == 1
                        and not unsigned_raw.startswith("0")):
                    value = (value * max(1, previous_unit // 10)).normalize()
                values[-1] = (values[-1] + value).normalize()
        else:
            values.append(value)
        previous_end = match.end()
        previous_unit = CN_UNITS.get(unsigned_raw[-1], 0)
    return values


VERSION_PREFIX = r"[a-z][a-z_-]*"
VERSION_ARABIC = re.compile(rf"(?P<prefix>{VERSION_PREFIX})\s*(?P<number>\d+(?:\.\d+)+)", re.I)
BARE_VERSION = re.compile(r"(?<![A-Za-z\d.])(\d+\.\d+\.\d+(?:\.\d+)*)(?![\d.])")
BARE_TWO_PART_VERSION = re.compile(r"(?<![A-Za-z\d.])(\d+\.\d+)(?![\d.])")
BARE_CHINESE_VERSION = re.compile(
    rf"(?<![A-Za-z\d{CN_ALL}点])(?P<major>[{CN_ALL}]+)点(?P<fraction>[{CN_ALL}]+)(?![\d{CN_ALL}点])"
)
BARE_CHINESE_DOTTED = re.compile(
    rf"(?<![A-Za-z\d{CN_ALL}])([{CN_ALL}]+(?:点[{CN_ALL}]+){{2,}})(?![\d{CN_ALL}点])"
)
VERSION_CHINESE = re.compile(
    rf"(?P<prefix>{VERSION_PREFIX})\s*(?P<number>(?:\d+|[{CN_ALL}]+)点(?:\d+|[{CN_ALL}]+)(?:点(?:\d+|[{CN_ALL}]+))*)",
    re.I,
)


def chinese_version_part(token, direct=False):
    if token.isdigit():
        return token
    if direct and all(char in CN_DIGITS for char in token):
        return "".join(str(CN_DIGITS[char]) for char in token)
    return str(chinese_integer(token))


def bare_version_context(text, match):
    before = text[:match.start()].rstrip()
    after = text[match.end():].lstrip()
    return before.endswith("版本") or after.startswith("版")


def version_prefix(value):
    return value.lower().replace("_", "-").rstrip("-").split("-")[-1]


def version_values(text):
    text = unicodedata.normalize("NFKC", text)
    text = mask_date_numbers(normalize_chinese_dates(text))
    text = normalize_model_and_units(text)
    text = normalize_model_parameters(text)
    found = []
    for match in VERSION_ARABIC.finditer(text):
        found.append((match.start(), (version_prefix(match.group("prefix")), tuple(match.group("number").split(".")))))
    prefixed_spans = [(match.start(), match.end()) for match in VERSION_ARABIC.finditer(text)]
    prefixed_spans += [(match.start(), match.end()) for match in VERSION_CHINESE.finditer(text)]
    for match in VERSION_CHINESE.finditer(text):
        parts = match.group("number").split("点")
        normalized = [chinese_version_part(parts[0])]
        normalized += [chinese_version_part(part, direct=True) for part in parts[1:]]
        found.append((match.start(), (version_prefix(match.group("prefix")), tuple(normalized))))
    def within_prefixed(match):
        return any(start <= match.start() and match.end() <= end for start, end in prefixed_spans)
    for match in BARE_VERSION.finditer(text):
        if not within_prefixed(match):
            found.append((match.start(), ("", tuple(match.group(1).split(".")))))
    for match in BARE_TWO_PART_VERSION.finditer(text):
        if bare_version_context(text, match) and not within_prefixed(match):
            found.append((match.start(), ("", tuple(match.group(1).split(".")))))
    for match in BARE_CHINESE_DOTTED.finditer(text):
        if within_prefixed(match):
            continue
        parts = match.group(1).split("点")
        normalized = [chinese_version_part(parts[0])]
        normalized += [chinese_version_part(part, direct=True) for part in parts[1:]]
        found.append((match.start(), ("", tuple(normalized))))
    for match in BARE_CHINESE_VERSION.finditer(text):
        if within_prefixed(match) or not bare_version_context(text, match):
            continue
        normalized = [chinese_version_part(match.group("major"))]
        if all(char in CN_DIGITS for char in match.group("fraction")):
            normalized += [str(CN_DIGITS[char]) for char in match.group("fraction")]
        else:
            normalized.append(chinese_version_part(match.group("fraction"), direct=True))
        found.append((match.start(), ("", tuple(normalized))))
    return [value for _, value in sorted(found)]


def version_spans(text):
    text = unicodedata.normalize("NFKC", text)
    text = mask_date_numbers(normalize_chinese_dates(text))
    text = normalize_model_and_units(text)
    text = normalize_model_parameters(text)
    prefixed = list(VERSION_ARABIC.finditer(text)) + list(VERSION_CHINESE.finditer(text))
    spans = [(match.start("number"), match.end("number")) for match in prefixed]
    def within(match):
        return any(start <= match.start() and match.end() <= end for start, end in spans)
    for pattern in (BARE_VERSION, BARE_TWO_PART_VERSION, BARE_CHINESE_DOTTED, BARE_CHINESE_VERSION):
        for match in pattern.finditer(text):
            if within(match):
                continue
            if pattern in (BARE_TWO_PART_VERSION, BARE_CHINESE_VERSION) and not bare_version_context(text, match):
                continue
            spans.append((match.start(), match.end()))
    return text, sorted(spans)


def mask_version_numbers(text):
    text, spans = version_spans(text)
    for start, end in reversed(spans):
        text = text[:start] + "版本" + text[end:]
    return text


def load_clips(path, errors):
    try:
        clips = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        errors.append(f"找不到 clips.json：{path}")
        return []
    except (OSError, json.JSONDecodeError) as exc:
        errors.append(f"clips.json 无法读取：{exc}")
        return []
    if not isinstance(clips, list) or not clips:
        errors.append("clips.json 必须是非空数组")
        return []
    seen_names = set()
    for index, clip in enumerate(clips):
        if not isinstance(clip, dict):
            errors.append(f"clips[{index}] 不是对象")
            continue
        name = clip.get("name")
        if not isinstance(name, str) or not name.strip():
            errors.append(f"clips[{index}] 缺少非空 name")
        else:
            folded_name = name.casefold()
            if folded_name in seen_names:
                errors.append(f"{name}: name 重复（不区分大小写），配音文件会互相覆盖")
            else:
                seen_names.add(folded_name)
        for field in ("text", "say"):
            if not isinstance(clip.get(field), str) or not clip[field].strip():
                errors.append(f"{name or f'clips[{index}]'} 缺少非空 {field}")
    return clips


COLON_RATIO = re.compile(r"(?P<left>\d+)\s*[:：]\s*(?P<right>\d+)")
SPOKEN_RATIO = re.compile(rf"(?P<left>\d+|[{CN_ALL}]+)\s*比\s*(?P<right>\d+|[{CN_ALL}]+)")


def spoken_ratio_values(text):
    values = set()
    for match in SPOKEN_RATIO.finditer(text):
        left = int(match.group("left")) if match.group("left").isdigit() else chinese_integer(match.group("left"))
        right = int(match.group("right")) if match.group("right").isdigit() else chinese_integer(match.group("right"))
        values.add((left, right))
    return values


ASPECT_RATIOS = {
    (16, 9), (9, 16), (4, 3), (3, 4), (16, 10), (10, 16),
    (21, 9), (9, 21), (1, 1), (2, 1), (1, 2), (3, 2), (2, 3), (4, 5), (5, 4),
}


def replace_ratio_colons(source, other):
    ratios = spoken_ratio_values(other)
    def replace(match):
        left, right = match.group("left"), match.group("right")
        values = (int(left), int(right))
        if values in time_values(other):
            return match.group(0)
        if len(right) == 2 and right.startswith("0"):
            return match.group(0)
        context = source[max(0, match.start() - 8):match.end() + 8]
        if any(word in context for word in ("时间", "时刻", "点钟", "开始", "出发", "发布", "上线", "开会")):
            return match.group(0)
        if values in ASPECT_RATIOS and values in ratios:
            return left + "比" + right
        if TIME_ARABIC.fullmatch(match.group(0)) and not ratio_time_context(source, match):
            return match.group(0)
        if values in ratios:
            return left + "比" + right
        return match.group(0)
    return COLON_RATIO.sub(replace, source)


SLASH_ASPECT = re.compile(r"(?P<left>\d+)\s*/\s*(?P<right>\d+)")


def replace_aspect_slashes(source):
    if not any(word in source for word in ("画幅", "比例", "竖屏", "横屏", "宽高比")):
        return source
    def replace(match):
        values = (int(match.group("left")), int(match.group("right")))
        if values in ASPECT_RATIOS:
            return match.group("left") + "比" + match.group("right")
        return match.group(0)
    return SLASH_ASPECT.sub(replace, source)


def align_ratio_notation(text, say):
    text, say = replace_ratio_colons(text, say), replace_ratio_colons(say, text)
    return replace_aspect_slashes(text), replace_aspect_slashes(say)


ARABIC_DECIMAL_NUMBER = re.compile(r"(?<![\d.])\d+\.\d+(?![\d.])")
CHINESE_DECIMAL_NUMBER = re.compile(rf"(?<!\d)(?P<left>[{CN_ALL}]+)点(?P<right>[{CN_SIMPLE}]+)")


def arabic_decimal_values(text):
    from decimal import Decimal
    return {Decimal(match.group(0)).normalize() for match in ARABIC_DECIMAL_NUMBER.finditer(text)}


def replace_chinese_decimal_numbers(source, other):
    from decimal import Decimal
    values = arabic_decimal_values(other)
    def replace(match):
        whole = chinese_integer(match.group("left"))
        right = match.group("right")
        fraction = ("".join(str(CN_DIGITS[char]) for char in right)
                    if all(char in CN_DIGITS for char in right) else str(chinese_integer(right)))
        numeric = Decimal(str(chinese_number(match.group("left") + "点" + right))).normalize()
        return f"{whole}.{fraction}" if numeric in values else match.group(0)
    return CHINESE_DECIMAL_NUMBER.sub(replace, source)


def align_decimal_minutes(text, say):
    return replace_chinese_decimal_numbers(text, say), replace_chinese_decimal_numbers(say, text)


SNAPSHOT_DIGITS = re.compile(rf"(?<![{CN_SIMPLE}])(?:[{CN_SIMPLE}]{{8}}|[{CN_SIMPLE}]{{4}})(?![{CN_SIMPLE}])")


MONTH_DAY_TEXT = re.compile(rf"(\d{{1,2}}|[{CN_ALL}]+)月(\d{{1,2}}|[{CN_ALL}]+)[日号]")


def chinese_day_number(value):
    digits = ("零", "一", "二", "三", "四", "五", "六", "七", "八", "九")
    if value < 10:
        return digits[value]
    if value == 10:
        return "十"
    if value < 20:
        return "十" + digits[value % 10]
    if value == 20:
        return "二十"
    if value < 30:
        return "二十" + digits[value % 10]
    if value == 30:
        return "三十"
    return "三十" + digits[value % 10]


def align_snapshot_dates(text, say):
    for index, (source, target) in enumerate(((text, say), (say, text))):
        codes = set(date_values(source))
        if not codes:
            continue
        def replace_month_day_text(match):
            month = int(match.group(1)) if match.group(1).isdigit() else chinese_integer(match.group(1))
            day = int(match.group(2)) if match.group(2).isdigit() else chinese_integer(match.group(2))
            code = f"{month:02d}{day:02d}"
            return "日期" + code if code in codes else match.group(0)
        for code in sorted((code for code in codes if len(code) == 4), key=len, reverse=True):
            month, day = int(code[:2]), int(code[2:])
            for suffix in ("日", "号"):
                spoken = chinese_day_number(month) + "月" + chinese_day_number(day) + suffix
                if spoken in target:
                    target = target.replace(spoken, "日期" + code, 1)
        target = MONTH_DAY_TEXT.sub(replace_month_day_text, target)
        for code in sorted(codes, key=len, reverse=True):
            spoken = "".join(("零", "一", "二", "三", "四", "五", "六", "七", "八", "九")[int(char)] for char in code)
            if spoken in target:
                target = target.replace(spoken, "日期" + code, 1)
        def replace(match):
            digits = "".join(str(CN_DIGITS[char]) for char in match.group(0))
            return "日期" + digits if digits in codes else match.group(0)
        replaced = SNAPSHOT_DIGITS.sub(replace, target)
        if index == 0:
            say = replaced
        else:
            text = replaced
    return text, say


def replace_bare_chinese_versions(text, segments=None):
    def replace(match):
        major = chinese_version_part(match.group("major"))
        fraction_text = match.group("fraction")
        if all(char in CN_DIGITS for char in fraction_text):
            digits = "".join(str(CN_DIGITS[char]) for char in fraction_text)
            if segments and sum(len(part) for part in segments[1:]) == len(digits):
                parts = []
                offset = 0
                for part in segments[1:]:
                    parts.append(digits[offset:offset + len(part)])
                    offset += len(part)
                fraction = ".".join(parts)
            else:
                fraction = ".".join(digits)
        else:
            fraction = chinese_version_part(fraction_text, direct=True)
        return major + "." + fraction
    return BARE_CHINESE_VERSION.sub(replace, text)


def unqualified_bare_version(text):
    for match in BARE_VERSION.finditer(text):
        before = text[:match.start()].rstrip()
        if not re.search(r"[A-Za-z][A-Za-z_-]*$", before):
            return match
    return None


def align_bare_versions(text, say):
    text_match = unqualified_bare_version(text)
    say_match = unqualified_bare_version(say)
    if text_match:
        say = replace_bare_chinese_versions(say, text_match.group(1).split("."))
    if say_match:
        text = replace_bare_chinese_versions(text, say_match.group(1).split("."))
    return text, say


DURATION_ARABIC = re.compile(r"(?<![\d:])(?:(\d+):)?(\d{1,2})\s*:\s*([0-5]\d)(?![\d:])")
CN_DURATION_NUMBER = rf"(?:\d+(?:\.\d+)?|[{CN_ALL}]+(?:点[{CN_SIMPLE}]+)?)"
DURATION_CHINESE = re.compile(rf"(?<![\d.点])(?!百分之)({CN_DURATION_NUMBER})\s*分(?:\s*钟)?(?:\s*({CN_DURATION_NUMBER})\s*秒)?(?:\s*钟)?")
DURATION_SECONDS = re.compile(rf"(?<![\d.点])({CN_DURATION_NUMBER})\s*秒(?:钟)?")
DURATION_SHORT_MINUTES = re.compile(rf"({CN_DURATION_NUMBER})\s*分\s*({CN_DURATION_NUMBER})(?!秒)")
DURATION_HALF = re.compile(rf"(\d+|[{CN_ALL}]+)\s*分(?:\s*钟)?\s*半")
EXPLICIT_DURATION = re.compile(rf"{CN_DURATION_NUMBER}\s*分\s*{CN_DURATION_NUMBER}\s*秒")
DURATION_HOURS = re.compile(
    rf"({CN_DURATION_NUMBER})\s*个?\s*小时\s*({CN_DURATION_NUMBER})\s*分(?:\s*钟)?(?:\s*({CN_DURATION_NUMBER})\s*秒(?:钟)?)?"
)
DURATION_HALF_HOUR = re.compile(r"半\s*个?\s*小时")
DURATION_HALF_HOURS = re.compile(rf"({CN_DURATION_NUMBER})\s*个\s*半\s*小时")
DURATION_HALF_MINUTE = re.compile(r"半\s*分(?:钟)?")
DURATION_ONLY_HOURS = re.compile(rf"({CN_DURATION_NUMBER})\s*个?\s*小时")


def duration_number(value):
    if value.isdigit():
        return int(value)
    if re.fullmatch(r"\d+\.\d+", value):
        return float(value)
    if "点" in value:
        return float(chinese_number(value))
    return chinese_integer(value)


def duration_text(seconds):
    return "时长" + (f"{seconds:g}" if isinstance(seconds, float) else str(seconds))


def duration_context(source, match):
    before = source[max(0, match.start() - 6):match.start()]
    return any(word in before for word in ("播放", "进度", "时长", "时间码", "片长", "全长", "总长", "视频长"))


DURATION_MARKER = re.compile(r"时长\d+(?:\.\d+)?")


def duration_range_edge(source, match):
    before = source[:match.start()].rstrip()
    after = source[match.end():].lstrip()
    connectors = ("-", "—", "–", "~", "～", "到", "至")
    return before.endswith(connectors) or after.startswith(connectors)


def clock_context(source, match):
    context = source[max(0, match.start() - 6):match.end() + 6]
    return any(word in context for word in (
        "上午", "下午", "晚上", "凌晨", "早上", "中午",
        "开始", "结束", "出发", "发布", "比赛", "会议", "开会",
    ))


def period_clock_context(source, match):
    before = source[max(0, match.start() - 6):match.start()]
    return any(word in before for word in ("上午", "下午", "晚上", "凌晨", "早上", "中午"))


def explicit_duration_evidence(other):
    return (EXPLICIT_DURATION.search(other) or DURATION_SECONDS.search(other)
            or DURATION_CHINESE.search(other) or DURATION_HOURS.search(other)
            or DURATION_ARABIC.search(other))


def explicit_clock_event_context(source, match):
    context = source[max(0, match.start() - 6):match.end() + 6]
    return any(word in context for word in ("发布", "出发", "开始", "会议", "起床", "结束"))


def duration_trigger(source, other, match):
    if period_clock_context(source, match):
        return False
    if not duration_context(source, match) and explicit_clock_event_context(source, match):
        return False
    if (not duration_context(source, match) and clock_context(source, match)
            and not explicit_duration_evidence(other)):
        return False
    if (duration_range_edge(source, match)
            and not (EXPLICIT_DURATION.search(other) or DURATION_HOURS.search(other)
                     or DURATION_ARABIC.search(other) or DURATION_MARKER.search(other)
                     or DURATION_CHINESE.search(source) or DURATION_CHINESE.search(other)
                     or DURATION_SECONDS.search(source) or DURATION_SECONDS.search(other))):
        return False
    return (duration_context(source, match) or EXPLICIT_DURATION.search(other)
            or DURATION_HOURS.search(other) or DURATION_HALF.search(other)
            or DURATION_ARABIC.search(other)
            or DURATION_ONLY_HOURS.search(other) or DURATION_SECONDS.search(other) or DURATION_MARKER.search(other)
            or DURATION_HALF_HOUR.search(other) or DURATION_HALF_MINUTE.search(other)
            or any((not valid_chinese_time_span(other, duration_match) or ARABIC_DECIMAL_NUMBER.search(other))
                   for duration_match in DURATION_CHINESE.finditer(other)))


def replace_duration_arabic(source, other):
    def replace(match):
        if ratio_time_context(source, match):
            return match.group(0)
        current = (int(match.group(2)), int(match.group(3)))
        if (not match.group(1) and current in time_values(other)
                and (not duration_context(source, match) or explicit_clock_event_context(source, match))):
            return match.group(0)
        if duration_trigger(source, other, match):
            hours = int(match.group(1) or 0)
            return duration_text(hours * 3600 + int(match.group(2)) * 60 + int(match.group(3)))
        return match.group(0)
    return DURATION_ARABIC.sub(replace, source)


def replace_duration_seconds(source, other):
    def replace(match):
        if duration_trigger(source, other, match) or DURATION_CHINESE.search(other):
            return duration_text(duration_number(match.group(1)))
        return match.group(0)
    return DURATION_SECONDS.sub(replace, source)


def valid_chinese_time_span(source, match):
    return any(time_match.start() <= match.start() and match.end() <= time_match.end()
               for time_match in TIME_CHINESE.finditer(source))


def score_context(source, match):
    before = source[max(0, match.start() - 6):match.start()]
    return any(word in before for word in ("满分", "评分", "得分", "打分", "平均", "成绩", "比分", "主队", "客队", "队"))


def replace_duration_chinese(source, other):
    source = DURATION_HALF_HOURS.sub(
        lambda m: duration_text(duration_number(m.group(1)) * 3600 + 1800), source)
    source = DURATION_HALF_HOUR.sub(lambda m: duration_text(1800), source)
    source = DURATION_HALF_MINUTE.sub(lambda m: duration_text(30), source)
    def replace_short_minutes(match):
        if duration_context(source, match):
            total = duration_number(match.group(1)) * 60 + duration_number(match.group(2))
            return duration_text(total)
        return match.group(0)
    source = DURATION_SHORT_MINUTES.sub(replace_short_minutes, source)
    def replace_hours(match):
        seconds = duration_number(match.group(3)) if match.group(3) else 0
        total = (duration_number(match.group(1)) * 3600
                 + duration_number(match.group(2)) * 60 + seconds)
        return duration_text(total)
    source = DURATION_HOURS.sub(replace_hours, source)
    def replace_only_hours(match):
        return duration_text(duration_number(match.group(1)) * 3600)
    source = DURATION_ONLY_HOURS.sub(replace_only_hours, source)
    def replace_half(match):
        if duration_trigger(source, other, match):
            return duration_text(duration_number(match.group(1)) * 60 + 30)
        return match.group(0)
    source = DURATION_HALF.sub(replace_half, source)
    def replace(match):
        if (score_context(source, match) and not duration_context(source, match)) or valid_chinese_time_span(source, match):
            return match.group(0)
        if duration_trigger(source, other, match) or EXPLICIT_DURATION.fullmatch(match.group(0)):
            seconds = duration_number(match.group(2)) if match.group(2) else 0
            return duration_text(duration_number(match.group(1)) * 60 + seconds)
        return match.group(0)
    return DURATION_CHINESE.sub(replace, source)


def align_duration_notation(text, say):
    original_text, original_say = text, say
    text = replace_duration_arabic(text, original_say)
    say = replace_duration_arabic(say, original_text)
    text = replace_duration_chinese(text, original_say)
    say = replace_duration_chinese(say, original_text)
    text = replace_duration_seconds(text, original_say)
    say = replace_duration_seconds(say, text)
    return text, say


def duration_values(text):
    from decimal import Decimal
    return [Decimal(value).normalize() for value in re.findall(r"时长(\d+(?:\.\d+)?)", text)]


def mask_duration_numbers(text):
    return re.sub(r"时长\d+(?:\.\d+)?", "x", text)


BYTE_B = re.compile(rf"(?P<number>\d+(?:\.\d+)?|[{CN_ALL}]+(?:点[{CN_SIMPLE}]+)?)\s*[Bb](?![A-Za-z])")
BYTE_CN = re.compile(rf"(?P<number>\d+(?:\.\d+)?|[{CN_ALL}]+(?:点[{CN_SIMPLE}]+)?)\s*字节")


def byte_number(value):
    from decimal import Decimal
    if value.isdigit() or re.fullmatch(r"\d+\.\d+", value):
        return Decimal(value).normalize()
    if "点" in value:
        return Decimal(str(chinese_number(value))).normalize()
    return Decimal(chinese_integer(value)).normalize()


def byte_values(text):
    return {byte_number(match.group("number")) for match in BYTE_CN.finditer(text)}


def replace_byte_b(source, other):
    values = byte_values(other)
    def replace(match):
        context = source[max(0, match.start() - 6):match.end() + 6]
        if (any(word in context for word in ("模型", "参数"))
                and not any(word in context for word in ("文件", "存储", "大小", "容量"))):
            return match.group(0)
        if (any(word in context for word in ("文件", "存储", "大小", "容量"))
                and not any(word in context for word in ("模型", "参数"))):
            return match.group("number") + "字节"
        value = byte_number(match.group("number"))
        return match.group("number") + "字节" if value in values else match.group(0)
    return BYTE_B.sub(replace, source)


def align_byte_units(text, say):
    return replace_byte_b(text, say), replace_byte_b(say, text)


TEMPERATURE_VALUE = re.compile(rf"(?P<number>\d+(?:\.\d+)?|[{CN_ALL}]+(?:点[{CN_SIMPLE}]+)?)\s*(?:摄氏度|°c|℃)", re.I)
DEGREE_VALUE = re.compile(rf"(?P<number>\d+(?:\.\d+)?|[{CN_ALL}]+(?:点[{CN_SIMPLE}]+)?)\s*度")


def temperature_number(value):
    from decimal import Decimal
    if value.isdigit() or re.fullmatch(r"\d+\.\d+", value):
        return Decimal(value).normalize()
    if "点" in value:
        return Decimal(str(chinese_number(value))).normalize()
    return Decimal(chinese_integer(value)).normalize()


def temperature_values(text):
    return {temperature_number(match.group("number")) for match in TEMPERATURE_VALUE.finditer(text)}


def normalize_celsius_prefix(text):
    text = re.sub(rf"摄氏\s*零下\s*({NUM_CORE})\s*度", r"零下\1摄氏度", text)
    text = re.sub(
        rf"摄氏\s*({NUM_CORE})\s*(?:到|至|[-—–~～])\s*({NUM_CORE})\s*度",
        lambda m: m.group(1) + "摄氏度到" + m.group(2) + "摄氏度",
        text,
    )
    return re.sub(rf"摄氏\s*({NUM_CORE})\s*度", r"\1摄氏度", text)


def replace_temperature_degrees(source, other):
    values = temperature_values(other)
    def replace(match):
        context = source[max(0, match.start() - 6):match.start()]
        after = source[match.end():match.end() + 4]
        if (any(word in context for word in ("角度", "夹角", "旋转", "转动", "倾斜", "直角", "内角", "角为", "角是"))
                or re.match(r"\s*的?角", after) or any(word in after for word in ("夹角", "旋转"))):
            return match.group(0)
        if temperature_number(match.group("number")) in values:
            return match.group("number") + "摄氏度"
        return match.group(0)
    return DEGREE_VALUE.sub(replace, source)


def align_temperature_units(text, say):
    text = normalize_model_parameters(text)
    say = normalize_model_parameters(say)
    text = COMMON_RANGE.sub(normalize_common_range, text)
    say = COMMON_RANGE.sub(normalize_common_range, say)
    text = normalize_celsius_prefix(text)
    say = normalize_celsius_prefix(say)
    return replace_temperature_degrees(text, say), replace_temperature_degrees(say, text)


def remove_adjacent_parameter_word(text):
    text = re.sub(rf"({MODEL_PARAMETER.pattern})\s*参数", r"\1", text)
    return re.sub(rf"([{CN_ALL}]+亿)\s*参数", r"\1", text)


def align_model_parameter_words(text, say):
    if MODEL_PARAMETER.search(text) and "参数" in say and "参数" not in text:
        say = remove_adjacent_parameter_word(say)
    if MODEL_PARAMETER.search(say) and "参数" in text and "参数" not in say:
        text = remove_adjacent_parameter_word(text)
    return text, say


def strip_duration_prefixes(text, say):
    text = re.sub(r"(?:时间码|片长)\s*(?=时长)", "", text)
    say = re.sub(r"(?:时间码|片长)\s*(?=时长)", "", say)
    return text, say


FULL_CLOCK_ARABIC = re.compile(
    r"(?:(上午|下午|晚上|凌晨|早上|中午)\s*)?(?<![\d:])(\d{1,2}):([0-5]\d):([0-5]\d)(?![\d:])"
)
FULL_CLOCK_CHINESE = re.compile(
    rf"(?:(上午|下午|晚上|凌晨|早上|中午)\s*)?({TIME_HOUR})\s*[点时]\s*({TIME_MINUTE})\s*分\s*({TIME_MINUTE})\s*秒"
)


def align_full_clock_times(text, say):
    if not ((FULL_CLOCK_ARABIC.search(text) or FULL_CLOCK_CHINESE.search(text))
            and (FULL_CLOCK_ARABIC.search(say) or FULL_CLOCK_CHINESE.search(say))):
        return text, say
    def replace_arabic(source, other):
        def replace(match):
            if duration_context(source, match) and not (FULL_CLOCK_ARABIC.search(other) or FULL_CLOCK_CHINESE.search(other)):
                return match.group(0)
            hour = apply_time_period(match.group(1), int(match.group(2)))
            return f"时刻{hour:02d}{match.group(3)}{match.group(4)}"
        return FULL_CLOCK_ARABIC.sub(replace, source)
    def replace_chinese(source, other):
        def replace(match):
            if duration_context(source, match) and not (FULL_CLOCK_ARABIC.search(other) or FULL_CLOCK_CHINESE.search(other)):
                return match.group(0)
            hour = apply_time_period(match.group(1), time_number(match.group(2)))
            return f"时刻{hour:02d}{time_number(match.group(3)):02d}{time_number(match.group(4)):02d}"
        return FULL_CLOCK_CHINESE.sub(replace, source)
    text = replace_arabic(text, say)
    say = replace_arabic(say, text)
    text = replace_chinese(text, say)
    say = replace_chinese(say, text)
    return text, say


ZERO_SECOND_FULL = re.compile(
    r"(?:(上午|下午|晚上|凌晨|早上|中午)\s*)?(?<!\d)(\d{1,2}):([0-5]\d):00(?!\d)"
)


def align_zero_second_clocks(text, say):
    if not ((ZERO_SECOND_FULL.search(text) and TIME_CHINESE.search(say))
            or (ZERO_SECOND_FULL.search(say) and TIME_CHINESE.search(text))):
        return text, say
    def replace_full(match):
        hour = apply_time_period(match.group(1), int(match.group(2)))
        return f"短时刻{hour:02d}{match.group(3)}"
    def replace_short(match):
        value = parse_time(match, chinese=True)
        return f"短时刻{value[0]:02d}{value[1]:02d}" if value else match.group(0)
    text = TIME_CHINESE.sub(replace_short, ZERO_SECOND_FULL.sub(replace_full, text))
    say = TIME_CHINESE.sub(replace_short, ZERO_SECOND_FULL.sub(replace_full, say))
    return text, say


def short_clock_values(text):
    return re.findall(r"短时刻(\d+)", text)


def mask_short_clock_numbers(text):
    return re.sub(r"短时刻\d+", "x", text)


def full_clock_values(text):
    return re.findall(r"时刻(\d+)", text)


def mask_full_clock_numbers(text):
    return re.sub(r"时刻\d+", "x", text)


def align_storage_units(text, say):
    if not any(word in text + say for word in ("文件", "存储", "内存", "容量", "大小")):
        return text, say
    def normalize(source):
        source = re.sub(rf"(?<=[\d{CN_ALL}])\s*GB(?![A-Za-z])", "gb", source, flags=re.I)
        source = re.sub(rf"(?<=[\d{CN_ALL}])\s*MB(?![A-Za-z])", "mb", source, flags=re.I)
        source = re.sub(rf"(?<=[\d{CN_ALL}])\s*KB(?![A-Za-z])", "kb", source, flags=re.I)
        source = re.sub(rf"(?<=[\d{CN_ALL}])\s*TB(?![A-Za-z])", "tb", source, flags=re.I)
        source = re.sub(rf"(?<=[\d{CN_ALL}])\s*[Tt](?!参数|[a-z])", "tb", source)
        source = re.sub(rf"(?<=[\d{CN_ALL}])\s*[Mm](?!参数|[a-z])", "mb", source)
        source = re.sub(rf"(?<=[\d{CN_ALL}])\s*兆(?!字节|参数|[a-z])", "mb", source)
        source = re.sub(rf"(?<=[\d{CN_ALL}])\s*[Gg](?!参数|[a-z])", "gb", source)
        return re.sub(rf"(?<=[\d{CN_ALL}])\s*[Kk](?!参数|[a-z])", "kb", source)
    return normalize(text), normalize(say)


def check_say(clips, errors):
    for clip in clips:
        if not isinstance(clip, dict):
            continue
        text, say = clip.get("text"), clip.get("say")
        if not isinstance(text, str) or not isinstance(say, str):
            continue
        text = unicodedata.normalize("NFKC", text)
        say = unicodedata.normalize("NFKC", say)
        text = plain_markdown(text, compress=False)
        say = plain_markdown(say, compress=False)
        text, say = align_zero_second_clocks(text, say)
        text, say = align_full_clock_times(text, say)
        text, say = align_storage_units(text, say)
        text, say = align_byte_units(text, say)
        text, say = align_model_parameter_words(text, say)
        text, say = align_temperature_units(text, say)
        text, say = align_duration_notation(text, say)
        text, say = strip_duration_prefixes(text, say)
        text, say = align_ratio_notation(text, say)
        text, say = align_decimal_minutes(text, say)
        text, say = align_bare_versions(text, say)
        text, say = align_snapshot_dates(text, say)
        if short_clock_values(text) != short_clock_values(say):
            errors.append(
                f"{clip.get('name', '未命名 clip')} 的 say 短时刻与 text 不一致；"
                f"text={short_clock_values(text)}，say={short_clock_values(say)}"
            )
        elif full_clock_values(text) != full_clock_values(say):
            errors.append(
                f"{clip.get('name', '未命名 clip')} 的 say 完整时刻与 text 不一致；"
                f"text={full_clock_values(text)}，say={full_clock_values(say)}"
            )
        elif duration_values(text) != duration_values(say):
            errors.append(
                f"{clip.get('name', '未命名 clip')} 的 say 时间码与 text 不一致；"
                f"text={duration_values(text)}，say={duration_values(say)}"
            )
        elif fraction_values(text) != fraction_values(say):
            errors.append(
                f"{clip.get('name', '未命名 clip')} 的 say 分数与 text 不一致；"
                f"text={fraction_values(text)}，say={fraction_values(say)}"
            )
        elif date_values(text) != date_values(say):
            errors.append(
                f"{clip.get('name', '未命名 clip')} 的 say 日期与 text 不一致；"
                f"text={date_values(text)}，say={date_values(say)}"
            )
        elif time_values(text) != time_values(say):
            errors.append(
                f"{clip.get('name', '未命名 clip')} 的 say 时间读法与 text 不一致；"
                f"text={time_values(text)}，say={time_values(say)}"
            )
        elif version_values(text) != version_values(say):
            errors.append(
                f"{clip.get('name', '未命名 clip')} 的 say 版本号读法与 text 不一致；"
                f"text={version_values(text)}，say={version_values(say)}"
            )
        elif number_values(text) != number_values(say):
            errors.append(
                f"{clip.get('name', '未命名 clip')} 的 say 数值读法与 text 不一致；"
                f"text={number_values(text)}，say={number_values(say)}"
            )
        elif spoken_key(text) != spoken_key(say):
            errors.append(
                f"{clip.get('name', '未命名 clip')} 的 say 不只是数字/标点/读音适配；"
                "实际朗读内容发生变化，须改回或重新审批"
            )


def check_text_coverage(clips, source_text, errors):
    body = script_body(source_text)
    if body is None:
        errors.append("script.md 缺少「## 正文」；只把该节作为口播正文，出处和其他说明放在节外")
        return
    joined = "\n".join(
        clip.get("text", "") for clip in clips
        if isinstance(clip, dict) and isinstance(clip.get("text"), str)
    )
    actual = plain_markdown(joined)
    literal = compact(joined)
    if body == actual or body == literal:
        return
    prefix = 0
    limit = min(len(actual), len(body))
    while prefix < limit and actual[prefix] == body[prefix]:
        prefix += 1
    expected = body[prefix:prefix + 24] or "（正文末尾）"
    found = actual[prefix:prefix + 24] or "（clips 末尾）"
    errors.append(
        "clips.json 必须完整、按顺序覆盖获批正文，不能漏段、改句或换序；"
        f"首个差异在紧凑文本第 {prefix + 1} 字，正文为「{expected}」，clips 为「{found}」"
    )


def check_hash(approval, field, path, errors):
    expected = approval.get(field, "")
    try:
        actual = digest(path)
    except OSError as exc:
        errors.append(f"无法计算 {path.name} 的 SHA-256：{exc}")
        return
    if expected != actual:
        errors.append(
            f"{path.name} 在审批后发生变化，或 {field} 不正确；须重新审批。"
            f"当前 SHA-256：{actual}"
        )


def check_approval(path, script, clips_path, meta, script_type, errors):
    try:
        approval = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        errors.append(f"缺少审批记录：{path}")
        return
    except (OSError, json.JSONDecodeError) as exc:
        errors.append(f"审批记录无法读取：{exc}")
        return
    if not isinstance(approval, dict):
        errors.append("approval.json 必须是对象")
        return
    for field in ("approved_by", "approved_at"):
        value = approval.get(field)
        if not isinstance(value, str) or not value.strip():
            errors.append(f"审批记录缺少非空字符串 {field}")
    scope = approval.get("scope", "script")
    if scope == "series":
        if script_type == "edit":
            errors.append("素材剪辑新增旁白只接受 scope=script 的单篇审批，不能使用系列审批")
        series = meta.get("series", "")
        if not series:
            errors.append("系列审批要求 script.md frontmatter 填写 series")
        elif approval.get("series") != series:
            errors.append("系列审批的 series 与 script.md 不一致")
        authorization = approval.get("authorization")
        if not isinstance(authorization, str) or not authorization.strip():
            errors.append("系列审批缺少用户明确授权记录 authorization")
    elif scope == "script":
        check_hash(approval, "script_sha256", script, errors)
        check_hash(approval, "clips_sha256", clips_path, errors)
    else:
        errors.append(f"未知审批 scope：{scope}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", help="工程目录，默认读取 script.md、clips.json、approval.json")
    parser.add_argument("--script", help="连续审稿源 script.md")
    parser.add_argument("--clips", help="生产分段 clips.json")
    parser.add_argument("--approval", help="审批记录 approval.json")
    parser.add_argument("--type", choices=TYPES, dest="script_type")
    parser.add_argument("--transcript", help="edit 类型所需的原素材转写稿")
    args = parser.parse_args()

    root = Path(args.project).expanduser().resolve() if args.project else None
    script = Path(args.script).expanduser().resolve() if args.script else (root / "script.md" if root else None)
    clips_path = Path(args.clips).expanduser().resolve() if args.clips else (root / "clips.json" if root else None)
    approval = Path(args.approval).expanduser().resolve() if args.approval else (root / "approval.json" if root else None)
    if not script or not clips_path:
        parser.error("用 --project，或同时提供 --script 和 --clips")

    errors = []
    text = ""
    meta = {}
    if script.is_file():
        try:
            text = script.read_text(encoding="utf-8")
            meta = frontmatter(text)
        except OSError as exc:
            errors.append(f"script.md 无法读取：{exc}")
    else:
        errors.append(f"缺少完整 script.md 文件：{script}")
    declared_type = meta.get("script_type")
    if args.script_type and declared_type and args.script_type != declared_type:
        errors.append(
            f"命令行类型 {args.script_type} 与 script.md 类型 {declared_type} 不一致；"
            "不得用 --type 绕过原稿类型的审批要求"
        )
    script_type = args.script_type or declared_type
    if script_type not in TYPES:
        errors.append("script_type 必须是 knowledge/opinion/benchmark/story/list/edit 之一")
        script_type = None

    clips = load_clips(clips_path, errors)
    check_say(clips, errors)

    if script_type == "edit":
        transcript = args.transcript or meta.get("transcript")
        if not transcript:
            errors.append("edit 类型必须提供 --transcript 或 script.md frontmatter 的 transcript")
        else:
            transcript_path = Path(transcript).expanduser()
            if not transcript_path.is_absolute():
                if root:
                    transcript_path = root / transcript_path
                elif not args.transcript:
                    transcript_path = script.parent / transcript_path
            try:
                if not transcript_path.is_file() or not transcript_path.read_text(encoding="utf-8").strip():
                    errors.append(f"edit 类型需要含非空文本的转写稿文件：{transcript_path}")
            except (OSError, UnicodeError) as exc:
                errors.append(f"转写稿无法读取：{transcript_path}：{exc}")
    elif script_type in ORIGINAL_TYPES and text.strip():
        if script_type in ("knowledge", "opinion"):
            if not re.search(r"(?m)^中心问题[：:]", text):
                errors.append("知识/观点片缺少「中心问题：」")
            if not re.search(r"(?m)^中心论点[：:]", text):
                errors.append("知识/观点片缺少「中心论点：」")
        elif not re.search(r"(?m)^(主线|中心论点)[：:]", text):
            errors.append("原创片缺少「主线：」或「中心论点：」")

    if script_type in TYPES:
        check_text_coverage(clips, text, errors)
    if script.is_file():
        if approval:
            check_approval(approval, script, clips_path, meta, script_type, errors)
        else:
            errors.append("必须提供 --approval")

    if errors:
        print("配音前检查失败：", file=sys.stderr)
        for error in errors:
            print(f"  ✗ {error}", file=sys.stderr)
        print("  → 修正文稿或审批记录后再配音；不得用逐场景新生成稿替代已审完整稿。", file=sys.stderr)
        return 1

    print(f"配音前检查通过：type={script_type} · clips={len(clips)}")
    print("仅证明文件与记录一致；不验证审批真伪。常见数字读法已核对，特殊分数、约数、逻辑和合规仍须人工检查。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
