// The Clockwork Orchard — pure puzzle state machine (no DOM).
// Mira, apprentice horologist, must restart the orchard's clockwork
// irrigation before the dawn bell, or the young trees go thirsty.

export const ITEMS = {
  notebook: { name: "Field notebook", blurb: "Your checklist, in your own hand: talk, unlock, gather, mend, wind." },
  watch: { name: "Pocket watch", blurb: "It ticks a little fast when you are nervous. Dawn bell in under an hour." },
  brassKey: { name: "Brass key", blurb: "Warm from Fenwick's pocket. A tiny leaf is stamped on the bow." },
  shears: { name: "Pruning shears", blurb: "Sharp, oiled, and faintly smelling of rosemary." },
  oilCan: { name: "Oil can", blurb: "Half full of pale clock oil. The spout is long and honest." },
  pipe: { name: "Copper pipe", blurb: "A clean elbow joint, exactly the bore of the pump-house line." },
  gear: { name: "Fallen gear", blurb: "Twelve teeth, one chipped. It will still mesh if seated gently." },
  windKey: { name: "Winding key", blurb: "Heavy as a plum. The square socket matches the orchard clock." },
  oiledGear: { name: "Oiled gear", blurb: "The fallen gear, wiped and oiled until it shines like wet stone." },
};

export const SCENES = {
  orchard: {
    title: "The Orchard at First Light",
    hotspots: [
      { id: "fenwick", label: "Talk to Fenwick", x: 820, y: 300, w: 150, h: 260, walkX: 760 },
      { id: "bramble", label: "Bramble thicket", x: 120, y: 430, w: 240, h: 150, walkX: 380 },
      { id: "appleTree", label: "Old apple tree", x: 430, y: 170, w: 220, h: 330, walkX: 540 },
      { id: "clockTower", label: "Orchard clock", x: 1030, y: 90, w: 180, h: 340, walkX: 1000 },
      { id: "toGlasshouse", label: "To the glasshouse →", x: 1130, y: 470, w: 140, h: 130, walkX: 1120 },
      { id: "beeOrchard", label: "Something glinting", x: 640, y: 250, w: 44, h: 44, walkX: 620 },
    ],
  },
  glasshouse: {
    title: "The Glasshouse",
    hotspots: [
      { id: "bench", label: "Seedling bench", x: 140, y: 400, w: 380, h: 150, walkX: 340 },
      { id: "toolRack", label: "Tool rack", x: 580, y: 260, w: 200, h: 220, walkX: 660 },
      { id: "drawer", label: "Potting drawer", x: 850, y: 430, w: 220, h: 130, walkX: 940 },
      { id: "sunDial", label: "Sun dial", x: 1020, y: 300, w: 130, h: 180, walkX: 1020 },
      { id: "toOrchard", label: "← Back to the orchard", x: 10, y: 470, w: 140, h: 130, walkX: 170 },
      { id: "beeGlass", label: "Something glinting", x: 470, y: 300, w: 44, h: 44, walkX: 500 },
    ],
  },
  pumphouse: {
    title: "The Pump House",
    hotspots: [
      { id: "gearbox", label: "Gearbox", x: 300, y: 280, w: 280, h: 260, walkX: 470 },
      { id: "pipeRun", label: "Cracked pipe", x: 640, y: 330, w: 260, h: 120, walkX: 740 },
      { id: "valve", label: "Brass valve", x: 950, y: 300, w: 150, h: 190, walkX: 940 },
      { id: "gauge", label: "Pressure gauge", x: 120, y: 210, w: 130, h: 150, walkX: 260 },
      { id: "toOrchard2", label: "← Back to the orchard", x: 10, y: 480, w: 140, h: 120, walkX: 170 },
      { id: "beePump", label: "Something glinting", x: 1080, y: 180, w: 44, h: 44, walkX: 1060 },
    ],
  },
};

