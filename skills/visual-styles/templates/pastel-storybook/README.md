# 紫杏彩铅绘本（pastel-storybook）

紫杏色彩铅角色场景配合柔和纸面洗色和关系图。节点有完整文字，连线另有文字标签，不依赖颜色单独表达关系。与 `chibi-pencil` 共享 `drawStory` 和 `drawDiagram`，只切换配色与关系模式。

## 三幕 12 秒示例

| 场景 | 时间 | 示例内容 |
|---|---:|---|
| 相遇 | 0–4 秒 | 角色甲提出疑问，角色乙倾听。 |
| 理解 | 4–8 秒 | 三个节点展示感受、整理和回应。 |
| 同行 | 8–12 秒 | 两位角色以行动和支持收束。 |

## 必需素材

| key | 相对路径 | 要求 |
|---|---|---|
| `meeting` | `assets/pastel-meeting.png` | 原创紫杏彩铅相遇场景。 |
| `listening` | `assets/pastel-listening.png` | 原创倾听场景，角色造型一致。 |
| `together` | `assets/pastel-together.png` | 原创同行场景，不含真实个人资料。 |

路径相对于 `index.html`；绝对路径、网络 URL 和 data/blob 地址均拒绝。

## 配置字段

- 顶层与场景 `mode=relationships` 使用关系图；共享模式也支持 `lyrics/diagram`，无需新绘制器。
- `relationships.nodes` 使用相对图解区域的 `at:[x,y]` 和完整句 `text`；`links` 使用零基 `from/to`、文字 `label` 和可选 `fromTime`。
- `requiredAssets/asset`、`crop/focal/camera` 控制角色场景；`title/subtitle/caption/texts` 使用文字锚点。
- `seed` 固定排线和纸纹，示例 `preview=true`；品牌文字固定 `AuraMate 灵伴`，logo 只接受本地相对路径。

## 生产审批与占位边界

角色图和 logo 经 `STYLE.ready` 加载，关系图仅由 `t` 和配置驱动。占位角色不能证明角色一致性、真实紫杏色层次、关系描述正确、节点不碰撞、素材使用权或故事获批，不能作为生产验收。

真实制作前须完成完整稿与 `clips.json` 审批，再替换角色、关系和虚构文案。生产构建设置 `preview=false`，配置官方 logo 和实际声明；缺必需角色场景会拒绝 `STYLE.ready`，生产模式不会接受任何占位。
