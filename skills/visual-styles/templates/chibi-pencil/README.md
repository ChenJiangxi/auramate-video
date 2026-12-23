# Q版彩铅（chibi-pencil）

彩铅角色底图配合纸纹、铅笔排线和两种内容模式：逐字歌词，或带连线的图解。该模板与 `pastel-storybook` 明确共享 `drawStory` 和 `drawDiagram`，不是两份复制实现。

## 三幕 12 秒示例

| 场景 | 时间 | 示例内容 |
|---|---:|---|
| 提问 | 0–4 秒 | `mode=lyrics`，两句虚构歌词逐字出现。 |
| 图解 | 4–8 秒 | `mode=diagram`，三个完整节点由曲线连接。 |
| 回答 | 8–12 秒 | 回到歌词模式，示例角色收束回答。 |

## 必需素材

| key | 相对路径 | 要求 |
|---|---|---|
| `question` | `assets/pencil-question.png` | 原创 Q 版彩铅提问场景。 |
| `diagram` | `assets/pencil-diagram.png` | 同一角色的图解场景，下方留空间。 |
| `answer` | `assets/pencil-answer.png` | 同一角色的回答场景。 |

路径相对于 `index.html`；绝对路径、网络 URL、data/blob URL 均拒绝。

## 配置字段

- 顶层 `mode=lyrics` 是默认值，场景可用 `mode=lyrics/diagram` 覆盖。
- `lyrics` 为 `{from,to,text}`，使用场景内秒数；`diagram.nodes` 使用相对图解区域的 `at:[x,y]` 和完整句 `text`。
- `diagram.links` 使用零基 `from/to` 节点索引，可写 `label/fromTime`。
- `requiredAssets`、`asset`、`crop/focal/camera` 管理真实图片和镜头；`seed` 固定排线与粗框。
- `title/subtitle/caption/texts` 使用共享锚点；示例 `preview=true`，品牌文字固定 `AuraMate 灵伴`，`brand.logo` 仅接受本地相对路径。

## 生产审批与占位边界

图片经 `STYLE.ready` 加载，歌词、图解与镜头仅由 `t` 和配置决定。占位角色不能证明三幕造型一致、透明背景干净、彩铅线条在输出分辨率下清楚、图解关系正确或歌词已获授权与审批，不能作为生产验收。

真实制作必须先完成完整稿、歌词或图解内容及 `clips.json` 的审批，再替换角色与文字。生产构建设置 `preview=false`，提供官方 logo 和真实声明；缺必需资产会拒绝 `STYLE.ready`，示例占位永远不会被生产模式接受。
