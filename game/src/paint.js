// Painted scenes for The Clockwork Orchard — canvas shapes only, no images.
// Every scene is drawn fresh each frame so state (cut bramble, fitted gear,
// sprinklers) shows in the painting itself.

const W = 1280, H = 720;

function sky(ctx, top, mid, low) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, low);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function hill(ctx, y, amp, color, seed) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, y + Math.sin(x / 190 + seed) * amp);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
}
function tree(ctx, x, y, s, blossom) {
  ctx.strokeStyle = "#4a3226"; ctx.lineWidth = 16 * s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8 * s, y - 90 * s, x - 6 * s, y - 150 * s); ctx.stroke();
  ctx.lineWidth = 8 * s;
  for (const [dx, dy] of [[-70, -190], [60, -200], [0, -235], [-110, -150], [105, -155]]) {
    ctx.beginPath(); ctx.moveTo(x - 6 * s, y - 140 * s);
    ctx.quadraticCurveTo(x + dx * 0.5 * s, y + (dy + 40) * s, x + dx * s, y + dy * s); ctx.stroke();
  }
  const blobs = [[-80, -205, 62], [55, -215, 70], [-5, -255, 66], [-125, -160, 48], [115, -165, 52], [0, -180, 74]];
  for (const [dx, dy, r] of blobs) {
    ctx.fillStyle = blossom ? "#7fae5a" : "#5d8a45";
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill();
    ctx.fillStyle = blossom ? "rgba(246,205,215,0.85)" : "rgba(140,190,105,0.7)";
    for (let i = 0; i < 7; i++) {
      const a = (i * 2.4 + dx) % 6.28, rr = r * s * (0.35 + (i % 3) * 0.22);
      ctx.beginPath(); ctx.arc(x + dx * s + Math.cos(a) * rr, y + dy * s + Math.sin(a) * rr * 0.8, 9 * s, 0, 7); ctx.fill();
    }
  }
  ctx.fillStyle = "#c8433c";
  for (const [dx, dy] of [[-60, -180], [40, -230], [90, -150], [-115, -140], [5, -200]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, 8 * s, 0, 7); ctx.fill();
  }
}
function gearShape(ctx, x, y, r, teeth, color, angle) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle || 0); ctx.fillStyle = color;
  for (let i = 0; i < teeth; i++) {
    ctx.save(); ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(-r * 0.14, -r * 1.22, r * 0.28, r * 0.34); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(38,32,26,0.92)";
  ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, 7); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.16, 0, 7); ctx.fill();
  ctx.restore();
}
function person(ctx, x, y, s, coat, scarf, skin, hair, flip, walkPhase) {
  const bob = walkPhase ? Math.abs(Math.sin(walkPhase)) * 4 * s : 0;
  const legSwing = walkPhase ? Math.sin(walkPhase) * 16 * s : 0;
  ctx.save(); ctx.translate(x, y - bob); if (flip) ctx.scale(-1, 1);
  ctx.strokeStyle = "#33302e"; ctx.lineWidth = 11 * s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, -78 * s); ctx.lineTo(legSwing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -78 * s); ctx.lineTo(-legSwing, 0); ctx.stroke();
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-24 * s, -158 * s); ctx.lineTo(24 * s, -158 * s);
  ctx.lineTo(30 * s, -62 * s); ctx.lineTo(-30 * s, -62 * s); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = coat; ctx.lineWidth = 12 * s;
  const armSwing = walkPhase ? Math.sin(walkPhase) * 12 * s : 4 * s;
  ctx.beginPath(); ctx.moveTo(18 * s, -148 * s); ctx.lineTo(30 * s + armSwing, -92 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-18 * s, -148 * s); ctx.lineTo(-30 * s - armSwing, -92 * s); ctx.stroke();
  ctx.fillStyle = scarf; ctx.fillRect(-17 * s, -166 * s, 34 * s, 13 * s);
  ctx.fillRect(8 * s, -156 * s, 11 * s, 34 * s);
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0, -184 * s, 21 * s, 0, 7); ctx.fill();
  ctx.fillStyle = hair;
  ctx.beginPath(); ctx.arc(0, -192 * s, 22 * s, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(-14 * s, -208 * s, 10 * s, 0, 7); ctx.fill(); // bun
  ctx.fillStyle = "#26221f";
  ctx.beginPath(); ctx.arc(8 * s, -184 * s, 2.4 * s, 0, 7); ctx.fill();
  ctx.restore();
}
function fenwick(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = "#3c3630"; ctx.lineWidth = 11 * s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, -76 * s); ctx.lineTo(13 * s, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -76 * s); ctx.lineTo(-13 * s, 0); ctx.stroke();
  ctx.fillStyle = "#6b5844";
  ctx.beginPath(); ctx.moveTo(-26 * s, -154 * s); ctx.lineTo(26 * s, -154 * s);
  ctx.lineTo(31 * s, -60 * s); ctx.lineTo(-31 * s, -60 * s); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#6b5844"; ctx.lineWidth = 12 * s;
  ctx.beginPath(); ctx.moveTo(-20 * s, -144 * s); ctx.lineTo(-34 * s, -88 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20 * s, -144 * s);
  ctx.lineTo(38 * s, -104 * s + Math.sin(t / 900) * 3 * s); ctx.stroke(); // gesturing
  ctx.fillStyle = "#e8b98f"; ctx.beginPath(); ctx.arc(0, -180 * s, 21 * s, 0, 7); ctx.fill();
  ctx.fillStyle = "#ddd6c9"; // beard
  ctx.beginPath(); ctx.moveTo(-16 * s, -172 * s); ctx.lineTo(16 * s, -172 * s);
  ctx.lineTo(6 * s, -128 * s); ctx.lineTo(-6 * s, -128 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a6d3b"; // hat
  ctx.fillRect(-30 * s, -200 * s, 60 * s, 7 * s);
  ctx.fillRect(-18 * s, -226 * s, 36 * s, 28 * s);
  ctx.fillStyle = "#26221f"; ctx.beginPath(); ctx.arc(-8 * s, -182 * s, 2.4 * s, 0, 7); ctx.fill();
  ctx.restore();
}
function bee(ctx, x, y, t) {
  const yy = y + Math.sin(t / 300 + x) * 5;
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.beginPath(); ctx.ellipse(x - 7, yy - 9, 10, 5, -0.6, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 8, yy - 9, 10, 5, 0.6, 0, 7); ctx.fill();
  ctx.fillStyle = "#e9b83a"; ctx.beginPath(); ctx.ellipse(x, yy, 13, 9, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#33302e"; ctx.fillRect(x - 3, yy - 8, 5, 16); ctx.fillRect(x + 5, yy - 7, 4, 14);
}
function label(ctx, text, x, y) {
  ctx.font = "600 19px Georgia, serif";
  const w = ctx.measureText(text).width + 24;
  ctx.fillStyle = "rgba(24,30,26,0.82)";
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 34, w, 32, 8); ctx.fill();
  ctx.strokeStyle = "rgba(240,220,170,0.8)"; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = "#f5ead2"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, x, y - 17);
}
function sparkle(ctx, x, y, t) {
  ctx.strokeStyle = "rgba(255,230,150,0.95)"; ctx.lineWidth = 2.5; ctx.lineCap = "round";
  const r = 9 + Math.sin(t / 220) * 3;
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    ctx.beginPath(); ctx.moveTo(x + dx * 4, y + dy * 4); ctx.lineTo(x + dx * r, y + dy * r); ctx.stroke();
  }
}

