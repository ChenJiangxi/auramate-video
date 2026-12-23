# 生产 payload：真实内容与场景字段

`build-style-config.js` 的 `--data` 不是可有可无的装饰。它决定模板里哪些内容来自真实项目，
哪些示例必须被拒绝。构建器会先跑 production gate 和逐文件音频指纹检查，再按 `lib/timeline.py`
的绝对帧边界生成配置。

## 文件结构

```json
{
  "seriesTitle": "实际主题（可选，默认取 script.md 一级标题）",
  "text": {"matchTitle": "实际界面标题（可选的全局文字配置）"},
  "data": {"说明": "样式级真实数据，可选"},
  "scenes": [
    {
      "name": "c01",
      "title": "这一幕的短标题（可选）",
      "subtitle": "副标题（可留空）",
      "dialog": "获批正文对白（可选，默认当前 clip.text）",
      "quote": "获批引语（可选，默认当前 clip.text）",
      "fogText": "获批雾玻璃文字（可选，默认当前 clip.text）",
      "chart": {"title": "实际图表", "labels": ["甲", "乙"], "values": [3, 4], "max": 5, "unit": "项", "source": "实际来源"},
      "texts": [{"text": "实际对白", "anchor": "title", "from": 0.15, "to": 1.9}],
      "dialogue": [{"speaker": "甲", "from": 0.2, "to": 1.9, "text": "实际对白"}],
      "reactions": [{"speaker": "乙", "from": 1.9, "to": 3.4, "at": [0.52, 0.3], "text": "实际反应"}]
    }
  ]
}
```

`scenes[i].name` 必须等于 `clips.json[i].name`，顺序也一致。`title` 缺省使用 `seriesTitle` 或
`script.md` 一级标题；若没有获批标题，生产标题留空，不把整段口播当标题。`subtitle`、`lede` 缺省为空。
生产模式下 `dialog`、`quote`、`fogText` 缺省也为空；只有显式提供时才写入，或由 fixture 预览临时使用 `clip.text`。
**内部 `caption` 强制为空**，主字幕由 `gen-subs.py` 生成，避免标题、内部 caption、外部字幕重复。

## 哪些字段必须显式提供

只要原模板场景包含这些结构化字段，生产 payload 就必须提供对应值，不能用示例代替：

- 图表与数值：`chart`、`data`、`values`、`rows`、`metrics`、`numbers`、`facts`、`series`、`chartData`。
- 文案与对白：`text`、`texts`、`dialogue`、`reactions`、`annotations`、`notes`。
- 结构与证据：`questions`、`options`、`routes`、`timeline`、`document`、`report`、`evidence`、`links`、
  `nodes`、`edges`、`matrix`、`graph`、`scroll`、`candles`、`panels`、`stamps`、`photos`、`envelopes`、
  `cards`、`stops`、`sections`、`items`、`exhibits`、`labels`。
- 原场景中的其他内容字段也会被检查；缺失时会报出具体场景和字段名。

`text` 可用顶层对象给多个场景提供共享界面文字，也可用 `scenes[i].text` 覆盖。
`data` 可用顶层对象提供样式级数据；若场景本身有 `data` 字段且顶层没有提供，会报错。

## 比赛与像素模板

`broadcast` 和 `pixel` 当前要求三轮场景、三轮数据和 `data` 字段，至少包含：

```json
{
  "teams": [{"name":"甲队","short":"A"},{"name":"乙队","short":"B"}],
  "initialScores": [0, 0],
  "scoreMax": 30,
  "resultAt": 11.0,
  "events": [{"at":0.8,"team":0,"points":2,"note":"甲队得 2 分"}],
  "rounds": [
    {"label":"R1","values":[6,4]},
    {"label":"R2","values":[5,7]},
    {"label":"R3","values":[8,5]}
  ]
}
```

每轮 `values` 必须与该场景内 `events` 的 `points` 合计一致。`resultAt` 不得早于最后一个计分事件，
也不能超过总时长。长片不会自动把任意 clips 归并成三轮，需先把三轮内容写入获批 `clips.json`。

## 金黑电影感

`gold-cinema` 的每个 `scenes[i].chart` 都是真实图表数据：`title/labels/values/max/unit/source`。
不能只改免责声明而保留示例 `[2,4,3]` 等数值。

## 时间与素材

- payload 中的时间是真实制作参数，构建器不会擅自移动它们。
- 只有 `preview` 示例在未提供完整内容时，才会按新场景缩放动画时间，避免示例事件消失。
- `requiredAssets` 中的图片、照片、视频必须存在；生产构建把 `preview` 强制设为 `false`，缺素材即失败。
- `brand.logo` 使用 `build-style-config.js` 复制的官方 logo，不能用绝对路径或网络 URL。
- `--fixture` 只为无审批的合成预览保留占位，写出 `fixture: true`；真实 `--project` 渲染会拒绝。

## 最小检查顺序

```text
获批 script.md + clips.json
→ 准备实际 payload（含结构化字段）
→ build-style-config.js
→ render-style.js（无声视觉母版 + shots.tsv）
→ build-vertical.sh（唯一音频合成）
→ gen-subs.py（使用 caption_y）
→ burn-subs.sh（生成 <成片>.delivery.json）
→ audit-video.sh
```
