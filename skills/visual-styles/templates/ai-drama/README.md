# AI 漫剧（ai-drama）

原创虚构场景与透明角色立绘组成漫剧。对白时间决定当前说话角色，当前角色放大并恢复亮度，另一角色降亮；底部对话框同步显示完整句子。与 `warm-anime` 共享 `drawDrama` 和 cast/dialogue 数据结构。

## 三幕 12 秒示例

| 场景 | 时间 | 示例内容 |
|---|---:|---|
| 车站 | 0–4 秒 | 角色甲提出核对线索的请求。 |
| 走廊 | 4–8 秒 | 角色乙区分位置证据与动机猜测。 |
| 屋顶 | 8–12 秒 | 两位角色决定先验证再下结论。 |

## 必需素材

| key | 相对路径 | 要求 |
|---|---|---|
| `station` | `assets/drama-station.jpg` | 原创车站场景，留出左右站位。 |
| `corridor` | `assets/drama-corridor.jpg` | 原创走廊场景，透视统一。 |
| `rooftop` | `assets/drama-rooftop.jpg` | 原创屋顶场景，对白区有暗部。 |
| `jia` | `assets/cast-jia.png` | 虚构角色甲透明立绘。 |
| `yi` | `assets/cast-yi.png` | 虚构角色乙透明立绘。 |

所有角色须原创或获授权，不使用真实人物肖像。路径相对于 `index.html`，拒绝绝对路径和网络 URL。

## 配置字段

- `cast`：`id/name/asset/side/focal/crop`；角色 asset 也必须列入 `requiredAssets`。
- `dialogue`：`speaker/from/to/text`，秒数相对场景，`speaker` 对应 cast id。
- 场景 `asset/defaults=false/texts` 使用专属漫剧布局和顶部完整句标题；`crop/focal/camera` 控制背景。
- `seed` 固定颗粒；示例 `preview=true`，品牌文字固定 `AuraMate 灵伴`，logo 只接受本地相对路径。

## 生产审批与占位边界

场景、全部 cast 立绘和 logo 均经 `STYLE.ready` 加载；对白、角色亮度和镜头只由 `t` 决定。占位角色不能证明 cast 跨幕一致、透明边缘干净、对白与配音或口型同步、角色授权、剧情合规或完整剧本获批，不能作为生产验收。

真实制作须先获批连续剧本和 `clips.json`，再替换场景、立绘与对白时间。生产构建设置 `preview=false`，提供官方 logo 与真实 AI 内容声明；缺任何场景或 cast 资产会拒绝 `STYLE.ready`，示例占位绝不可直接交付。