function paintOrchard(ctx, s, t) {
  sky(ctx, s.won ? "#7fb2d9" : "#5d7fa8", s.won ? "#f6cf8e" : "#e8a56b", "#f2d8a0");
  ctx.fillStyle = s.won ? "#fff3c4" : "#ffd9a0";
  ctx.beginPath(); ctx.arc(180, s.won ? 130 : 190, 46, 0, 7); ctx.fill();
  hill(ctx, 430, 26, "#6f9a52", 1.2);
  hill(ctx, 520, 18, "#59823f", 4.0);
  ctx.fillStyle = "#7a5c3e"; ctx.fillRect(0, 640, W, 80);
  ctx.fillStyle = "rgba(90,64,40,0.5)";
  for (let i = 0; i < 9; i++) ctx.fillRect(i * 155 + 30, 656 + (i % 3) * 18, 90, 7);
  tree(ctx, 180, 560, 0.82, true);
  tree(ctx, 540, 575, 1.05, true);
  tree(ctx, 760, 545, 0.7, false);
  // clock tower
  ctx.fillStyle = "#8d7a63"; ctx.fillRect(1052, 210, 140, 360);
  ctx.fillStyle = "#6e5c49"; ctx.fillRect(1040, 196, 164, 22);
  ctx.fillStyle = "#4e5d6b";
  ctx.beginPath(); ctx.moveTo(1036, 198); ctx.lineTo(1122, 96); ctx.lineTo(1208, 198); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f7efdb"; ctx.beginPath(); ctx.arc(1122, 282, 52, 0, 7); ctx.fill();
  ctx.strokeStyle = "#8a6d3b"; ctx.lineWidth = 6; ctx.stroke();
  const ang = s.won ? (t / 1000) % 6.28 : -2.1;
  ctx.strokeStyle = "#33302e"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(1122, 282); ctx.lineTo(1122 + Math.cos(ang - 1.57) * 38, 282 + Math.sin(ang - 1.57) * 38); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1122, 282); ctx.lineTo(1122 + 24, 282 - 18); ctx.stroke();
  gearShape(ctx, 1122, 430, 34, 12, "#b08a3e", s.won ? t / 1400 : 0.4);
  ctx.fillStyle = "#54432f"; ctx.fillRect(1092, 492, 60, 78); // pump-house door
  // glasshouse hint at right edge
  ctx.fillStyle = "rgba(190,225,230,0.55)"; ctx.fillRect(1216, 430, 64, 140);
  ctx.strokeStyle = "#e8f2f0"; ctx.lineWidth = 3; ctx.strokeRect(1216, 430, 64, 140);
  // bramble
  if (!s.flags.brambleCut) {
    ctx.strokeStyle = "#3d5a33"; ctx.lineWidth = 6; ctx.lineCap = "round";
    for (let i = 0; i < 14; i++) {
      const x = 140 + i * 16;
      ctx.beginPath(); ctx.moveTo(x, 585);
      ctx.quadraticCurveTo(x + Math.sin(i * 2.7) * 34, 500, x + Math.cos(i * 1.9) * 26, 452 + (i % 4) * 16); ctx.stroke();
    }
    ctx.fillStyle = "#4c7040";
    for (let i = 0; i < 26; i++) {
      ctx.beginPath(); ctx.arc(150 + (i * 37) % 210, 470 + (i * 53) % 105, 13, 0, 7); ctx.fill();
    }
    ctx.fillStyle = "#7a3b5e";
    for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(160 + (i * 61) % 190, 480 + (i * 41) % 90, 5, 0, 7); ctx.fill(); }
  } else {
    ctx.fillStyle = "#4c7040";
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(160 + i * 26, 578, 15, 0, 7); ctx.fill(); }
    if (!s.flags.gearTaken) gearShape(ctx, 255, 545, 26, 12, "#c9a24a", 0.5);
  }
  // sprinklers when won
  if (s.won) {
    ctx.strokeStyle = "rgba(190,230,255,0.85)"; ctx.lineWidth = 3;
    for (const bx of [300, 620, 900]) {
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath(); ctx.moveTo(bx, 618);
        ctx.quadraticCurveTo(bx + i * 42, 470, bx + i * 78, 612); ctx.stroke();
      }
      ctx.fillStyle = "#8a6d3b"; ctx.fillRect(bx - 5, 606, 10, 22);
    }
  }
  fenwick(ctx, 895, 612, 1.02, t);
  if (!s.bees.includes("orchard")) bee(ctx, 662, 272, t);
}

