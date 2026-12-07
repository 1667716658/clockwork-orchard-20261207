// The Clockwork Orchard — UI, walking, dialogue, inventory, sound, autosave.
import { createState, act, hintFor, hotspotsFor, ITEMS, SCENES } from "./logic.js";
import { paint, paintIcon } from "./paint.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const speakerEl = document.getElementById("speaker");
const lineEl = document.getElementById("line");
const choicesEl = document.getElementById("choices");
const inventoryEl = document.getElementById("inventory");
const sceneTitleEl = document.getElementById("sceneTitle");
const liveEl = document.getElementById("live");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SAVE_KEY = "clockwork-orchard-save-v1";

let state = createState();
let miraX = 640, targetX = 640, flip = false, walkPhase = 0;
let hover = null, focusIdx = -1, pendingHotspot = null;
let started = false, soundOn = true, audio = null;

function tone(freq, dur, type, gain) {
  if (!soundOn) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type || "sine"; o.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.05, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is decoration */ }
}
const sfx = {
  click: () => tone(660, 0.08, "triangle", 0.04),
  pick: () => { tone(880, 0.1, "triangle", 0.05); setTimeout(() => tone(1320, 0.12, "triangle", 0.04), 70); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, "sine", 0.06), i * 140)),
  tick: () => tone(1900, 0.03, "square", 0.012),
};

function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch { /* private mode */ } }
function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const s = JSON.parse(raw);
    if (!s || !SCENES[s.scene] || !Array.isArray(s.inventory)) return false;
    state = s; return true;
  } catch { return false; }
}

function renderDialogue() {
  const d = state.dialogue || { speaker: "Mira", text: "First light. The orchard is holding its breath." };
  speakerEl.textContent = d.speaker;
  lineEl.textContent = d.text;
  liveEl.textContent = d.speaker + ": " + d.text;
  choicesEl.innerHTML = "";
  (d.choices || []).forEach((c, i) => {
    const b = document.createElement("button");
    b.textContent = (i + 1) + ". " + c.text;
    b.onclick = () => apply({ type: "choice", index: i });
    choicesEl.appendChild(b);
  });
  sceneTitleEl.textContent = SCENES[state.scene].title +
    (state.bees.length ? " · golden bees " + state.bees.length + "/3" : "");
}

function renderInventory() {
  inventoryEl.innerHTML = "";
  for (const id of state.inventory) {
    const b = document.createElement("button");
    b.className = "slot" + (state.selected === id ? " selected" : "");
    b.title = ITEMS[id].name + " — click to select, click again to examine";
    const c = document.createElement("canvas"); c.width = 64; c.height = 64;
    paintIcon(c.getContext("2d"), id);
    const label = document.createElement("span"); label.textContent = ITEMS[id].name;
    b.append(c, label);
    b.onclick = () => apply({ type: "item", id });
    b.oncontextmenu = (e) => { e.preventDefault(); state.selected = id; apply({ type: "item", id }); };
    inventoryEl.appendChild(b);
  }
}

function apply(action) {
  const before = state.inventory.length, wasWon = state.won, prevScene = state.scene;
  state = act(state, action);
  if (state.inventory.length > before) sfx.pick(); else sfx.click();
  if (state.won && !wasWon) { sfx.win(); showEnding(); }
  if (state.scene !== prevScene) { miraX = state.scene === "orchard" ? 1080 : 220; targetX = miraX; }
  renderDialogue(); renderInventory(); save();
}

function showEnding() {
  const mins = Math.max(1, Math.round((Date.now() - state.startedAt) / 60000));
  document.getElementById("endingStats").textContent =
    "Sprinklers turning at sunrise · " + mins + " min · " + state.clicks + " clicks · " +
    state.hintsUsed + " hints · golden bees " + state.bees.length + "/3 · Fenwick's trust " + state.trust;
  document.getElementById("ending").style.display = "flex";
}

function hotspotAt(x, y) {
  // smallest matching hotspot wins, so bees stay clickable over scenery
  return hotspotsFor(state)
    .filter((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h)
    .sort((a, b) => a.w * a.h - b.w * b.h)[0] || null;
}
function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 720 / r.height };
}
canvas.addEventListener("mousemove", (e) => {
  const p = canvasPos(e); const h = hotspotAt(p.x, p.y);
  hover = h ? h.id : null;
  canvas.style.cursor = h ? "pointer" : "default";
});
canvas.addEventListener("click", (e) => {
  if (!started) return;
  const p = canvasPos(e); const h = hotspotAt(p.x, p.y);
  if (h) {
    targetX = h.walkX; flip = targetX < miraX; pendingHotspot = h.id;
    if (Math.abs(targetX - miraX) < 24 || reduced) { pendingHotspot = null; apply({ type: "hotspot", id: h.id }); }
  } else {
    targetX = Math.max(90, Math.min(1190, p.x)); flip = targetX < miraX; pendingHotspot = null;
  }
});

