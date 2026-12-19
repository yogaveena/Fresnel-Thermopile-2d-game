(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;

  // Level configuration -------------------------------------------------------
  // Level content is data-driven so later rooms can reuse the same engine.
  const LEVELS = [{
    title: "THE FIRST BEACON",
    shortTitle: "THE FIRST BEACON",
    startReserve: 45,
    requiredEmbers: 2,
    player: { x: 82, y: 534 },
    platforms: [
      { x: 0, y: 590, w: 1200, h: 90, type: "floor" },
      { x: 300, y: 510, w: 125, h: 16 },
      { x: 465, y: 455, w: 105, h: 16 },
      { x: 270, y: 385, w: 100, h: 16 },
      { x: 815, y: 520, w: 130, h: 16 },
      { x: 975, y: 445, w: 115, h: 16 },
      { x: 535, y: 565, w: 85, h: 25, type: "machine" },
      { x: 650, y: 565, w: 85, h: 25, type: "machine" }
    ],
    embers: [
      { x: 350, y: 481, collected: false },
      { x: 515, y: 426, collected: false },
      { x: 1028, y: 416, collected: false }
    ],
    nodes: [{ x: 576, y: 545, charge: 0 }, { x: 691, y: 545, charge: 0 }],
    prism: { x: 440, y: 350 },
    source: { x: 165, y: 345 },
    door: { x: 1084, y: 493, w: 54, h: 97 }
  }, {
    title: "THE SHIFTING FOG",
    shortTitle: "THE SHIFTING FOG",
    startReserve: 78,
    requiredEmbers: 2,
    player: { x: 75, y: 534 },
    platforms: [
      { x: 0, y: 590, w: 1200, h: 90, type: "floor" },
      { x: 240, y: 520, w: 125, h: 16 },
      { x: 385, y: 455, w: 110, h: 16 },
      { x: 535, y: 520, w: 110, h: 16 },
      { x: 690, y: 455, w: 112, h: 16 },
      { x: 835, y: 510, w: 120, h: 16 },
      { x: 945, y: 430, w: 100, h: 16 },
      { x: 440, y: 565, w: 78, h: 25, type: "machine" },
      { x: 570, y: 565, w: 78, h: 25, type: "machine" },
      { x: 700, y: 565, w: 78, h: 25, type: "machine" }
    ],
    embers: [
      { x: 278, y: 491, collected: false },
      { x: 742, y: 426, collected: false }
    ],
    nodes: [
      { x: 478, y: 545, charge: 0 },
      { x: 609, y: 545, charge: 0 },
      { x: 739, y: 545, charge: 0 }
    ],
    prism: { x: 350, y: 337 },
    source: { x: 165, y: 345 },
    doors: [
      { x: 966, y: 493, w: 46, h: 97, label: "AUX 1", nodes: [0, 1], charge: 25, emberCount: 1 },
      { x: 1080, y: 493, w: 46, h: 97, label: "AUX 2", nodes: [1, 2], charge: 30, emberCount: 2 }
    ],
    fog: [
      { y: 389, width: 220, baseX: 485, amplitude: 285, speed: .38, phase: 0, color: "rgba(110,170,193,.19)" },
      { y: 468, width: 250, baseX: 640, amplitude: 270, speed: .29, phase: 1.8, color: "rgba(158,174,184,.2)" },
      { y: 337, width: 180, baseX: 730, amplitude: 235, speed: .22, phase: 3.2, color: "rgba(104,161,188,.12)" }
    ]
  }, {
    title: "THE WINDWARD LIGHTHOUSE",
    shortTitle: "THE WINDWARD LIGHTHOUSE",
    startReserve: 84,
    requiredEmbers: 2,
    player: { x: 70, y: 534 },
    platforms: [
      { x: 0, y: 590, w: 360, h: 90, type: "floor" },
      { x: 475, y: 590, w: 330, h: 90, type: "floor" },
      { x: 930, y: 590, w: 270, h: 90, type: "floor" },
      { x: 190, y: 515, w: 130, h: 16 },
      { x: 350, y: 465, w: 130, h: 16 },
      { x: 510, y: 420, w: 130, h: 16 },
      { x: 680, y: 475, w: 130, h: 16 },
      { x: 835, y: 425, w: 120, h: 16 },
      { x: 1000, y: 510, w: 110, h: 16 },
      { x: 300, y: 565, w: 80, h: 25, type: "machine" },
      { x: 480, y: 565, w: 80, h: 25, type: "machine" },
      { x: 660, y: 565, w: 80, h: 25, type: "machine" },
      { x: 840, y: 565, w: 80, h: 25, type: "machine" }
    ],
    embers: [
      { x: 405, y: 436, collected: false, energy: 100 },
      { x: 716, y: 446, collected: false, energy: 100 },
      { x: 1032, y: 481, collected: false, energy: 100 }
    ],
    nodes: [
      { x: 340, y: 545, charge: 0 },
      { x: 520, y: 545, charge: 0 },
      { x: 700, y: 545, charge: 0 },
      { x: 880, y: 545, charge: 0 }
    ],
    prism: { x: 275, y: 325 },
    prisms: [
      { x: 275, y: 325, node: 0, startAngle: -.38 },
      { x: 455, y: 290, node: 1, startAngle: .38 },
      { x: 655, y: 325, node: 2, startAngle: -.38 },
      { x: 860, y: 295, node: 3, startAngle: .38 }
    ],
    source: { x: 165, y: 345 },
    objectives: [
      { x: 1040, y: 493, w: 66, h: 97, label: "LANTERN CORE", nodes: [0, 1, 2, 3], charge: 32, emberCount: 2, tokensRequired: 2 }
    ],
    barriers: [
      { x: 550, y: 300, h: 285, zone: 92, switch: { x: 565, y: 548 }, label: "LEEWARD FIELD", active: false },
      { x: 850, y: 300, h: 285, zone: 88, switch: { x: 865, y: 548 }, label: "EAST FIELD", active: false }
    ],
    energyTokens: [
      { x: 252, y: 506 },
      { x: 555, y: 411 },
      { x: 730, y: 466 },
      { x: 876, y: 416 }
    ],
    wind: { base: .0025, gust: .048, period: 12, gustStart: 5.5, gustDuration: 3.5 }
  }, {
    title: "THE FRACTURED PRISM",
    shortTitle: "THE FRACTURED PRISM",
    startReserve: 96,
    requiredEmbers: 3,
    player: { x: 70, y: 534 },
    platforms: [
      { x: 0, y: 590, w: 1200, h: 90, type: "floor" },
      { x: 205, y: 520, w: 120, h: 16 },
      { x: 350, y: 465, w: 118, h: 16 },
      { x: 490, y: 520, w: 110, h: 16 },
      { x: 630, y: 465, w: 118, h: 16 },
      { x: 770, y: 520, w: 112, h: 16 },
      { x: 910, y: 465, w: 125, h: 16 },
      { x: 285, y: 565, w: 64, h: 25, type: "machine" },
      { x: 405, y: 565, w: 64, h: 25, type: "machine" },
      { x: 525, y: 565, w: 64, h: 25, type: "machine" },
      { x: 895, y: 565, w: 64, h: 25, type: "machine" },
      { x: 775, y: 565, w: 64, h: 25, type: "machine" },
      { x: 655, y: 565, w: 64, h: 25, type: "machine" }
    ],
    embers: [
      { x: 245, y: 491, collected: false },
      { x: 500, y: 491, collected: false },
      { x: 825, y: 491, collected: false },
      { x: 976, y: 436, collected: false }
    ],
    nodes: [
      { x: 317, y: 545, charge: 0, circuit: 0, dependencies: [] },
      { x: 437, y: 545, charge: 0, circuit: 0, dependencies: [{ node: 0, charge: 25 }], transferStep: 0 },
      { x: 557, y: 545, charge: 0, circuit: 0, dependencies: [{ node: 1, charge: 30 }], transferStep: 2 },
      { x: 927, y: 545, charge: 0, circuit: 1, dependencies: [] },
      { x: 807, y: 545, charge: 0, circuit: 1, dependencies: [{ node: 3, charge: 28 }], transferStep: 1 },
      { x: 687, y: 545, charge: 0, circuit: 1, dependencies: [{ node: 4, charge: 34 }], transferStep: 3 }
    ],
    sources: [
      { x: 165, y: 345, label: "BEACON I", color: "#ffbf70" },
      { x: 1035, y: 345, label: "BEACON II", color: "#7ce6ee" }
    ],
    prisms: [
      { x: 250, y: 315, node: 0, circuit: 0, startAngle: .463 },
      { x: 390, y: 285, node: 1, circuit: 0, startAngle: .584 },
      { x: 555, y: 315, node: 2, circuit: 0, startAngle: .776 },
      { x: 975, y: 315, node: 3, circuit: 1, startAngle: 1.022 },
      { x: 835, y: 285, node: 4, circuit: 1, startAngle: .907 },
      { x: 675, y: 315, node: 5, circuit: 1, startAngle: .726 }
    ],
    circuits: [
      { label: "CIRCUIT I", nodes: [0, 1, 2], requiredEnergy: 70, minNodeCharge: 12, color: "#ff9f56" },
      { label: "CIRCUIT II", nodes: [3, 4, 5], requiredEnergy: 82, minNodeCharge: 14, color: "#68dfe9" }
    ],
    transferSequence: [
      { from: 0, to: 1, amount: 12, sourceMinimum: 25 },
      { from: 3, to: 4, amount: 14, sourceMinimum: 28 },
      { from: 1, to: 2, amount: 12, sourceMinimum: 30 },
      { from: 4, to: 5, amount: 14, sourceMinimum: 34 }
    ],
    objectives: [
      { x: 955, y: 493, w: 42, h: 97, label: "AUX I", circuit: 0, nodes: [0, 1, 2], emberCount: 1 },
      { x: 1020, y: 493, w: 42, h: 97, label: "AUX II", circuit: 1, nodes: [3, 4, 5], emberCount: 2 },
      { x: 1085, y: 493, w: 42, h: 97, label: "AUX III", circuit: "sync", nodes: [0, 1, 2, 3, 4, 5], emberCount: 3 }
    ],
    synchronizationTolerance: 12,
    centralControl: { x: 600, y: 493, w: 54, h: 88 },
    lightObstacles: [
      { x: 405, y: 365, w: 34, h: 112 },
      { x: 565, y: 355, w: 34, h: 122 },
      { x: 785, y: 365, w: 34, h: 112 },
      { x: 625, y: 355, w: 34, h: 122 }
    ],
    thermalZones: [
      { x: 380, y: 470, w: 145, h: 100, type: "heat", nodes: [1, 2], period: 12, duration: 5, phase: 0 },
      { x: 300, y: 470, w: 290, h: 100, type: "cool", nodes: [0, 1, 2], period: 12, duration: 4, phase: 6 },
      { x: 760, y: 470, w: 145, h: 100, type: "heat", nodes: [4, 5], period: 12, duration: 5, phase: 6 },
      { x: 670, y: 470, w: 290, h: 100, type: "cool", nodes: [3, 4, 5], period: 12, duration: 4, phase: 0 }
    ],
    fog: [
      { y: 368, width: 185, baseX: 420, amplitude: 170, speed: .32, phase: .4, color: "rgba(120,174,191,.17)" },
      { y: 435, width: 210, baseX: 700, amplitude: 240, speed: .27, phase: 2, color: "rgba(169,181,190,.18)" },
      { y: 320, width: 155, baseX: 825, amplitude: 180, speed: .21, phase: 4, color: "rgba(108,158,183,.12)" }
    ]
  }, {
    title: "THE FINAL FRESNEL",
    shortTitle: "THE FINAL FRESNEL",
    finalChallenge: true,
    startReserve: 76,
    requiredEmbers: 4,
    requiredTokens: 3,
    prismMisalignment: Math.PI / 3,
    player: { x: 70, y: 534 },
    platforms: [
      { x: 0, y: 590, w: 370, h: 90, type: "floor" },
      { x: 425, y: 590, w: 355, h: 90, type: "floor" },
      { x: 830, y: 590, w: 370, h: 90, type: "floor" },
      { x: 190, y: 520, w: 112, h: 16 },
      { x: 320, y: 465, w: 108, h: 16 },
      { x: 440, y: 510, w: 104, h: 16 },
      { x: 550, y: 450, w: 100, h: 16 },
      { x: 650, y: 510, w: 104, h: 16 },
      { x: 770, y: 465, w: 108, h: 16 },
      { x: 900, y: 510, w: 112, h: 16 },
      { x: 1015, y: 455, w: 105, h: 16 },
      { x: 205, y: 565, w: 60, h: 25, type: "machine" },
      { x: 315, y: 565, w: 60, h: 25, type: "machine" },
      { x: 425, y: 565, w: 60, h: 25, type: "machine" },
      { x: 535, y: 565, w: 60, h: 25, type: "machine" },
      { x: 605, y: 565, w: 60, h: 25, type: "machine" },
      { x: 715, y: 565, w: 60, h: 25, type: "machine" },
      { x: 825, y: 565, w: 60, h: 25, type: "machine" },
      { x: 935, y: 565, w: 60, h: 25, type: "machine" }
    ],
    embers: [
      { x: 235, y: 491, collected: false },
      { x: 365, y: 436, collected: false },
      { x: 485, y: 481, collected: false },
      { x: 695, y: 481, collected: false },
      { x: 1045, y: 426, collected: false }
    ],
    nodes: [
      { x: 235, y: 545, charge: 0, circuit: 0, dependencies: [] },
      { x: 345, y: 545, charge: 0, circuit: 0, dependencies: [{ node: 0, charge: 24 }], transferStep: 0 },
      { x: 455, y: 545, charge: 0, circuit: 0, dependencies: [{ node: 1, charge: 30 }], transferStep: 1 },
      { x: 565, y: 545, charge: 0, circuit: 0, dependencies: [{ node: 2, charge: 35 }], transferStep: 2 },
      { x: 635, y: 545, charge: 0, circuit: 1, dependencies: [] },
      { x: 745, y: 545, charge: 0, circuit: 1, dependencies: [{ node: 4, charge: 26 }], transferStep: 3 },
      { x: 855, y: 545, charge: 0, circuit: 1, dependencies: [{ node: 5, charge: 32 }], transferStep: 4 },
      { x: 965, y: 545, charge: 0, circuit: 1, dependencies: [{ node: 6, charge: 38 }], transferStep: 5 }
    ],
    sources: [
      { x: 165, y: 345, label: "WEST BEACON", color: "#ffbf70" },
      { x: 1035, y: 345, label: "EAST BEACON", color: "#7ce6ee" }
    ],
    prisms: [
      { x: 225, y: 295, node: 0, circuit: 0, startAngle: 0 },
      { x: 335, y: 280, node: 1, circuit: 0, startAngle: 0 },
      { x: 445, y: 300, node: 2, circuit: 0, startAngle: 0 },
      { x: 555, y: 280, node: 3, circuit: 0, startAngle: 0 },
      { x: 975, y: 295, node: 4, circuit: 1, startAngle: 0 },
      { x: 865, y: 280, node: 5, circuit: 1, startAngle: 0 },
      { x: 755, y: 300, node: 6, circuit: 1, startAngle: 0 },
      { x: 645, y: 280, node: 7, circuit: 1, startAngle: 0 }
    ],
    circuits: [
      { label: "WEST CIRCUIT", nodes: [0, 1, 2, 3], requiredEnergy: 120, minNodeCharge: 12, color: "#ff9f56" },
      { label: "EAST CIRCUIT", nodes: [4, 5, 6, 7], requiredEnergy: 125, minNodeCharge: 12, color: "#68dfe9" }
    ],
    transferSequence: [
      { from: 0, to: 1, amount: 12, sourceMinimum: 24 },
      { from: 1, to: 2, amount: 12, sourceMinimum: 30 },
      { from: 2, to: 3, amount: 10, sourceMinimum: 35 },
      { from: 4, to: 5, amount: 14, sourceMinimum: 26 },
      { from: 5, to: 6, amount: 14, sourceMinimum: 32 },
      { from: 6, to: 7, amount: 12, sourceMinimum: 38 }
    ],
    objectives: [
      { x: 350, y: 493, w: 42, h: 97, label: "AUX I", circuit: 0, nodes: [0, 1, 2, 3], emberCount: 1, tokensRequired: 1 },
      { x: 550, y: 493, w: 42, h: 97, label: "AUX II", circuit: 1, nodes: [4, 5, 6, 7], emberCount: 2, tokensRequired: 2 },
      { x: 750, y: 493, w: 42, h: 97, label: "AUX III", circuit: "sync", nodes: [0, 1, 2, 3, 4, 5, 6, 7], emberCount: 3, tokensRequired: 2 },
      { x: 960, y: 493, w: 42, h: 97, label: "AUX IV", circuit: "sync", nodes: [0, 1, 2, 3, 4, 5, 6, 7], emberCount: 4, tokensRequired: 3 }
    ],
    synchronizationTolerance: 10,
    doorWindows: [18, 16, 14, 12],
    centralControl: { x: 580, y: 480, w: 40, h: 100 },
    finalLens: { x: 600, y: 245 },
    beaconHoldTime: 5,
    beaconWindow: 12,
    barriers: [
      { x: 410, y: 300, h: 285, zone: 100, switch: { x: 420, y: 548 }, label: "WEST STORM SHIELD", active: false },
      { x: 600, y: 300, h: 285, zone: 110, switch: { x: 535, y: 548 }, label: "LENS SHIELD", active: false },
      { x: 790, y: 300, h: 285, zone: 105, switch: { x: 780, y: 548 }, label: "EAST STORM SHIELD", active: false }
    ],
    energyTokens: [
      { x: 275, y: 505 },
      { x: 485, y: 495 },
      { x: 695, y: 495 },
      { x: 905, y: 495 },
      { x: 1050, y: 440 }
    ],
    wind: {
      base: .004, gust: .058, period: 14, gustStart: 7.5, gustDuration: 3.5,
      tokenScale: .28, tokenGroundFriction: .82, gustWarningLead: 5.5
    },
    fog: [
      { y: 335, width: 235, baseX: 360, amplitude: 320, speed: .34, phase: .2, color: "rgba(111,171,193,.2)" },
      { y: 395, width: 270, baseX: 650, amplitude: 350, speed: .28, phase: 1.7, color: "rgba(159,178,188,.22)" },
      { y: 455, width: 220, baseX: 470, amplitude: 330, speed: .23, phase: 3.1, color: "rgba(114,158,180,.2)" },
      { y: 315, width: 185, baseX: 820, amplitude: 300, speed: .19, phase: 4.6, color: "rgba(116,172,192,.16)" }
    ],
    movingObstacles: [
      { x: 390, y: 350, w: 38, h: 105, amplitude: 85, speed: .55, phase: 0 },
      { x: 670, y: 360, w: 42, h: 95, amplitude: 105, speed: .43, phase: 2 },
      { x: 890, y: 345, w: 36, h: 110, amplitude: 75, speed: .62, phase: 4 }
    ],
    thermalZones: [
      { x: 300, y: 470, w: 250, h: 100, type: "heat", nodes: [1, 2], period: 10, duration: 4, phase: 0 },
      { x: 210, y: 470, w: 370, h: 100, type: "cool", nodes: [0, 1, 2, 3], period: 10, duration: 3, phase: 5 },
      { x: 710, y: 470, w: 250, h: 100, type: "heat", nodes: [5, 6], period: 10, duration: 4, phase: 5 },
      { x: 620, y: 470, w: 370, h: 100, type: "cool", nodes: [4, 5, 6, 7], period: 10, duration: 3, phase: 0 }
    ]
  }];

  // Shared runtime state ------------------------------------------------------
  let levelIndex = 0;
  let level = LEVELS[levelIndex];
  const input = new Set();
  const particles = [];
  const stars = Array.from({ length: 75 }, (_, i) => ({
    x: (i * 197 + 39) % canvasWidth,
    y: 35 + (i * 83) % 255,
    size: i % 7 === 0 ? 2 : 1,
    phase: i * 0.7
  }));
  const player = { x: level.player.x, y: level.player.y, w: 24, h: 38, vx: 0, vy: 0, grounded: false, facing: 1 };
  const state = {
    reserve: level.startReserve, embers: 0, selectedNodeIndex: 0, elapsed: 0, game: "playing",
    doorProgress: 0, fogInterference: 0, lastTime: 0,
    tokensSecured: 0, windDirection: 1, windIntensity: 0, gustFactor: 0, gusting: false, screenShake: 0,
    transferSequenceIndex: 0, nodeOverload: [], beamBlocked: false, beamAligned: true,
    controlActivated: false, sequenceErrorTimer: 0, sequenceErrorMessage: "",
    paused: false, gustWarning: false, gustCountdown: 0,
    doorWindowRemaining: [], doorWindowCooldown: [], doorWindowMisses: 0,
    finalBeaconArmed: false, finalBeaconWindow: 0, finalBeaconProgress: 0,
    victoryTimer: 0, victoryShown: false, completionTime: 0, completionScore: 0
  };
  const energyTokens = [];
  const barriers = [];
  let draggingMirror = null;
  let circuitManager = null;
  const $ = (id) => document.getElementById(id);
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

  // Reusable entities and circuit rules --------------------------------------
  class EnergyToken {
    constructor({ x, y }) {
      this.x = x; this.y = y; this.vx = 0; this.vy = 0;
      this.radius = 9; this.grounded = false; this.secured = false; this.lost = false;
      this.phase = Math.random() * Math.PI * 2;
    }

    update(frameScale, platforms, windForce, activeBarriers) {
      if (this.secured || this.lost) return;
      const sheltered = activeBarriers.some(barrier => barrier.protects(this.x, this.y));
      const tokenWind = windForce * (level.wind.tokenScale || 1);
      this.vx = clamp(this.vx + (sheltered ? windForce * .04 : tokenWind) * frameScale, -3.2, 3.2);
      this.vx *= this.grounded ? (level.wind.tokenGroundFriction || .94) : .997;
      this.vy = Math.min(8, this.vy + .24 * frameScale);
      const previousBottom = this.y + this.radius;
      this.x += this.vx * frameScale;
      this.y += this.vy * frameScale;
      this.grounded = false;
      for (const platform of platforms) {
        // Tokens land only when descending across a platform's top surface.
        const crossed = previousBottom <= platform.y && this.y + this.radius >= platform.y;
        const horizontal = this.x + this.radius > platform.x && this.x - this.radius < platform.x + platform.w;
        if (this.vy >= 0 && crossed && horizontal) {
          this.y = platform.y - this.radius;
          this.vy = 0;
          this.grounded = true;
        }
      }
      if (this.y > canvasHeight - 18 || this.x < -this.radius || this.x > canvasWidth + this.radius) this.lost = true;
    }
  }

  class WindBarrier {
    constructor(config) {
      Object.assign(this, config);
    }

    protects(x, y) {
      return this.active && Math.abs(x - this.x) <= this.zone && y >= this.y && y <= this.y + this.h;
    }

    toggle() {
      this.active = !this.active;
    }
  }

  class CircuitManager {
    constructor(levelData, gameState) {
      this.level = levelData;
      this.state = gameState;
    }

    isNodeUnlocked(index) {
      const node = this.level.nodes[index];
      // Transfer-gated nodes unlock only after the previous step is completed.
      return node.transferStep === undefined || this.state.transferSequenceIndex > node.transferStep;
    }

    circuitEnergy(index) {
      return this.level.circuits[index].nodes.reduce((total, nodeIndex) => total + this.level.nodes[nodeIndex].charge, 0);
    }

    isCircuitPowered(index) {
      const circuit = this.level.circuits[index];
      return this.circuitEnergy(index) >= circuit.requiredEnergy &&
        circuit.nodes.every(nodeIndex => this.level.nodes[nodeIndex].charge >= circuit.minNodeCharge);
    }

    areCircuitsSynchronized() {
      return this.level.circuits.every((_, index) => this.isCircuitPowered(index)) &&
        Math.abs(this.circuitEnergy(0) - this.circuitEnergy(1)) <= this.level.synchronizationTolerance;
    }

    transferAt(destinationIndex) {
      const step = this.level.transferSequence[this.state.transferSequenceIndex];
      if (!step || step.to !== destinationIndex) return { ok: false, reason: "sequence" };
      const source = this.level.nodes[step.from];
      const destination = this.level.nodes[step.to];
      const dependenciesMet = destination.dependencies.every(dependency =>
        this.level.nodes[dependency.node].charge >= dependency.charge);
      if (!dependenciesMet || source.charge < step.sourceMinimum || destination.charge + step.amount > 100) {
        return { ok: false, reason: "charge" };
      }
      // Validate the full step before mutating either node's charge.
      source.charge -= step.amount;
      destination.charge += step.amount;
      this.state.transferSequenceIndex++;
      return { ok: true, step };
    }
  }

  // Level lifecycle and HUD construction -------------------------------------
  function reset() {
    loadLevel(levelIndex);
  }

  function loadLevel(index) {
    levelIndex = clamp(index, 0, LEVELS.length - 1);
    level = LEVELS[levelIndex];
    // Level definitions are reused across restarts, so restore their mutable values here.
    player.x = level.player.x; player.y = level.player.y;
    player.vx = 0; player.vy = 0; player.grounded = false;
    state.reserve = level.startReserve; state.embers = 0; state.selectedNodeIndex = 0;
    state.elapsed = 0; state.game = "playing";
    state.doorProgress = 0; state.fogInterference = 0;
    state.tokensSecured = 0; state.windDirection = 1; state.windIntensity = 0;
    state.gustFactor = 0; state.gusting = false; state.screenShake = 0;
    state.transferSequenceIndex = 0; state.nodeOverload = level.nodes.map(() => 0);
    state.beamBlocked = false; state.beamAligned = true; state.controlActivated = false;
    state.sequenceErrorTimer = 0; state.sequenceErrorMessage = "";
    state.paused = false; state.gustWarning = false; state.gustCountdown = 0;
    state.doorWindowRemaining = getDoors().map(() => null);
    state.doorWindowCooldown = getDoors().map(() => 0);
    state.doorWindowMisses = 0;
    state.finalBeaconArmed = false; state.finalBeaconWindow = 0; state.finalBeaconProgress = 0;
    state.victoryTimer = 0; state.victoryShown = false;
    state.completionTime = 0; state.completionScore = 0;
    input.clear();
    draggingMirror = null;
    level.nodes.forEach(node => { node.charge = 0; });
    (level.prisms || []).forEach(mirror => {
      if (level.finalChallenge) {
        const node = level.nodes[mirror.node];
        mirror.angle = Math.atan2(node.y - 30 - mirror.y, node.x - mirror.x) - level.prismMisalignment;
      } else mirror.angle = mirror.startAngle;
    });
    circuitManager = level.circuits ? new CircuitManager(level, state) : null;
    level.embers.forEach(ember => {
      ember.collected = false;
      if (levelIndex === 2 || level.finalChallenge) { ember.energy = 100; ember.expired = false; }
    });
    energyTokens.length = 0;
    (level.energyTokens || []).forEach(token => energyTokens.push(new EnergyToken(token)));
    barriers.length = 0;
    (level.barriers || []).forEach(barrier => barriers.push(new WindBarrier({ ...barrier })));
    particles.length = 0;
    $("game-message").classList.remove("visible");
    $("level-tag").textContent = `LEVEL 0${levelIndex + 1} · ${level.title}`;
    document.title = `Fresnel Thermopile — Level 0${levelIndex + 1}: ${level.title}`;
    $("level-hint").textContent = level.finalChallenge
      ? "PHASE I: secure 3 tokens, then E-transfer A→B→C→D. PHASE II: shield loose capacitors. PHASE III: transfer E→F→G→H, sync both circuits and race four door windows. Two mirror clicks align each prism; hold at the central lens after all doors."
      : levelIndex === 0
      ? "Aim at both nodes. E gathers embers or transfers charge. Power both nodes, collect 2, then use SPACE at the door."
      : levelIndex === 1
        ? "Watch the moving fog for CLEAR paths. Aim each node; E transfers charge. Collect 2 embers, then power AUX 1 before AUX 2."
        : levelIndex === 2
          ? "Catch 2 fading embers, secure 2 of 4 tokens with E, charge all four nodes. Space toggles barriers and powers the core."
          : "Harvest roots A and D. E-transfer A→B, D→E, B→C, E→F in order. Route around blockers, cool hot nodes, activate control, then power 3 doors.";
    $("field-note-title").textContent = level.shortTitle;
    $("collect-help").textContent = levelIndex === 2 ? "SECURE TOKENS / EMBERS" : "COLLECT / TRANSFER";
    $("click-help").textContent = level.finalChallenge ? "ALIGN MIRRORS · 2 CLICKS" : levelIndex >= 2 ? "DRAG / CLICK MIRRORS" : "ROTATE PRISM";
    $("space-help").textContent = level.finalChallenge ? "SHIELDS / DOORS / BEACON" : levelIndex === 2 ? "TOGGLE / LIGHT CORE" : levelIndex === 3 ? "CONTROL / OPEN DOOR" : "OPEN DOOR";
    document.querySelectorAll(".level-button").forEach(button => button.classList.toggle("active", Number(button.dataset.level) === levelIndex));
    $("game-frame").classList.toggle("final-level", Boolean(level.finalChallenge));
    $("fog-indicator").classList.toggle("visible", Boolean(level.fog));
    $("token-indicator").classList.toggle("visible", Boolean(level.energyTokens));
    $("wind-indicator").classList.toggle("visible", Boolean(level.wind));
    $("barrier-indicator").classList.toggle("visible", Boolean(level.barriers));
    $("circuit-panel").classList.toggle("visible", Boolean(level.circuits));
    $("overload-indicator").classList.toggle("visible", Boolean(level.circuits));
    $("final-beacon-indicator").classList.toggle("visible", Boolean(level.finalChallenge));
    buildObjectiveHud();
    updateHud();
  }

  function buildObjectiveHud() {
    const emberPipCount = level.finalChallenge ? level.requiredEmbers : level.embers.length;
    $("ember-pips").innerHTML = Array.from({ length: emberPipCount }, () => "<i></i>").join("");
    const nodePanel = $("node-panel");
    nodePanel.innerHTML = "";
    level.nodes.forEach((node, i) => {
      const letter = String.fromCharCode(65 + i);
      nodePanel.insertAdjacentHTML("beforeend", `<div class="node-readout"><span class="node-glyph">${letter}</span><span><b>THERMOPILE ${letter}</b><small id="node-${i}-status">INACTIVE · 00</small></span><span class="node-bar"><i id="node-${i}-fill"></i></span></div>`);
    });
    const doorPanel = $("door-panel");
    doorPanel.innerHTML = "";
    getDoors().forEach((door, i) => {
      doorPanel.insertAdjacentHTML("beforeend", `<div class="door-readout"><span class="door-icon">▥</span><span><b>${door.label || "AUXILIARY DOOR"}</b><small id="door-${i}-status">LOCKED</small></span><span id="door-${i}-lamp" class="door-lamp"></span></div>`);
    });
    const circuitPanel = $("circuit-panel");
    circuitPanel.innerHTML = "";
    if (level.circuits) {
      level.circuits.forEach((circuit, i) => {
        circuitPanel.insertAdjacentHTML("beforeend", `<div class="circuit-meter"><div class="circuit-meter-heading"><span>${circuit.label}</span><strong id="circuit-${i}-value">0 / ${circuit.requiredEnergy}</strong></div><div class="circuit-track"><i id="circuit-${i}-fill"></i></div></div>`);
      });
      circuitPanel.insertAdjacentHTML("beforeend", `<div id="sequence-line" class="sequence-line">NEXT TRANSFER: A → B</div>`);
    }
  }

  function getDoors() {
    return level.objectives || level.doors || [{ ...level.door, label: "AUXILIARY DOOR", nodes: [0, 1], charge: 25, emberCount: 2 }];
  }

  // Level objectives, completion states, and HUD updates ----------------------
  function emit(x, y, color, count = 1, spread = 1) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x, y, vx: (Math.random() - .5) * spread,
        vy: (Math.random() - .5) * spread - .2,
        life: 22 + Math.random() * 25, maxLife: 48,
        size: 1 + Math.random() * 2, color
      });
    }
  }

  function setEndState(kind) {
    if (state.game !== "playing") return;
    state.game = kind;
    state.screenShake = 0;
    const won = kind === "won";
    if (won && level.finalChallenge) {
      state.victoryTimer = 0;
      state.completionTime = state.elapsed;
      state.completionScore = Math.max(0, Math.round(
        1800 + state.reserve * 18 + state.tokensSecured * 95 + state.embers * 35 -
        state.elapsed * 3 - state.doorWindowMisses * 120
      ));
      emit(level.finalLens.x, level.finalLens.y, "#fff1bd", 80, 8);
      return;
    }
    const winText = levelIndex === 3
      ? "Both independent circuits are synchronized, the correct transfer sequence is complete, and all three auxiliary doors are powered."
      : level.finalChallenge
        ? "The final beacon activation window closed before the Fresnel lens could be powered. Restore the thermal network and try again."
        : levelIndex === 2
        ? "The four thermopiles are linked, the lantern core is charged, and your secured capacitors carry the beacon through the storm."
        : levelIndex === 1
          ? "Both auxiliary doors are powered in sequence. The shifting fog parts and the beacon reaches the open coast."
          : "Both thermopile nodes are balanced. The auxiliary passage is open — the coast is safe tonight.";
    const loseText = level.finalChallenge
      ? "The storm scattered every recoverable capacitor, thermal energy ran out, or the final beacon activation window expired."
      : levelIndex === 3
      ? "The reserve is exhausted or a node suffered critical thermal overload. Use the cooling intervals, keep the transfer order, and avoid blocked rays."
      : levelIndex === 2
        ? "The thermal reserve or the remaining recoverable capacitors fell below the core's minimum. Restart and use the barriers to shelter tokens during gusts."
        : "The reserve reached zero before the doors could be powered. Restart and time your harvest between the fog bands.";
    $("game-message").innerHTML = `<div class="message-card"><div class="stamp">${won ? "BEACON ONLINE" : "THERMAL FAILURE"}</div><h2>${won ? "LANTERN IGNITED" : "CORE EXTINGUISHED"}</h2><p>${won ? winText : loseText}</p><button type="button" id="play-again">${won ? "PLAY AGAIN" : "RESTART LEVEL"}</button></div>`;
    $("game-message").classList.add("visible");
    $("play-again").addEventListener("click", reset, { once: true });
  }

  function showFinalVictoryOverlay() {
    if (state.victoryShown) return;
    state.victoryShown = true;
    const minutes = Math.floor(state.completionTime / 60);
    const seconds = Math.floor(state.completionTime % 60).toString().padStart(2, "0");
    $("game-message").innerHTML = `<div class="message-card final-victory"><div class="stamp">LEVEL 05 COMPLETE · BEACON ONLINE</div><h2>VICTORY</h2><p>THE LIGHT NEVER FADES.</p><p class="score-line">TIME ${minutes}:${seconds} · SCORE ${state.completionScore.toLocaleString()}</p><div class="victory-actions"><button type="button" id="play-again">PLAY AGAIN</button><button type="button" id="main-menu" class="secondary">MAIN MENU</button></div></div>`;
    $("game-message").classList.add("visible");
    $("play-again").addEventListener("click", reset, { once: true });
    $("main-menu").addEventListener("click", () => loadLevel(0), { once: true });
  }

  function isNodeActive(node) { return node.charge >= 20; }
  function doorReady(index = state.doorProgress) {
    const door = getDoors()[index];
    if (!door || index !== state.doorProgress) return false;
    if (level.finalChallenge) {
      return finalDoorRequirementsMet(index) && state.doorWindowRemaining[index] > 0;
    }
    if (levelIndex === 0) {
      return level.nodes.every(node => node.charge >= 25) &&
        level.nodes[0].charge + level.nodes[1].charge >= 60 && state.embers >= 2;
    }
    if (levelIndex === 2) {
      return state.embers >= door.emberCount &&
        state.tokensSecured >= door.tokensRequired &&
        door.nodes.every(nodeIndex => level.nodes[nodeIndex].charge >= door.charge);
    }
    if (levelIndex === 3) {
      if (!state.controlActivated || state.embers < door.emberCount) return false;
      return door.circuit === "sync"
        ? circuitManager.areCircuitsSynchronized()
        : circuitManager.isCircuitPowered(door.circuit);
    }
    return state.embers >= door.emberCount &&
      door.nodes.every(nodeIndex => level.nodes[nodeIndex].charge >= door.charge);
  }

  function finalDoorRequirementsMet(index) {
    const door = getDoors()[index];
    if (!door || state.embers < door.emberCount || state.tokensSecured < door.tokensRequired) return false;
    return door.circuit === "sync"
      ? circuitManager.areCircuitsSynchronized()
      : circuitManager.isCircuitPowered(door.circuit);
  }

  function updateFinalDoorWindows(dt) {
    if (!level.finalChallenge || state.doorProgress >= getDoors().length) return;
    const index = state.doorProgress;
    if (state.doorWindowCooldown[index] > 0) {
      state.doorWindowCooldown[index] = Math.max(0, state.doorWindowCooldown[index] - dt);
    }
    if (state.doorWindowRemaining[index] > 0) {
      state.doorWindowRemaining[index] = Math.max(0, state.doorWindowRemaining[index] - dt);
      if (state.doorWindowRemaining[index] === 0) {
        // Expiration costs charge and reserve, but leaves the door available for another attempt.
        const door = getDoors()[index];
        const circuits = door.circuit === "sync" ? [0, 1] : [door.circuit];
        circuits.forEach(circuitIndex => {
          circuitManager.level.circuits[circuitIndex].nodes.forEach(nodeIndex => {
            level.nodes[nodeIndex].charge = Math.max(0, level.nodes[nodeIndex].charge - 4.5);
          });
        });
        state.reserve = Math.max(0, state.reserve - 6);
        state.doorWindowCooldown[index] = 3;
        state.doorWindowMisses++;
        emit(door.x + door.w / 2, door.y + 35, "#ff735e", 20, 4);
      }
    } else if (state.doorWindowCooldown[index] === 0 && finalDoorRequirementsMet(index)) {
      const progressionPenalty = Math.min(.25, state.elapsed / 240 + state.doorProgress * .04);
      state.doorWindowRemaining[index] = level.doorWindows[index] * (1 - progressionPenalty);
    }
  }

  function updateFinalBeacon(dt) {
    if (!level.finalChallenge || !state.finalBeaconArmed) return;
    state.finalBeaconWindow = Math.max(0, state.finalBeaconWindow - dt);
    const control = {
      x: level.centralControl.x + level.centralControl.w / 2,
      y: level.centralControl.y + level.centralControl.h / 2
    };
    if (distance(playerCenter(), control) < 92 && state.reserve > 0) {
      state.finalBeaconProgress = Math.min(level.beaconHoldTime, state.finalBeaconProgress + dt);
      state.reserve = Math.max(0, state.reserve - .075 * dt);
      if (Math.random() < .5) emit(level.finalLens.x, level.finalLens.y, "#fff0b0", 1, 2);
    }
    if (state.finalBeaconProgress >= level.beaconHoldTime) {
      setEndState("won");
    } else if (state.finalBeaconWindow <= 0 || state.reserve <= 0) {
      setEndState("lost");
    }
  }

  function updateHud() {
    const energy = Math.round(state.reserve);
    $("energy-value").textContent = `${energy}%`;
    $("energy-fill").style.width = `${energy}%`;
    $("heat-state").textContent = energy < 18 ? "CRITICAL" : state.reserve > 52 ? "HARVESTING" : "STANDBY";
    $("ember-count").textContent = state.embers;
    $("ember-pips").querySelectorAll("i").forEach((pip, i) => pip.classList.toggle("filled", i < state.embers));
    $("ember-card").querySelector(".meter-heading small").textContent =
      ` / ${level.finalChallenge ? level.requiredEmbers : level.embers.length}`;
    $("ember-card").querySelector(".meter-caption span:last-child").textContent =
      levelIndex === 2 || level.finalChallenge ? "ENERGY DECAYING" : "CYAN / STABLE";
    $("fog-indicator").classList.toggle("warning", state.fogInterference > .35);
    $("fog-status").textContent = state.fogInterference > .65 ? "DENSE · HARVEST LIMITED"
      : state.fogInterference > .35 ? "REFRACTING · WEAK HARVEST" : "CLEAR · FULL HARVEST";
    $("token-count").textContent = state.tokensSecured;
    $("token-indicator").querySelector(".token-heading small").textContent =
      ` / ${level.requiredTokens || (level.objectives && level.objectives[0].tokensRequired) || 0} SECURED`;
    $("token-remaining").textContent = `${energyTokens.filter(token => !token.lost && !token.secured).length} IN FIELD`;
    const windArrow = $("wind-arrow");
    windArrow.textContent = state.windDirection < 0 ? "←" : "→";
    $("wind-label").textContent = state.gusting ? "COASTAL GUST" : state.gustWarning ? "GUST INCOMING" : "COASTAL WIND";
    $("wind-status").textContent = state.gustWarning && !state.gusting
      ? `IN ${Math.ceil(state.gustCountdown)}s · ${Math.round(state.windIntensity * 100)}%`
      : `${state.gusting ? "GUST" : "BREEZE"} · ${Math.round(state.windIntensity * 100)}%`;
    $("wind-indicator").classList.toggle("gust", state.gusting || state.gustWarning);
    const activeBarriers = barriers.filter(barrier => barrier.active).length;
    $("barrier-status").textContent = `${activeBarriers} / ${barriers.length} ACTIVE`;
    $("barrier-indicator").classList.toggle("active", activeBarriers > 0);
    level.nodes.forEach((node, i) => {
      const status = $(`node-${i}-status`);
      const unlocked = !circuitManager || circuitManager.isNodeUnlocked(i);
      status.textContent = !unlocked
        ? `LOCKED · ${String.fromCharCode(65 + node.dependencies[0].node)} ≥${node.dependencies[0].charge}`
        : `${isNodeActive(node) ? "ACTIVE" : "INACTIVE"} · ${String(Math.round(node.charge)).padStart(2, "0")}`;
      $(`node-${i}-fill`).style.width = `${clamp(node.charge, 0, 100)}%`;
      status.style.color = state.nodeOverload[i] >= 60 ? "#ff7659" : !unlocked ? "#7edce3" : isNodeActive(node) ? "#ffac69" : "";
    });
    if (circuitManager) {
      level.circuits.forEach((circuit, i) => {
        const energy = circuitManager.circuitEnergy(i);
        $(`circuit-${i}-value`).textContent = `${Math.round(energy)} / ${circuit.requiredEnergy}`;
        $(`circuit-${i}-fill`).style.width = `${clamp(energy / circuit.requiredEnergy * 100, 0, 100)}%`;
      });
      const step = level.transferSequence[state.transferSequenceIndex];
      let sequenceText;
      if (state.sequenceErrorTimer > 0) sequenceText = state.sequenceErrorMessage;
      else if (step) {
        const from = String.fromCharCode(65 + step.from), to = String.fromCharCode(65 + step.to);
        const prompt = level.nodes[step.from].charge < step.sourceMinimum
          ? `HARVEST ${from} TO ${step.sourceMinimum} · THEN E AT ${to}`
          : `NEXT TRANSFER · ${from} → ${to} · E AT ${to}`;
        sequenceText = level.finalChallenge ? `${state.transferSequenceIndex < 3 ? "PHASE I" : "PHASE III"} · ${prompt}` : prompt;
      } else if (level.finalChallenge) {
        sequenceText = `AUXILIARY DOORS · ${state.doorProgress} / ${getDoors().length}`;
      } else if (!state.controlActivated) {
        sequenceText = circuitManager.areCircuitsSynchronized() && state.embers >= level.requiredEmbers
          ? "SPACE AT CENTRAL CONTROL"
          : "COMPLETE BOTH CIRCUITS + SYNC";
      } else sequenceText = `DOORS POWERED ${state.doorProgress} / ${getDoors().length}`;
      $("sequence-line").textContent = sequenceText;
      const load = Math.max(0, ...state.nodeOverload);
      $("overload-status").textContent = !state.beamAligned ? `PRISM MISALIGNED · ${Math.round(load)}%`
        : state.beamBlocked ? `LIGHT PATH BLOCKED · ${Math.round(load)}%`
          : load >= 60 ? `OVERLOAD WARNING · ${Math.round(load)}%` : `STABLE · ${Math.round(load)}%`;
      $("overload-indicator").classList.toggle("warning", !state.beamAligned || state.beamBlocked || load >= 60);
    }
    getDoors().forEach((door, i) => {
      const activated = i < state.doorProgress;
      const ready = doorReady(i);
      const status = $(`door-${i}-status`);
      let finalStatus = "LOCKED";
      if (level.finalChallenge && i === state.doorProgress) {
        if (state.doorWindowRemaining[i] > 0) finalStatus = `WINDOW ${Math.ceil(state.doorWindowRemaining[i])}s · SPACE`;
        else if (state.doorWindowCooldown[i] > 0) finalStatus = `RECHARGE ${Math.ceil(state.doorWindowCooldown[i])}s`;
        else if (state.embers < door.emberCount) finalStatus = `NEED ${door.emberCount} EMBERS`;
        else if (state.tokensSecured < door.tokensRequired) finalStatus = `SECURE ${door.tokensRequired} TOKENS`;
        else if (door.circuit === "sync" && !circuitManager.areCircuitsSynchronized()) finalStatus = "SYNC BOTH CIRCUITS";
        else if (!finalDoorRequirementsMet(i)) {
          const circuitName = door.circuit === 0 ? "WEST" : door.circuit === 1 ? "EAST" : "BOTH";
          finalStatus = `RESTORE ${circuitName} CIRCUIT`;
        } else finalStatus = "WINDOW READY";
      }
      status.textContent = activated ? "POWERED · OPEN" : ready ? "READY · SPACE" :
        i > state.doorProgress ? "WAIT · PREVIOUS DOOR" :
        level.finalChallenge ? finalStatus :
        levelIndex === 3 && !state.controlActivated ? "CENTRAL CONTROL LOCKED" :
        state.embers < door.emberCount ? `NEED ${door.emberCount} EMBERS` :
          levelIndex === 3 && door.circuit === "sync" && !circuitManager.areCircuitsSynchronized() ? "SYNC BOTH CIRCUITS" :
            levelIndex === 3 ? `CHARGE CIRCUIT ${door.circuit + 1}` :
          levelIndex === 2 && state.tokensSecured < door.tokensRequired ? `SECURE ${door.tokensRequired} TOKENS` :
            `CHARGE ${door.nodes.map(n => String.fromCharCode(65 + n)).join(" + ")}`;
      status.parentElement.parentElement.classList.toggle("window-warning",
        Boolean(level.finalChallenge && i === state.doorProgress && state.doorWindowRemaining[i] > 0 && state.doorWindowRemaining[i] <= 5));
      $(`door-${i}-lamp`).style.background = activated || ready ? "#69e5ce" : "";
      $(`door-${i}-lamp`).style.boxShadow = activated || ready ? "0 0 9px #69e5ce" : "";
    });
    if (level.finalChallenge) {
      const canArm = state.doorProgress === getDoors().length;
      $("final-beacon-time").textContent = state.finalBeaconArmed
        ? `${state.finalBeaconWindow.toFixed(1)}s`
        : canArm ? "READY" : "LOCKED";
      $("final-beacon-status").textContent = state.finalBeaconArmed
        ? `HOLD POSITION · ${state.finalBeaconProgress.toFixed(1)} / ${level.beaconHoldTime}s`
        : state.doorProgress === getDoors().length && state.reserve < 12
          ? "LOW RESERVE · COLLECT EMBERS"
          : `AUX DOORS ${state.doorProgress} / ${getDoors().length} · ${canArm ? "SPACE AT LENS" : "LOCKED"}`;
      $("final-beacon-fill").style.width = state.finalBeaconArmed
        ? `${clamp(state.finalBeaconProgress / level.beaconHoldTime * 100, 0, 100)}%` : "0%";
    }
  }

  // Player interactions -------------------------------------------------------
  function collectOrTransfer() {
    if (state.game !== "playing") return;
    const token = energyTokens.find(item => !item.secured && !item.lost && distance(playerCenter(), item) < 42);
    if (token) {
      token.secured = true;
      state.tokensSecured++;
      state.reserve = clamp(state.reserve + 10, 0, 100);
      emit(token.x, token.y, "#ffc66f", 17, 3);
      updateHud();
      return;
    }
    const ember = level.embers.find(item => !item.collected && distance(playerCenter(), item) < 48);
    if (ember) {
      ember.collected = true;
      state.embers++;
      state.reserve = clamp(state.reserve + (levelIndex === 2 || level.finalChallenge ? 18 * (ember.energy / 100) : 18), 0, 100);
      emit(ember.x, ember.y, "#71f0f3", 15, 3);
      updateHud();
      return;
    }
    const nearNode = level.nodes.findIndex(node => distance(playerCenter(), node) < 65);
    if (nearNode < 0) return;
    const destination = level.nodes[nearNode];
    if (circuitManager) {
      const result = circuitManager.transferAt(nearNode);
      if (!result.ok) {
        state.sequenceErrorTimer = 100;
        state.sequenceErrorMessage = result.reason === "sequence" ? "INCORRECT NODE · FOLLOW TRANSFER ORDER" : "SOURCE CHARGE TOO LOW · HARVEST FIRST";
        updateHud();
        return;
      }
      emit(destination.x, destination.y - 20, level.circuits[destination.circuit].color, 12, 2);
      updateHud();
      return;
    }
    const other = level.nodes
      .filter((node, index) => index !== nearNode && node.charge >= 10)
      .sort((a, b) => b.charge - a.charge)[0];
    let amount = 0;
    if (other) {
      amount = Math.min(12, other.charge, 100 - destination.charge);
      other.charge -= amount;
    } else if (state.reserve >= 10) {
      amount = Math.min(12, state.reserve, 100 - destination.charge);
      state.reserve -= amount;
    }
    if (amount > 0) {
      destination.charge += amount;
      emit(destination.x, destination.y - 20, "#ffae65", 8, 2);
      updateHud();
    }
  }

  function interact() {
    if (state.game !== "playing") return;
    if (level.finalChallenge && state.doorProgress === getDoors().length && level.centralControl) {
      const finalControl = {
        x: level.centralControl.x + level.centralControl.w / 2,
        y: level.centralControl.y + level.centralControl.h / 2
      };
      if (distance(playerCenter(), finalControl) < 100) {
        if (state.tokensSecured >= level.requiredTokens && state.embers >= level.requiredEmbers &&
          state.reserve >= 12 && circuitManager.areCircuitsSynchronized() && !state.finalBeaconArmed) {
          state.finalBeaconArmed = true;
          state.finalBeaconWindow = level.beaconWindow;
          state.finalBeaconProgress = 0;
          emit(level.finalLens.x, level.finalLens.y, "#fff0b0", 28, 4);
        }
        updateHud();
        return;
      }
    }
    const barrier = barriers.find(item => distance(playerCenter(), item.switch) < 82);
    if (barrier) {
      barrier.toggle();
      emit(barrier.x, barrier.y + 110, barrier.active ? "#77eaf0" : "#829ba1", 14, 2);
      updateHud();
      return;
    }
    if (level.centralControl) {
      const control = {
        x: level.centralControl.x + level.centralControl.w / 2,
        y: level.centralControl.y + level.centralControl.h / 2
      };
      if (distance(playerCenter(), control) < 100) {
        if (level.finalChallenge) {
          if (state.doorProgress === getDoors().length && state.tokensSecured >= level.requiredTokens &&
            state.embers >= level.requiredEmbers && state.reserve >= 12 && circuitManager.areCircuitsSynchronized()) {
            if (!state.finalBeaconArmed) {
              state.finalBeaconArmed = true;
              state.finalBeaconWindow = level.beaconWindow;
              state.finalBeaconProgress = 0;
              emit(level.finalLens.x, level.finalLens.y, "#fff0b0", 28, 4);
            }
          }
          updateHud();
          return;
        }
        const sequenceComplete = state.transferSequenceIndex === level.transferSequence.length;
        if (sequenceComplete && state.embers >= level.requiredEmbers && circuitManager.areCircuitsSynchronized()) {
          state.controlActivated = true;
          emit(control.x, control.y, "#80f4e3", 24, 3);
        }
        updateHud();
        return;
      }
    }
    const nearbyDoors = getDoors()
      .map(item => ({ item, distance: distance(playerCenter(), { x: item.x + item.w / 2, y: item.y + item.h / 2 }) }))
      .filter(candidate => candidate.distance < 105)
      .sort((a, b) => a.distance - b.distance);
    const door = nearbyDoors.length ? nearbyDoors[0].item : null;
    if (!door) return;
    const index = getDoors().indexOf(door);
    if (doorReady(index)) {
      state.doorProgress++;
      emit(door.x + door.w / 2, door.y + 20, "#78ead5", 18, 3);
      if (state.doorProgress >= getDoors().length && !level.finalChallenge) setEndState("won");
      updateHud();
    }
  }

  function playerCenter() { return { x: player.x + player.w / 2, y: player.y + player.h / 2 }; }
  function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  // Simulation and environmental hazards ------------------------------------
  function update(dt) {
    const frameScale = dt * 60;
    if (state.game !== "playing") {
      // The finale freezes hazards after completion while its victory effects play.
      updateParticles(frameScale);
      if (level.finalChallenge && state.game === "won") {
        state.victoryTimer += dt;
        if (state.victoryTimer >= 6) showFinalVictoryOverlay();
      }
      return;
    }
    // Pausing stops simulation time without stopping the render loop.
    if (state.paused) return;
    state.elapsed += dt;
    const left = input.has("ArrowLeft") || input.has("a");
    const right = input.has("ArrowRight") || input.has("d");
    const jump = input.has("ArrowUp") || input.has("w");
    updateWind(frameScale);
    const playerWind = level.wind ? state.windDirection * state.windIntensity * .72 : 0;
    player.vx = clamp((right ? 2.5 : 0) - (left ? 2.5 : 0) + playerWind, -3.2, 3.2);
    if (player.vx) player.facing = Math.sign(player.vx);
    if (jump && player.grounded) { player.vy = -8.7; player.grounded = false; }
    player.x = clamp(player.x + player.vx * frameScale, 5, canvasWidth - player.w - 5);
    player.vy = Math.min(9, player.vy + .42 * frameScale);
    const previousBottom = player.y + player.h;
    player.y += player.vy * frameScale;
    player.grounded = false;
    for (const platform of level.platforms) {
      const crossed = previousBottom <= platform.y && player.y + player.h >= platform.y;
      const horizontal = player.x + player.w > platform.x && player.x < platform.x + platform.w;
      if (player.vy >= 0 && crossed && horizontal) {
        player.y = platform.y - player.h;
        player.vy = 0;
        player.grounded = true;
      }
    }
    if (player.y > canvasHeight) { player.x = level.player.x; player.y = level.player.y; player.vy = 0; }

    // Environmental systems update before harvesting and reserve drain.
    if (level.wind) {
      level.embers.forEach(ember => {
        if (ember.collected || ember.expired) return;
        ember.energy = Math.max(0, ember.energy - .008 * frameScale);
        if (ember.energy === 0) ember.expired = true;
      });
      const finalWindScale = level.finalChallenge ? 1 + Math.min(.55, state.elapsed / 180) + state.doorProgress * .07 : 1;
      energyTokens.forEach(token => token.update(frameScale, level.platforms,
        state.windDirection * (level.wind.base + state.gustFactor * level.wind.gust * finalWindScale), barriers));
      const recoverable = state.tokensSecured + energyTokens.filter(token => !token.lost && !token.secured).length;
      if (recoverable < (level.finalChallenge ? level.requiredTokens : level.objectives[0].tokensRequired)) setEndState("lost");
      const availableEmbers = state.embers + level.embers.filter(ember => !ember.collected && !ember.expired).length;
      if (availableEmbers < level.requiredEmbers) setEndState("lost");
    }

    const selectedNode = level.nodes[state.selectedNodeIndex];
    state.fogInterference = level.fog ? getFogInterference(selectedNode) : 0;
    state.beamAligned = isPrismAligned(selectedNode);
    state.beamBlocked = (level.lightObstacles || level.movingObstacles) && state.beamAligned
      ? beamHitsObstacle(getBeamPath(selectedNode)) : false;
    const unlocked = !circuitManager || circuitManager.isNodeUnlocked(state.selectedNodeIndex);
    const clearPath = !state.beamBlocked && state.beamAligned && unlocked;
    const thermalMode = level.thermalZones ? getActiveThermalMode(state.selectedNodeIndex) : "neutral";
    const efficiency = 1 - state.fogInterference * (level.circuits ? .72 : .82);
    const harvestRate = levelIndex === 3 || level.finalChallenge
      ? thermalMode === "heat" ? (level.finalChallenge ? .078 : .105) * efficiency
        : thermalMode === "cool" ? (level.finalChallenge ? .018 : .028) * efficiency
          : (level.finalChallenge ? .038 : .055) * efficiency
      : level.wind ? .04 : level.fog ? .055 * efficiency : .023;
    if (clearPath) selectedNode.charge = clamp(selectedNode.charge + harvestRate * frameScale, 0, 100);
    if (level.circuits) {
      state.nodeOverload.forEach((load, index) => {
        const mode = getActiveThermalMode(index);
        if (mode === "cool") state.nodeOverload[index] = Math.max(0, load - .85 * frameScale);
        else if (index === state.selectedNodeIndex && clearPath && mode === "heat") state.nodeOverload[index] = Math.min(100, load + .18 * frameScale);
        else state.nodeOverload[index] = Math.max(0, load - .035 * frameScale);
        if (state.nodeOverload[index] >= 60 && Math.random() < .12 * frameScale) {
          emit(level.nodes[index].x, level.nodes[index].y - 30, "#ff7352", 2, 3);
        } else if (mode === "cool" && load > 0 && Math.random() < .08 * frameScale) {
          emit(level.nodes[index].x, level.nodes[index].y - 30, "#70e8ee", 1, 2);
        }
      });
      const criticalNode = state.nodeOverload.findIndex(load => load >= 100);
      if (criticalNode >= 0) {
        const node = level.nodes[criticalNode];
        emit(node.x, node.y - 30, "#ff674b", 34, 6);
        setEndState("lost");
      }
    }
    state.reserve = level.finalChallenge
      ? clamp(state.reserve - (.008 + state.windIntensity * .008) * frameScale, 0, 100)
      : level.wind
      ? clamp(state.reserve - (.0055 + state.windIntensity * .004) * frameScale, 0, 100)
      : level.fog
        ? clamp(state.reserve - (.009 - (state.fogInterference < .1 ? .001 : 0)) * frameScale, 0, 100)
        : clamp(state.reserve - (level.circuits ? .012 : .006) * frameScale, 0, 100);
    updateFinalDoorWindows(dt);
    updateFinalBeacon(dt);
    if (selectedNode.charge > 0 && Math.random() < .18) emit(selectedNode.x, selectedNode.y - 27, "#ff9d55", 1, 1.1);
    for (const ember of level.embers) {
      if (!ember.collected && Math.random() < .3) emit(ember.x, ember.y, "#6fe8ed", 1, .6);
    }
    if (state.reserve <= 0) setEndState("lost");
    if (level.wind && state.reserve <= 0) setEndState("lost");
    if (state.sequenceErrorTimer > 0) state.sequenceErrorTimer -= frameScale;
    updateParticles(frameScale);
    updateHud();
  }

  function updateWind(frameScale) {
    if (!level.wind) {
      state.windIntensity = 0;
      state.gustFactor = 0;
      state.gusting = false;
      state.gustWarning = false;
      state.gustCountdown = 0;
      state.screenShake = 0;
      return;
    }
    const { period, gustStart, gustDuration, base } = level.wind;
    const cycle = state.elapsed % period;
    const cycleNumber = Math.floor(state.elapsed / period);
    state.windDirection = cycleNumber % 2 === 0 ? 1 : -1;
    const phaseShift = level.finalChallenge ? Math.sin(cycleNumber * 2.173) * .75 : 0;
    const activeGustStart = gustStart + phaseShift;
    const gustProgress = (cycle - activeGustStart) / gustDuration;
    const gustWave = gustProgress >= 0 && gustProgress <= 1 ? Math.sin(gustProgress * Math.PI) : 0;
    state.gustFactor = gustWave;
    state.gusting = gustWave > .12;
    const difficulty = level.finalChallenge
      ? 1 + Math.min(.55, state.elapsed / 180) + state.doorProgress * .07 : 1;
    state.windIntensity = clamp((base + gustWave * level.wind.gust * difficulty) / (base + level.wind.gust), 0, 1);
    const nextStart = cycle < activeGustStart ? activeGustStart : period + gustStart;
    state.gustCountdown = Math.max(0, nextStart - cycle);
    state.gustWarning = level.finalChallenge && !state.gusting &&
      state.gustCountdown <= (level.wind.gustWarningLead || 2.5);
    state.screenShake = Math.max(0, (state.windIntensity - .55) * 2.8);
    if (state.gusting && Math.random() < .22 * frameScale) {
      const x = state.windDirection > 0 ? -8 : canvasWidth + 8;
      emit(x, 100 + Math.random() * 450, "rgba(165,218,226,.7)", 1, 1.3);
    }
  }

  function updateParticles(frameScale) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * frameScale; p.y += p.vy * frameScale; p.life -= frameScale;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  // Beam routing, fog interference, and collision geometry --------------------
  function getFogInterference(node) {
    let interference = 0;
    const beamStart = getSelectedPrism();
    const beamEnd = { x: node.x, y: node.y - 30 };
    for (const band of level.fog || []) {
      if (band.y < Math.min(beamStart.y, beamEnd.y) || band.y > Math.max(beamStart.y, beamEnd.y)) continue;
      const progress = (band.y - beamStart.y) / (beamEnd.y - beamStart.y);
      const beamX = beamStart.x + (beamEnd.x - beamStart.x) * progress;
      const bandX = getFogBandX(band);
      if (beamX >= bandX && beamX <= bandX + band.width) interference = Math.max(interference, .88);
    }
    return interference;
  }

  function getActiveLightSource() {
    if (!level.sources) return level.source;
    return level.sources[level.nodes[state.selectedNodeIndex].circuit];
  }

  function isPrismAligned(node) {
    if (!level.circuits) return true;
    const prism = getSelectedPrism();
    const desired = Math.atan2(node.y - 30 - prism.y, node.x - prism.x);
    const difference = Math.atan2(Math.sin(prism.angle - desired), Math.cos(prism.angle - desired));
    return Math.abs(difference) < (level.finalChallenge ? .12 : .22);
  }

  function beamHitsObstacle(path) {
    const obstacles = (level.lightObstacles || []).concat(getMovingObstacles());
    return obstacles.some(obstacle => {
      for (let i = 1; i < path.length; i++) {
        if (segmentIntersectsRect(path[i - 1], path[i], obstacle)) return true;
      }
      return false;
    });
  }

  function segmentIntersectsRect(segmentStart, segmentEnd, rectangle) {
    const dx = segmentEnd.x - segmentStart.x, dy = segmentEnd.y - segmentStart.y;
    let entryRatio = 0, exitRatio = 1;
    const edgeTests = [
      [-dx, segmentStart.x - rectangle.x], [dx, rectangle.x + rectangle.w - segmentStart.x],
      [-dy, segmentStart.y - rectangle.y], [dy, rectangle.y + rectangle.h - segmentStart.y]
    ];
    // Clip the segment against each rectangle edge; the remaining interval is the intersection.
    for (const [direction, distanceToEdge] of edgeTests) {
      if (direction === 0) {
        if (distanceToEdge < 0) return false;
        continue;
      }
      const ratio = distanceToEdge / direction;
      if (direction < 0) entryRatio = Math.max(entryRatio, ratio);
      else exitRatio = Math.min(exitRatio, ratio);
      if (entryRatio > exitRatio) return false;
    }
    return true;
  }

  function getActiveThermalMode(nodeIndex) {
    for (const zone of level.thermalZones || []) {
      if (!zone.nodes.includes(nodeIndex)) continue;
      const time = (state.elapsed + zone.phase) % zone.period;
      if (time < zone.duration) return zone.type;
    }
    return "neutral";
  }

  function getMovingObstacles() {
    const pace = level.finalChallenge ? 1 + Math.min(.5, state.elapsed / 180) + state.doorProgress * .08 : 1;
    return (level.movingObstacles || []).map(obstacle => ({
      ...obstacle,
      x: obstacle.x + Math.sin(state.elapsed * obstacle.speed * pace + obstacle.phase) * obstacle.amplitude
    }));
  }

  function getFogBandX(band) {
    const pace = level.finalChallenge ? 1 + Math.min(.5, state.elapsed / 180) + state.doorProgress * .08 : 1;
    const primary = Math.sin(state.elapsed * band.speed * pace + band.phase);
    const secondary = level.finalChallenge
      ? .28 * Math.sin(state.elapsed * band.speed * pace * 2.71 + band.phase * 1.83 + Math.sin(state.elapsed * .17))
      : 0;
    return band.baseX + (primary + secondary) * band.amplitude;
  }

  // Canvas rendering ----------------------------------------------------------
  function draw() {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.save();
    if (state.screenShake > 0) {
      ctx.translate(Math.sin(state.elapsed * 47) * state.screenShake, Math.cos(state.elapsed * 39) * state.screenShake * .65);
    }
    // Draw scenery and light first; interactive objects and effects sit above them.
    drawBackground();
    drawRoom();
    drawWindTrails();
    drawBeam();
    drawFog();
    drawPlatforms();
    drawThermalZones();
    drawLightObstacles();
    drawEmbers();
    drawEnergyTokens();
    drawBarriers();
    drawNodeLinks();
    drawThermopiles();
    drawCentralControl();
    drawDoors();
    drawPlayer();
    drawParticles();
    if (level.finalChallenge && state.game === "won") drawFinalVictory();
    if (state.paused) drawPauseOverlay();
    drawTouchControls();
    ctx.restore();
  }

  function drawFinalLens() {
    const lens = level.finalLens;
    const power = state.game === "won" ? 1 : .22 + Math.sin(state.elapsed * 2) * .04;
    ctx.save();
    ctx.translate(lens.x, lens.y);
    ctx.shadowColor = "#ffd98b"; ctx.shadowBlur = 20 * power;
    ctx.strokeStyle = `rgba(229,211,160,${.6 + power * .3})`; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 57, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2;
    for (let radius = 44; radius >= 12; radius -= 8) {
      ctx.beginPath(); ctx.ellipse(0, 0, radius, radius * .78, state.elapsed * .12, 0, Math.PI * 2); ctx.stroke();
    }
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 52);
    glow.addColorStop(0, `rgba(255,244,197,${power})`);
    glow.addColorStop(.3, `rgba(255,185,101,${power * .6})`);
    glow.addColorStop(1, "rgba(255,164,92,0)");
    ctx.fillStyle = glow; ctx.fillRect(-60, -60, 120, 120);
    ctx.fillStyle = "#35474c"; ctx.fillRect(-7, -72, 14, 144);
    ctx.fillStyle = `rgba(255,236,178,${power})`; ctx.fillRect(-4, -48, 8, 96);
    ctx.shadowBlur = 0;
    ctx.restore();
    ctx.fillStyle = "#d8c99b"; ctx.font = "8px monospace"; ctx.textAlign = "center";
    ctx.fillText("CENTRAL FRESNEL LENS", lens.x, lens.y - 78);
    ctx.textAlign = "left";
  }

  function drawFinalVictory() {
    const lens = level.finalLens;
    const sweep = Math.sin(state.victoryTimer * .85) * .48;
    const length = 1500;
    const halfWidth = .055;
    const left = { x: lens.x + Math.cos(sweep - halfWidth) * length, y: lens.y + Math.sin(sweep - halfWidth) * length };
    const right = { x: lens.x + Math.cos(sweep + halfWidth) * length, y: lens.y + Math.sin(sweep + halfWidth) * length };
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const beam = ctx.createLinearGradient(lens.x, lens.y, (left.x + right.x) / 2, (left.y + right.y) / 2);
    beam.addColorStop(0, "rgba(255,249,210,.74)");
    beam.addColorStop(.18, "rgba(255,220,149,.28)");
    beam.addColorStop(1, "rgba(255,188,112,0)");
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(lens.x, lens.y); ctx.lineTo(left.x, left.y); ctx.lineTo(right.x, right.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(255,226,164,${.08 + Math.sin(state.victoryTimer * 2) * .025})`;
    ctx.fillRect(30, 200, canvasWidth - 60, 205);
    for (let x = 56; x < canvasWidth - 60; x += 96) {
      const lit = .18 + .12 * (Math.sin(state.victoryTimer * 2 + x) + 1);
      ctx.fillStyle = `rgba(255,224,158,${lit})`;
      ctx.fillRect(x, 226, 9, 7); ctx.fillRect(x + 24, 226, 9, 7);
    }
    ctx.restore();
    drawFinalLens();
  }

  function drawPauseOverlay() {
    ctx.save();
    ctx.fillStyle = "rgba(3,12,20,.72)"; ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.textAlign = "center";
    ctx.fillStyle = "#d8f4f0"; ctx.font = "bold 30px monospace"; ctx.fillText("PAUSED", canvasWidth / 2, canvasHeight / 2 - 8);
    ctx.fillStyle = "#8eaeb4"; ctx.font = "11px monospace"; ctx.fillText("PRESS ESC TO RESUME", canvasWidth / 2, canvasHeight / 2 + 20);
    ctx.textAlign = "left";
    ctx.restore();
  }

  function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, canvasHeight);
    sky.addColorStop(0, level.wind ? "#182d3e" : "#102f43");
    sky.addColorStop(.58, level.wind ? "#132c3b" : "#0b2937"); sky.addColorStop(1, "#071720");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    for (const star of stars) {
      ctx.globalAlpha = .25 + .45 * (Math.sin(state.elapsed * 1.2 + star.phase) + 1) / 2;
      ctx.fillStyle = "#b5dce1"; ctx.fillRect(star.x, star.y, star.size, star.size);
    }
    ctx.globalAlpha = 1;
    // Ocean through the lighthouse's arched window.
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 195, canvasWidth, 210); ctx.clip();
    const sea = ctx.createLinearGradient(0, 240, 0, 405);
    sea.addColorStop(0, level.wind ? "#1b3c50" : "#123b4b"); sea.addColorStop(1, "#071b2a");
    ctx.fillStyle = sea; ctx.fillRect(0, 195, canvasWidth, 210);
    for (let i = 0; i < 10; i++) {
      const y = 257 + i * 14;
      const speed = level.wind ? 24 + i * 6 : 10 + i * 2;
      const offset = (state.elapsed * speed * state.windDirection) % 175;
      ctx.globalAlpha = level.wind ? .12 + i * .009 : .09 + i * .006;
      ctx.fillStyle = i % 2 ? "#65d2d3" : "#b2c5bd";
      for (let x = -200 + offset; x < canvasWidth; x += 230) ctx.fillRect(x, y, 108 + (i % 3) * 28, 1 + (i % 2));
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#071925"; ctx.fillRect(0, 383, canvasWidth, 22);
    ctx.restore();
    // Moonlit glimmer and distant headland.
    ctx.fillStyle = "#0a202b";
    ctx.beginPath(); ctx.moveTo(820, 389); ctx.lineTo(879, 316); ctx.lineTo(925, 369); ctx.lineTo(974, 337); ctx.lineTo(1030, 390); ctx.fill();
    ctx.fillStyle = "rgba(202,235,222,.05)";
    ctx.beginPath(); ctx.ellipse(889, 309, 44, 44, 0, 0, Math.PI * 2); ctx.fill();
  }

  function drawRoom() {
    ctx.fillStyle = "#142a34";
    ctx.fillRect(0, 0, 17, canvasHeight); ctx.fillRect(canvasWidth - 17, 0, 17, canvasHeight);
    ctx.fillStyle = "#1a333d";
    ctx.fillRect(0, 0, canvasWidth, 16); ctx.fillRect(0, 408, canvasWidth, 11);
    // Masonry seams and subtle lighthouse interior texture.
    ctx.strokeStyle = "rgba(150,195,195,.055)"; ctx.lineWidth = 1;
    for (let y = 24; y < 406; y += 42) {
      ctx.beginPath(); ctx.moveTo(18, y); ctx.lineTo(canvasWidth - 18, y); ctx.stroke();
      const shift = (Math.floor(y / 42) % 2) * 55;
      for (let x = 25 + shift; x < canvasWidth; x += 110) {
        ctx.beginPath(); ctx.moveTo(x, y - 42); ctx.lineTo(x, y); ctx.stroke();
      }
    }
    // Tall glazed opening.
    ctx.strokeStyle = "#49616a"; ctx.lineWidth = 7; ctx.strokeRect(29, 192, 1142, 208);
    ctx.fillStyle = "#526a70"; ctx.fillRect(29, 289, 1142, 4); ctx.fillRect(422, 195, 4, 201); ctx.fillRect(805, 195, 4, 201);
    // Lamp room housing and lens glow.
    ctx.fillStyle = "#203943"; ctx.fillRect(95, 250, 140, 123);
    ctx.fillStyle = "#344951"; ctx.fillRect(105, 261, 120, 100);
    ctx.fillStyle = "#10242b"; ctx.fillRect(112, 268, 107, 86);
    const source = getActiveLightSource();
    const lampGlow = ctx.createRadialGradient(source.x, source.y, 3, source.x, source.y, 150);
    const glowColor = level.sources && source === level.sources[1] ? "124,230,238" : "255,190,103";
    lampGlow.addColorStop(0, `rgba(${glowColor},.35)`); lampGlow.addColorStop(1, `rgba(${glowColor},0)`);
    ctx.fillStyle = lampGlow; ctx.fillRect(source.x - 160, source.y - 140, 320, 280);
    // Machinery control cabinet.
    ctx.fillStyle = "#253941"; ctx.fillRect(42, 433, 190, 157);
    ctx.fillStyle = "#30474e"; ctx.fillRect(51, 442, 172, 139);
    ctx.strokeStyle = "rgba(177,208,206,.24)"; ctx.strokeRect(51.5, 442.5, 172, 139);
    ctx.fillStyle = "#102129"; ctx.fillRect(64, 457, 146, 44);
    ctx.fillStyle = "#78c5b5"; ctx.fillRect(74, 468, 43, 4);
    ctx.fillStyle = "#e99453"; ctx.fillRect(74, 480, Math.max(4, state.reserve), 4);
    ctx.fillStyle = "#607980"; ctx.font = "9px monospace"; ctx.fillText("BEACON / AUX BUS", 65, 521);
    ctx.fillStyle = "#e19a59"; ctx.fillRect(65, 535, 9, 9);
    ctx.fillStyle = "#9bb2b4"; ctx.fillText("THERMAL CORE", 81, 543);
    ctx.fillStyle = "#6bdce0"; ctx.fillRect(65, 554, 9, 9);
    ctx.fillStyle = "#9bb2b4"; ctx.fillText("COOLANT", 81, 562);
    // Lighthouse lens source.
    ctx.fillStyle = "#493a31"; ctx.fillRect(152, 319, 26, 51);
    ctx.fillStyle = "#f4b35e"; ctx.fillRect(159, 328, 12, 31);
    ctx.fillStyle = "#fff1bd"; ctx.fillRect(162, 332, 6, 22);
    ctx.fillStyle = "rgba(255,222,145,.7)"; ctx.fillRect(181, 341, 7, 8);
    ctx.fillStyle = "#68787a"; ctx.fillRect(139, 370, 50, 5);
    if (level.sources) {
      const second = level.sources[1];
      ctx.fillStyle = "#344951"; ctx.fillRect(second.x - 39, 263, 78, 111);
      ctx.fillStyle = "#10242b"; ctx.fillRect(second.x - 30, 272, 60, 85);
      ctx.fillStyle = "rgba(124,230,238,.18)"; ctx.fillRect(second.x - 22, 281, 44, 64);
      ctx.fillStyle = "#7ce6ee"; ctx.fillRect(second.x - 5, 308, 10, 34);
      ctx.fillStyle = "#e0ffff"; ctx.fillRect(second.x - 2, 313, 4, 23);
      ctx.fillStyle = "#68787a"; ctx.fillRect(second.x - 25, 370, 50, 5);
    }
    if (level.finalChallenge) drawFinalLens();
    // Fine seams in the floor.
    ctx.fillStyle = "#183039"; ctx.fillRect(0, 590, canvasWidth, 90);
    ctx.fillStyle = "#2c4145"; ctx.fillRect(0, 590, canvasWidth, 6);
    if (level.wind) {
      const gaps = level.finalChallenge
        ? [{ x: 370, w: 55 }, { x: 780, w: 50 }]
        : [{ x: 360, w: 115 }, { x: 805, w: 125 }];
      for (const gap of gaps) {
        ctx.fillStyle = "#071925"; ctx.fillRect(gap.x, 590, gap.w, 90);
        for (let i = 0; i < 6; i++) {
          const waveX = gap.x + ((state.elapsed * (25 + i * 5) * state.windDirection + i * 37) % gap.w + gap.w) % gap.w;
          ctx.fillStyle = "rgba(80,178,194,.28)"; ctx.fillRect(waveX, 610 + i * 10, 23 + i * 2, 2);
        }
      }
    }
    ctx.strokeStyle = "rgba(157,194,188,.1)";
    for (let x = 35; x < canvasWidth; x += 65) { ctx.beginPath(); ctx.moveTo(x, 599); ctx.lineTo(x, 680); ctx.stroke(); }
    for (let y = 620; y < 680; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvasWidth, y); ctx.stroke(); }
  }

  function drawBeam() {
    const selectedNode = level.nodes[state.selectedNodeIndex];
    const pulse = .63 + Math.sin(state.elapsed * 4) * .06;
    const path = getBeamPath(selectedNode);
    ctx.save();
    ctx.shadowColor = state.beamBlocked ? "#ff655d" : "#ffae64"; ctx.shadowBlur = 18;
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = state.beamBlocked ? "#ff655d" : !state.beamAligned ? "#8da3aa" : state.fogInterference > .35 ? "#d9c99c" : "#ffd08b";
    ctx.lineWidth = state.fogInterference > .35 ? 2 : 3;
    ctx.globalAlpha *= 1 - state.fogInterference * .62;
    traceBeam(path); ctx.stroke();
    ctx.globalAlpha = .23 * (1 - state.fogInterference * .75); ctx.strokeStyle = "#ff944e"; ctx.lineWidth = 13;
    traceBeam(path); ctx.stroke();
    ctx.restore();
    // Traveling flecks reveal the chosen reflection path.
    for (let i = 0; i < 5; i++) {
      const t = (state.elapsed * .42 + i / 5) % 1;
      const point = pointOnPath(path, t);
      ctx.fillStyle = state.beamBlocked ? "#ff8973" : "#fff3c2";
      ctx.fillRect(point.x - 2, point.y - 2, 4, 4);
    }
    drawPrism();
  }

  function getBeamPath(selectedNode) {
    const prism = getSelectedPrism();
    const end = { x: selectedNode.x, y: selectedNode.y - 30 };
    const source = getActiveLightSource();
    if (level.circuits && !isPrismAligned(selectedNode)) {
      return [source, prism, {
        x: prism.x + Math.cos(prism.angle) * 260,
        y: prism.y + Math.sin(prism.angle) * 260
      }];
    }
    const points = [source, prism];
    const bands = (level.fog || []).filter(band => band.y > prism.y && band.y < end.y)
      .sort((a, b) => a.y - b.y);
    // A band crossing the beam adds a small visible kink while preserving the node target.
    for (const band of bands) {
      const progress = (band.y - prism.y) / (end.y - prism.y);
      const beamX = prism.x + (end.x - prism.x) * progress;
      const bandX = getFogBandX(band);
      if (beamX < bandX || beamX > bandX + band.width) continue;
      const kink = 15 + Math.sin(state.elapsed * 5 + band.phase) * 7;
      points.push({ x: beamX + kink, y: band.y }, { x: beamX - kink * .3, y: band.y + 9 });
    }
    points.push(end);
    return points;
  }

  function pointOnPath(points, progress) {
    const lengths = [];
    let total = 0;
    for (let i = 1; i < points.length; i++) {
      const length = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
      lengths.push(length);
      total += length;
    }
    let remaining = progress * total;
    for (let i = 0; i < lengths.length; i++) {
      if (remaining <= lengths[i]) {
        const ratio = lengths[i] ? remaining / lengths[i] : 0;
        return {
          x: points[i].x + (points[i + 1].x - points[i].x) * ratio,
          y: points[i].y + (points[i + 1].y - points[i].y) * ratio
        };
      }
      remaining -= lengths[i];
    }
    return points[points.length - 1];
  }

  function getSelectedPrism() {
    return level.prisms ? level.prisms[state.selectedNodeIndex] : level.prism;
  }

  function traceBeam(points) {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
  }

  function drawPrism() {
    const mirrors = level.prisms || [{ ...level.prism, node: state.selectedNodeIndex }];
    mirrors.forEach((mirror, i) => {
      const { x, y } = mirror;
      const selected = level.prisms ? i === state.selectedNodeIndex : true;
      ctx.save(); ctx.translate(x, y);
      ctx.rotate(level.prisms ? mirror.angle : (state.selectedNodeIndex === 0 ? -.38 : .38));
      ctx.shadowColor = selected ? "#8ff8ff" : "#477a83"; ctx.shadowBlur = selected ? 16 : 7;
      ctx.fillStyle = selected ? "rgba(116,231,236,.2)" : "rgba(116,180,190,.1)";
      ctx.strokeStyle = selected ? "#a9f6f2" : "#6e9a9f"; ctx.lineWidth = selected ? 2 : 1;
      ctx.beginPath(); ctx.moveTo(0, -23); ctx.lineTo(22, 0); ctx.lineTo(0, 23); ctx.lineTo(-22, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(251,255,219,.82)"; ctx.fillRect(-3, -17, 6, 34);
      ctx.restore();
      ctx.fillStyle = selected ? "#d4f4eb" : "#87aeb2"; ctx.font = "8px monospace"; ctx.textAlign = "center";
      ctx.fillText(`MIRROR ${String.fromCharCode(65 + i)}`, x, y - 34);
      if (selected) {
        ctx.strokeStyle = "rgba(117,229,232,.55)"; ctx.strokeRect(x - 27, y - 28, 54, 56);
      }
    });
    ctx.textAlign = "left";
  }

  function drawFog() {
    for (const band of level.fog || []) {
      const x = getFogBandX(band);
      const drift = Math.sin(state.elapsed * 1.3 + band.phase) * 9;
      ctx.save();
      ctx.fillStyle = band.color;
      ctx.shadowColor = "#8bc4d1"; ctx.shadowBlur = 18;
      ctx.fillRect(x, band.y + drift, band.width, 23);
      ctx.globalAlpha = .55; ctx.fillRect(x + 24, band.y + drift - 7, band.width * .72, 4);
      ctx.globalAlpha = .35; ctx.fillRect(x - 18, band.y + drift + 22, band.width * .8, 3);
      ctx.restore();
      for (let i = 0; i < 6; i++) {
        const moteX = x + ((state.elapsed * (15 + i * 3) + i * 43) % band.width);
        ctx.fillStyle = i % 2 ? "rgba(172,216,224,.48)" : "rgba(167,178,190,.48)";
        ctx.fillRect(moteX, band.y + drift + (i % 3) * 7, 3 + i % 2, 1);
      }
    }
  }

  function drawPlatforms() {
    for (const p of level.platforms) {
      if (p.type === "floor") continue;
      ctx.fillStyle = p.type === "machine" ? "#29424a" : "#3a4d50";
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = p.type === "machine" ? "#6d897f" : "#8a9b88";
      ctx.fillRect(p.x, p.y, p.w, 4);
      ctx.fillStyle = "rgba(6,17,23,.4)";
      for (let x = p.x + 10; x < p.x + p.w; x += 22) ctx.fillRect(x, p.y + 7, 2, 2);
    }
  }

  function drawNodeLinks() {
    if (level.nodes.length < 2) return;
    if (level.circuits) {
      for (const circuit of level.circuits) {
        for (let i = 1; i < circuit.nodes.length; i++) {
          const a = level.nodes[circuit.nodes[i - 1]], b = level.nodes[circuit.nodes[i]];
          const energized = Math.min(a.charge, b.charge) / 100;
          ctx.strokeStyle = "rgba(120,151,145,.35)"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(a.x, a.y - 7); ctx.lineTo(b.x, b.y - 7); ctx.stroke();
          if (energized > 0) {
            ctx.strokeStyle = circuit.color; ctx.globalAlpha = .25 + energized * .7;
            ctx.lineWidth = 2; ctx.shadowColor = circuit.color; ctx.shadowBlur = 8;
            ctx.beginPath(); ctx.moveTo(a.x, a.y - 7); ctx.lineTo(b.x, b.y - 7); ctx.stroke();
            ctx.shadowBlur = 0; ctx.globalAlpha = 1;
          }
        }
      }
      return;
    }
    for (let i = 0; i < level.nodes.length - 1; i++) {
      const a = level.nodes[i], b = level.nodes[i + 1];
      const energized = Math.min(a.charge, b.charge) / 100;
      ctx.strokeStyle = "rgba(120,151,145,.35)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(a.x, a.y - 7); ctx.lineTo(b.x, b.y - 7); ctx.stroke();
      if (energized > 0) {
        ctx.strokeStyle = `rgba(255,157,81,${.25 + energized * .7})`;
        ctx.lineWidth = 2; ctx.shadowColor = "#ff9d55"; ctx.shadowBlur = 7;
        ctx.beginPath(); ctx.moveTo(a.x, a.y - 7); ctx.lineTo(b.x, b.y - 7); ctx.stroke();
        ctx.shadowBlur = 0;
      }
    }
  }

  function drawEmbers() {
    for (const ember of level.embers) {
      if (ember.collected || ember.expired) continue;
      const bob = Math.sin(state.elapsed * 3 + ember.x) * 3;
      ctx.save(); ctx.translate(ember.x, ember.y + bob);
      const energyAlpha = levelIndex === 2 || level.finalChallenge ? .35 + .65 * ember.energy / 100 : 1;
      ctx.globalAlpha = energyAlpha;
      ctx.shadowColor = "#62f0f4"; ctx.shadowBlur = 15 * energyAlpha;
      ctx.fillStyle = "#53dfe7"; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(7, 0); ctx.lineTo(0, 8); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#d9ffff"; ctx.fillRect(-1, -4, 2, 7);
      ctx.restore();
    }
  }

  function drawThermopiles() {
    level.nodes.forEach((node, i) => {
      const unlocked = !circuitManager || circuitManager.isNodeUnlocked(i);
      const active = isNodeActive(node) && unlocked;
      const nodeColor = level.circuits ? level.circuits[node.circuit].color : "#ff9b55";
      const charge = node.charge / 100;
      const glow = ctx.createRadialGradient(node.x, node.y - 35, 2, node.x, node.y - 35, 56);
      glow.addColorStop(0, `rgba(${level.circuits && node.circuit === 1 ? "104,223,233" : "255,151,73"},${.06 + charge * .32})`);
      glow.addColorStop(1, level.circuits && node.circuit === 1 ? "rgba(104,223,233,0)" : "rgba(255,130,57,0)");
      ctx.fillStyle = glow; ctx.fillRect(node.x - 60, node.y - 90, 120, 100);
      ctx.fillStyle = "#293d42"; ctx.fillRect(node.x - 31, node.y - 47, 62, 47);
      ctx.fillStyle = "#43575a"; ctx.fillRect(node.x - 25, node.y - 43, 50, 35);
      ctx.fillStyle = "#16282c"; ctx.fillRect(node.x - 19, node.y - 37, 38, 27);
      ctx.fillStyle = `rgba(${level.circuits && node.circuit === 1 ? "104,223,233" : "255,145,67"},${.2 + charge * .8})`; ctx.fillRect(node.x - 14, node.y - 32, 28, 17);
      ctx.fillStyle = active ? (level.circuits ? nodeColor : "#ffd292") : "#53676a";
      ctx.shadowColor = active ? nodeColor : "transparent"; ctx.shadowBlur = active ? 12 : 0;
      ctx.fillRect(node.x - 8, node.y - 29, 16, 11); ctx.shadowBlur = 0;
      ctx.fillStyle = "#a7bbb6"; ctx.font = "9px monospace"; ctx.textAlign = "center";
      ctx.fillText(`NODE ${String.fromCharCode(65 + i)}`, node.x, node.y - 53);
      ctx.textAlign = "left";
      if (state.selectedNodeIndex === i) {
        ctx.strokeStyle = "rgba(255,191,119,.7)"; ctx.strokeRect(node.x - 35, node.y - 52, 70, 57);
      }
    });
    // The prism stand and selector cable.
    const mirrors = level.prisms || [level.prism];
    mirrors.forEach(mirror => {
      const standHeight = 565 - mirror.y;
      ctx.fillStyle = "#36494a"; ctx.fillRect(mirror.x - 3, mirror.y + 24, 6, Math.max(0, standHeight - 24));
      ctx.fillStyle = "#657777"; ctx.fillRect(mirror.x - 12, 565, 24, 6);
    });
  }

  function drawThermalZones() {
    for (const zone of level.thermalZones || []) {
      const active = ((state.elapsed + zone.phase) % zone.period) < zone.duration;
      ctx.save();
      ctx.globalAlpha = active ? .15 : .055;
      ctx.fillStyle = zone.type === "heat" ? "#ff824f" : "#53dce6";
      ctx.fillRect(zone.x, zone.y, zone.w, zone.h);
      ctx.globalAlpha = active ? .72 : .28;
      ctx.strokeStyle = zone.type === "heat" ? "#ff965e" : "#6ae4ed";
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(zone.x + .5, zone.y + .5, zone.w - 1, zone.h - 1);
      ctx.setLineDash([]);
      ctx.fillStyle = zone.type === "heat" ? "#ffb27b" : "#8aedf0";
      ctx.font = "8px monospace";
      ctx.fillText(`${zone.type === "heat" ? "HEAT" : "COOL"} ${active ? "ACTIVE" : "CYCLE"}`, zone.x + 5, zone.y + 13);
      ctx.restore();
    }
  }

  function drawLightObstacles() {
    for (const obstacle of (level.lightObstacles || []).concat(getMovingObstacles())) {
      ctx.fillStyle = "#263b42"; ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
      ctx.fillStyle = "#496168"; ctx.fillRect(obstacle.x + 4, obstacle.y, obstacle.w - 8, obstacle.h);
      ctx.fillStyle = "#172b32"; ctx.fillRect(obstacle.x + 9, obstacle.y + 8, obstacle.w - 18, obstacle.h - 16);
      ctx.fillStyle = "rgba(122,156,161,.45)";
      for (let y = obstacle.y + 12; y < obstacle.y + obstacle.h; y += 18) ctx.fillRect(obstacle.x + 13, y, obstacle.w - 26, 2);
      ctx.strokeStyle = state.beamBlocked ? "rgba(255,103,87,.9)" : "rgba(126,154,158,.45)";
      ctx.strokeRect(obstacle.x + .5, obstacle.y + .5, obstacle.w - 1, obstacle.h - 1);
    }
  }

  function drawCentralControl() {
    if (!level.centralControl) return;
    const control = level.centralControl;
    const active = state.controlActivated;
    const cx = control.x + control.w / 2, cy = control.y + control.h / 2;
    ctx.save();
    ctx.shadowColor = active ? "#69ead8" : "#ff9d59";
    ctx.shadowBlur = active ? 22 : 10;
    ctx.fillStyle = "#30454a"; ctx.fillRect(control.x - 8, control.y - 6, control.w + 16, control.h + 12);
    ctx.fillStyle = "#172b32"; ctx.fillRect(control.x, control.y, control.w, control.h);
    ctx.strokeStyle = active ? "#72e8d8" : "#c58d5b"; ctx.lineWidth = 2;
    ctx.strokeRect(control.x + 5, control.y + 5, control.w - 10, control.h - 10);
    ctx.fillStyle = active ? "#79f2df" : "#f2ae60";
    ctx.fillRect(cx - 4, cy - 25, 8, 50);
    ctx.fillRect(cx - 17, cy - 4, 34, 8);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#b5c5c2"; ctx.font = "7px monospace"; ctx.textAlign = "center";
    ctx.fillText(active ? "CONTROL ONLINE" : "CENTRAL CONTROL", cx, control.y - 12);
    ctx.textAlign = "left";
    ctx.restore();
  }

  function drawDoors() {
    getDoors().forEach((d, i) => {
      const open = i < state.doorProgress || state.game === "won";
      if (levelIndex === 2) {
        const cx = d.x + d.w / 2;
        const cy = d.y + 43;
        const charge = level.nodes.reduce((sum, node) => sum + node.charge, 0) / (level.nodes.length * 100);
        const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 67);
        glow.addColorStop(0, `rgba(255,173,83,${.12 + charge * .38})`);
        glow.addColorStop(1, "rgba(255,147,67,0)");
        ctx.fillStyle = glow; ctx.fillRect(d.x - 42, d.y - 40, d.w + 84, d.h + 66);
        ctx.fillStyle = "#263b42"; ctx.fillRect(d.x - 8, d.y - 9, d.w + 16, d.h + 12);
        ctx.fillStyle = "#516264"; ctx.fillRect(d.x - 3, d.y - 4, d.w + 6, d.h + 4);
        ctx.fillStyle = "#172a31"; ctx.fillRect(d.x, d.y, d.w, d.h);
        ctx.strokeStyle = "#728889"; ctx.lineWidth = 2; ctx.strokeRect(d.x + 5, d.y + 5, d.w - 10, d.h - 10);
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(state.elapsed * (open ? .9 : .35));
        ctx.strokeStyle = open ? "#8ff7e1" : "#c28954"; ctx.lineWidth = 3;
        ctx.shadowColor = open ? "#70f1db" : "#ff9b55"; ctx.shadowBlur = open ? 17 : 8;
        ctx.beginPath(); ctx.arc(0, 0, 22, .25, Math.PI * 1.72); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 14, Math.PI, Math.PI * 2.45); ctx.stroke();
        for (let spoke = 0; spoke < 4; spoke++) {
          ctx.rotate(Math.PI / 2); ctx.fillStyle = "#d7c08c"; ctx.fillRect(-2, -26, 4, 8);
        }
        ctx.restore();
        ctx.fillStyle = open ? "#8cf5de" : "#f2ae60"; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = open ? 14 : 6;
        ctx.fillRect(cx - 4, cy - 4, 8, 8); ctx.shadowBlur = 0;
        ctx.fillStyle = "#8fa4a4"; ctx.font = "8px monospace"; ctx.textAlign = "center";
        ctx.fillText(open ? "LANTERN ONLINE" : "LANTERN CORE", cx, d.y - 14);
        ctx.textAlign = "left";
        return;
      }
      ctx.fillStyle = "#263b42"; ctx.fillRect(d.x - 8, d.y - 9, d.w + 16, d.h + 12);
      ctx.fillStyle = "#516264"; ctx.fillRect(d.x - 3, d.y - 4, d.w + 6, d.h + 4);
      ctx.fillStyle = open ? "#081b22" : "#1c3037"; ctx.fillRect(d.x, d.y, d.w, d.h);
      ctx.strokeStyle = "#83918a"; ctx.lineWidth = 2; ctx.strokeRect(d.x + 5, d.y + 5, d.w - 10, d.h - 10);
      ctx.fillStyle = "#34484b";
      for (let y = d.y + 12; y < d.y + d.h - 10; y += 13) ctx.fillRect(d.x + 8, y, d.w - 16, 2);
      ctx.fillStyle = open ? "#75e9d2" : "#e6ae62"; ctx.fillRect(d.x + d.w - 13, d.y + 48, 4, 5);
      if (doorReady(i) || open) {
        ctx.fillStyle = "rgba(100,232,209,.08)"; ctx.fillRect(d.x - 12, d.y - 20, d.w + 24, d.h + 28);
      }
      ctx.fillStyle = "#72898a"; ctx.font = "9px monospace"; ctx.fillText(d.label || "AUX", d.x + 7, d.y - 14);
    });
  }

  function drawWindTrails() {
    if (!level.wind) return;
    ctx.save();
    ctx.globalAlpha = .12 + state.windIntensity * .3;
    ctx.strokeStyle = state.gusting ? "#c4e7e9" : "#7fc8d0";
    ctx.lineWidth = state.gusting ? 2 : 1;
    for (let i = 0; i < 28; i++) {
      const speed = 42 + (i % 7) * 13;
      const rawX = i * 53 + state.elapsed * speed * state.windDirection;
      const x = ((rawX % (canvasWidth + 80)) + (canvasWidth + 80)) % (canvasWidth + 80) - 40;
      const y = 90 + (i * 47) % 475 + Math.sin(state.elapsed * 2 + i) * 7;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + state.windDirection * (9 + state.windIntensity * 21), y - 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawEnergyTokens() {
    energyTokens.forEach((token, i) => {
      if (token.secured || token.lost) return;
      const bob = token.grounded ? Math.sin(state.elapsed * 4 + token.phase) * 2 : 0;
      ctx.save();
      ctx.translate(token.x, token.y + bob);
      ctx.rotate(Math.sin(state.elapsed * 3 + token.phase) * .16);
      ctx.shadowColor = "#ffb452"; ctx.shadowBlur = 16;
      ctx.fillStyle = "#ffb956";
      ctx.beginPath(); ctx.moveTo(0, -token.radius); ctx.lineTo(token.radius, 0); ctx.lineTo(0, token.radius); ctx.lineTo(-token.radius, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff2bc"; ctx.fillRect(-2, -4, 4, 8);
      ctx.restore();
      ctx.fillStyle = "#f4d296"; ctx.font = "7px monospace"; ctx.textAlign = "center";
      ctx.fillText(`CAP ${i + 1}`, token.x, token.y - 14);
    });
    ctx.textAlign = "left";
  }

  function drawBarriers() {
    barriers.forEach((barrier, i) => {
      ctx.fillStyle = "#384b50"; ctx.fillRect(barrier.x - 4, barrier.y, 8, barrier.h);
      ctx.fillStyle = "#708c8c";
      ctx.fillRect(barrier.x - 8, barrier.y - 4, 16, 8);
      ctx.fillRect(barrier.x - 8, barrier.y + barrier.h - 4, 16, 8);
      if (barrier.active) {
        ctx.save();
        ctx.globalAlpha = .2 + Math.sin(state.elapsed * 8 + i) * .05;
        ctx.fillStyle = "#63e6ed"; ctx.shadowColor = "#68e5ee"; ctx.shadowBlur = 20;
        ctx.fillRect(barrier.x - 3, barrier.y, 6, barrier.h);
        ctx.globalAlpha = .72;
        for (let y = barrier.y + ((state.elapsed * 36) % 28); y < barrier.y + barrier.h; y += 28) {
          ctx.fillRect(barrier.x - 7, y, 14, 2);
        }
        ctx.restore();
      } else {
        ctx.fillStyle = "#6b7374"; ctx.fillRect(barrier.x - 2, barrier.y + 9, 4, barrier.h - 18);
      }
      const sw = barrier.switch;
      ctx.fillStyle = barrier.active ? "#4ebdc2" : "#47595b";
      ctx.fillRect(sw.x - 10, sw.y - 19, 20, 19);
      ctx.fillStyle = barrier.active ? "#c2ffff" : "#a8bbaf";
      ctx.fillRect(sw.x - 5, sw.y - 14, 10, 7);
      ctx.fillStyle = "#9bb6b8"; ctx.font = "7px monospace"; ctx.textAlign = "center";
      ctx.fillText(barrier.active ? "FIELD ON" : `SWITCH ${i + 1}`, sw.x, sw.y - 25);
    });
    ctx.textAlign = "left";
  }

  function drawPlayer() {
    const x = Math.round(player.x), y = Math.round(player.y);
    const walking = Math.abs(player.vx) > .1 && player.grounded;
    const step = walking ? Math.sin(state.elapsed * 15) * 2 : 0;
    // shadow
    ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.fillRect(x - 3, y + 36, 30, 4);
    // coat, arms and boots
    ctx.fillStyle = "#b46b48"; ctx.fillRect(x + 5, y + 15, 14, 16);
    ctx.fillStyle = "#d88b5d"; ctx.fillRect(x + 4, y + 18, 4, 11); ctx.fillRect(x + 17, y + 17, 4, 11);
    ctx.fillStyle = "#263a42"; ctx.fillRect(x + 6, y + 30, 5, 7 + step); ctx.fillRect(x + 14, y + 30, 5, 7 - step);
    ctx.fillStyle = "#e5bf91"; ctx.fillRect(x + (player.facing > 0 ? 8 : 5), y + 4, 12, 12);
    ctx.fillStyle = "#26373b"; ctx.fillRect(x + 4, y + 2, 17, 5); ctx.fillRect(x + 7, y, 11, 3);
    ctx.fillStyle = "#6ce0df"; ctx.fillRect(x + (player.facing > 0 ? 16 : 6), y + 9, 2, 2);
    ctx.fillStyle = "#416167"; ctx.fillRect(x + 4, y + 15, 17, 3);
  }

  function drawParticles() {
    for (const p of particles) {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawTouchControls() {
    if (matchMedia("(pointer: coarse)").matches) {
      ctx.globalAlpha = .48;
      ctx.fillStyle = "#bad6d8";
      ctx.fillRect(24, 533, 38, 38); ctx.fillRect(68, 533, 38, 38); ctx.fillRect(46, 489, 38, 38);
      ctx.fillStyle = "#0a2028"; ctx.font = "18px monospace"; ctx.fillText("‹", 38, 560); ctx.fillText("›", 82, 560); ctx.fillText("↑", 58, 516);
      ctx.globalAlpha = 1;
    }
  }

  function loop(now) {
    const dt = Math.min(.04, (now - (state.lastTime || now)) / 1000);
    state.lastTime = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  window.addEventListener("keydown", event => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === "Escape" && state.game === "playing") {
      state.paused = !state.paused;
      if (state.paused) input.clear();
      event.preventDefault();
      return;
    }
    if (["ArrowLeft", "ArrowRight", "ArrowUp", " ", "e", "r"].includes(key)) event.preventDefault();
    if (!input.has(key)) {
      if (key === "e") collectOrTransfer();
      if (key === " " || key === "Spacebar") interact();
      if (key === "r") reset();
    }
    input.add(key);
  });
  window.addEventListener("keyup", event => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    input.delete(key);
  });
  window.addEventListener("blur", () => input.clear());
  // Convert browser coordinates to canvas coordinates before testing controls.
  canvas.addEventListener("click", event => {
    const rect = canvas.getBoundingClientRect();
    const mx = (event.clientX - rect.left) * canvasWidth / rect.width;
    const my = (event.clientY - rect.top) * canvasHeight / rect.height;
    const switchBarrier = barriers.find(barrier => distance({ x: mx, y: my }, barrier.switch) < 34);
    if (switchBarrier) {
      switchBarrier.toggle();
      emit(switchBarrier.x, switchBarrier.y + 110, switchBarrier.active ? "#77eaf0" : "#829ba1", 14, 2);
      updateHud();
      return;
    }
    if (level.centralControl) {
      const { x, y, w, h } = level.centralControl;
      if (mx >= x - 12 && mx <= x + w + 12 && my >= y - 12 && my <= y + h + 12 &&
        distance(playerCenter(), { x: x + w / 2, y: y + h / 2 }) < 100) {
        interact();
        return;
      }
    }
    if (level.prisms) {
      const mirror = level.prisms.find(item => distance({ x: mx, y: my }, item) < 65);
      if (mirror) {
        state.selectedNodeIndex = mirror.node;
        mirror.angle += level.finalChallenge ? Math.PI / 6 : Math.PI / 4;
        emit(mirror.x, mirror.y, "#c2ffff", 10, 2);
      }
    } else if (Math.hypot(mx - level.prism.x, my - level.prism.y) < 65) {
      state.selectedNodeIndex = (state.selectedNodeIndex + 1) % level.nodes.length;
      emit(level.prism.x, level.prism.y, "#c2ffff", 10, 2);
    }
  });
  canvas.addEventListener("pointerdown", event => {
    if (event.pointerType !== "mouse" || !level.prisms) return;
    const rect = canvas.getBoundingClientRect();
    const point = { x: (event.clientX - rect.left) * canvasWidth / rect.width, y: (event.clientY - rect.top) * canvasHeight / rect.height };
    draggingMirror = level.prisms.find(mirror => distance(point, mirror) < 38) || null;
    if (draggingMirror) {
      state.selectedNodeIndex = draggingMirror.node;
      canvas.setPointerCapture(event.pointerId);
    }
  });
  canvas.addEventListener("pointermove", event => {
    if (!draggingMirror) return;
    const rect = canvas.getBoundingClientRect();
    draggingMirror.x = clamp((event.clientX - rect.left) * canvasWidth / rect.width, 40, canvasWidth - 40);
    draggingMirror.y = clamp((event.clientY - rect.top) * canvasHeight / rect.height, 70, 480);
  });
  canvas.addEventListener("pointerup", () => { draggingMirror = null; });
  canvas.addEventListener("pointercancel", () => { draggingMirror = null; });
  $("restart").addEventListener("click", reset);
  document.querySelectorAll(".level-button").forEach(button => {
    button.addEventListener("click", () => loadLevel(Number(button.dataset.level)));
  });
  // Pointer controls for touchscreens; desktop keyboard remains the primary control.
  canvas.addEventListener("pointerdown", event => {
    if (event.pointerType !== "touch") return;
    const rect = canvas.getBoundingClientRect();
    const mx = (event.clientX - rect.left) * canvasWidth / rect.width;
    const my = (event.clientY - rect.top) * canvasHeight / rect.height;
    if (my >= 533 && my <= 575 && mx >= 24 && mx <= 62) {
      input.add("a");
    } else if (my >= 533 && my <= 575 && mx >= 68 && mx <= 106) {
      input.add("d");
    } else if (my >= 489 && my <= 529 && mx >= 46 && mx <= 84) {
      input.add("w");
    } else if (distance({ x: mx, y: my }, playerCenter()) < 68) {
      collectOrTransfer();
    } else if (getDoors().some(door => distance({ x: mx, y: my }, { x: door.x + door.w / 2, y: door.y + door.h / 2 }) < 90)) {
      interact();
    }
  });
  canvas.addEventListener("pointerup", () => { input.delete("a"); input.delete("d"); input.delete("w"); });
  canvas.addEventListener("pointercancel", () => { input.delete("a"); input.delete("d"); input.delete("w"); });

  loadLevel(0);
  requestAnimationFrame(loop);
})();
