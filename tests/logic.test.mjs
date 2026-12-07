import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createState, act, hintFor, hotspotsFor, progress, SCENES } from "../game/src/logic.js";

const hot = (s, id) => act(s, { type: "hotspot", id });
const item = (s, id) => act(s, { type: "item", id });

function playthrough(choiceIndex = 0) {
  let s = createState();
  s = hot(s, "fenwick");
  assert.ok(s.dialogue.choices.length === 3, "Fenwick offers three replies");
  s = act(s, { type: "choice", index: choiceIndex });
  assert.ok(s.inventory.includes("brassKey"));
  s = hot(s, "toGlasshouse"); assert.equal(s.scene, "glasshouse");
  s = hot(s, "toolRack"); s = hot(s, "bench"); s = hot(s, "drawer");
  for (const i of ["shears", "oilCan", "windKey", "pipe"]) assert.ok(s.inventory.includes(i), i);
  s = hot(s, "toOrchard");
  s = hot(s, "bramble"); assert.ok(s.flags.brambleCut);
  s = hot(s, "bramble"); assert.ok(s.inventory.includes("gear"));
  s = item(s, "oilCan"); s = item(s, "gear");
  assert.ok(s.inventory.includes("oiledGear") && !s.inventory.includes("gear"));
  s = hot(s, "toPumphouse"); assert.equal(s.scene, "pumphouse");
  s = hot(s, "gearbox"); assert.ok(s.flags.gearFitted);
  s = hot(s, "pipeRun"); assert.ok(s.flags.pipeFitted);
  s = hot(s, "valve"); assert.ok(s.flags.valveOpen);
  s = hot(s, "toOrchard2");
  s = hot(s, "clockTower");
  assert.ok(s.won && s.flags.wound);
  return s;
}

test("full puzzle chain wins", () => { playthrough(0); });

test("all three dialogue branches give the key, trust differs", () => {
  const trusts = [0, 1, 2].map((i) => playthrough(i).trust);
  assert.deepEqual(trusts, [2, 1, 0]);
});

test("wrong order is refused with reasons, never a dead end", () => {
  let s = createState();
  s = hot(s, "toGlasshouse");
  assert.equal(s.scene, "orchard", "locked without the key");
  s = hot(s, "bramble");
  assert.ok(!s.flags.brambleCut, "no shears, no cut");
  s = hot(s, "clockTower");
  assert.ok(!s.won, "cannot wind a broken line");
  s = hot(s, "toPumphouse");
  s = hot(s, "valve");
  assert.ok(!s.flags.valveOpen, "valve refuses before gear and pipe");
  s = hot(s, "pipeRun");
  assert.ok(!s.flags.pipeFitted, "pipe refuses before gear");
  assert.match(s.dialogue.text, /gear/i);
});

test("dry gear is refused at the gearbox until oiled", () => {
  let s = createState();
  s = hot(s, "fenwick"); s = act(s, { type: "choice", index: 1 });
  s = hot(s, "toGlasshouse"); s = hot(s, "toolRack");
  s = hot(s, "toOrchard"); s = hot(s, "bramble"); s = hot(s, "bramble");
  s = hot(s, "toPumphouse"); s = hot(s, "gearbox");
  assert.ok(!s.flags.gearFitted);
  assert.match(s.dialogue.text, /oil/i);
});

test("hint always names a next step", () => {
  let s = createState();
  for (let i = 0; i < 20 && !s.won; i++) {
    assert.ok(hintFor(s).length > 10);
    s = playthroughStep(s);
  }
  assert.ok(s.won);
});
const SCRIPT = [
  ["hotspot", "fenwick"], ["choice", 0], ["hotspot", "toGlasshouse"], ["hotspot", "toolRack"],
  ["hotspot", "bench"], ["hotspot", "drawer"], ["hotspot", "toOrchard"], ["hotspot", "bramble"],
  ["hotspot", "bramble"], ["item", "oilCan"], ["item", "gear"], ["hotspot", "toPumphouse"],
  ["hotspot", "gearbox"], ["hotspot", "pipeRun"], ["hotspot", "valve"], ["hotspot", "toOrchard2"],
  ["hotspot", "clockTower"],
];
let stepIdx = 0;
function playthroughStep(s) {
  const [kind, v] = SCRIPT[stepIdx++];
  return act(s, kind === "choice" ? { type: "choice", index: v } : { type: kind, id: v });
}

test("every scene has at least five hotspots and progress tracks", () => {
  const s = createState();
  for (const scene of Object.keys(SCENES)) {
    assert.ok(hotspotsFor({ ...s, scene }).length >= 5, scene);
  }
  assert.equal(progress(playthrough(0)).filter(([, done]) => done).length, 7);
});

test("golden bees are collectible once each", () => {
  let s = createState();
  s = hot(s, "beeOrchard"); s = hot(s, "beeOrchard");
  assert.equal(s.bees.length, 1);
});

test("game references nothing over the network", () => {
  const files = ["game/index.html", ...readdirSync(new URL("../game/src", import.meta.url)).map((f) => "game/src/" + f)];
  for (const f of files) {
    const text = readFileSync(new URL("../" + f, import.meta.url), "utf8");
    assert.ok(!/https?:\/\//.test(text), f + " must be offline");
    assert.ok(!/fetch\(|XMLHttpRequest|WebSocket/.test(text), f);
  }
});

test("act does not mutate its input", () => {
  const s = createState();
  const frozen = JSON.stringify(s);
  hot(s, "fenwick");
  assert.equal(JSON.stringify(s), frozen);
});