function paintGlasshouse(ctx, s, t) {
  sky(ctx, "#bfe0dd", "#e6f0d8", "#f4e8c4");
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(120 + i * 170, 0); ctx.lineTo(300 + i * 170, 0); ctx.lineTo(120 + i * 170, 470); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = "#7d9b8e"; ctx.lineWidth = 5;
  for (let x = 60; x <= W; x += 170) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - 60, 480); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 240); ctx.lineTo(W, 240); ctx.stroke();
  ctx.fillStyle = "#8a6a4a"; ctx.fillRect(0, 600, W, 120);
  ctx.fillStyle = "rgba(70,50,32,0.45)";
  for (let i = 0; i < 8; i++) ctx.fillRect(i * 170 + 20, 626 + (i % 2) * 30, 120, 8);
  // seedling bench
  ctx.fillStyle = "#6e5136"; ctx.fillRect(140, 500, 400, 26); ctx.fillRect(160, 526, 22, 84); ctx.fillRect(498, 526, 22, 84);
  for (let i = 0; i < 6; i++) {
    const x = 185 + i * 62;
    ctx.fillStyle = "#b45f3d"; ctx.fillRect(x - 18, 468, 36, 34);
    ctx.strokeStyle = "#4c8a45"; ctx.lineWidth = 4; ctx.lineCap = "round";
    for (const dx of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(x, 470); ctx.quadraticCurveTo(x + dx, 440, x + dx * 1.7, 428 - Math.abs(dx)); ctx.stroke(); }
    ctx.fillStyle = "#f2e7c8"; ctx.fillRect(x + 8, 452, 16, 11);
  }
  if (!s.flags.oilTaken) { // oil can on bench
    ctx.fillStyle = "#a03c34"; ctx.fillRect(492, 462, 30, 40);
    ctx.strokeStyle = "#7c2d28"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(516, 466); ctx.lineTo(546, 438); ctx.stroke();
  }
  // tool rack
  ctx.fillStyle = "#7a5c3e"; ctx.fillRect(580, 280, 210, 16);
  ctx.strokeStyle = "#54432f"; ctx.lineWidth = 6; ctx.lineCap = "round";
  for (const x of [620, 700, 760]) { ctx.beginPath(); ctx.moveTo(x, 296); ctx.lineTo(x - 8, 430); ctx.stroke(); }
  if (!s.flags.shearsTaken) {
    ctx.strokeStyle = "#c8ccd2"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(672, 330); ctx.lineTo(700, 392); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(700, 330); ctx.lineTo(672, 392); ctx.stroke();
    ctx.strokeStyle = "#a03c34"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(668, 406, 11, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(704, 406, 11, 0, 7); ctx.stroke();
  }
  // potting drawer + pipe
  ctx.fillStyle = "#6e5136"; ctx.fillRect(850, 470, 230, 130);
  ctx.fillStyle = "#7d5f40"; ctx.fillRect(866, 486, 198, 44); ctx.fillRect(866, 540, 198, 44);
  ctx.fillStyle = "#c9a24a";
  ctx.beginPath(); ctx.arc(965, 508, 7, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(965, 562, 7, 0, 7); ctx.fill();
  if (!s.flags.drawerSearched) {
    ctx.strokeStyle = "#b87333"; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(1108, 600); ctx.lineTo(1108, 500); ctx.quadraticCurveTo(1108, 472, 1136, 472); ctx.stroke();
  }
  // sun dial
  ctx.fillStyle = "#9a958c"; ctx.fillRect(1072, 470, 26, 130);
  ctx.fillStyle = "#c9a24a"; ctx.beginPath(); ctx.ellipse(1085, 462, 62, 17, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#8a6d3b";
  ctx.beginPath(); ctx.moveTo(1085, 462); ctx.lineTo(1085, 414); ctx.lineTo(1118, 462); ctx.closePath(); ctx.fill();
  tree(ctx, 1210, 640, 0.55, true);
  if (!s.bees.includes("glasshouse")) bee(ctx, 492, 322, t);
}

function paintPumphouse(ctx, s, t) {
  sky(ctx, "#3d4a55", "#5a6a72", "#7d8a8a");
  ctx.fillStyle = "rgba(255,240,200,0.16)";
  ctx.beginPath(); ctx.moveTo(180, 0); ctx.lineTo(420, 0); ctx.lineTo(640, 620); ctx.lineTo(300, 620); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#4a423c"; ctx.fillRect(0, 600, W, 120);
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 3;
  for (let x = 0; x < W; x += 128) { ctx.beginPath(); ctx.moveTo(x, 600); ctx.lineTo(x, 720); ctx.stroke(); }
  // gauge
  ctx.fillStyle = "#f2ead6"; ctx.beginPath(); ctx.arc(185, 285, 56, 0, 7); ctx.fill();
  ctx.strokeStyle = "#8a6d3b"; ctx.lineWidth = 7; ctx.stroke();
  ctx.strokeStyle = "#5d8a45"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(185, 285, 44, -0.7, 0.5); ctx.stroke();
  const ga = s.flags.valveOpen ? 0.1 : 2.5;
  ctx.strokeStyle = "#a03c34"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(185, 285); ctx.lineTo(185 + Math.cos(ga) * 40, 285 + Math.sin(ga) * 40); ctx.stroke();
  // gearbox
  ctx.fillStyle = "#5d6a72"; ctx.beginPath(); ctx.roundRect(300, 300, 290, 300, 18); ctx.fill();
  ctx.strokeStyle = "#39434a"; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = "#2e383e"; ctx.beginPath(); ctx.arc(445, 450, 96, 0, 7); ctx.fill();
  gearShape(ctx, 372, 382, 40, 10, "#8d9aa2", s.won ? -t / 1200 : 0.3);
  gearShape(ctx, 522, 520, 46, 11, "#7c8a92", s.won ? t / 1300 : 0.8);
  if (s.flags.gearFitted) gearShape(ctx, 445, 450, 62, 12, "#d8b45a", s.won ? t / 1000 : 0.5);
  else {
    ctx.strokeStyle = "rgba(240,220,170,0.65)"; ctx.lineWidth = 3; ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.arc(445, 450, 62, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  }
  // pipe run
  ctx.strokeStyle = s.flags.pipeFitted ? "#c07a3e" : "#8a6a52"; ctx.lineWidth = 34; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(590, 420); ctx.lineTo(960, 420); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(600, 408); ctx.lineTo(950, 408); ctx.stroke();
  if (!s.flags.pipeFitted) {
    ctx.strokeStyle = "#2e2620"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(748, 402); ctx.lineTo(766, 424); ctx.lineTo(752, 442); ctx.stroke();
    ctx.fillStyle = "rgba(150,200,235,0.9)";
    const dy = (t / 6) % 90;
    ctx.beginPath(); ctx.ellipse(758, 452 + dy, 5, 8, 0, 0, 7); ctx.fill();
  }
  // valve
  ctx.fillStyle = "#6e5136"; ctx.fillRect(1006, 430, 34, 170);
  ctx.save(); ctx.translate(1023, 392); ctx.rotate(s.flags.valveOpen ? 1.2 : 0);
  ctx.strokeStyle = "#b03a32"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(0, 0, 58, 0, 7); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 58, Math.sin(a) * 58); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = "#c9a24a"; ctx.beginPath(); ctx.arc(1023, 392, 15, 0, 7); ctx.fill();
  if (!s.bees.includes("pumphouse")) bee(ctx, 1102, 202, t);
}

export function paint(ctx, s, opts) {
  const t = opts.reduced ? 0 : opts.time;
  if (s.scene === "orchard") paintOrchard(ctx, s, t);
  else if (s.scene === "glasshouse") paintGlasshouse(ctx, s, t);
  else paintPumphouse(ctx, s, t);
  // Mira
  person(ctx, opts.miraX, 618, 1.04, "#1f6f6b", "#c8433c", "#f0c297", "#3a2a20", opts.flip, opts.walkPhase);
  // hotspot affordances: sparkle + labels for hovered / shot mode
  for (const h of opts.hotspots) {
    if (h.id.startsWith("bee")) continue;
    sparkle(ctx, h.x + h.w / 2, h.y + 16, t + h.x);
  }
  const labelled = opts.labelIds || (opts.hover ? [opts.hover] : []);
  for (const h of opts.hotspots) {
    if (labelled.includes(h.id)) label(ctx, h.label, h.x + h.w / 2, h.y + 6);
  }
  // vignette
  const v = ctx.createRadialGradient(640, 360, 420, 640, 360, 820);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(20,16,10,0.28)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

// Small painted inventory icons (drawn on 64×64 canvases by the UI).
export function paintIcon(ctx, id) {
  ctx.clearRect(0, 0, 64, 64);
  ctx.lineCap = "round";
  switch (id) {
    case "notebook":
      ctx.fillStyle = "#7a4a3a"; ctx.fillRect(14, 8, 36, 48);
      ctx.fillStyle = "#f2e7c8"; ctx.fillRect(20, 14, 26, 36);
      ctx.strokeStyle = "#8a7a5a"; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(24, 22 + i * 8); ctx.lineTo(42, 22 + i * 8); ctx.stroke(); }
      break;
    case "watch":
      ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(32, 12, 6, 0, 7); ctx.stroke();
      ctx.fillStyle = "#f7efdb"; ctx.beginPath(); ctx.arc(32, 38, 20, 0, 7); ctx.fill();
      ctx.strokeStyle = "#8a6d3b"; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = "#33302e"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(32, 38); ctx.lineTo(32, 26); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(32, 38); ctx.lineTo(42, 43); ctx.stroke();
      break;
    case "brassKey": case "windKey": {
      const c = id === "brassKey" ? "#c9a24a" : "#8d9aa2";
      ctx.strokeStyle = c; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(20, 32, 11, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(31, 32); ctx.lineTo(54, 32); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(46, 32); ctx.lineTo(46, 44); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(54, 32); ctx.lineTo(54, 40); ctx.stroke();
      break;
    }
    case "shears":
      ctx.strokeStyle = "#c8ccd2"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(20, 8); ctx.lineTo(42, 42); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(44, 8); ctx.lineTo(22, 42); ctx.stroke();
      ctx.strokeStyle = "#a03c34"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(20, 52, 8, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(44, 52, 8, 0, 7); ctx.stroke();
      break;
    case "oilCan":
      ctx.fillStyle = "#a03c34"; ctx.fillRect(18, 26, 28, 30);
      ctx.strokeStyle = "#7c2d28"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(42, 28); ctx.lineTo(56, 10); ctx.stroke();
      ctx.fillStyle = "#f2d8a0"; ctx.beginPath(); ctx.ellipse(32, 41, 7, 10, 0, 0, 7); ctx.fill();
      break;
    case "pipe":
      ctx.strokeStyle = "#b87333"; ctx.lineWidth = 13;
      ctx.beginPath(); ctx.moveTo(20, 54); ctx.lineTo(20, 26); ctx.quadraticCurveTo(20, 14, 34, 14); ctx.lineTo(52, 14); ctx.stroke();
      break;
    case "gear": case "oiledGear":
      gearShape(ctx, 32, 32, 19, 12, id === "gear" ? "#c9a24a" : "#e3c169", 0.4);
      if (id === "oiledGear") { ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.beginPath(); ctx.arc(22, 20, 4, 0, 7); ctx.fill(); }
      break;
    default:
      ctx.fillStyle = "#c9a24a"; ctx.beginPath(); ctx.arc(32, 32, 14, 0, 7); ctx.fill();
  }
}
