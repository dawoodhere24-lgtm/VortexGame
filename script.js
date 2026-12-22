// ==========================================
// 1. CANVAS & DOM SETUP
// ==========================================
const canvas = document.getElementById("gameCanvas");
const ctx = canvas ? canvas.getContext("2d") : null;

const scoreDisplay = document.getElementById("scoreDisplay");
const bestDisplay = document.getElementById("bestDisplay");
const vpDisplay = document.getElementById("vpDisplay");
const shopVpDisplay = document.getElementById("shopVpDisplay");
const overlay = document.getElementById("overlay");
const centerMenu = document.querySelector(".center-menu");
const titleText = document.getElementById("title");
const subtitleText = document.getElementById("subtitle");
const startBtn = document.getElementById("startBtn");
const shopBtn = document.getElementById("shopBtn");
const colorModeBtn = document.getElementById("colorModeBtn");
const gateColorPicker = document.getElementById("gateColorPicker");
const strikerColorPicker = document.getElementById("strikerColorPicker");
const strikerPanelColorPicker = document.getElementById("strikerPanelColorPicker");
const strikerAutoBtn = document.getElementById("strikerAutoBtn");
const gateCornerControls = document.getElementById("gateCornerControls");
const strikerCornerControls = document.getElementById("strikerCornerControls");
const closeShopBtn = document.getElementById("closeShopBtn");
const shopPanel = document.getElementById("shopPanel");
const skinGrid = document.getElementById("skinGrid");
const strikerSwatches = document.getElementById("strikerSwatches");
const soundBtn = document.getElementById("soundBtn");
const mobileControls = document.getElementById("mobileControls");
const mobileLeftBtn = document.getElementById("mobileLeftBtn");
const mobileRightBtn = document.getElementById("mobileRightBtn");

let width = window.innerWidth || 800;
let height = window.innerHeight || 600;
let centerX = width / 2;
let centerY = height / 2;

let stars = [];
let planets = [];

function createSpaceBackground() {
  stars = [];
  for (let i = 0; i < 140; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.8 + 0.4,
      baseAlpha: Math.random() * 0.55 + 0.25,
      twinkleSpeed: Math.random() * 2 + 0.8,
      twinkleOffset: Math.random() * Math.PI * 2
    });
  }

  planets = [
    { xRatio: 0.16, yRatio: 0.24, radius: 42, color1: "#3b5bdb", color2: "#162040", hasRing: true, ringColor: "rgba(148, 185, 255, 0.35)" },
    { xRatio: 0.84, yRatio: 0.72, radius: 56, color1: "#4c3b75", color2: "#19152e", hasRing: false },
    { xRatio: 0.82, yRatio: 0.20, radius: 22, color1: "#2a7b88", color2: "#102833", hasRing: false },
    { xRatio: 0.18, yRatio: 0.78, radius: 16, color1: "#7f8fa6", color2: "#242c3c", hasRing: false }
  ];
}

function resize() {
  width = window.innerWidth || 800;
  height = window.innerHeight || 600;
  centerX = width / 2;
  centerY = height / 2;
  if (canvas) {
    canvas.width = width;
    canvas.height = height;
  }
  createSpaceBackground();
}

