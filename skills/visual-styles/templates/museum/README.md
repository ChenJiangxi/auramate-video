# 博物馆展墙（museum）

一面展墙同时陈列多件作品，定时 slide 切换当前讲解对象，配合展签、非当前展品降亮和局部反光。本模板与 `oil` 共享 `drawGallery`、`framedPlate` 和 `galleryLabel`，只扩展多展品与 slides。

## 三幕 12 秒示例

| 场景 | 时间 | 示例内容 |
|---|---:|---|
| 第一面展墙 | 0–4 秒 | 器物、织物、工具依次成为当前讲解对象。 |
| 第二面展墙 | 4–8 秒 | 造型、纹样、风景展开虚构比较。 |
| 回望展墙 | 8–12 秒 | 复用资产并重排讲解顺序，形成结尾。 |

## 必需素材

| key | 相对路径 | 要求 |
|---|---|---|
| `vessel` | `assets/exhibit-vessel.jpg` | 虚构器物展品。 |
| `textile` | `assets/exhibit-textile.jpg` | 虚构织物展品。 |
| `tool` | `assets/exhibit-tool.jpg` | 虚构工具展品。 |
| `figure` | `assets/exhibit-figure.jpg` | 虚构人物造型展品。 |
| `pattern` | `assets/exhibit-pattern.jpg` | 虚构纹样展品。 |
| `landscape` | `assets/exhibit-landscape.jpg` | 虚构风景展品。 |

路径从 `index.html` 出发，绝对路径与网络 URL 均拒绝。

## 配置字段

- `exhibits`：`asset/label/meta`，可选 `at:[x,y,w,h]`（相对整幅画面）与单项 `crop/focal`。
- `slides`：`{at,active,text}`；`at` 为场景内秒数，`active` 是 `exhibits` 的零基索引。
- 场景 `asset` 同时提供镜头配置回退，`crop/focal/camera` 控制缓慢推近。
- `title/subtitle/caption/texts` 为共享文字；`seed`、`preview=true` 和 `brand.logo` 遵循统一运行时约定，品牌文字固定 `AuraMate 灵伴`。

## 生产审批与占位边界

全部展品与可选 logo 经 `STYLE.ready` 加载。占位展墙不能证明真实展品比例、展签准确性、多展品标签不碰撞、当前 slide 与配音同步、图片使用权或展陈内容审批状态，因此不是生产证明。

真实制作前须获批完整稿、`clips.json` 与逐项展签事实，再替换素材和虚构标签。生产构建设置 `preview=false`，提供官方 logo 和真实声明；缺任一必需展品都会拒绝 `STYLE.ready`，任何示例占位都不能直接交付。
