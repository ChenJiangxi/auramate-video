# 金黑电影感（gold-cinema）

黑金空间底图上叠加克制的金框、斜光和单系列横向条形图。图表只编码数值大小，标签与数值使用象牙白；示例值全部是虚构界面数据。

## 三幕 12 秒示例

| 场景 | 时间 | 示例内容 |
|---|---:|---|
| 大厅 | 0–4 秒 | 三个虚构维度从共同基线生长。 |
| 阶梯 | 4–8 秒 | 另一组虚构值使用相同刻度。 |
| 拱门 | 8–12 秒 | 最后一组示例值收束，不作现实结论。 |

## 必需素材

| key | 相对路径 | 要求 |
|---|---|---|
| `hall` | `assets/gold-hall.jpg` | 黑金大厅，中央暗部承托图表。 |
| `stairs` | `assets/gold-stairs.jpg` | 黑金阶梯，光源方向与整组一致。 |
| `arch` | `assets/gold-arch.jpg` | 黑金拱门，保留图表和标题安全区。 |

只接受相对 `index.html` 的本地路径，拒绝绝对路径和网络 URL。

## 配置字段

- `chart.title/labels/values/max/unit`：一个单轴、单系列水平条形图；`values.length` 应与 `labels.length` 一致。
- `max` 是共同刻度上限，真实跨幕比较应保持口径一致；示例 `unit=" 项"` 不表示真实统计。
- `asset/start/end/transition`、`crop/focal/camera` 控制底图和电影式镜头。
- `title/subtitle/caption/texts` 控制完整句文字；`seed` 固定颗粒，示例 `preview=true`。
- `brand.logo` 是可选本地相对路径；运行时始终绘制精确 `AuraMate 灵伴` 与 `disclaimer`。

## 生产审批与占位边界

`STYLE.ready` 等待底图和可选 logo；图表、反光和颗粒由确定性 `render(t)` 绘制。占位预览不能证明底图暗部足够、图表数据真实、单位与轴范围正确、条形标签不碰撞、真实素材有授权或画面获批，不能作为数据验收或生产证明。

真实制作须先获批完整稿与 `clips.json`，数据必须另行锁定来源后替换示例值。生产构建设置 `preview=false`，配置官方 logo 与真实声明；缺必需底图会拒绝 `STYLE.ready`，任何示例占位或虚构数值都不能直接交付。
