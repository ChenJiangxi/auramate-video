# 拍立得（instant）

三张真实照片依次显影，相纸旋转和落位由时间驱动，底部以系统手写字体逐字写出虚构说明。运行时绘制相纸、胶带、纸纹和阴影，不把装饰烘焙进素材。

## 三幕 12 秒示例

| 场景 | 时间 | 示例内容 |
|---|---:|---|
| 窗边 | 0–4 秒 | 第一张相片显影，示例人物把光写进故事。 |
| 街道 | 4–8 秒 | 第二张相片换角度落位，推进虚构线索。 |
| 桌面 | 8–12 秒 | 第三张相片收束，手写说明完整停留。 |

## 必需素材

| key | 相对路径 | 要求 |
|---|---|---|
| `window` | `assets/photo-window.jpg` | 窗边照片，预留相纸旋转后的裁切余量。 |
| `street` | `assets/photo-street.jpg` | 街道照片，与整组素材色温一致。 |
| `table` | `assets/photo-table.jpg` | 桌面静物，主体靠近 `focal`。 |

所有路径从 `index.html` 出发；绝对路径和网络 URL 会拒绝。

## 配置字段

- `preview=true` 为示例默认；`requiredAssets` 缺图时只提供带示例水印的程序图。
- `asset/start/end/defaults`：本模板 `defaults=false`，由专属布局绘制标题与手写说明。
- `rotation.from/to` 使用角度；`crop/focal/camera` 控制照片内部构图。
- `title` 是完整句标题，`handwritten` 是相纸上的逐字说明；没有 `handwritten` 时回退到 `caption`。
- 通用 `texts` 仍可添加锚点文字；`brand.logo` 为可选本地相对路径，运行时始终写 `AuraMate 灵伴` 和声明。

## 生产审批与占位边界

`STYLE.ready` 负责照片、logo 和字体就绪，`render(t)` 可重入且不使用墙上时间。占位显影只能演示界面行为，不能证明真实照片清晰度、旋转后人物完整性、手写字与照片内容相符、肖像或素材授权，也不能作为生产画面已经验收的证据。

生产前必须完成适用导演流程的完整稿与 `clips.json` 审批，再替换照片和虚构说明，按真实配音设置显影及书写时机。生产构建设置 `preview=false`，提供官方 logo 与实际声明；缺必需照片或 logo 失败会拒绝 `STYLE.ready`，任何占位都不会进入可接受的生产输出。