// ==========================================
// 2. SAFE STORAGE, VP CASH, STRIKER SKINS & COLORS
// ==========================================
function loadNumber(key, fallback = 0) {
  try {
    const parsed = Math.floor(Number(localStorage.getItem(key)));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function saveValue(key, val) {
  try {
    localStorage.setItem(key, String(val));
  } catch {}
}

function loadOwnedSkins() {
  try {
    const raw = JSON.parse(localStorage.getItem("neonVortexOwnedSkins") || "[]");
    if (Array.isArray(raw) && raw.includes("arrow")) return raw;
  } catch {}
  return ["arrow"];
}

const SKINS = [
  { id: "arrow", name: "Arrow", icon: "▲", price: 0, defaultColor: "#ffffff" },
  { id: "diamond", name: "Diamond", icon: "◆", price: 2000, defaultColor: "#00f0ff" },
  { id: "star", name: "Star", icon: "✦", price: 3500, defaultColor: "#b197fc" },
  { id: "dollar", name: "Cash $", icon: "$", price: 5000, defaultColor: "#ffd43b" },
  { id: "heart", name: "Heart", icon: "♥", price: 6500, defaultColor: "#ff4d6d" },
  { id: "crown", name: "Crown", icon: "♛", price: 8000, defaultColor: "#ffb703" },
  { id: "comet", name: "Comet", icon: "☄", price: 12000, defaultColor: "#4dabf7" },
  { id: "infinity", name: "Infinity", icon: "∞", price: 16000, defaultColor: "#63e6be" },
  { id: "eclipse", name: "Eclipse", icon: "🪐", price: 22000, defaultColor: "#ffa94d" },
  { id: "prism", name: "Prism", icon: "❖", price: 30000, defaultColor: "#f783ac" }
];

const STRIKER_COLOR_PRESETS = [
  { label: "Auto", value: "auto", swatch: "linear-gradient(135deg, #00f0ff, #ff4d6d)" },
  { label: "White", value: "#ffffff", swatch: "#ffffff" },
  { label: "Cyan", value: "#00f0ff", swatch: "#00f0ff" },
  { label: "Gold", value: "#ffd43b", swatch: "#ffd43b" },
  { label: "Coral", value: "#ff6b6b", swatch: "#ff6b6b" },
  { label: "Violet", value: "#b197fc", swatch: "#b197fc" },
  { label: "Mint", value: "#63e6be", swatch: "#63e6be" }
];

let bestScore = loadNumber("neonVortexBest", 0);
let vpBalance = loadNumber("neonVortexVP", 0);
let ownedSkins = loadOwnedSkins();
let equippedSkin = (() => {
  try {
    const saved = localStorage.getItem("neonVortexSkin");
    if (saved && ownedSkins.includes(saved)) return saved;
  } catch {}
  return "arrow";
})();

let strikerColor = (() => {
  try {
    return localStorage.getItem("neonVortexStrikerColor") || "auto";
  } catch {
    return "auto";
  }
})();

let gateColorMode = (() => {
  try {
    const saved = localStorage.getItem("neonVortexGateMode");
    if (saved === "custom" || saved === "rainbow") return saved;
  } catch {}
  return "rainbow";
})();

let customGateColor = (() => {
  try {
    return localStorage.getItem("neonVortexGateColor") || "#ff3b5c";
  } catch {
    return "#ff3b5c";
  }
})();

// ==========================================
// 3. CALM AMBIENT SPACE AUDIO (WEB AUDIO API)
// ==========================================
let audioCtx = null;
let masterGain = null;
let soundEnabled = (() => {
  try {
    return localStorage.getItem("neonVortexSound") !== "off";
  } catch {
    return true;
  }
})();

function updateSoundButton() {
  if (!soundBtn) return;
  soundBtn.textContent = soundEnabled ? "SOUND: ON" : "SOUND: OFF";
  soundBtn.classList.toggle("muted", !soundEnabled);
}

function initSpaceAudio() {
  if (audioCtx) {
    if (audioCtx.state === "suspended" && soundEnabled) {
      audioCtx.resume().catch(() => {});
    }
    return;
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  audioCtx = new AudioContextClass();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = soundEnabled ? 0.032 : 0;

  const filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 340;
  filter.Q.value = 0.4;

  const lfo = audioCtx.createOscillator();
  const lfoGain = audioCtx.createGain();
  lfo.frequency.value = 0.07;
  lfoGain.gain.value = 95;
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);

  const freqs = [146.83, 220.0, 277.18, 329.63];
  freqs.forEach((freq, idx) => {
    const osc = audioCtx.createOscillator();
    const oscGain = audioCtx.createGain();
    osc.type = idx === 0 ? "sine" : "triangle";
    osc.frequency.value = freq;
    oscGain.gain.value = idx === 0 ? 0.42 : 0.14;

    osc.connect(oscGain);
    oscGain.connect(filter);
    osc.start();
  });

  filter.connect(masterGain);
  masterGain.connect(audioCtx.destination);
  lfo.start();
}

function setSoundEnabled(enabled) {
  soundEnabled = enabled;
  saveValue("neonVortexSound", soundEnabled ? "on" : "off");
  updateSoundButton();

  if (soundEnabled) {
    initSpaceAudio();
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(0.032, audioCtx.currentTime, 0.2);
    }
  } else if (masterGain && audioCtx) {
    masterGain.gain.setTargetAtTime(0.0, audioCtx.currentTime, 0.12);
  }
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return { r: 255, g: 59, b: 92 };
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

function getGateFillColor(alpha) {
  if (gateColorMode === "custom") {
    const { r, g, b } = hexToRgb(customGateColor);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `hsla(${hue}, 100%, 55%, ${alpha})`;
}

function getGateStrokeColor(alpha) {
  if (gateColorMode === "custom") {
    const { r, g, b } = hexToRgb(customGateColor);
    return `rgba(${Math.min(255, r + 40)}, ${Math.min(255, g + 40)}, ${Math.min(255, b + 40)}, ${alpha})`;
  }
  return `hsla(${hue}, 100%, 75%, ${alpha})`;
}

function getActiveStrikerColor() {
  if (strikerColor === "auto") {
    const skin = SKINS.find((s) => s.id === equippedSkin);
    return skin ? skin.defaultColor : "#ffffff";
  }
  return strikerColor;
}

function updateGateModeButton() {
  if (!colorModeBtn) return;
  if (gateColorMode === "custom") {
    colorModeBtn.textContent = "GATES: CUSTOM";
    colorModeBtn.classList.add("custom-mode");
  } else {
    colorModeBtn.textContent = "GATES: RAINBOW";
    colorModeBtn.classList.remove("custom-mode");
  }
}

function syncStrikerColorControls() {
  const hexVal = strikerColor.startsWith("#") ? strikerColor : getActiveStrikerColor();
  if (strikerColorPicker) strikerColorPicker.value = hexVal;
  if (strikerPanelColorPicker) strikerPanelColorPicker.value = hexVal;
  if (strikerAutoBtn) {
    strikerAutoBtn.classList.toggle("active-auto", strikerColor === "auto");
  }
}

function updateVpDisplays() {
  if (vpDisplay) vpDisplay.textContent = String(vpBalance);
  if (shopVpDisplay) shopVpDisplay.textContent = String(vpBalance);
}

function renderColorSwatches() {
  if (!strikerSwatches) return;
  strikerSwatches.innerHTML = "";

  for (const preset of STRIKER_COLOR_PRESETS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "swatch-btn" + (strikerColor === preset.value ? " active" : "");
    btn.title = preset.label;
    btn.style.background = preset.swatch;
    btn.addEventListener("click", () => {
      strikerColor = preset.value;
      saveValue("neonVortexStrikerColor", strikerColor);
      syncStrikerColorControls();
      renderColorSwatches();
    });
    strikerSwatches.appendChild(btn);
  }

  syncStrikerColorControls();
}

function renderShop() {
  if (!skinGrid) return;
  updateVpDisplays();
  renderColorSwatches();
  skinGrid.innerHTML = "";

  for (const skin of SKINS) {
    const owned = ownedSkins.includes(skin.id);
    const active = equippedSkin === skin.id;

    const card = document.createElement("div");
    card.className = "skin-card" + (active ? " equipped" : "");

    const iconEl = document.createElement("div");
    iconEl.className = "skin-icon";
    iconEl.style.color = skin.defaultColor;
    iconEl.textContent = skin.icon;

    const nameEl = document.createElement("div");
    nameEl.className = "skin-name";
    nameEl.textContent = skin.name;

    const btn = document.createElement("button");
    btn.type = "button";

    if (active) {
      btn.className = "skin-action equipped";
      btn.textContent = "EQUIPPED";
      btn.disabled = true;
    } else if (owned) {
      btn.className = "skin-action equip";
      btn.textContent = "EQUIP";
      btn.addEventListener("click", () => {
        equippedSkin = skin.id;
        saveValue("neonVortexSkin", equippedSkin);
        syncStrikerColorControls();
        renderShop();
      });
    } else {
      btn.className = "skin-action buy";
      btn.textContent = `${skin.price.toLocaleString()} VP`;
      if (vpBalance < skin.price) btn.disabled = true;
      btn.addEventListener("click", () => {
        if (vpBalance < skin.price) return;
        vpBalance -= skin.price;
        ownedSkins.push(skin.id);
        equippedSkin = skin.id;
        saveValue("neonVortexVP", vpBalance);
        saveValue("neonVortexOwnedSkins", JSON.stringify(ownedSkins));
        saveValue("neonVortexSkin", equippedSkin);
        syncStrikerColorControls();
        renderShop();
      });
    }

    card.appendChild(iconEl);
    card.appendChild(nameEl);
    card.appendChild(btn);
    skinGrid.appendChild(card);
  }
}

function setCornerControlsVisible(visible) {
  if (gateCornerControls) gateCornerControls.classList.toggle("hidden", !visible);
  if (strikerCornerControls) strikerCornerControls.classList.toggle("hidden", !visible);
}

// ==========================================
// 4. TUNNEL & GAME STATE
// ==========================================
const SIDES = 6;
const SECTOR_ANGLE = (Math.PI * 2) / SIDES;
const PLAYER_ORBIT_RADIUS = 82;
const CORE_RADIUS = 52;
const PLAYER_SIZE = 9;

const RING_SPACING = 620;
const RING_THICKNESS = 46;
const START_SAFE_DEPTH = 1750;
const VIEW_DEPTH = 3800;
const FOCAL_LENGTH = 520;

const POINTS_PER_SECOND = 500;
const POINTS_PER_VP = 10;

let gameState = "MENU";
let worldRotation = 0;
let playerAngle = -Math.PI / 2;
let playerSpeed = 5.5;
let forwardSpeed = 500;
let travelDistance = 0;
let rings = [];
let particles = [];

let score = 0;
let displayedScore = 0;
let hue = 190;
let elapsedTime = 0;
let lastTime = performance.now();

if (scoreDisplay) scoreDisplay.textContent = "0";
if (bestDisplay) bestDisplay.textContent = String(bestScore);
if (gateColorPicker) gateColorPicker.value = customGateColor;
updateVpDisplays();
updateGateModeButton();
syncStrikerColorControls();
updateSoundButton();

// ==========================================
// 5. INPUT HANDLING (KEYBOARD + PHONE)
// ==========================================
const keys = { left: false, right: false };
const touchSteer = { left: false, right: false };

function setMobileControlsVisible(visible) {
  if (!mobileControls) return;
  mobileControls.classList.toggle("hidden", !visible);
  if (!visible) {
    touchSteer.left = false;
    touchSteer.right = false;
    mobileLeftBtn?.classList.remove("pressed");
    mobileRightBtn?.classList.remove("pressed");
  }
}

function bindTouchSteerButton(btn, side) {
  if (!btn) return;
  const release = () => {
    touchSteer[side] = false;
    btn.classList.remove("pressed");
  };

  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (soundEnabled) initSpaceAudio();
    btn.setPointerCapture?.(e.pointerId);
    touchSteer[side] = true;
    btn.classList.add("pressed");
  });
  btn.addEventListener("pointerup", release);
  btn.addEventListener("pointercancel", release);
  btn.addEventListener("lostpointercapture", release);
}

bindTouchSteerButton(mobileLeftBtn, "left");
bindTouchSteerButton(mobileRightBtn, "right");

window.addEventListener("keydown", (e) => {
  if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = true;
  if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = true;
  if ((e.code === "Space" || e.code === "Enter") && gameState !== "PLAYING" && shopPanel?.classList.contains("hidden")) {
    startGame();
  }
});

window.addEventListener("keyup", (e) => {
  if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = false;
  if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = false;
});

if (shopBtn) {
  shopBtn.addEventListener("click", () => {
    renderShop();
    if (centerMenu) centerMenu.classList.add("hidden");
    setCornerControlsVisible(false);
    if (shopPanel) shopPanel.classList.remove("hidden");
  });
}

if (closeShopBtn) {
  closeShopBtn.addEventListener("click", () => {
    if (shopPanel) shopPanel.classList.add("hidden");
    if (centerMenu) centerMenu.classList.remove("hidden");
    setCornerControlsVisible(true);
  });
}

if (colorModeBtn) {
  colorModeBtn.addEventListener("click", () => {
    gateColorMode = gateColorMode === "rainbow" ? "custom" : "rainbow";
    saveValue("neonVortexGateMode", gateColorMode);
    updateGateModeButton();
  });
}

if (gateColorPicker) {
  gateColorPicker.addEventListener("input", (e) => {
    customGateColor = e.target.value;
    gateColorMode = "custom";
    saveValue("neonVortexGateColor", customGateColor);
    saveValue("neonVortexGateMode", gateColorMode);
    updateGateModeButton();
  });
}

function handleStrikerColorInput(value) {
  strikerColor = value;
  saveValue("neonVortexStrikerColor", strikerColor);
  syncStrikerColorControls();
  renderColorSwatches();
}

if (strikerColorPicker) {
  strikerColorPicker.addEventListener("input", (e) => handleStrikerColorInput(e.target.value));
}

if (strikerPanelColorPicker) {
  strikerPanelColorPicker.addEventListener("input", (e) => handleStrikerColorInput(e.target.value));
}

if (strikerAutoBtn) {
  strikerAutoBtn.addEventListener("click", () => {
    strikerColor = "auto";
    saveValue("neonVortexStrikerColor", strikerColor);
    syncStrikerColorControls();
    renderColorSwatches();
  });
}

if (soundBtn) {
  soundBtn.addEventListener("click", () => setSoundEnabled(!soundEnabled));
}

// ==========================================
// 6. TUNNEL GENERATION & LIFECYCLE
// ==========================================
function createRing(zPos) {
  const openLane = Math.floor(Math.random() * SIDES);
  const twoGaps = Math.random() >= 0.78;
  const blockedLanes = [];
  for (let lane = 0; lane < SIDES; lane++) {
    if (lane === openLane) continue;
    if (twoGaps && lane === (openLane + 3) % SIDES) continue;
    blockedLanes.push(lane);
  }
  return { z: zPos, thickness: RING_THICKNESS, blockedLanes, twist: zPos * 0.0004 };
}

function seedTunnel(firstRingZ = RING_SPACING) {
  rings = [];
  for (let z = firstRingZ; z <= VIEW_DEPTH; z += RING_SPACING) {
    rings.push(createRing(z));
  }
}

function startGame() {
  if (soundEnabled) initSpaceAudio();

  score = 0;
  displayedScore = 0;
  travelDistance = 0;
  forwardSpeed = 500;
  playerAngle = -Math.PI / 2;
  worldRotation = 0;
  particles = [];
  seedTunnel(START_SAFE_DEPTH);
  gameState = "PLAYING";

  if (scoreDisplay) scoreDisplay.textContent = "0";
  if (shopPanel) shopPanel.classList.add("hidden");
  if (centerMenu) centerMenu.classList.remove("hidden");
  setCornerControlsVisible(false);
  setMobileControlsVisible(true);
  if (overlay) {
    overlay.classList.add("hidden");
    overlay.style.display = "none";
  }
  lastTime = performance.now();
}

window.startVortexGame = startGame;

function endGame() {
  gameState = "GAMEOVER";
  setMobileControlsVisible(false);
  const finalScore = Math.floor(score);
  const earnedVp = Math.floor(finalScore / POINTS_PER_VP);

  if (earnedVp > 0) {
    vpBalance += earnedVp;
    saveValue("neonVortexVP", vpBalance);
  }
  if (finalScore > bestScore) {
    bestScore = finalScore;
    saveValue("neonVortexBest", bestScore);
  }

  if (bestDisplay) bestDisplay.textContent = String(bestScore);
  if (scoreDisplay) scoreDisplay.textContent = String(finalScore);
  updateVpDisplays();

  const px = centerX + Math.cos(playerAngle) * PLAYER_ORBIT_RADIUS;
  const py = centerY + Math.sin(playerAngle) * PLAYER_ORBIT_RADIUS;
  const burstColor = gateColorMode === "custom" ? customGateColor : `hsl(${hue}, 100%, 65%)`;

  for (let i = 0; i < 32; i++) {
    const a = Math.random() * Math.PI * 2;
    const speed = 90 + Math.random() * 260;
    particles.push({
      x: px,
      y: py,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      life: 1,
      color: burstColor
    });
  }

  if (titleText) titleText.textContent = "CRASHED";
  if (subtitleText) {
    subtitleText.textContent =
      `Personal best: ${bestScore}\n` +
      `Current score: ${finalScore}\n` +
      `Earned: +${earnedVp} VP\n\n` +
      `Better luck next time!`;
  }
  if (startBtn) startBtn.textContent = "FLY AGAIN";
  if (shopPanel) shopPanel.classList.add("hidden");
  if (centerMenu) centerMenu.classList.remove("hidden");
  setCornerControlsVisible(true);
  if (overlay) {
    overlay.style.display = "flex";
    overlay.classList.remove("hidden");
  }
}

// ==========================================
// 7. PERSPECTIVE MATH & UPDATE
// ==========================================
function normalizeAngle(a) {
  return ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
}

function signedAngleDiff(from, to) {
  let diff = normalizeAngle(to - from);
  if (diff > Math.PI) diff -= Math.PI * 2;
  return diff;
}

function projectRadius(radius, z) {
  return (radius * FOCAL_LENGTH) / (Math.max(z, 24) + FOCAL_LENGTH * 0.45);
}

function isPlayerHittingRing(ring) {
  if (!(ring.z <= 12 && ring.z + ring.thickness >= -12)) return false;
  const ringRot = ring.twist - worldRotation;
  const hitMargin = 0.06;

  for (const lane of ring.blockedLanes) {
    const startAngle = lane * SECTOR_ANGLE + ringRot;
    const centerAngle = startAngle + SECTOR_ANGLE / 2;
    const halfSpan = SECTOR_ANGLE / 2 - hitMargin;
    if (Math.abs(signedAngleDiff(centerAngle, playerAngle)) < halfSpan) return true;
  }
  return false;
}

function update(dt) {
  elapsedTime += dt;
  hue = (hue + dt * 14) % 360;

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt * 1.35;
    if (p.life <= 0) particles.splice(i, 1);
  }

  if (rings.length === 0) seedTunnel(RING_SPACING);

  const elapsedSeconds = score / POINTS_PER_SECOND;
  forwardSpeed = gameState === "PLAYING" ? Math.min(500 + elapsedSeconds * 12, 1060) : 160;
  const dz = forwardSpeed * dt;
  travelDistance += dz;
  worldRotation = travelDistance * 0.0004;

  for (const ring of rings) ring.z -= dz;

  while (rings.length > 0 && rings[0].z + rings[0].thickness < -120) {
    rings.shift();
    const furthestZ = rings.length > 0 ? rings[rings.length - 1].z : VIEW_DEPTH;
    rings.push(createRing(furthestZ + RING_SPACING));
  }

  if (gameState !== "PLAYING") return;

  score += dt * POINTS_PER_SECOND;
  const catchUpRate = Math.min(1, dt * 18);
  displayedScore += (score - displayedScore) * catchUpRate;
  const shownValue = Math.min(Math.floor(score), Math.floor(displayedScore));
  if (scoreDisplay) scoreDisplay.textContent = String(shownValue);

  if (keys.left || touchSteer.left) playerAngle -= playerSpeed * dt;
  if (keys.right || touchSteer.right) playerAngle += playerSpeed * dt;
  playerAngle = normalizeAngle(playerAngle);

  for (const ring of rings) {
    if (isPlayerHittingRing(ring)) {
      endGame();
      return;
    }
  }
}