export function createState() {
  return {
    scene: "orchard",
    inventory: ["notebook", "watch"],
    selected: null,
    flags: {},
    trust: 0,
    bees: [],
    clicks: 0,
    hintsUsed: 0,
    startedAt: Date.now(),
    won: false,
    dialogue: null, // {speaker, text, choices?}
  };
}

const has = (s, item) => s.inventory.includes(item);
function give(s, item) { if (!has(s, item)) s.inventory.push(item); }
function take(s, item) { s.inventory = s.inventory.filter((i) => i !== item); if (s.selected === item) s.selected = null; }
function say(s, speaker, text, choices) { s.dialogue = { speaker, text, choices: choices || null }; return s; }

export function hintFor(s) {
  const f = s.flags;
  if (s.won) return "The orchard drinks. You can rest now.";
  if (!f.metFenwick) return "Fenwick is waiting by the clock. Ask him what stopped.";
  if (!f.glasshouseOpen) return "Fenwick's brass key fits the glasshouse door — head right from the orchard.";
  if (!has(s, "shears") && !f.brambleCut) return "The tool rack in the glasshouse holds pruning shears.";
  if (!f.brambleCut) return "Cut the bramble thicket in the orchard with the shears.";
  if (!has(s, "gear") && !has(s, "oiledGear") && !f.gearFitted) return "Something round and toothed fell into the cut bramble.";
  if (!has(s, "oilCan") && !f.gearOiled) return "Clock oil lives on the seedling bench in the glasshouse.";
  if (!f.gearOiled && !f.gearFitted) return "Combine the oil can with the fallen gear in your inventory.";
  if (!has(s, "pipe") && !f.pipeFitted) return "A spare copper pipe leans by the potting drawer.";
  if (!has(s, "windKey") && !f.wound) return "Check the potting drawer in the glasshouse for the winding key.";
  if (!f.gearFitted) return "Fit the oiled gear into the pump-house gearbox.";
  if (!f.pipeFitted) return "Use the copper pipe on the cracked pipe run.";
  if (!f.valveOpen) return "Open the brass valve — now that the line can hold pressure.";
  if (!f.wound) return "Wind the orchard clock. Fenwick said: three turns, no more.";
  return "Listen. That ticking is the orchard waking up.";
}

