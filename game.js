(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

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
  }];

  let levelIndex = 0;
  let level = LEVELS[levelIndex];
  const input = new Set();
  const particles = [];
  const stars = Array.from({ length: 75 }, (_, i) => ({
    x: (i * 197 + 39) % W,
    y: 35 + (i * 83) % 255,
    size: i % 7 === 0 ? 2 : 1,
    phase: i * 0.7
  }));
  const player = { x: level.player.x, y: level.player.y, w: 24, h: 38, vx: 0, vy: 0, grounded: false, facing: 1 };
  const state = {
    reserve: level.startReserve, embers: 0, target: 0, elapsed: 0, game: "playing",
    doorProgress: 0, fogInterference: 0, transferFlash: 0, interactFlash: 0, lastTime: 0
  };
  const $ = (id) => document.getElementById(id);
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

  function reset() {
    loadLevel(levelIndex);
  }

  function loadLevel(index) {
    levelIndex = clamp(index, 0, LEVELS.length - 1);
    level = LEVELS[levelIndex];
    player.x = level.player.x; player.y = level.player.y;
    player.vx = 0; player.vy = 0; player.grounded = false;
    state.reserve = level.startReserve; state.embers = 0; state.target = 0;
    state.elapsed = 0; state.game = "playing";
    state.doorProgress = 0; state.fogInterference = 0;
    level.nodes.forEach(node => { node.charge = 0; });
    level.embers.forEach(ember => { ember.collected = false; });
    particles.length = 0;
    $("game-message").classList.remove("visible");
    $("level-tag").textContent = `LEVEL 0${levelIndex + 1} · ${level.title}`;
    document.title = `Fresnel Thermopile — Level 0${levelIndex + 1}: ${level.title}`;
    $("level-hint").textContent = levelIndex === 0
      ? "Aim at both nodes. E gathers embers or transfers charge. Power both nodes, collect 2, then use SPACE at the door."
      : "Watch the moving fog for CLEAR paths. Aim each node; E transfers charge. Collect 2 embers, then power AUX 1 before AUX 2.";
    $("field-note-title").textContent = levelIndex === 0 ? "YOUR FIRST BEACON" : "THE SHIFTING FOG";
    document.querySelectorAll(".level-button").forEach(button => button.classList.toggle("active", Number(button.dataset.level) === levelIndex));
    $("fog-indicator").classList.toggle("visible", Boolean(level.fog));
    buildObjectiveHud();
    updateHud();
  }

  function buildObjectiveHud() {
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
  }

  function getDoors() {
    return level.doors || [{ ...level.door, label: "AUXILIARY DOOR", nodes: [0, 1], charge: 25, emberCount: 2 }];
  }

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
    const won = kind === "won";
    const winText = levelIndex === 1
      ? "Both auxiliary doors are powered in sequence. The shifting fog parts and the beacon reaches the open coast."
      : "Both thermopile nodes are balanced. The auxiliary passage is open — the coast is safe tonight.";
    $("game-message").innerHTML = `<div class="message-card"><div class="stamp">${won ? "BEACON ONLINE" : "THERMAL FAILURE"}</div><h2>${won ? "PASSAGE OPEN" : "CORE EXTINGUISHED"}</h2><p>${won ? winText : "The reserve reached zero before the doors could be powered. Restart and time your harvest between the fog bands."}</p><button type="button" id="play-again">${won ? "PLAY AGAIN" : "RESTART LEVEL"}</button></div>`;
    $("game-message").classList.add("visible");
    $("play-again").addEventListener("click", reset, { once: true });
  }

  function nodeIsActive(node) { return node.charge >= 20; }
  function doorReady(index = state.doorProgress) {
    const door = getDoors()[index];
    if (!door || index !== state.doorProgress) return false;
    if (levelIndex === 0) {
      return level.nodes.every(node => node.charge >= 25) &&
        level.nodes[0].charge + level.nodes[1].charge >= 60 && state.embers >= 2;
    }
    return state.embers >= door.emberCount &&
      door.nodes.every(nodeIndex => level.nodes[nodeIndex].charge >= door.charge);
  }

  function updateHud() {
    const energy = Math.round(state.reserve);
    $("energy-value").textContent = `${energy}%`;
    $("energy-fill").style.width = `${energy}%`;
    $("heat-state").textContent = energy < 18 ? "CRITICAL" : state.reserve > 52 ? "HARVESTING" : "STANDBY";
    $("ember-count").textContent = state.embers;
    $("ember-pips").querySelectorAll("i").forEach((pip, i) => pip.classList.toggle("filled", i < state.embers));
    $("ember-card").querySelector(".meter-heading small").textContent = ` / ${level.embers.length}`;
    $("fog-indicator").classList.toggle("warning", state.fogInterference > .35);
    $("fog-status").textContent = state.fogInterference > .65 ? "DENSE · HARVEST LIMITED"
      : state.fogInterference > .35 ? "REFRACTING · WEAK HARVEST" : "CLEAR · FULL HARVEST";
    level.nodes.forEach((node, i) => {
      const status = $(`node-${i}-status`);
      status.textContent = `${nodeIsActive(node) ? "ACTIVE" : "INACTIVE"} · ${String(Math.round(node.charge)).padStart(2, "0")}`;
      $(`node-${i}-fill`).style.width = `${clamp(node.charge, 0, 100)}%`;
      status.style.color = nodeIsActive(node) ? "#ffac69" : "";
    });
    getDoors().forEach((door, i) => {
      const activated = i < state.doorProgress;
      const ready = doorReady(i);
      const status = $(`door-${i}-status`);
      status.textContent = activated ? "POWERED · OPEN" : ready ? "READY · SPACE" :
        i > state.doorProgress ? "WAIT · PREVIOUS DOOR" :
        state.embers < door.emberCount ? `NEED ${door.emberCount} EMBERS` : `CHARGE ${door.nodes.map(n => String.fromCharCode(65 + n)).join(" + ")}`;
      $(`door-${i}-lamp`).style.background = activated || ready ? "#69e5ce" : "";
      $(`door-${i}-lamp`).style.boxShadow = activated || ready ? "0 0 9px #69e5ce" : "";
    });
  }

  function doCollectOrTransfer() {
    if (state.game !== "playing") return;
    const ember = level.embers.find(item => !item.collected && distance(playerCenter(), item) < 48);
    if (ember) {
      ember.collected = true;
      state.embers++;
      state.reserve = clamp(state.reserve + 18, 0, 100);
      emit(ember.x, ember.y, "#71f0f3", 15, 3);
      updateHud();
      return;
    }
    const nearNode = level.nodes.findIndex(node => distance(playerCenter(), node) < 65);
    if (nearNode < 0) return;
    const destination = level.nodes[nearNode];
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
      state.transferFlash = 16;
      emit(destination.x, destination.y - 20, "#ffae65", 8, 2);
      updateHud();
    }
  }

  function interact() {
    if (state.game !== "playing") return;
    const door = getDoors().find(item => distance(playerCenter(), { x: item.x + item.w / 2, y: item.y + item.h / 2 }) < 105);
    if (!door) return;
    const index = getDoors().indexOf(door);
    if (doorReady(index)) {
      state.doorProgress++;
      emit(door.x + door.w / 2, door.y + 20, "#78ead5", 18, 3);
      if (state.doorProgress >= getDoors().length) setEndState("won");
      updateHud();
    } else {
      state.interactFlash = 28;
    }
  }

  function playerCenter() { return { x: player.x + player.w / 2, y: player.y + player.h / 2 }; }
  function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  function update(dt) {
    state.elapsed += dt;
    const frame = dt * 60;
    if (state.game !== "playing") {
      updateParticles(frame);
      return;
    }
    const left = input.has("ArrowLeft") || input.has("a");
    const right = input.has("ArrowRight") || input.has("d");
    const jump = input.has("ArrowUp") || input.has("w");
    player.vx = (right ? 2.5 : 0) - (left ? 2.5 : 0);
    if (player.vx) player.facing = Math.sign(player.vx);
    if (jump && player.grounded) { player.vy = -8.7; player.grounded = false; }
    player.x = clamp(player.x + player.vx * frame, 5, W - player.w - 5);
    player.vy = Math.min(9, player.vy + .42 * frame);
    const previousBottom = player.y + player.h;
    player.y += player.vy * frame;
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
    if (player.y > H) { player.x = level.player.x; player.y = level.player.y; player.vy = 0; }

    const selected = level.nodes[state.target];
    // Fog attenuates only the selected beam path; timing the clear gaps restores full output.
    state.fogInterference = level.fog ? getFogInterference(selected) : 0;
    const efficiency = 1 - state.fogInterference * .82;
    selected.charge = clamp(selected.charge + (level.fog ? .055 * efficiency : .023) * frame, 0, 100);
    state.reserve = level.fog
      ? clamp(state.reserve - (.009 - (state.fogInterference < .1 ? .001 : 0)) * frame, 0, 100)
      : clamp(state.reserve - .006 * frame, 0, 100);
    if (selected.charge > 0 && Math.random() < .18) emit(selected.x, selected.y - 27, "#ff9d55", 1, 1.1);
    for (const ember of level.embers) {
      if (!ember.collected && Math.random() < .3) emit(ember.x, ember.y, "#6fe8ed", 1, .6);
    }
    if (state.reserve <= 0) setEndState("lost");
    if (state.transferFlash > 0) state.transferFlash -= frame;
    if (state.interactFlash > 0) state.interactFlash -= frame;
    updateParticles(frame);
    updateHud();
  }

  function updateParticles(frame) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * frame; p.y += p.vy * frame; p.life -= frame;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function getFogInterference(node) {
    let interference = 0;
    const beamStart = level.prism;
    const beamEnd = { x: node.x, y: node.y - 30 };
    for (const band of level.fog || []) {
      if (band.y < Math.min(beamStart.y, beamEnd.y) || band.y > Math.max(beamStart.y, beamEnd.y)) continue;
      const progress = (band.y - beamStart.y) / (beamEnd.y - beamStart.y);
      const beamX = beamStart.x + (beamEnd.x - beamStart.x) * progress;
      const bandX = band.baseX + Math.sin(state.elapsed * band.speed + band.phase) * band.amplitude;
      if (beamX >= bandX && beamX <= bandX + band.width) interference = Math.max(interference, .88);
    }
    return interference;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    drawBackground();
    drawRoom();
    drawBeam();
    drawFog();
    drawPlatforms();
    drawEmbers();
    drawThermopiles();
    drawDoor();
    drawPlayer();
    drawParticles();
    drawTouchControls();
  }

  function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#102f43"); sky.addColorStop(.58, "#0b2937"); sky.addColorStop(1, "#071720");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    for (const star of stars) {
      ctx.globalAlpha = .25 + .45 * (Math.sin(state.elapsed * 1.2 + star.phase) + 1) / 2;
      ctx.fillStyle = "#b5dce1"; ctx.fillRect(star.x, star.y, star.size, star.size);
    }
    ctx.globalAlpha = 1;
    // Ocean through the lighthouse's arched window.
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 195, W, 210); ctx.clip();
    const sea = ctx.createLinearGradient(0, 240, 0, 405);
    sea.addColorStop(0, "#123b4b"); sea.addColorStop(1, "#071b2a");
    ctx.fillStyle = sea; ctx.fillRect(0, 195, W, 210);
    for (let i = 0; i < 10; i++) {
      const y = 257 + i * 14;
      const offset = (state.elapsed * (10 + i * 2)) % 175;
      ctx.globalAlpha = .09 + i * .006;
      ctx.fillStyle = i % 2 ? "#65d2d3" : "#b2c5bd";
      for (let x = -200 + offset; x < W; x += 230) ctx.fillRect(x, y, 108 + (i % 3) * 28, 1 + (i % 2));
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#071925"; ctx.fillRect(0, 383, W, 22);
    ctx.restore();
    // Moonlit glimmer and distant headland.
    ctx.fillStyle = "#0a202b";
    ctx.beginPath(); ctx.moveTo(820, 389); ctx.lineTo(879, 316); ctx.lineTo(925, 369); ctx.lineTo(974, 337); ctx.lineTo(1030, 390); ctx.fill();
    ctx.fillStyle = "rgba(202,235,222,.05)";
    ctx.beginPath(); ctx.ellipse(889, 309, 44, 44, 0, 0, Math.PI * 2); ctx.fill();
  }

  function drawRoom() {
    ctx.fillStyle = "#142a34";
    ctx.fillRect(0, 0, 17, H); ctx.fillRect(W - 17, 0, 17, H);
    ctx.fillStyle = "#1a333d";
    ctx.fillRect(0, 0, W, 16); ctx.fillRect(0, 408, W, 11);
    // Masonry seams and subtle lighthouse interior texture.
    ctx.strokeStyle = "rgba(150,195,195,.055)"; ctx.lineWidth = 1;
    for (let y = 24; y < 406; y += 42) {
      ctx.beginPath(); ctx.moveTo(18, y); ctx.lineTo(W - 18, y); ctx.stroke();
      const shift = (Math.floor(y / 42) % 2) * 55;
      for (let x = 25 + shift; x < W; x += 110) {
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
    const lampGlow = ctx.createRadialGradient(level.source.x, level.source.y, 3, level.source.x, level.source.y, 150);
    lampGlow.addColorStop(0, "rgba(255,190,103,.35)"); lampGlow.addColorStop(1, "rgba(255,153,79,0)");
    ctx.fillStyle = lampGlow; ctx.fillRect(30, 200, 400, 280);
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
    // Fine seams in the floor.
    ctx.fillStyle = "#183039"; ctx.fillRect(0, 590, W, 90);
    ctx.fillStyle = "#2c4145"; ctx.fillRect(0, 590, W, 6);
    ctx.strokeStyle = "rgba(157,194,188,.1)";
    for (let x = 35; x < W; x += 65) { ctx.beginPath(); ctx.moveTo(x, 599); ctx.lineTo(x, 680); ctx.stroke(); }
    for (let y = 620; y < 680; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  }

  function drawBeam() {
    const target = level.nodes[state.target];
    const pulse = .63 + Math.sin(state.elapsed * 4) * .06;
    const path = getBeamPath(target);
    ctx.save();
    ctx.shadowColor = "#ffae64"; ctx.shadowBlur = 18;
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = state.fogInterference > .35 ? "#d9c99c" : "#ffd08b"; ctx.lineWidth = state.fogInterference > .35 ? 2 : 3;
    ctx.globalAlpha *= 1 - state.fogInterference * .62;
    traceBeam(path); ctx.stroke();
    ctx.globalAlpha = .23 * (1 - state.fogInterference * .75); ctx.strokeStyle = "#ff944e"; ctx.lineWidth = 13;
    traceBeam(path); ctx.stroke();
    ctx.restore();
    // Traveling flecks along the redirected beam.
    for (let i = 0; i < 5; i++) {
      const t = (state.elapsed * .42 + i / 5) % 1;
      const split = .58;
      let x, y;
      if (t < split) {
        const q = t / split; x = 186 + (level.prism.x - 186) * q; y = level.source.y + (level.prism.y - level.source.y) * q;
      } else {
        const q = (t - split) / (1 - split); x = level.prism.x + (target.x - level.prism.x) * q; y = level.prism.y + (target.y - 30 - level.prism.y) * q;
      }
      ctx.fillStyle = "#fff3c2"; ctx.fillRect(x - 2, y - 2, 4, 4);
    }
    drawPrism();
  }

  function getBeamPath(target) {
    const end = { x: target.x, y: target.y - 30 };
    const points = [{ x: 186, y: level.source.y }, level.prism];
    const bands = (level.fog || []).filter(band => band.y > level.prism.y && band.y < end.y)
      .sort((a, b) => a.y - b.y);
    for (const band of bands) {
      const progress = (band.y - level.prism.y) / (end.y - level.prism.y);
      const beamX = level.prism.x + (end.x - level.prism.x) * progress;
      const bandX = band.baseX + Math.sin(state.elapsed * band.speed + band.phase) * band.amplitude;
      if (beamX < bandX || beamX > bandX + band.width) continue;
      const kink = 15 + Math.sin(state.elapsed * 5 + band.phase) * 7;
      points.push({ x: beamX + kink, y: band.y }, { x: beamX - kink * .3, y: band.y + 9 });
    }
    points.push(end);
    return points;
  }

  function traceBeam(points) {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
  }

  function drawPrism() {
    const { x, y } = level.prism;
    ctx.save(); ctx.translate(x, y);
    const angle = state.target === 0 ? -.38 : .38;
    ctx.rotate(angle);
    ctx.shadowColor = "#8ff8ff"; ctx.shadowBlur = 16;
    ctx.fillStyle = "rgba(116,231,236,.18)";
    ctx.strokeStyle = "#a9f6f2"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -23); ctx.lineTo(22, 0); ctx.lineTo(0, 23); ctx.lineTo(-22, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(251,255,219,.82)"; ctx.fillRect(-3, -17, 6, 34);
    ctx.restore();
    ctx.strokeStyle = "rgba(117,229,232,.48)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, y - 31); ctx.lineTo(x, y - 25); ctx.stroke();
    ctx.fillStyle = "#d4f4eb"; ctx.font = "9px monospace"; ctx.textAlign = "center";
    ctx.fillText(`PRISM · ${String.fromCharCode(65 + state.target)}`, x, y - 39);
    ctx.textAlign = "left";
  }

  function drawFog() {
    for (const band of level.fog || []) {
      const x = band.baseX + Math.sin(state.elapsed * band.speed + band.phase) * band.amplitude;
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

  function drawEmbers() {
    for (const ember of level.embers) {
      if (ember.collected) continue;
      const bob = Math.sin(state.elapsed * 3 + ember.x) * 3;
      ctx.save(); ctx.translate(ember.x, ember.y + bob);
      ctx.shadowColor = "#62f0f4"; ctx.shadowBlur = 15;
      ctx.fillStyle = "#53dfe7"; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(7, 0); ctx.lineTo(0, 8); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#d9ffff"; ctx.fillRect(-1, -4, 2, 7);
      ctx.restore();
    }
  }

  function drawThermopiles() {
    level.nodes.forEach((node, i) => {
      const active = nodeIsActive(node);
      const charge = node.charge / 100;
      const glow = ctx.createRadialGradient(node.x, node.y - 35, 2, node.x, node.y - 35, 56);
      glow.addColorStop(0, `rgba(255,151,73,${.06 + charge * .32})`);
      glow.addColorStop(1, "rgba(255,130,57,0)");
      ctx.fillStyle = glow; ctx.fillRect(node.x - 60, node.y - 90, 120, 100);
      ctx.fillStyle = "#293d42"; ctx.fillRect(node.x - 31, node.y - 47, 62, 47);
      ctx.fillStyle = "#43575a"; ctx.fillRect(node.x - 25, node.y - 43, 50, 35);
      ctx.fillStyle = "#16282c"; ctx.fillRect(node.x - 19, node.y - 37, 38, 27);
      ctx.fillStyle = `rgba(255,145,67,${.2 + charge * .8})`; ctx.fillRect(node.x - 14, node.y - 32, 28, 17);
      ctx.fillStyle = active ? "#ffd292" : "#53676a";
      ctx.shadowColor = active ? "#ff9b55" : "transparent"; ctx.shadowBlur = active ? 12 : 0;
      ctx.fillRect(node.x - 8, node.y - 29, 16, 11); ctx.shadowBlur = 0;
      ctx.fillStyle = "#a7bbb6"; ctx.font = "9px monospace"; ctx.textAlign = "center";
      ctx.fillText(`NODE ${String.fromCharCode(65 + i)}`, node.x, node.y - 53);
      ctx.textAlign = "left";
      if (state.target === i) {
        ctx.strokeStyle = "rgba(255,191,119,.7)"; ctx.strokeRect(node.x - 35, node.y - 52, 70, 57);
      }
    });
    // The prism stand and selector cable.
    const standHeight = 565 - level.prism.y;
    ctx.fillStyle = "#36494a"; ctx.fillRect(level.prism.x - 4, level.prism.y + 24, 8, standHeight - 24);
    ctx.fillStyle = "#657777"; ctx.fillRect(level.prism.x - 17, 565, 34, 7);
  }

  function drawDoor() {
    getDoors().forEach((d, i) => {
      const open = i < state.doorProgress || state.game === "won";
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
    if (["ArrowLeft", "ArrowRight", "ArrowUp", " ", "e", "r"].includes(key)) event.preventDefault();
    if (!input.has(key)) {
      if (key === "e") doCollectOrTransfer();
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
  canvas.addEventListener("click", event => {
    const rect = canvas.getBoundingClientRect();
    const mx = (event.clientX - rect.left) * W / rect.width;
    const my = (event.clientY - rect.top) * H / rect.height;
    if (Math.hypot(mx - level.prism.x, my - level.prism.y) < 65) {
      state.target = (state.target + 1) % level.nodes.length;
      emit(level.prism.x, level.prism.y, "#c2ffff", 10, 2);
    }
  });
  $("restart").addEventListener("click", reset);
  document.querySelectorAll(".level-button").forEach(button => {
    button.addEventListener("click", () => loadLevel(Number(button.dataset.level)));
  });
  // Pointer controls for touchscreens; desktop keyboard remains the primary control.
  canvas.addEventListener("pointerdown", event => {
    if (event.pointerType !== "touch") return;
    const rect = canvas.getBoundingClientRect();
    const mx = (event.clientX - rect.left) * W / rect.width;
    const my = (event.clientY - rect.top) * H / rect.height;
    if (my >= 533 && my <= 575 && mx >= 24 && mx <= 62) {
      input.add("a");
    } else if (my >= 533 && my <= 575 && mx >= 68 && mx <= 106) {
      input.add("d");
    } else if (my >= 489 && my <= 529 && mx >= 46 && mx <= 84) {
      input.add("w");
    } else if (distance({ x: mx, y: my }, playerCenter()) < 68) {
      doCollectOrTransfer();
    } else if (getDoors().some(door => distance({ x: mx, y: my }, { x: door.x + door.w / 2, y: door.y + door.h / 2 }) < 90)) {
      interact();
    }
  });
  canvas.addEventListener("pointerup", () => { input.delete("a"); input.delete("d"); input.delete("w"); });
  canvas.addEventListener("pointercancel", () => { input.delete("a"); input.delete("d"); input.delete("w"); });

  loadLevel(0);
  requestAnimationFrame(loop);
})();
