window.STYLE_CONFIG = {
  duration: 12,
  captionY: 1400,
  seed: 170417,
  brand: { text: "AuraMate 灵伴", mark: "A", logo: null },
  disclaimer: "FICTIONAL CLUB MAP • VALUES ARE ILLUSTRATIVE COUNTS",
  text: {
    network: "PAPER BOAT CLUB • PROJECT MAP",
    next: "CURRENT JOURNEY",
    complete: "MILESTONE REACHED",
    upcoming: "UPCOMING STOP"
  },
  colors: {
    paper: "#efede6",
    ink: "#191b1d",
    muted: "#9b998f",
    grid: "#d9d5cb",
    river: "#d6e2e1",
    white: "#ffffff",
    amber: "#f0ae3d",
    panel: "#141719"
  },
  routes: [
    {
      id: "imagine",
      name: "IMAGINE LINE",
      color: "#7650c9",
      scene: 0,
      labelAt: 0.16,
      labelOffset: [-195, -62],
      points: [[160, -620], [160, -100], [420, 200], [420, 930], [640, 1170]],
      stops: [
        { progress: 0, label: "Question", value: 1, unit: "prompt", offset: [34, -70] },
        { progress: 0.30, label: "Sketches", value: 4, unit: "drafts", offset: [42, -74], milestone: true },
        { progress: 0.62, label: "Materials", value: 3, unit: "choices", offset: [44, -72] },
        { progress: 0.93, label: "First hull", value: 1, unit: "model", offset: [46, -72], milestone: true }
      ]
    },
    {
      id: "practice",
      name: "PRACTICE LINE",
      color: "#2967c7",
      scene: 1,
      labelAt: 0.18,
      labelOffset: [38, -76],
      points: [[420, 200], [760, 200], [920, 430], [920, 1130]],
      stops: [
        { progress: 0, label: "Workbench", value: 2, unit: "tables", offset: [42, -72] },
        { progress: 0.34, label: "Sink tests", value: 3, unit: "trials", offset: [42, -72], milestone: true },
        { progress: 0.67, label: "Repairs", value: 2, unit: "fixes", offset: [-250, -72] },
        { progress: 0.94, label: "Launch", value: 1, unit: "run", offset: [-250, -72], milestone: true }
      ]
    },
    {
      id: "share",
      name: "SHARE LINE",
      color: "#e55f3d",
      scene: 2,
      labelAt: 0.22,
      labelOffset: [-205, 45],
      points: [[420, 200], [120, 520], [120, 1190], [420, 1430], [760, 1430]],
      stops: [
        { progress: 0, label: "Club note", value: 1, unit: "guide", offset: [38, -72] },
        { progress: 0.35, label: "New crews", value: 2, unit: "teams", offset: [38, -72], milestone: true },
        { progress: 0.66, label: "Shared tools", value: 6, unit: "kits", offset: [38, -72] },
        { progress: 0.95, label: "Next session", value: 1, unit: "date", offset: [-250, -72], milestone: true }
      ]
    }
  ],
  scenes: [
    {
      kind: "journey",
      start: 0,
      end: 4,
      route: "imagine",
      title: "The imagine line turns a question into a hull.",
      subtitle: "Four drafts lead to the first small model.",
      camera: { from: [210, -620, 0.98], to: [455, 760, 0.88] }
    },
    {
      kind: "journey",
      start: 4,
      end: 8,
      route: "practice",
      title: "The practice line passes through tests and repairs.",
      subtitle: "Each stop records an action, not a performance score.",
      camera: { from: [680, 260, 1.02], to: [875, 850, 0.91] }
    },
    {
      kind: "overview",
      start: 8,
      end: 12,
      route: "share",
      title: "The share line connects the next crew.",
      subtitle: "The camera pulls back to show the whole fictional network.",
      camera: { from: [270, 780, 0.96], to: [475, 510, 0.59] }
    }
  ]
};
