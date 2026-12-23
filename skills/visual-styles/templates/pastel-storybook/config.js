window.STYLE_CONFIG = {
  style: "pastel-storybook",
  preview: true,
  seed: 4801,
  duration: 12,
  captionY: 1400,
  mode: "relationships",
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "虚构绘本示例 · EXAMPLE PLACEHOLDERS · NOT FOR PRODUCTION",
  theme: { background: "#eee2e6", text: "#634f61", muted: "#856f7f" },
  requiredAssets: [
    { key: "meeting", path: "assets/pastel-meeting.png", description: "紫杏色彩铅角色场景一，角色造型为原创虚构设定。" },
    { key: "listening", path: "assets/pastel-listening.png", description: "紫杏色彩铅角色场景二，人物关系清晰。" },
    { key: "together", path: "assets/pastel-together.png", description: "紫杏色彩铅角色场景三，与整组角色保持一致。" }
  ],
  scenes: [
    {
      asset: "meeting", start: 0, end: 4, mode: "relationships", focal: [0.5, 0.45],
      camera: [{ at: 0, zoom: 1.02 }, { at: 4, zoom: 1.07 }],
      title: "示例角色甲和角色乙在绘本里相遇。",
      subtitle: "柔和紫杏色底图下方，关系节点依次出现。",
      titleColor: "#634f61", subtitleColor: "#856f7f", captionColor: "#634f61", captionBox: "rgba(250,239,237,.92)",
      relationships: {
        nodes: [
          { at: [0.2, 0.5], text: "角色甲提出示例疑问" },
          { at: [0.8, 0.5], text: "角色乙听见示例疑问" }
        ],
        links: [{ from: 0, to: 1, label: "倾听" }]
      },
      caption: "relationships 与 chibi-pencil 的 diagram 共用节点和曲线绘制。"
    },
    {
      asset: "listening", start: 4, end: 8, mode: "relationships", focal: [0.48, 0.45],
      camera: [{ at: 0, zoom: 1.03, panX: -0.04 }, { at: 4, zoom: 1.08, panX: 0.04 }],
      title: "示例角色通过倾听改变彼此的理解。",
      subtitle: "第三条关系线补充叙事，不让颜色单独承担含义。",
      titleColor: "#634f61", subtitleColor: "#856f7f", captionColor: "#634f61", captionBox: "rgba(250,239,237,.92)",
      relationships: {
        nodes: [
          { at: [0.17, 0.52], text: "角色甲说出示例感受" },
          { at: [0.5, 0.2], text: "两人整理示例线索" },
          { at: [0.83, 0.52], text: "角色乙回应示例感受" }
        ],
        links: [{ from: 0, to: 1, label: "整理" }, { from: 1, to: 2, label: "回应" }]
      },
      caption: "每条连线都有文字标签，节点本身也写出完整关系。"
    },
    {
      asset: "together", start: 8, end: 12, mode: "relationships", focal: [0.52, 0.44],
      camera: [{ at: 0, zoom: 1.03 }, { at: 4, zoom: 1.07, panY: -0.04 }],
      title: "示例角色一起完成这段绘本故事。",
      subtitle: "结尾关系图给出行动，不复读前面的相遇。",
      titleColor: "#634f61", subtitleColor: "#856f7f", captionColor: "#634f61", captionBox: "rgba(250,239,237,.92)",
      relationships: {
        nodes: [
          { at: [0.2, 0.5], text: "角色甲选择示例行动" },
          { at: [0.8, 0.5], text: "角色乙支持示例行动" }
        ],
        links: [{ from: 0, to: 1, label: "同行" }]
      },
      caption: "所有角色和关系均为虚构示例，不包含真实个人资料。"
    }
  ]
};
