# 微距质感（macro）

高分辨率微距底图分为模糊背景层和柔和清晰层，多个焦点关键帧连续插值形成 rack focus（焦点从一个区域平滑转到另一个区域）。焦点圈只作轻度视觉提示。

## 三幕 12 秒示例

| 场景 | 时间 | 示例内容 |
|---|---:|---|
| 叶片 | 0–4 秒 | 焦点从示例叶脉移到水珠。 |
| 纤维 | 4–8 秒 | 三个焦点区域连续转移。 |
| 矿物 | 8–12 秒 | 最后一个清晰区域停留并收束。 |

## 必需素材

| key | 相对路径 | 要求 |
|---|---|---|
| `leaf` | `assets/macro-leaf.jpg` | 高分辨率叶片，至少两个细节区。 |
| `fabric` | `assets/macro-fabric.jpg` | 高分辨率纤维，前后细节位置明确。 |
| `mineral` | `assets/macro-mineral.jpg` | 高分辨率矿物，避开文字安全区。 |

路径相对于 `index.html`；绝对路径和网络 URL 均拒绝。

## 配置字段

- `focusRegions`：`at/x/y/radiusX/radiusY/blur`；`at` 为场景内秒数，`x/y` 为屏幕归一化中心，`radiusX/Y` 为相对画幅的清晰椭圆半径。
- 至少给首尾两个关键帧即可 rack focus；中间关键帧可形成多段焦点路径。
- `requiredAssets/asset`、`crop/focal/camera` 管理底图和镜头；`title/subtitle/caption/texts` 管理完整句文字。
- `seed` 固定其他材质细节；示例 `preview=true`，品牌文字固定 `AuraMate 灵伴`，logo 只接受本地相对路径。

## 生产审批与占位边界

`STYLE.ready` 等待全部微距图和可选 logo；`render(t)` 重建模糊层、清晰层和焦点遮罩。占位图无法证明真实素材分辨率、清晰区域确实落在目标细节、模糊遮罩没有切掉主体、焦点运动与配音同步或素材授权，不能作为最终质感或生产验收证明。

真实制作须先获批完整稿与 `clips.json`，再在真实图片上标定焦点区域。生产构建设置 `preview=false`，提供官方 logo 和实际声明；缺必需微距图会拒绝 `STYLE.ready`，示例占位永远不会被生产模式接受。
