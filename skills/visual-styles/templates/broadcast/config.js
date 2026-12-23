window.STYLE_CONFIG = {
  duration: 12,
  captionY: 1400,
  brand: {
    text: "AuraMate 灵伴",
    mark: "A",
    logo: null
  },
  disclaimer: "ILLUSTRATIVE DATA • FICTIONAL TEAMS • NOT A BENCHMARK",
  text: {
    live: "LIVE",
    venue: "STUDIO 04 • PRACTICE MATCH",
    scoreboard: "LIVE SCOREBOARD",
    replay: "DATA REPLAY",
    judge: "JUDGE NOTE",
    finalBoard: "FINAL SCOREBOARD",
    decisionPending: "THE LAST EXCHANGE IS STILL OPEN",
    resultReady: "THE JUDGES HAVE A RESULT",
    roundSummary: "ROUND-BY-ROUND SCORE",
    scoreAxis: "EVENT TIMELINE • 12 SECONDS",
    points: "PTS",
    vs: "VS",
    pending: "—",
    tied: "THE MATCH IS TIED",
    tickerLabel: "MATCH WIRE",
    tickerSeparator: "◆",
    resultLine: "{winner} wins by {margin} points.",
    resultSubline: "The complete round data stays on screen."
  },
  scenes: [
    {
      kind: "live",
      start: 0,
      end: 4,
      kicker: "ROUND 1 • OPENING EXCHANGE",
      title: "THE MATCH OPENS",
      subtitle: "Every scoring event changes the board.",
      status: "Both teams are trading clean possessions."
    },
    {
      kind: "replay",
      start: 4,
      end: 8,
      kicker: "ROUND 2 • DATA REPLAY",
      title: "THREE ROUNDS TELL THE STORY",
      subtitle: "The bars show points scored in each round.",
      noteAt: 5.15,
      note: [
        "Team A leads on clean execution.",
        "Team B stays within one strong possession."
      ]
    },
    {
      kind: "final",
      start: 8,
      end: 12,
      kicker: "ROUND 3 • FINAL EXCHANGE",
      title: "THE FINAL BOARD DECIDES IT",
      subtitle: "The result is calculated from the configured events."
    }
  ],
  data: {
    seed: 37,
    teams: [
      { name: "Team A", short: "A" },
      { name: "Team B", short: "B" }
    ],
    initialScores: [10, 10],
    scoreMax: 30,
    replayMax: 12,
    resultAt: 10.15,
    events: [
      { at: 0.8, team: 0, points: 3, note: "Team A opens with a three-point play." },
      { at: 1.7, team: 1, points: 2, note: "Team B answers with two points." },
      { at: 2.8, team: 0, points: 2, note: "Team A adds two on the next possession." },
      { at: 4.6, team: 1, points: 5, note: "Team B strings together five points." },
      { at: 5.8, team: 0, points: 4, note: "Team A responds with four points." },
      { at: 8.6, team: 1, points: 3, note: "Team B closes the gap with three points." },
      { at: 9.5, team: 0, points: 4, note: "Team A restores the lead with four points." }
    ],
    rounds: [
      { label: "ROUND 1", values: [5, 2] },
      { label: "ROUND 2", values: [4, 5] },
      { label: "ROUND 3", values: [4, 3] }
    ],
    ticker: [
      "Fictional exhibition scores illustrate the template",
      "Three rounds produce one combined result",
      "Every score change comes from the config file",
      "The judge note explains the current board"
    ]
  },
  colors: {
    background0: "#02040a",
    background1: "#07152e",
    background2: "#101a36",
    floor: "#030711",
    crowdWarm: "#ffc19d",
    crowdCool: "#8fbfff",
    ice: "#46d9ff",
    coral: "#ff6a3d",
    teamA: "#46d9ff",
    teamB: "#ff6a3d",
    white: "#f3f6ff",
    muted: "#aab4c8",
    dim: "#65718a",
    panelTop: "#1c2a46",
    panelBottom: "#050914",
    panelEdge: "#8fdfff",
    glassLine: "#ffffff",
    ticker: "#ffd21a",
    good: "#6fffc1",
    shadow: "#000000"
  }
};