document.getElementById("hintBtn").onclick = () => {
  state.hintsUsed += 1;
  state.dialogue = { speaker: "Notebook", text: hintFor(state) };
  renderDialogue(); save(); sfx.tick();
};
document.getElementById("soundBtn").onclick = (e) => {
  soundOn = !soundOn; e.target.textContent = "Sound: " + (soundOn ? "on" : "off");
};
document.getElementById("resetBtn").onclick = () => {
  state = createState(); miraX = targetX = 640;
  document.getElementById("ending").style.display = "none";
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
  renderDialogue(); renderInventory();
};
document.getElementById("againBtn").onclick = () => document.getElementById("resetBtn").click();

function begin(fresh) {
  if (fresh) state = createState();
  started = true;
  document.getElementById("titleCard").style.display = "none";
  if (!state.dialogue) state.dialogue = { speaker: "Fenwick", text: "Mira! Over here — mind the bramble. The clock stopped at four…" };
  renderDialogue(); renderInventory();
  if (state.won) showEnding();
}
document.getElementById("startBtn").onclick = () => begin(true);
const contBtn = document.getElementById("continueBtn");
if (load() && !state.won) contBtn.style.display = "";
contBtn.onclick = () => begin(false);
state = createState(); // title screen always paints the opening orchard

document.addEventListener("keydown", (e) => {
  if (!started) { if (e.key === "Enter" || e.key === " ") begin(true); return; }
  const spots = hotspotsFor(state);
  if (e.key === "Tab" || e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    focusIdx = (focusIdx + (e.key === "ArrowLeft" ? -1 : 1) + spots.length) % spots.length;
    hover = spots[focusIdx].id;
  } else if (e.key === "Enter" && focusIdx >= 0) {
    const h = spots[focusIdx]; targetX = h.walkX; flip = targetX < miraX; pendingHotspot = h.id;
  } else if (/^[1-9]$/.test(e.key)) {
    const n = Number(e.key) - 1;
    if (state.dialogue?.choices?.[n]) apply({ type: "choice", index: n });
    else if (state.inventory[n]) apply({ type: "item", id: state.inventory[n] });
  } else if (e.key === "h" || e.key === "H") document.getElementById("hintBtn").click();
  else if (e.key === "m" || e.key === "M") document.getElementById("soundBtn").click();
  else if (e.key === "Escape") { state.selected = null; renderInventory(); }
  else if (e.key === "a" || e.key === "A") { targetX = Math.max(90, miraX - 120); flip = true; }
  else if (e.key === "d" || e.key === "D") { targetX = Math.min(1190, miraX + 120); flip = false; }
});

// Screenshot staging (?shot=1..4): real game state, labelled hotspots,
// dialogue and inventory — the same code path a player sees.
const shot = new URLSearchParams(location.search).get("shot");
let labelIds = null;
if (shot) {
  const seq = {
    1: [["hotspot", "fenwick"]],
    2: [["hotspot", "fenwick"], ["choice", 0], ["hotspot", "toGlasshouse"], ["hotspot", "toolRack"], ["hotspot", "bench"]],
    3: [["hotspot", "fenwick"], ["choice", 0], ["hotspot", "toGlasshouse"], ["hotspot", "toolRack"],
        ["hotspot", "bench"], ["hotspot", "drawer"], ["hotspot", "toOrchard"], ["hotspot", "bramble"],
        ["hotspot", "bramble"], ["item", "oilCan"], ["item", "gear"], ["hotspot", "toPumphouse"],
        ["hotspot", "gearbox"], ["hotspot", "pipeRun"]],
    4: [["hotspot", "fenwick"], ["choice", 0], ["hotspot", "toGlasshouse"], ["hotspot", "toolRack"],
        ["hotspot", "bench"], ["hotspot", "drawer"], ["hotspot", "toOrchard"], ["hotspot", "bramble"],
        ["hotspot", "bramble"], ["item", "oilCan"], ["item", "gear"], ["hotspot", "toPumphouse"],
        ["hotspot", "gearbox"], ["hotspot", "pipeRun"], ["hotspot", "valve"], ["hotspot", "toOrchard2"],
        ["hotspot", "clockTower"]],
  }[shot] || [];
  state = createState();
  for (const [kind, v] of seq) {
    state = act(state, kind === "choice" ? { type: "choice", index: v } : { type: kind, id: v });
  }
  // shot 1 keeps the opening question, its replies, notebook and watch
  miraX = targetX = { 1: 745, 2: 660, 3: 740, 4: 980 }[shot] || 640;
  flip = shot === "4";
  labelIds = hotspotsFor(state).filter((h) => !h.id.startsWith("bee")).slice(0, 4).map((h) => h.id);
  started = true;
  document.getElementById("titleCard").style.display = "none";
  renderDialogue(); renderInventory();
  if (state.won) showEnding();
} else {
  renderDialogue(); renderInventory();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last); last = now;
  const dx = targetX - miraX;
  if (Math.abs(dx) > 4 && !reduced) {
    miraX += Math.sign(dx) * Math.min(Math.abs(dx), dt * 0.32);
    walkPhase += dt * 0.018;
  } else {
    walkPhase = 0;
    if (pendingHotspot) { const id = pendingHotspot; pendingHotspot = null; apply({ type: "hotspot", id }); }
  }
  paint(ctx, state, {
    time: shot ? 1200 : now, reduced: !!shot || reduced,
    miraX, flip, walkPhase, hover, labelIds,
    hotspots: hotspotsFor(state),
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