// ==========================================
// 8. DRAWING
// ==========================================
function drawSpaceBackground() {
  const outerR = Math.max(100, Math.hypot(centerX, centerY));
  const bg = ctx.createRadialGradient(centerX, centerY, 40, centerX, centerY, outerR);
  bg.addColorStop(0, "#0b132b");
  bg.addColorStop(0.55, "#060b1d");
  bg.addColorStop(1, "#030612");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  for (const s of stars) {
    const twinkle = Math.sin(elapsedTime * s.twinkleSpeed + s.twinkleOffset) * 0.2;
    const alpha = Math.max(0.1, Math.min(1, s.baseAlpha + twinkle));
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const p of planets) {
    const px = p.xRatio * width;
    const py = p.yRatio * height;

    if (p.hasRing) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-0.32);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.radius * 1.9, p.radius * 0.42, 0, 0, Math.PI * 2);
      ctx.strokeStyle = p.ringColor;
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.restore();
    }

    const grad = ctx.createRadialGradient(
      px - p.radius * 0.35,
      py - p.radius * 0.35,
      p.radius * 0.1,
      px,
      py,
      p.radius
    );
    grad.addColorStop(0, p.color1);
    grad.addColorStop(1, p.color2);

    ctx.beginPath();
    ctx.arc(px, py, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
  }
}

