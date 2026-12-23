# 暖色日漫翻页（warm-anime）

原创暖色场景、透明角色立绘、定时对白和反应框组成三幕。换场时上一张场景图像书页一样斜向翻离。与 `ai-drama` 共享 `drawDrama`、cast 和 dialogue，只扩展 reactions 与 page turn。

## 三幕 12 秒示例

| 场景 | 时间 | 示例内容 |
|---|---:|---|
| 厨房 | 0–4 秒 | 角色晴分享拆分难题的方法，角色禾以反应框回应。 |
| 街角 | 4–8 秒 | 翻页进入街角，两位角色核对第一步。 |
| 山坡 | 8–12 秒 | 再次翻页，反应框和对白温暖收尾。 |

## 必需素材

| key | 相对路径 | 要求 |
|---|---|---|
| `kitchen` | `assets/warm-kitchen.jpg` | 原创暖色厨房，留角色和反应框空间。 |
| `street` | `assets/warm-street.jpg` | 原创黄昏街景，色温统一。 |
| `hill` | `assets/warm-hill.jpg` | 原创山坡结尾场景。 |
| `qing` | `assets/warm-cast-qing.png` | 虚构角色晴透明立绘。 |
| `he` | `assets/warm-cast-he.png` | 虚构角色禾透明立绘。 |

角色须原创或获授权，不使用真实人物肖像。路径相对于 `index.html`，拒绝绝对路径和网络 URL。

## 配置字段

- `cast` 与 `dialogue` 同 `ai-drama`：`id/name/asset/side` 和 `speaker/from/to/text`。
- `reactions`：`speaker/from/to/text/at`；`at` 为反应框中心的归一化屏幕位置，运行时绘制小头像和文字。
- 场景切换自动绘制 0.8 秒 page turn；`asset/defaults=false/texts` 使用暖色专属布局。
- `crop/focal/camera` 控制背景；`seed` 固定颗粒，示例 `preview=true`，品牌文字固定 `AuraMate 灵伴`，logo 只接受本地相对路径。

## 生产审批与占位边界

所有场景、cast 和 logo 经 `STYLE.ready` 加载；反应框、对白和翻页只由配置与 `t` 决定。占位预览不能证明角色一致性、反应框不遮人物、翻页边缘自然、对白与配音同步、素材授权或剧本审批状态，不能作为生产验收。

真实制作须先获批连续剧本与 `clips.json`，再替换场景、立绘、反应和对白时间。生产构建设置 `preview=false`，提供官方 logo 与实际声明；缺任何场景或 cast 资产会拒绝 `STYLE.ready`，生产模式不会接受示例占位。