// One action: {type:'hotspot', id} | {type:'item', id} | {type:'choice', index}
// Returns a new state (input is not mutated).
export function act(prev, action) {
  const s = JSON.parse(JSON.stringify(prev));
  s.clicks += 1;
  const f = s.flags;

  if (action.type === "choice") {
    const choices = s.dialogue?.choices;
    if (!choices || !choices[action.index]) return s;
    const pick = choices[action.index];
    s.trust += pick.trust || 0;
    f.metFenwick = true;
    give(s, "brassKey");
    return say(s, "Fenwick", pick.reply + " Take my brass key — glasshouse first. Shears, oil, pipe and the winding key are all in there, if the mice haven't unionised.");
  }

  if (action.type === "item") {
    const id = action.id;
    if (!has(s, id)) return s;
    if (s.selected && s.selected !== id) {
      const pair = [s.selected, id].sort().join("+");
      s.selected = null;
      if (pair === "gear+oilCan") {
        take(s, "gear"); give(s, "oiledGear"); f.gearOiled = true;
        return say(s, "Mira", "Oil worked into every tooth. The chipped one will pass if I seat it gently.");
      }
      if (pair === "notebook+watch") return say(s, "Mira", hintFor(s));
      return say(s, "Mira", "Those two have nothing to say to each other.");
    }
    if (s.selected === id) { s.selected = null; return say(s, "Mira", ITEMS[id].blurb); }
    s.selected = id;
    return say(s, "Mira", ITEMS[id].name + " — now choose where to use it, or click it again to look closer.");
  }

  if (action.type !== "hotspot") return s;
  const id = action.id;
  const using = s.selected;
  s.selected = null;

  const bee = (key, where) => {
    if (!s.bees.includes(key)) { s.bees.push(key); return say(s, "Mira", "A golden bee, cast in brass. Fenwick hides three every spring. (" + s.bees.length + "/3)"); }
    return say(s, "Mira", "Only " + where + " now. The bee has moved on.");
  };

  switch (id) {
    case "beeOrchard": return bee("orchard", "apple blossom");
    case "beeGlass": return bee("glasshouse", "warm glass");
    case "beePump": return bee("pumphouse", "dust motes");

    case "fenwick": {
      if (!f.metFenwick) {
        return say(s, "Fenwick", "Mira. The irrigation clock stopped at four, and the dawn bell won't wait. The young trees drink at sunrise or not at all. Will you mend it?", [
          { text: "\"Of course. Sit down — you look frozen.\"", trust: 2, reply: "Kind as your mother. Right." },
          { text: "\"Tell me exactly what failed, in order.\"", trust: 1, reply: "Gear, pipe, valve, winding — in that order, mind." },
          { text: "\"You only call me when it breaks.\"", trust: 0, reply: "And you only come when I call. We're even." },
        ]);
      }
      if (s.won) return say(s, "Fenwick", s.trust >= 2
        ? "Listen to that ticking. Your mother would have charged me double and stayed for tea. Stay for tea, Mira."
        : "It runs. Hm. Perhaps I should call before it breaks, next time.");
      return say(s, "Fenwick", hintFor(s));
    }

    case "appleTree":
      return say(s, "Mira", f.brambleCut
        ? "Blossom, bees, and one very smug blackbird. The old tree approves of the plan."
        : "The old tree leans over the bramble as if guarding something it dropped.");

    case "bramble": {
      if (f.brambleCut) {
        if (!f.gearTaken) { f.gearTaken = true; give(s, "gear"); return say(s, "Mira", "There — the fallen gear, caught in the roots. Twelve teeth, one chipped."); }
        return say(s, "Mira", "Cut clean. The roots keep their secrets now.");
      }
      if (using === "shears" || has(s, "shears")) {
        if (!has(s, "shears")) return say(s, "Mira", "I need something sharp. Bare hands would end in bandages.");
        f.brambleCut = true;
        return say(s, "Mira", "Snip, snip — the thicket opens like a curtain. Something round glints in the roots.");
      }
      return say(s, "Mira", "Bramble thick as a fence. I need shears, not optimism.");
    }

    case "clockTower":
      if (s.won) return say(s, "Mira", "Tick, tock, sprinkle. The clock keeps orchard time again.");
      if (!f.valveOpen) return say(s, "Mira", "The clock face is stopped at four. Winding it now would strain a dry, broken line. Mend first, wind last.");
      if (!has(s, "windKey")) return say(s, "Mira", "The square socket waits for its winding key.");
      f.wound = true; s.won = true;
      return say(s, "Fenwick", "Three turns… and there it goes! Hear the sprinklers? The orchard drinks, Mira. The orchard drinks!");

    case "toGlasshouse": {
      if (!f.glasshouseOpen) {
        if (!has(s, "brassKey")) return say(s, "Mira", "Locked. Fenwick keeps the only key — and he is right there, pretending not to watch.");
        f.glasshouseOpen = true;
        s.scene = "glasshouse";
        return say(s, "Mira", "The brass key turns with a leaf-stamped click. Warm air, wet earth, seedlings.");
      }
      s.scene = "glasshouse";
      return say(s, "Mira", "Into the glasshouse.");
    }
    case "toOrchard": case "toOrchard2":
      s.scene = "orchard";
      return say(s, "Mira", "Back under the apple trees.");
    case "toPumphouse":
      s.scene = "pumphouse";
      return say(s, "Mira", "The pump house smells of oil and cold stone.");

    case "bench": {
      if (!f.oilTaken) { f.oilTaken = true; give(s, "oilCan"); return say(s, "Mira", "Clock oil, half a can, behind the tomato seedlings. Taken."); }
      return say(s, "Mira", "Seedlings in neat rows, each labelled in Fenwick's terrible handwriting.");
    }
    case "toolRack": {
      if (!f.shearsTaken) { f.shearsTaken = true; give(s, "shears"); return say(s, "Mira", "Pruning shears, sharp and rosemary-scented. Taken."); }
      return say(s, "Mira", "Rakes, twine, and a trowel older than the village.");
    }
    case "drawer": {
      if (!f.drawerSearched) {
        f.drawerSearched = true; give(s, "windKey"); give(s, "pipe");
        return say(s, "Mira", "Under the seed packets: the heavy winding key, and a copper pipe elbow leaning beside the drawer. Both taken.");
      }
      return say(s, "Mira", "Seed packets, string, and one heroic spider.");
    }
    case "sunDial":
      return say(s, "Mira", "The shadow says: hurry, but politely.");

    case "gauge":
      return say(s, "Mira", f.valveOpen
        ? "Pressure climbing into the green. Beautiful."
        : "The needle rests at zero, like it is saving its strength.");

    case "gearbox": {
      if (f.gearFitted) return say(s, "Mira", "The oiled gear sits true. One chipped tooth, passing without complaint.");
      if (using === "gear" || (has(s, "gear") && !has(s, "oiledGear")))
        return say(s, "Mira", "Dry and gritty — fitting it like this would chew the teeth. Oil it first (combine gear + oil can).");
      if (has(s, "oiledGear")) {
        take(s, "oiledGear"); f.gearFitted = true;
        return say(s, "Mira", "Seated gently, chipped tooth last. The gearbox is whole again.");
      }
      return say(s, "Mira", "An empty socket where a twelve-tooth gear should be. It fell somewhere in the orchard.");
    }

    case "pipeRun": {
      if (f.pipeFitted) return say(s, "Mira", "New copper, tight joints. It will hold.");
      if (!f.gearFitted) return say(s, "Mira", "The crack weeps rust. But Fenwick's order was gear first — a live line would flood the gearbox.");
      if (has(s, "pipe")) {
        take(s, "pipe"); f.pipeFitted = true;
        return say(s, "Mira", "Old elbow out, new copper in. The line is sound.");
      }
      return say(s, "Mira", "I need a replacement elbow. The glasshouse keeps spares.");
    }

    case "valve": {
      if (f.valveOpen) return say(s, "Mira", "Open, and singing faintly with pressure.");
      if (!f.gearFitted || !f.pipeFitted)
        return say(s, "Mira", "Not yet. Open this now and the pump would tear itself apart. Gear, pipe, then valve.");
      f.valveOpen = true;
      return say(s, "Mira", "The valve turns. Somewhere below, water remembers its road. Now — wind the clock in the orchard.");
    }

    default:
      return say(s, "Mira", "Nothing to do there.");
  }
}

// Pump house is reached from the orchard clock path; expose as a hotspot
// injected by the UI when the glasshouse is open (keeps scene data simple).
export const EXTRA_HOTSPOTS = {
  orchard: [{ id: "toPumphouse", label: "To the pump house", x: 980, y: 470, w: 140, h: 130, walkX: 1040 }],
};

export function hotspotsFor(s) {
  const base = SCENES[s.scene].hotspots;
  const extra = EXTRA_HOTSPOTS[s.scene] || [];
  return base.concat(extra);
}

export function progress(s) {
  const f = s.flags;
  const steps = [
    ["Talk to Fenwick", !!f.metFenwick],
    ["Open the glasshouse", !!f.glasshouseOpen],
    ["Cut the bramble", !!f.brambleCut],
    ["Recover and oil the gear", !!f.gearOiled || !!f.gearFitted],
    ["Fit gear and pipe", !!f.gearFitted && !!f.pipeFitted],
    ["Open the valve", !!f.valveOpen],
    ["Wind the orchard clock", !!f.wound],
  ];
  return steps;
}
