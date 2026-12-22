# hello-vertical — 最小可跑样例

跑通一次完整竖版管线，**不需要任何 API key**（配音用正弦占位、素材用 ffmpeg 生成）。
先让管线跑绿，再把 `audio/` 换成真配音、`footage/` 换成真素材。

```bash
cd examples/hello-vertical

./make-fixtures.sh                                  # 造假素材 + 假配音
../../lib/verify-audio.sh audio clips.json          # 配音自检
../../lib/build-vertical.sh --project . --out hello-nosub.mp4
/usr/bin/python3 ../../lib/gen-subs.py --project .  # 字幕 PNG + manifest
../../lib/burn-subs.sh hello-nosub.mp4 hello-v1.mp4 --manifest subs/manifest.tsv
../../lib/verify-output.sh hello-v1.mp4 --expect-w 1080 --expect-h 1920 --fps 30
../../lib/audit-video.sh --fixture --project . --video hello-v1.mp4 --target 5-30   # 合成样例机械检查
```

素材按目录约定摆（`audit-video.sh` 按这个统计画面构成占比）：

```
footage/ext/  真实切片      footage/rec/  产品录屏      html/beats/  卡片
```

`tests/validate.sh` 会自动跑上面全套。

## 这个样例覆盖了什么

| 环节 | 覆盖点 |
|---|---|
| `clips.json` | 合成 fixture 的生产源；`text` 管字幕、`say` 管朗读，真实项目另需完整 `script.md` 与用户审批 |
| `shots.tsv` | 三种编码器 `celeb` / `card` / `full` 各一拍 |
| audio-driven | 每拍时长 = 配音时长 + GAP，视频时长由音频决定 |
| 音轨拼接 | `apad` + `atrim` 防逐拍漂移 |
| 字幕 | PIL overlay 路线（本机 ffmpeg 无 libass） |
| 自检 | 分辨率 / 时长 / 音轨 / faststart 全部机械校验 |

## 换成真东西

1. 按 `skills/lingban-video-director/` 写完整 `script.md`，再同步 `clips.json` 的 `text/say`
2. 送审前运行 `check-craft.py` 与项目检查，获用户明确批准后写 `approval.json`
3. 用 `lib/gen-voice.mjs --project . --clips clips.json --out audio/ --voice <选定> --force` 生成真配音覆盖 `audio/`（命令自动强制 production gate；全部成功后才删除占位标记）
4. `footage/ext/` 换成真实切片（`skills/real-clip-mashup/`）、`footage/rec/` 换成产品录屏（`skills/product-demo/`）
5. `shots.tsv` 里的起始秒重新量（`ffmpeg -ss N -i src.mp4 -frames:v 1 /tmp/probe.png` 看图取点）
