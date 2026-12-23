window.STYLE_CONFIG = {
  duration: 12,
  captionY: 1400,
  seed: 410241,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "FICTIONAL PALACE TALE • GENERIC SILHOUETTE STUDY",
  colors: {
    sky: "#d9b681",
    light: "#f3d9a7",
    distant: "#9d7857",
    ink: "#241a1c",
    robe: "#382329",
    red: "#963c34",
    gold: "#c59a57",
    paper: "#ead9b6",
    cloud: "#c39a70"
  },
  document: {
    title: "A request to open the community archive",
    shortLabel: "ARCHIVE REQUEST",
    sealText: "RECEIVED"
  },
  documentPath: {
    points: [[115, 1180], [220, 865], [540, 865], [860, 865], [955, 590]],
    stops: [
      { label: "Outer gate", x: 220 },
      { label: "Court gate", x: 540 },
      { label: "Archive", x: 860 }
    ]
  },
  scenes: [
    {
      kind: "exterior",
      start: 0,
      end: 4,
      title: "A fictional letter approaches the outer gate.",
      subtitle: "The courier carries a request, not a historical document.",
      camera: { zoom0: 1.0, zoom1: 1.055, drift: 18 },
      actionAt: 0.55
    },
    {
      kind: "court",
      start: 4,
      end: 8,
      title: "The court silhouettes receive the archive request.",
      subtitle: "Robed figures pass the scroll and add a fictional seal.",
      camera: { zoom0: 1.04, zoom1: 1.0, drift: -12 },
      actionAt: 0.45
    },
    {
      kind: "map",
      start: 8,
      end: 12,
      title: "The document path links gates to the archive.",
      subtitle: "The final view follows the same scroll through three stops.",
      camera: { zoom0: 1.02, zoom1: 0.96, drift: 0 },
      actionAt: 0.35
    }
  ]
};
