# 东方意象快剪（oriental-cuts）

资产序列按场景内节拍硬切，短促纸色闪光和红色序号标记切点，单镜头内部仍可推近、横移或改变焦点。示例不调用视频生成或读取旧媒体。

## 三幕 12 秒示例

| 场景 | 时间 | 示例内容 |
|---|---:|---|
| 月与桥 | 0–4 秒 | 两个节拍建立示例意象。 |
| 灯与船 | 4–8 秒 | 三个切点推进示例叙述。 |
| 竹与晨光 | 8–12 秒 | 两个节拍收束，末图完整停留。 |

## 必需素材

| key | 相对路径 | 用途 |
|---|---|---|
| `moon` | `assets/cut-moon.jpg` | 月景。 |
| `bridge` | `assets/cut-bridge.jpg` | 桥景。 |
| `lantern` | `assets/cut-lantern.jpg` | 灯景。 |
| `boat` | `assets/cut-boat.jpg` | 船景。 |
| `bamboo` | `assets/cut-bamboo.jpg` | 竹景。 |
| `dawn` | `assets/cut-dawn.jpg` | 晨光收束。 |

仅接受相对 `index.html` 的本地图片路径；绝对路径与网络 URL 均拒绝。

## 配置字段

- 简写：`beatMap:[0,2]` 搭配 `sequence:["moon","bridge"]`；数组下标一一对应，秒数相对场景。
- 完整写法：`sequence:[{at:0,asset:"lantern",focal,crop,camera}]`，可直接给每个切点时间和构图覆盖。
- 场景 `asset/focal/crop/camera` 提供默认构图；`title/subtitle/caption/texts` 为共享完整句文字。
- `seed` 固定颗粒；示例 `preview=true`，`brand.logo` 只接受本地相对路径，品牌文字固定 `AuraMate 灵伴`。

## 生产审批与占位边界

所有序列资产经 `STYLE.ready` 加载，`render(t)` 对同一时间和配置给出同一切镜。占位序列不能证明真实图像在切点上的形状对比、竖屏裁切、末图停留时长、与获批配音同步、素材使用权或最终节奏，不能作为生产验收。

真实制作须先获批完整稿与 `clips.json`，按真实配音重排 beatMap 和序列。生产构建设置 `preview=false`，配置官方 logo 和真实声明；缺任一序列资产会拒绝 `STYLE.ready`，示例占位不能进入生产交付。
