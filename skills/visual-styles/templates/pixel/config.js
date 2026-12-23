window.STYLE_CONFIG = {
  duration: 12,
  captionY: 1400,
  brand: {
    text: "AuraMate 灵伴",
    mark: "A",
    logo: null
  },
  disclaimer: "FICTIONAL NODES • EXAMPLE SCORES ONLY",
  text: {
    matchTitle: "NODE CLASH",
    referee: "REFEREE",
    score: "SCORE",
    finalResult: "MATCH RESULT",
    winner: "WINNER",
    tied: "DRAW GAME",
    next: "THREE ROUNDS • ONE TOTAL",
    hint: "CONFIG-DRIVEN REPLAY • NO PLAYER INPUT"
  },
  scenes: [
    {
      kind: "battle",
      arena: "dusk",
      start: 0,
      end: 4,
      title: "NODE A TAKES THE OPENING ROUND",
      dialog: "Both nodes start at zero. Every clean chain scores points."
    },
    {
      kind: "battle",
      arena: "night",
      start: 4,
      end: 8,
      title: "NODE B ANSWERS IN ROUND TWO",
      dialog: "Node B trades the lead with a seven-point round."
    },
    {
      kind: "final",
      arena: "dawn",
      start: 8,
      end: 12,
      title: "THE FINAL ROUND DECIDES THE MATCH",
      dialog: "The last exchange decides the higher total."
    }
  ],
  data: {
    seed: 53,
    teams: [
      { name: "Node A", short: "A" },
      { name: "Node B", short: "B" }
    ],
    initialScores: [0, 0],
    scoreMax: 24,
    resultAt: 11.25,
    events: [
      { at: 0.8, team: 0, points: 2, note: "Node A scores two with a clean chain." },
      { at: 1.55, team: 0, points: 2, note: "Node A links a second two-point chain." },
      { at: 2.35, team: 1, points: 2, note: "Node B answers with two points." },
      { at: 3.05, team: 0, points: 2, note: "Node A closes the opening exchange." },
      { at: 3.5, team: 1, points: 2, note: "Node B finishes round one with two." },
      { at: 4.55, team: 1, points: 3, note: "Node B opens round two with three." },
      { at: 5.2, team: 0, points: 2, note: "Node A counters with two points." },
      { at: 5.95, team: 1, points: 2, note: "Node B adds two to its counterattack." },
      { at: 6.55, team: 0, points: 3, note: "Node A lands a three-point chain." },
      { at: 7.35, team: 1, points: 2, note: "Node B closes round two ahead." },
      { at: 8.4, team: 0, points: 3, note: "Node A starts the final round with three." },
      { at: 9.05, team: 1, points: 2, note: "Node B answers with two points." },
      { at: 9.65, team: 0, points: 2, note: "Node A adds two more points." },
      { at: 10.2, team: 1, points: 3, note: "Node B lands a late three-point chain." },
      { at: 10.85, team: 0, points: 3, note: "Node A scores the final three points." }
    ],
    rounds: [
      { label: "R1", values: [6, 4] },
      { label: "R2", values: [5, 7] },
      { label: "R3", values: [8, 5] }
    ]
  },
  colors: {
    ink: "#0c0a18",
    deep: "#141030",
    panel: "#17163b",
    panelHi: "#34356a",
    white: "#f2eeff",
    muted: "#a7a1cc",
    dim: "#625d8c",
    nodeA: "#7ff0ff",
    nodeAHi: "#d8fbff",
    nodeADark: "#237c9c",
    nodeB: "#ffd28a",
    nodeBHi: "#fff0c8",
    nodeBDark: "#b85c3c",
    good: "#8ee89c",
    bad: "#ff8a80",
    gold: "#ffd21a",
    scanline: "rgba(5,3,16,0.18)",
    arenas: {
      dusk: {
        sky0: "#100b28",
        sky1: "#35205c",
        sky2: "#8a4168",
        ridge: "#2b1d50",
        ridgeHi: "#513578",
        floor: "#17132f",
        tile: "#2b2350",
        accent: "#e46d68"
      },
      night: {
        sky0: "#06061a",
        sky1: "#151438",
        sky2: "#292054",
        ridge: "#12122e",
        ridgeHi: "#2a2a58",
        floor: "#10152c",
        tile: "#203553",
        accent: "#5ac8e0"
      },
      dawn: {
        sky0: "#17102c",
        sky1: "#4a275c",
        sky2: "#b05a62",
        ridge: "#332044",
        ridgeHi: "#67405e",
        floor: "#21152e",
        tile: "#4b2c48",
        accent: "#ffd28a"
      }
    }
  }
};
