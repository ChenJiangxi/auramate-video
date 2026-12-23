window.STYLE_CONFIG = {
  style: "piying",
  preview: true,
  seed: 1101,
  duration: 12,
  captionY: 1400,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "虚构皮影示例 · EXAMPLE PLACEHOLDERS · NOT FOR PRODUCTION",
  theme: { background: "#2b120c", text: "#f4dfb7", muted: "#d1a875" },
  requiredAssets: [
    { key: "meeting", path: "assets/puppet-meeting.png", description: "透明背景皮影角色组合一，含镂空纹理，不含幕布。" },
    { key: "journey", path: "assets/puppet-journey.png", description: "透明背景皮影角色组合二，轮廓适合侧面灯光。" },
    { key: "return", path: "assets/puppet-return.png", description: "透明背景皮影角色组合三，与整组人物比例一致。" }
  ],
  scenes: [
    {
      asset: "meeting", start: 0, end: 4, focal: [0.5, 0.5],
      camera: [{ at: 0, zoom: 1.01 }, { at: 4, zoom: 1.06, panX: 0.04 }],
      title: "示例角色在透光幕布前相遇。",
      subtitle: "影子从虚到实，幕布织纹和油灯闪烁共同建立空间。",
      titleColor: "#f4dfb7", subtitleColor: "#d1a875", captionColor: "#f4dfb7", captionBox: "rgba(44,17,10,.88)",
      caption: "角色图必须是透明底素材，运行时负责幕布、灯影和木框。"
    },
    {
      asset: "journey", start: 4, end: 8, focal: [0.48, 0.5],
      camera: [{ at: 0, zoom: 1.02, panX: -0.04 }, { at: 4, zoom: 1.07, panX: 0.05 }],
      title: "示例角色穿过灯影继续旅程。",
      subtitle: "换场以灯光暗下再亮起完成，不使用现代滑动界面。",
      titleColor: "#f4dfb7", subtitleColor: "#d1a875", captionColor: "#f4dfb7", captionBox: "rgba(44,17,10,.88)",
      caption: "灯光闪动由十二档固定种子驱动，每次渲染保持一致。"
    },
    {
      asset: "return", start: 8, end: 12, focal: [0.52, 0.5],
      camera: [{ at: 0, zoom: 1.02 }, { at: 4, zoom: 1.06, panY: -0.03 }],
      title: "示例角色带着答案回到木框台口。",
      subtitle: "结尾让角色轮廓稳定下来，保留完整字幕的阅读时间。",
      titleColor: "#f4dfb7", subtitleColor: "#d1a875", captionColor: "#f4dfb7", captionBox: "rgba(44,17,10,.88)",
      caption: "示例角色和情节均为虚构，不引用旧作品造型或台词。"
    }
  ]
};