function drawSectorQuad(innerR, outerR, a1, a2, fillStyle, strokeStyle) {
  ctx.beginPath();
  ctx.moveTo(centerX + Math.cos(a1) * innerR, centerY + Math.sin(a1) * innerR);
  ctx.lineTo(centerX + Math.cos(a2) * innerR, centerY + Math.sin(a2) * innerR);
  ctx.lineTo(centerX + Math.cos(a2) * outerR, centerY + Math.sin(a2) * outerR);
  ctx.lineTo(centerX + Math.cos(a1) * outerR, centerY + Math.sin(a1) * outerR);
  ctx.closePath();

  if (fillStyle) { ctx.fillStyle = fillStyle; ctx.fill(); }
  if (strokeStyle) { ctx.strokeStyle = strokeStyle; ctx.lineWidth = 1.5; ctx.stroke(); }
}

function drawStrikerSkin() {
  const px = centerX + Math.cos(playerAngle) * PLAYER_ORBIT_RADIUS;
  const py = centerY + Math.sin(playerAngle) * PLAYER_ORBIT_RADIUS;
  const color = getActiveStrikerColor();

  ctx.save();
  ctx.translate(px, py);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 16;

  if (equippedSkin === "dollar" || equippedSkin === "crown" || equippedSkin === "heart" || equippedSkin === "infinity" || equippedSkin === "eclipse") {
    const skin = SKINS.find((s) => s.id === equippedSkin);
    ctx.font = equippedSkin === "infinity" ? "700 24px 'Segoe UI', system-ui, sans-serif" : "900 21px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(skin ? skin.icon : "▲", 0, 1);
  } else if (equippedSkin === "star") {
    ctx.rotate(elapsedTime * 2);
    ctx.font = "22px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✦", 0, 0);
  } else if (equippedSkin === "comet") {
    ctx.rotate(playerAngle + Math.PI / 2);
    ctx.beginPath();
    ctx.arc(0, 0, PLAYER_SIZE * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.moveTo(-PLAYER_SIZE * 0.65, PLAYER_SIZE * 0.3);
    ctx.lineTo(0, PLAYER_SIZE * 2.3);
    ctx.lineTo(PLAYER_SIZE * 0.65, PLAYER_SIZE * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (equippedSkin === "prism") {
    ctx.rotate(elapsedTime * 1.6);
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-PLAYER_SIZE * 0.75, -PLAYER_SIZE * 0.75, PLAYER_SIZE * 1.5, PLAYER_SIZE * 1.5);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-PLAYER_SIZE * 0.45, -PLAYER_SIZE * 0.45, PLAYER_SIZE * 0.9, PLAYER_SIZE * 0.9);
  } else if (equippedSkin === "diamond") {
    ctx.rotate(playerAngle + Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, -PLAYER_SIZE * 1.3);
    ctx.lineTo(PLAYER_SIZE * 0.9, 0);
    ctx.lineTo(0, PLAYER_SIZE * 1.3);
    ctx.lineTo(-PLAYER_SIZE * 0.9, 0);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.rotate(playerAngle + Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, -PLAYER_SIZE * 1.25);
    ctx.lineTo(-PLAYER_SIZE * 0.85, PLAYER_SIZE * 0.85);
    ctx.lineTo(PLAYER_SIZE * 0.85, PLAYER_SIZE * 0.85);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function draw() {
  if (!ctx) return;

  drawSpaceBackground();

  for (const z of [2800, 2100, 1450, 850, 340]) {
    const r = projectRadius(255, z);
    const twist = z * 0.0004 - worldRotation * 0.25;
    ctx.beginPath();
    for (let i = 0; i < SIDES; i++) {
      const a = i * SECTOR_ANGLE + twist;
      const x = centerX + Math.cos(a) * r;
      const y = centerY + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = getGateFillColor(0.16);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  const sortedRings = [...rings].sort((a, b) => b.z - a.z);
  for (const ring of sortedRings) {
    if (ring.z + ring.thickness < 0) continue;
    const innerR = projectRadius(148, Math.max(ring.z + ring.thickness, 1));
    const outerR = projectRadius(270, Math.max(ring.z, 1));
    const depthFade = Math.max(0.12, Math.min(1, 1 - ring.z / VIEW_DEPTH));
    const ringRot = ring.twist - worldRotation;

    for (const lane of ring.blockedLanes) {
      const a1 = lane * SECTOR_ANGLE + ringRot;
      const a2 = a1 + SECTOR_ANGLE;
      drawSectorQuad(
        innerR,
        outerR,
        a1,
        a2,
        getGateFillColor(0.22 + depthFade * 0.65),
        getGateStrokeColor(depthFade * 0.9)
      );
    }
  }

  ctx.beginPath();
  ctx.arc(centerX, centerY, CORE_RADIUS * 0.55, 0, Math.PI * 2);
  ctx.fillStyle = getGateFillColor(0.35);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(centerX, centerY, PLAYER_ORBIT_RADIUS, 0, Math.PI * 2);
  ctx.strokeStyle = getGateStrokeColor(0.18);
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (gameState !== "GAMEOVER") {
    drawStrikerSkin();
  }

  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ==========================================
// 9. INIT & LOOP
// ==========================================
window.addEventListener("resize", resize);
resize();
seedTunnel(RING_SPACING);

if (startBtn) {
  startBtn.addEventListener("click", startGame);
}

function gameLoop(timestamp) {
  try {
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;
    update(dt);
    draw();
  } catch (err) {
    console.error("Game loop error:", err);
  }
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);