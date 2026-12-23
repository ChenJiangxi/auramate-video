window.STYLE_CONFIG = {
  style: "dunhuang",
  preview: true,
  seed: 1201,
  duration: 12,
  captionY: 1400,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "虚构壁画示例 · EXAMPLE PLACEHOLDERS · NOT FOR PRODUCTION",
  theme: { background: "#100d0b", text: "#ead5aa", muted: "#bfa679" },
  requiredAssets: [
    { key: "pattern", path: "assets/mural-pattern.jpg", description: "虚构装饰壁画一，不含文字和真实文物复制标识。" },
    { key: "procession", path: "assets/mural-procession.jpg", description: "虚构装饰壁画二，人物造型为原创配置素材。" },
    { key: "ceiling", path: "assets/mural-ceiling.jpg", description: "虚构装饰壁画三，拱形裁切内保留主体。" }
  ],
  scenes: [
    {
      asset: "pattern", start: 0, end: 4, transition: 1.0, focal: [0.5, 0.46],
      camera: [{ at: 0, zoom: 1.04 }, { at: 4, zoom: 1.1, panY: -0.04 }],
      title: "示例叙述从墙上的装饰纹样开始。",
      subtitle: "暖光束照亮漆黑洞窟，浮尘只分布在壁画区域。",
      titleColor: "#ead5aa", subtitleColor: "#bfa679", titleBox: "rgba(20,12,8,.75)", captionBox: "rgba(20,12,8,.86)",
      caption: "颜料碎屑逐步出现，但高对比文字框保持完整可读。"
    },
    {
      asset: "procession", start: 4, end: 8, transition: 1.0, focal: [0.48, 0.47],
      camera: [{ at: 0, zoom: 1.03, panX: -0.08 }, { at: 4, zoom: 1.11, panX: 0.1 }],
      title: "示例叙述沿着原创人物壁画推进。",
      subtitle: "镜头焦点跟随主体，光束方向保持一致。",
      titleColor: "#ead5aa", subtitleColor: "#bfa679", titleBox: "rgba(20,12,8,.75)", captionBox: "rgba(20,12,8,.86)",
      caption: "真实素材应确认使用权和题材边界，不直接复制受限文物图像。"
    },
    {
      asset: "ceiling", start: 8, end: 12, transition: 1.0, focal: [0.52, 0.43],
      camera: [{ at: 0, zoom: 1.05 }, { at: 4, zoom: 1.09 }],
      title: "示例叙述在拱形壁画前收束。",
      subtitle: "剥落效果停留在材质层，结尾不增加新的视觉信息。",
      titleColor: "#ead5aa", subtitleColor: "#bfa679", titleBox: "rgba(20,12,8,.75)", captionBox: "rgba(20,12,8,.86)",
      caption: "所有示例壁画均为待替换资产占位，不代表真实历史资料。"
    }
  ]
};
