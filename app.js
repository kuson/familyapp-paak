'use strict';
/* Paki - an original open-world anime action game with pulls. No backend, no real money. */
(function () {
const $ = s => document.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const SAVE_KEY = 'paki_save_v1';
const PULL_COST = 160, HARD_PITY = 80, MAX_LVL = 60;

/* ================= DATA ================= */
const EL = {
  glimmer: { n: 'Glimmer', c: '#ffe9a8', c2: '#ffb7e6' }, tide: { n: 'Tide', c: '#8fe6ff', c2: '#5a8cff' },
  ember: { n: 'Ember', c: '#ffc27a', c2: '#ff6b7a' }, gale: { n: 'Gale', c: '#b6ffe0', c2: '#4fd1b0' },
  volt: { n: 'Volt', c: '#ecd0ff', c2: '#9d7bff' }, umbra: { n: 'Umbra', c: '#b9a4ff', c2: '#5b3fae' }
};
const RAR = { 4: { hp: 900, atk: 40 }, 5: { hp: 1050, atk: 48 }, 6: { hp: 1200, atk: 56 } };
const C = (n, title, rar, el, rng, hair, hair2, eye, skin, fit, acc, style, skill, burst, bio) =>
  ({ n, title, rar, el, rng, hair, hair2, eye, skin, fit, acc, style, skill, burst, bio });
const CHARS = {
  solenne: C('Solenne', 'Dawn Twin', 5, 'glimmer', 0, '#ffdf9e', '#ff9cc6', '#ffb84a', '#ffe9da', '#f4ecff', '#ffd36b', 'long', 'Daybreak Waltz', 'First Light', 'A gentle blade dancer who carries the last sunrise. Calm, kind, and very hard to stop.'),
  veyr: C('Veyr', 'Dusk Twin', 5, 'umbra', 0, '#2d2a55', '#8f7bff', '#a898ff', '#f3dccb', '#1e1b3a', '#8f7bff', 'spiky', 'Night Reaver', 'Starless Hour', 'A quiet swordsman who walks in shadow so that others can stand in the light.'),
  astraea: C('Astraea', 'Star-Weaver', 6, 'glimmer', 1, '#f1ecff', '#9fd8ff', '#6fe3ff', '#fff0e6', '#2b2a6b', '#ffe9a8', 'twin', 'Falling Thread', 'Loom of Heaven', 'She stitches fallen stars back into the sky. Nobody knows how old she is.'),
  kairos: C('Kairos', 'The Last Second', 6, 'volt', 0, '#f6f0ff', '#b78bff', '#c4a1ff', '#e9c4a4', '#3a2a66', '#ecd0ff', 'spiky', 'Split Moment', 'Zero Hour', 'A duelist who claims he has never been late. Lightning agrees.'),
  mirelle: C('Mirelle', 'Tidesinger', 6, 'tide', 1, '#9feaff', '#4a7dff', '#39c8ff', '#fff0e6', '#e8fbff', '#8fe6ff', 'long', 'Glass Current', 'Moonpull', 'Her voice moves the sea of glass. She only sings for people she likes.'),
  halcyon: C('Halcyon', 'Windborne Knight', 5, 'gale', 0, '#c4ffe6', '#4fd1b0', '#2fd6a6', '#f6d2b8', '#f1fff9', '#b6ffe0', 'pony', 'Feather Step', 'Sky Garden', 'A cheerful knight who never lands twice in the same place.'),
  rhea: C('Rhea', 'Cinder Dancer', 5, 'ember', 0, '#ff8a6b', '#ffcf7a', '#ff6b5a', '#e0b090', '#3b1d2e', '#ffb36b', 'pony', 'Spark Twirl', 'Bonfire Heart', 'She fights like a festival. Loud, warm and impossible to ignore.'),
  thalo: C('Thalo', 'Deep Warden', 5, 'tide', 0, '#3c5a9a', '#7fd0ff', '#7fd0ff', '#c98f6b', '#16305a', '#8fe6ff', 'short', 'Undertow', 'Abyss Gate', 'Guardian of the shore. Speaks rarely, hits deeply.'),
  zephine: C('Zephine', 'Breeze Archer', 5, 'gale', 1, '#e2ffee', '#9be3c0', '#57d9a0', '#ffe9da', '#2c5a4c', '#b6ffe0', 'twin', 'Petal Volley', 'Thousand Leaves', 'She can hit a falling petal from across the meadow. She will tell you about it.'),
  corvin: C('Corvin', 'Night Scribe', 5, 'umbra', 1, '#191630', '#5b4a9a', '#ff7ad1', '#efe2ea', '#241d44', '#ff7ad1', 'short', 'Ink Lance', 'Final Chapter', 'A scholar who writes with shadows. His handwriting is terrible.'),
  pip: C('Pip', 'Spark Tinkerer', 4, 'volt', 1, '#ffe27a', '#ffb347', '#9d7bff', '#ffe9da', '#4a3a7a', '#ecd0ff', 'twin', 'Zap Toy', 'Overclock', 'Builds gadgets that mostly work.'),
  juno: C('Juno', 'Ember Courier', 4, 'ember', 1, '#ff9a8a', '#ffd0a8', '#ff8a3a', '#f6d2b8', '#5a2a3a', '#ffb36b', 'short', 'Hot Parcel', 'Express Flame', 'Delivers letters, and sometimes fireballs.'),
  tamsin: C('Tamsin', 'Meadow Ranger', 4, 'gale', 0, '#9be8c8', '#5fb89a', '#3fbf8f', '#e0b090', '#2f5a4a', '#b6ffe0', 'pony', 'Swift Cut', 'Greenstorm', 'Knows every path in Dawnmeadow.'),
  odo: C('Odo', 'Shore Diver', 4, 'tide', 0, '#6fa8ff', '#a8e0ff', '#4a9aff', '#c98f6b', '#1f3f6a', '#8fe6ff', 'spiky', 'Wave Break', 'Big Splash', 'Collects glass shells. Has too many.'),
  wren: C('Wren', 'Lantern Keeper', 4, 'glimmer', 0, '#ffd9f0', '#ffc2a8', '#ff9ec7', '#ffe9da', '#6a4a7a', '#ffe9a8', 'short', 'Lamp Swing', 'Warm Glow', 'Keeps the beacons lit through the night.'),
  sable: C('Sable', 'Shade Runner', 4, 'umbra', 0, '#4a3d7a', '#8a7ac8', '#c9b6ff', '#f3dccb', '#1a1630', '#b9a4ff', 'long', 'Dark Step', 'Eclipse Cut', 'Used to work for the Eclipse Court. Not anymore.')
};
/* portraits for story people (not playable) */
const NPCP = {
  mira: C('Elder Mira', '', 4, 'glimmer', 0, '#e9e9f4', '#c9c9e0', '#9aa8d0', '#f0d8c4', '#6a5a8a', '#ffe9a8', 'long'),
  joon: C('Fisher Joon', '', 4, 'tide', 0, '#2a3a5a', '#4a6a9a', '#6ab0e0', '#c98f6b', '#2a5a7a', '#8fe6ff', 'short'),
  brakka: C('Smith Brakka', '', 4, 'ember', 0, '#7a3a2a', '#c86a3a', '#ffa03a', '#b07a55', '#4a2a2a', '#ffb36b', 'pony'),
  sae: C('Oracle Sae', '', 4, 'umbra', 0, '#d8ccff', '#8a7ac8', '#d0b8ff', '#f6ecf6', '#2a2050', '#b9a4ff', 'twin'),
  vesper: C('Vesper', '', 5, 'umbra', 0, '#3a2a5a', '#ff7ad1', '#ff4f8a', '#efe4f5', '#1a1028', '#ff7ad1', 'long'),
  ignar: C('Ignar', '', 5, 'ember', 0, '#2a1a1a', '#ff5a3a', '#ffb03a', '#d8b09a', '#2a1414', '#ff5a3a', 'spiky'),
  ophira: C('Ophira', '', 6, 'umbra', 0, '#0f0c24', '#c9b6ff', '#ffd36b', '#f2ecff', '#0c0a1c', '#ffd36b', 'long')
};
const W = (n, rar, atk, icon, b, desc) => ({ n, rar, atk, icon, b, desc });
const WEAPONS = {
  blade3: W("Traveler's Blade", 3, 20, '⚔', {}, 'A simple, honest sword.'),
  bow3: W('Meadow Bow', 3, 20, '➶', {}, 'Light and easy to use.'),
  charm3: W('Tin Charm', 3, 19, '✧', { hpP: .05 }, 'HP +5%.'),
  staff3: W('Driftwood Staff', 3, 21, '⚚', {}, 'Smells like the sea.'),
  glassfang: W('Glassfang', 4, 30, '⚔', { crit: .08 }, 'Crit chance +8%.'),
  emberbrand: W('Emberbrand', 4, 31, '⚔', { atkP: .10 }, 'Attack +10%.'),
  stormstring: W('Stormstring', 4, 30, '➶', { skillP: .16 }, 'Skill damage +16%.'),
  moontome: W('Moonlit Tome', 4, 29, '✧', { burstP: .20 }, 'Burst damage +20%.'),
  tidecaller: W('Tidecaller', 4, 30, '⚚', { hpP: .12 }, 'HP +12%.'),
  dawnpiercer: W('Dawnpiercer', 5, 42, '⚔', { crit: .15 }, 'Crit chance +15%.'),
  abyssal: W('Abyssal Lantern', 5, 41, '✧', { skillP: .26 }, 'Skill damage +26%.'),
  skyrender: W('Skyrender', 5, 43, '➶', { atkP: .18 }, 'Attack +18%.'),
  halcyonwing: W('Halcyon Wing', 5, 44, '⚔', { atkP: .14, crit: .08 }, 'Attack +14%, Crit chance +8%.'),
  paragon: W('Paragon of Ages', 6, 52, '⚔', { atkP: .22, crit: .10 }, 'Attack +22%, Crit chance +10%.'),
  starloom: W('Starloom', 6, 54, '✧', { burstP: .40, crit: .12 }, 'Burst damage +40%, Crit chance +12%.')
};
const BANNERS = {
  char: { n: 'Glimmering Fate', f6: 'astraea', f5: 'halcyon', s6: ['kairos', 'mirelle'], s5: ['rhea', 'thalo', 'zephine', 'corvin'],
    r4: ['pip', 'juno', 'tamsin', 'odo', 'wren', 'sable', 'glassfang', 'emberbrand', 'stormstring', 'moontome', 'tidecaller'], r3: ['blade3', 'bow3', 'charm3', 'staff3'] },
  weap: { n: 'Forged Radiance', f6: 'starloom', f5: 'halcyonwing', s6: ['paragon'], s5: ['dawnpiercer', 'abyssal', 'skyrender'],
    r4: ['glassfang', 'emberbrand', 'stormstring', 'moontome', 'tidecaller'], r3: ['blade3', 'bow3', 'charm3', 'staff3'] }
};
const WORLD = { w: 3600, h: 2600 };
const REGIONS = [
  { id: 'meadow', n: 'Dawnmeadow', x: 750, y: 1950, col: [92, 186, 168], lv: [1, 6] },
  { id: 'shore', n: 'Glass Shore', x: 2750, y: 2000, col: [112, 158, 236], lv: [10, 16] },
  { id: 'ember', n: 'Emberfall Ridge', x: 2800, y: 650, col: [224, 128, 142], lv: [20, 28] },
  { id: 'umbral', n: 'Umbral Spire', x: 800, y: 620, col: [86, 68, 164], lv: [32, 40] }
];
const WPS = [
  { id: 'meadow', n: 'Dawnmeadow Beacon', x: 600, y: 2080 }, { id: 'shore', n: 'Glass Shore Beacon', x: 2360, y: 2180 },
  { id: 'ember', n: 'Emberfall Beacon', x: 2440, y: 1010 }, { id: 'umbral', n: 'Umbral Beacon', x: 1260, y: 930 }
];
const NPCS = {
  mira: { n: 'Elder Mira', x: 780, y: 1900, idle: ['The beacons heal your whole team. Touch one whenever you are hurt.', 'Gems come from enemies, chests, bosses and quests. Spend them on Pulls to find new friends.'] },
  joon: { n: 'Fisher Joon', x: 2320, y: 2040, idle: ['The glass sea is pretty, but do not drink it.', 'Enemies here are stronger. Level up your team and weapons in the Team menu.'] },
  brakka: { n: 'Smith Brakka', x: 2520, y: 900, idle: ['A good weapon is half the fight. Level it up with ore!', 'Hit a boss with the element it is weak to for bonus damage.'] },
  sae: { n: 'Oracle Sae', x: 1200, y: 800, idle: ['The stars are watching you. So am I.', 'Use your Burst when it glows. It also heals your team.'] }
};
const BOSSES = [
  { id: 'stag', n: 'Thornveil Stag', lvl: 8, x: 1380, y: 1480, weak: 'ember', beast: true, speaker: 'vesper',
    intro: ['Oh? A little spark wandered into my garden.', 'I am Vesper, Herald of the Eclipse Court. My pet will show you out. Permanently.'] },
  { id: 'vesper', n: 'Vesper, Herald of Dusk', lvl: 18, x: 3150, y: 1650, weak: 'glimmer',
    intro: ['You broke my stag. I liked that stag.', 'The Sovereign wants every last glimmer. Hand yours over, and I will make this quick.'] },
  { id: 'ignar', n: 'Ignar, the Ash Regent', lvl: 30, x: 3200, y: 380, weak: 'tide',
    intro: ['Vesper fell to YOU? Ha! She always was soft.', 'I burned a kingdom to ash for my Queen. You are only kindling.'] },
  { id: 'ophira', n: 'Ophira, Eclipse Sovereign', lvl: 42, x: 480, y: 340, weak: 'glimmer',
    intro: ['So, the Dawn Twins. I remember when your light was only a flicker.', 'I do not steal the glimmer, child. I keep it safe, where nothing can ever change.', 'Come. Show me a light worth more than my endless night.'] }
];
/* storyline quests (in order). */
const MAIN = [
  { t: 'First Light', d: 'Talk to Elder Mira in Dawnmeadow', type: 'talk', arg: 'mira', n: 1, gems: 320, lumen: 300,
    lines: ['You are awake! Thank the dawn.', 'The Eclipse Court is draining the glimmer from Paki. Without it, the world goes dark.', 'Shadows called Gloomlings have crept into the meadow. Please, clear some of them out.'] },
  { t: 'Shadows in the Meadow', d: 'Defeat 5 enemies', type: 'kill', n: 5, gems: 480, lumen: 400, twin: true },
  { t: 'A Pull of Fate', d: 'Open Pull (top right) and make a pull', type: 'pull', n: 1, gems: 320, lumen: 300 },
  { t: 'The Thornveil Stag', d: 'Defeat the Thornveil Stag (north-east of Dawnmeadow)', type: 'boss', arg: 'stag', n: 1, gems: 800, lumen: 800 },
  { t: 'The Sea of Glass', d: 'Travel east and talk to Fisher Joon at Glass Shore', type: 'talk', arg: 'joon', n: 1, gems: 320, lumen: 600,
    lines: ['Whoa, travelers! You beat that thorny stag? Respect.', 'A lady in black has been stealing the shine right out of the sea. Her shadows are all over the shore.', 'Thin them out and she will come looking for you.'] },
  { t: 'Shine Thieves', d: 'Defeat 8 enemies at Glass Shore', type: 'kill', arg: 'shore', n: 8, gems: 480, lumen: 900 },
  { t: 'Herald of Dusk', d: 'Defeat Vesper (far east of Glass Shore)', type: 'boss', arg: 'vesper', n: 1, gems: 1000, lumen: 1500 },
  { t: 'Grow Stronger', d: 'Level any character to 20 (Team menu)', type: 'level', n: 20, gems: 480, lumen: 1200 },
  { t: 'The Old Forge', d: 'Travel north and talk to Smith Brakka at Emberfall Ridge', type: 'talk', arg: 'brakka', n: 1, gems: 320, lumen: 1500,
    lines: ['Hmph. You have got the look of someone about to do something brave and silly.', 'Ignar, the Ash Regent, sits at the top of the ridge. He burned my first forge.', 'He hates water. Remember that.'] },
  { t: 'The Ash Regent', d: 'Defeat Ignar (north-east of Emberfall Ridge)', type: 'boss', arg: 'ignar', n: 1, gems: 1200, lumen: 3000 },
  { t: 'What the Stars Say', d: 'Travel west and talk to Oracle Sae at Umbral Spire', type: 'talk', arg: 'sae', n: 1, gems: 320, lumen: 3000,
    lines: ['I saw you coming. I also saw you trip on the way here. Twice.', 'Ophira, the Eclipse Sovereign, waits at the spire. She believes she is saving the light by locking it away.', 'Show her she is wrong. Glimmer answers glimmer.'] },
  { t: 'Eclipse', d: 'Defeat Ophira, the Eclipse Sovereign (north-west of Umbral Spire)', type: 'boss', arg: 'ophira', n: 1, gems: 1600, lumen: 5000, win: true }
];
const SIDE = [
  { id: 'chest5', t: 'Treasure Seeker', d: 'Open 5 chests', type: 'chest', n: 5, gems: 320 },
  { id: 'chest15', t: 'Treasure Master', d: 'Open 15 chests', type: 'chest', n: 15, gems: 640 },
  { id: 'kill50', t: 'Shadow Sweeper', d: 'Defeat 50 enemies', type: 'kill', n: 50, gems: 480 },
  { id: 'kill200', t: 'Light of Paki', d: 'Defeat 200 enemies', type: 'kill', n: 200, gems: 800 },
  { id: 'own5', t: 'New Friends', d: 'Own 5 characters', type: 'own', n: 5, gems: 480 },
  { id: 'own10', t: 'Full House', d: 'Own 10 characters', type: 'own', n: 10, gems: 800 },
  { id: 'wlv20', t: 'Sharp Edge', d: 'Level any weapon to 20', type: 'wlevel', n: 20, gems: 320 },
  { id: 'lv40', t: 'Rising Star', d: 'Level any character to 40', type: 'level', n: 40, gems: 640 },
  { id: 'pull50', t: 'Wishful', d: 'Make 50 pulls', type: 'pull', n: 50, gems: 800 }
];
const ABS = { level: 1, own: 1, wlevel: 1 };

/* spawns, chests and decorations are placed with a fixed seed so the world is always the same */
function regionAt(x, y) { let b = REGIONS[0], bd = 1e9; for (const r of REGIONS) { const d = Math.hypot(x - r.x, y - r.y); if (d < bd) { bd = d; b = r; } } return b; }
const SPAWNS = [], CHESTS = [], DECOS = [];
(function buildWorld() {
  const R = seeded(77);
  const far = (x, y) => WPS.every(w => Math.hypot(x - w.x, y - w.y) > 230) && Object.values(NPCS).every(n => Math.hypot(x - n.x, y - n.y) > 200) && BOSSES.every(b => Math.hypot(x - b.x, y - b.y) > 380);
  for (const r of REGIONS) {
    let made = 0, guard = 0;
    while (made < 12 && guard++ < 400) {
      const a = R() * 6.283, d = 180 + R() * 520, x = clamp(r.x + Math.cos(a) * d, 80, WORLD.w - 80), y = clamp(r.y + Math.sin(a) * d * .8, 80, WORLD.h - 80);
      if (!far(x, y)) continue;
      const kind = made >= 10 ? 'brute' : (made % 3 === 2 ? 'wisp' : 'gloom');
      SPAWNS.push({ x, y, kind, lvl: Math.round(r.lv[0] + R() * (r.lv[1] - r.lv[0])) + (kind === 'brute' ? 1 : 0), region: r.id, respawn: 0, e: null });
      made++;
    }
    for (let i = 0; i < 6; i++) {
      const a = R() * 6.283, d = 160 + R() * 620;
      CHESTS.push({ x: clamp(r.x + Math.cos(a) * d, 70, WORLD.w - 70), y: clamp(r.y + Math.sin(a) * d * .8, 70, WORLD.h - 70), region: r.id });
    }
  }
  for (const b of BOSSES) SPAWNS.push({ x: b.x, y: b.y, kind: 'boss', lvl: b.lvl, region: regionAt(b.x, b.y).id, respawn: 0, e: null, boss: b, weak: b.weak, beast: b.beast });
  for (let i = 0; i < 620; i++) {
    const x = R() * WORLD.w, y = R() * WORLD.h, t = R();
    DECOS.push({ x, y, region: regionAt(x, y).id, kind: t < .3 ? 'tree' : t < .55 ? 'crystal' : 'flower', s: .7 + R() * .7, hue: R() });
  }
  DECOS.sort((a, b) => a.y - b.y);
})();

/* ================= SAVE ================= */
let S = null;
function newSave(main) {
  return { v: 1, main, gems: 1600, lumen: 400, ore: 200, shards: 4,
    chars: { [main]: { lvl: 1, awk: 0, tal: [1, 1, 1], weapon: 'blade3' } }, weapons: { blade3: { lvl: 1, rank: 1 } },
    team: [main], active: 0, pos: { x: 600, y: 2000 }, lastWp: 'meadow',
    pity: { char: { n: 0, n4: 0, guar: false }, weap: { n: 0, n4: 0, guar: false } },
    q: { main: 0, prog: 0, side: {} }, chests: {}, wps: { meadow: 1 }, bossKills: {}, seen: {}, hist: [], pulls: 0, kills: 0,
    won: false, sound: true, music: true };
}
function save() { if (!S) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* storage may be blocked */ } }
function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY); if (!raw) return null;
    const d = JSON.parse(raw); if (!d || !d.main || !d.chars || !CHARS[d.main]) return null;
    const base = newSave(d.main); const out = Object.assign(base, d);
    out.team = (out.team || []).filter(id => out.chars[id] && CHARS[id]); if (!out.team.length) out.team = [out.main];
    out.active = clamp(out.active | 0, 0, out.team.length - 1);
    return out;
  } catch (e) { return null; }
}

/* ================= SOUND (Web Audio) ================= */
const AU = { ctx: null, master: null, delay: null };
function initAudio() {
  if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = AU.ctx = new AC(); AU.master = c.createGain(); AU.master.gain.value = .6; AU.master.connect(c.destination);
    const d = AU.delay = c.createDelay(1); d.delayTime.value = .36; const fb = c.createGain(); fb.gain.value = .38;
    d.connect(fb); fb.connect(d); d.connect(AU.master);
  } catch (e) { AU.ctx = null; }
}
function tone(f, dur, type, vol, when, wet, isMusic) {
  if (!AU.ctx || !S) return; if (isMusic ? !S.music : !S.sound) return;
  try {
    const c = AU.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + (when || 0);
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol || .12, t + Math.min(.03, dur / 3)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(AU.master); if (wet) g.connect(AU.delay); o.start(t); o.stop(t + dur + .05);
  } catch (e) { /* ignore */ }
}
const SFX = {
  hit: () => tone(rnd(260, 340), .07, 'triangle', .07), crit: () => { tone(660, .1, 'triangle', .09); tone(990, .12, 'sine', .06, .03, true); },
  hurt: () => tone(120, .18, 'sawtooth', .08), skill: () => { tone(440, .25, 'sine', .1, 0, true); tone(660, .3, 'sine', .08, .06, true); },
  burst: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, .7, 'sine', .09, i * .06, true)),
  coin: () => { tone(1047, .1, 'sine', .07); tone(1568, .18, 'sine', .06, .07, true); },
  quest: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .35, 'triangle', .09, i * .1, true)),
  level: () => [440, 554, 659].forEach((f, i) => tone(f, .25, 'sine', .1, i * .07, true)),
  tap: () => tone(700, .05, 'sine', .05), dash: () => tone(500, .12, 'sine', .05, 0, true),
  pull: r => { const base = [523, 587, 659, 784, 880, 1047]; base.forEach((f, i) => tone(f, .4, 'sine', .07, i * .12, true)); if (r >= 5) [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 1.2, 'sine', .08, 1.25 + i * .09, true)); if (r >= 6) [1568, 2093, 2637].forEach((f, i) => tone(f, 1.6, 'triangle', .06, 1.7 + i * .12, true)); }
};
const SCALE = [196, 220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
let musicStep = 0;
setInterval(() => {
  if (!S || !S.music || !AU.ctx || G.state !== 'play' || document.hidden) return;
  musicStep++;
  if (Math.random() < .8) tone(pick(SCALE), 2.4, 'sine', .035, 0, true, true);
  if (musicStep % 4 === 0) tone(pick([98, 110, 130.8, 146.8]), 3.6, 'sine', .04, 0, false, true);
  if (musicStep % 8 === 5) tone(pick(SCALE) * 2, 1.6, 'triangle', .018, 0, true, true);
}, 800);

/* ================= PORTRAITS (drawn in code) ================= */
const P_CACHE = {};
function portrait(id) {
  if (P_CACHE[id]) return P_CACHE[id];
  const ch = CHARS[id] || NPCP[id]; const c = document.createElement('canvas'); c.width = 300; c.height = 360;
  drawPortrait(c.getContext('2d'), ch, id); let url = '';
  try { url = c.toDataURL('image/png'); } catch (e) { url = ''; }
  return (P_CACHE[id] = url);
}
function shade(hex, k) { // k<0 darker, k>0 lighter
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')';
}
function drawPortrait(ctx, ch, id) {
  const el = EL[ch.el]; let seed = 0; for (const c of id) seed += c.charCodeAt(0); const R = seeded(seed * 31 + 7);
  ctx.save(); ctx.scale(1.5, 1.5); // design space 200 x 240
  let g = ctx.createRadialGradient(100, 84, 8, 100, 120, 180);
  g.addColorStop(0, '#ffffff'); g.addColorStop(.22, el.c); g.addColorStop(.6, el.c2); g.addColorStop(1, '#1a1338');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 200, 240);
  for (let i = 0; i < 26; i++) { const x = R() * 200, y = R() * 240, r = .6 + R() * 1.8; ctx.fillStyle = 'rgba(255,255,255,' + (.25 + R() * .6) + ')'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  const hg = ctx.createLinearGradient(0, 20, 0, 230); hg.addColorStop(0, ch.hair); hg.addColorStop(1, ch.hair2);
  const hairDark = shade(ch.hair2.startsWith('#') ? ch.hair2 : '#444444', -.35);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // back hair
  ctx.fillStyle = hg; ctx.strokeStyle = hairDark; ctx.lineWidth = 1.2;
  if (ch.style === 'long') { ctx.beginPath(); ctx.moveTo(40, 80); ctx.bezierCurveTo(14, 150, 24, 215, 40, 240); ctx.lineTo(160, 240); ctx.bezierCurveTo(176, 215, 186, 150, 160, 80); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  if (ch.style === 'twin') { for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(100 + s * 54, 70); ctx.bezierCurveTo(100 + s * 96, 90, 100 + s * 92, 170, 100 + s * 70, 226); ctx.bezierCurveTo(100 + s * 66, 170, 100 + s * 62, 120, 100 + s * 48, 96); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
  if (ch.style === 'pony') { ctx.beginPath(); ctx.moveTo(140, 46); ctx.bezierCurveTo(196, 40, 196, 130, 168, 200); ctx.bezierCurveTo(170, 140, 160, 96, 136, 78); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  if (ch.style === 'spiky') { ctx.beginPath(); ctx.moveTo(44, 70); ctx.lineTo(30, 30); ctx.lineTo(64, 44); ctx.lineTo(70, 8); ctx.lineTo(100, 34); ctx.lineTo(128, 6); ctx.lineTo(136, 42); ctx.lineTo(172, 28); ctx.lineTo(156, 72); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(100, 86, 62, 64, 0, 0, 7); ctx.fill(); ctx.stroke();
  // shoulders and outfit
  const og = ctx.createLinearGradient(0, 180, 0, 240); og.addColorStop(0, ch.fit); og.addColorStop(1, shade(ch.fit, -.3));
  ctx.fillStyle = og; ctx.beginPath(); ctx.moveTo(18, 240); ctx.bezierCurveTo(22, 198, 58, 186, 84, 180); ctx.lineTo(116, 180); ctx.bezierCurveTo(142, 186, 178, 198, 182, 240); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = shade(ch.fit, -.45); ctx.lineWidth = 1.4; ctx.stroke();
  // neck
  ctx.fillStyle = ch.skin; ctx.beginPath(); ctx.moveTo(86, 150); ctx.lineTo(85, 186); ctx.quadraticCurveTo(100, 200, 115, 186); ctx.lineTo(114, 150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(120,70,90,.22)'; ctx.beginPath(); ctx.moveTo(86, 160); ctx.quadraticCurveTo(100, 180, 114, 160); ctx.lineTo(114, 152); ctx.lineTo(86, 152); ctx.closePath(); ctx.fill();
  // collar trim + gem
  ctx.strokeStyle = ch.acc; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(70, 184); ctx.lineTo(100, 214); ctx.lineTo(130, 184); ctx.stroke();
  ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(40, 204); ctx.quadraticCurveTo(60, 226, 58, 240); ctx.moveTo(160, 204); ctx.quadraticCurveTo(140, 226, 142, 240); ctx.stroke();
  const gg = ctx.createRadialGradient(98, 216, 1, 100, 218, 9); gg.addColorStop(0, '#fff'); gg.addColorStop(1, el.c2);
  ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(100, 208); ctx.lineTo(108, 218); ctx.lineTo(100, 230); ctx.lineTo(92, 218); ctx.closePath(); ctx.fill();
  // face
  const fg = ctx.createLinearGradient(0, 50, 0, 172); fg.addColorStop(0, ch.skin); fg.addColorStop(1, shade(ch.skin, -.08));
  ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(52, 86); ctx.bezierCurveTo(50, 130, 72, 160, 100, 171); ctx.bezierCurveTo(128, 160, 150, 130, 148, 86); ctx.bezierCurveTo(146, 40, 54, 40, 52, 86); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,120,150,.28)'; for (const x of [70, 130]) { ctx.beginPath(); ctx.ellipse(x, 130, 11, 6, 0, 0, 7); ctx.fill(); }
  // eyes
  for (const s of [-1, 1]) {
    const ex = 100 + s * 24, ey = 110;
    ctx.save(); ctx.translate(ex, ey);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, 13, 10.5, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 13, 10.5, 0, 0, 7); ctx.clip();
    const ig = ctx.createLinearGradient(0, -11, 0, 11); ig.addColorStop(0, shade(ch.eye, -.6)); ig.addColorStop(.55, ch.eye); ig.addColorStop(1, shade(ch.eye, .55));
    ctx.fillStyle = ig; ctx.beginPath(); ctx.ellipse(s * -1, 1, 9, 11, 0, 0, 7); ctx.fill();
    ctx.fillStyle = shade(ch.eye, -.75); ctx.beginPath(); ctx.ellipse(s * -1, 0, 3.8, 5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(20,10,40,.25)'; ctx.fillRect(-14, -12, 28, 6);
    ctx.restore();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-4, -4, 3.1, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(3.5, 4.5, 1.6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2a1c3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14 * s, -3); ctx.quadraticCurveTo(0, -15, 14 * s, -6); ctx.lineTo(18 * s, -9); ctx.stroke();
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(60,30,60,.6)'; ctx.beginPath(); ctx.moveTo(-9, 10); ctx.quadraticCurveTo(0, 12.5, 9, 10); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = hairDark; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ex - 12, 91 + (s < 0 ? 1 : -1) * s); ctx.quadraticCurveTo(ex, 86, ex + 12, 91 - (s < 0 ? 1 : -1) * s); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(150,90,90,.6)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(100, 130); ctx.lineTo(98.5, 135); ctx.stroke();
  ctx.strokeStyle = '#b0566a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(92, 147); ctx.quadraticCurveTo(100, 152, 108, 147); ctx.stroke();
  // front hair (bangs)
  ctx.save(); if (seed % 2) { ctx.translate(200, 0); ctx.scale(-1, 1); }
  ctx.fillStyle = hg; ctx.strokeStyle = hairDark; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(40, 104); ctx.bezierCurveTo(28, 24, 172, 24, 160, 104);
  ctx.quadraticCurveTo(154, 120, 147, 132); ctx.quadraticCurveTo(144, 98, 130, 78); ctx.quadraticCurveTo(126, 96, 116, 106);
  ctx.quadraticCurveTo(113, 86, 100, 74); ctx.quadraticCurveTo(95, 96, 83, 108); ctx.quadraticCurveTo(81, 88, 70, 78);
  ctx.quadraticCurveTo(62, 102, 53, 132); ctx.quadraticCurveTo(46, 120, 40, 104); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (ch.style === 'long' || ch.style === 'twin') { for (const x of [0, 1]) { ctx.save(); if (x) { ctx.translate(200, 0); ctx.scale(-1, 1); } ctx.beginPath(); ctx.moveTo(42, 100); ctx.quadraticCurveTo(30, 150, 46, 204); ctx.quadraticCurveTo(54, 160, 55, 118); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } }
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(66, 54); ctx.quadraticCurveTo(100, 38, 134, 54); ctx.stroke();
  ctx.restore();
  // star hairpin
  ctx.fillStyle = ch.acc; ctx.strokeStyle = '#fff'; ctx.lineWidth = .8; ctx.save(); ctx.translate(146, 70); ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 3 : 8; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  // soft light
  g = ctx.createLinearGradient(0, 0, 200, 240); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,30,120,.25)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 200, 240);
  ctx.restore();
}

/* ================= STATS AND BUILDING ================= */
const stars = r => '<span class="st' + r + '">' + '★'.repeat(r) + '</span>';
const lvlCost = L => 10 + 10 * L, wCost = L => 8 + 8 * L, talCost = L => 2 * L;
function charStats(id) {
  const c = CHARS[id], s = S.chars[id], base = RAR[c.rar];
  let hp = base.hp * (1 + .08 * (s.lvl - 1)), atk = base.atk * (1 + .07 * (s.lvl - 1));
  const b = { atkP: 0, crit: .1, skillP: 0, burstP: 0, hpP: 0 };
  if (s.weapon && S.weapons[s.weapon]) {
    const w = WEAPONS[s.weapon], ws = S.weapons[s.weapon], rk = 1 + .1 * (ws.rank - 1);
    atk += w.atk * (1 + .06 * (ws.lvl - 1));
    for (const k in w.b) b[k] += w.b[k] * rk;
  }
  const awk = 1 + .08 * s.awk;
  const out = { hp: Math.round(hp * (1 + b.hpP)), atk: Math.round(atk * (1 + b.atkP)), crit: b.crit, skillP: b.skillP, burstP: b.burstP, awk };
  out.power = Math.round(out.atk * (1 + out.crit * .6) * awk * (1 + (s.tal[0] + s.tal[1] + s.tal[2] - 3) * .03) * 3 + out.hp / 4);
  return out;
}
function addChar(id) {
  if (S.chars[id]) return false;
  S.chars[id] = { lvl: 1, awk: 0, tal: [1, 1, 1], weapon: null };
  autoEquip(id); G.hp[id] = charStats(id).hp; G.en[id] = 0;
  if (S.team.length < 3) S.team.push(id);
  return true;
}
function weaponOwner(wid) { for (const id in S.chars) if (S.chars[id].weapon === wid) return id; return null; }
function autoEquip(id) {
  let best = null;
  for (const wid in S.weapons) { if (weaponOwner(wid)) continue; if (!best || WEAPONS[wid].atk > WEAPONS[best].atk) best = wid; }
  if (best) S.chars[id].weapon = best;
}
function grant(id) { // from a pull
  if (CHARS[id]) {
    if (addChar(id)) return 'NEW';
    const s = S.chars[id]; if (s.awk < 6) { s.awk++; return 'Awakening +1'; }
    S.gems += 320; return '+320 gems';
  }
  if (!S.weapons[id]) { S.weapons[id] = { lvl: 1, rank: 1 }; for (const t of S.team) if (!S.chars[t].weapon) { S.chars[t].weapon = id; break; } return 'NEW'; }
  const w = S.weapons[id]; if (w.rank < 5) { w.rank++; return 'Rank ' + w.rank; }
  S.ore += 200; return '+200 ore';
}
function pullOnce(bk) {
  const b = BANNERS[bk], p = S.pity[bk]; p.n++; p.n4++; S.pulls++;
  let rate = .015 + Math.max(0, p.n - 60) * .06; if (p.n >= HARD_PITY) rate = 1;
  let id, rar, lost = false;
  if (Math.random() < rate) {
    const six = Math.random() < .2, win = p.guar || Math.random() < .5; rar = six ? 6 : 5; p.n = 0;
    if (win) { id = six ? b.f6 : b.f5; p.guar = false; } else { id = pick(six ? b.s6 : b.s5); p.guar = true; lost = true; }
  } else if (p.n4 >= 10 || Math.random() < .1) { p.n4 = 0; id = pick(b.r4); rar = 4; }
  else { id = pick(b.r3); rar = 3; }
  const note = grant(id); S.hist.unshift({ id, rar, bk }); if (S.hist.length > 40) S.hist.length = 40;
  return { id, rar, note, lost };
}

/* ================= GAME STATE ================= */
const G = { state: 'title', t: 0, p: null, enemies: [], projs: [], fx: [], texts: [], teles: [], hp: {}, en: {}, cam: { x: 0, y: 0 }, region: '', boss: null, shake: 0, nearNpc: null };
const IN = { keys: {}, sx: 0, sy: 0, atk: false, skill: false, burst: false, dash: false };
const actId = () => S.team[S.active];
const paused = () => !$('#panel').classList.contains('hidden') || !$('#dialog').classList.contains('hidden') || !$('#pullFx').classList.contains('hidden');

function startGame() {
  G.state = 'play'; G.t = 0; G.enemies = []; G.projs = []; G.fx = []; G.texts = []; G.teles = []; G.boss = null;
  for (const sp of SPAWNS) { sp.e = null; sp.respawn = 0; }
  for (const id in S.chars) { G.hp[id] = charStats(id).hp; G.en[id] = 0; }
  G.p = { x: S.pos.x, y: S.pos.y, face: 0, moveA: 0, walk: 0, atkCd: 0, skillCd: 0, dashCd: 0, dashT: 0, dvx: 0, dvy: 0, inv: 0, swing: 0, lastHit: -99, swapCd: 0 };
  $('#title').classList.add('hidden'); $('#select').classList.add('hidden'); $('#hud').classList.remove('hidden');
  buildParty(); syncAbs(); updateHUD(true);
}
function toast(msg, big) {
  const d = document.createElement('div'); d.className = 'toast' + (big ? ' big' : ''); d.textContent = msg; $('#toasts').appendChild(d);
  while ($('#toasts').children.length > 4) $('#toasts').firstChild.remove();
  setTimeout(() => d.remove(), 3200);
}
function floatText(x, y, txt, col, big) { G.texts.push({ x: x + rnd(-10, 10), y, txt, col, t: 0, big }); if (G.texts.length > 60) G.texts.shift(); }
function ring(x, y, r, col, dur) { G.fx.push({ k: 'ring', x, y, r, col, t: 0, dur: dur || .4 }); }
function sparks(x, y, col, n) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(40, 220); G.fx.push({ k: 'sp', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col, t: 0, dur: rnd(.3, .7) }); } }
function flash(col) { const f = $('#flash'); f.style.transition = 'none'; f.style.background = col || '#fff'; f.style.opacity = .7; void f.offsetWidth; f.style.transition = 'opacity .6s'; f.style.opacity = 0; }

/* ---------- quests ---------- */
function reward(q) { S.gems += q.gems || 0; S.lumen += q.lumen || 0; }
function qEvent(type, arg, amt) {
  const step = (q, st) => { if (q.type !== type) return false; if (q.arg && q.arg !== arg) return false; if (ABS[type]) st.prog = Math.max(st.prog, amt || 0); else st.prog += amt || 1; return st.prog >= q.n; };
  for (const q of SIDE) {
    const st = S.q.side[q.id] || (S.q.side[q.id] = { prog: 0, done: false }); if (st.done) continue;
    if (step(q, st)) { st.done = true; reward(q); toast('Side quest done: ' + q.t + '  +' + q.gems + ' gems', true); SFX.quest(); }
  }
  const mq = MAIN[S.q.main];
  if (mq) { const st = { prog: S.q.prog }; const done = step(mq, st); S.q.prog = st.prog; if (done) completeMain(); }
}
function syncAbs() {
  let ml = 0, mw = 0; for (const id in S.chars) ml = Math.max(ml, S.chars[id].lvl); for (const id in S.weapons) mw = Math.max(mw, S.weapons[id].lvl);
  qEvent('level', null, ml); qEvent('wlevel', null, mw); qEvent('own', null, Object.keys(S.chars).length);
}
function completeMain() {
  const q = MAIN[S.q.main]; reward(q); S.q.main++; S.q.prog = 0;
  toast('Story quest complete: ' + q.t + '  +' + q.gems + ' gems', true); SFX.quest();
  if (q.twin) {
    const other = S.main === 'solenne' ? 'veyr' : 'solenne';
    if (addChar(other)) { buildParty(); setTimeout(() => showDialog([{ pid: other, text: 'There you are! Did you really think I would let you save the world alone?' }, { pid: other, text: 'I am coming with you. Tap my picture to switch to me in a fight.' }]), 600); }
  }
  if (q.win && !S.won) { S.won = true; setTimeout(victory, 1500); }
  save(); syncAbs(); updateHUD(true);
}
function victory() {
  flash('#ffe9a8');
  showDialog([
    { pid: 'ophira', text: 'So that is what a living light looks like. I had forgotten.' },
    { pid: 'ophira', text: 'Take it back, then. All of it. And do not let it fade.' },
    { pid: S.main, text: 'The glimmer is returning to Paki. We did it.' }
  ], () => { openPanel('win'); });
}
function questTarget() {
  const q = MAIN[S.q.main]; if (!q) return null;
  if (q.type === 'talk') return NPCS[q.arg];
  if (q.type === 'boss') return BOSSES.find(b => b.id === q.arg);
  if (q.type === 'kill') {
    let best = null, bd = 1e9;
    for (const e of G.enemies) { if (e.kind === 'boss' || (q.arg && e.region !== q.arg)) continue; const d = Math.hypot(e.x - G.p.x, e.y - G.p.y); if (d < bd) { bd = d; best = e; } }
    return best || (q.arg ? REGIONS.find(r => r.id === q.arg) : null);
  }
  return null;
}

/* ---------- dialog ---------- */
let DLG = null;
function showDialog(lines, onDone) {
  if (DLG) { DLG.lines = DLG.lines.concat(lines); const prev = DLG.onDone; DLG.onDone = () => { if (prev) prev(); if (onDone) onDone(); }; return; }
  DLG = { lines, i: 0, onDone }; $('#dialog').classList.remove('hidden'); renderDialog();
}
function renderDialog() {
  const l = DLG.lines[DLG.i], who = (CHARS[l.pid] || NPCP[l.pid]);
  $('#dlgP').src = portrait(l.pid); $('#dlgWho').textContent = who.n; $('#dlgText').textContent = l.text;
}
function nextDialog() {
  if (!DLG) return; SFX.tap(); DLG.i++;
  if (DLG.i >= DLG.lines.length) { const cb = DLG.onDone; DLG = null; $('#dialog').classList.add('hidden'); if (cb) cb(); } else renderDialog();
}
function talkTo(id) {
  const npc = NPCS[id], mq = MAIN[S.q.main], isQ = mq && mq.type === 'talk' && mq.arg === id;
  const lines = (isQ ? mq.lines : npc.idle).map(text => ({ pid: id, text }));
  showDialog(lines, () => { if (isQ) qEvent('talk', id); });
}

/* ---------- enemies ---------- */
function spawnEnemy(sp) {
  const L = sp.lvl, base = 150 * (1 + .4 * (L - 1)), atk = 25 * (1 + .15 * (L - 1));
  const K = { gloom: { hp: 1, atk: 1, r: 16, spd: 95 }, wisp: { hp: .7, atk: .8, r: 13, spd: 75 }, brute: { hp: 5, atk: 1.5, r: 28, spd: 70 }, boss: { hp: 22, atk: 1.8, r: sp.beast ? 44 : 30, spd: 105 } }[sp.kind];
  const e = { sp, kind: sp.kind, lvl: L, x: sp.x, y: sp.y, hp: base * K.hp, max: base * K.hp, atk: atk * K.atk, r: K.r, spd: K.spd, cd: rnd(.6, 1.6), mcd: 1, wind: 0, dash: 0, aggro: false, flash: 0, ph: rnd(0, 6), weak: sp.weak, region: sp.region, boss: sp.boss, dead: false };
  sp.e = e; G.enemies.push(e); return e;
}
function addTele(x, y, r, dur, dmg) { G.teles.push({ x, y, r, dur, dmg, t: 0 }); }
function moveE(e, a, spd, dt) { e.x = clamp(e.x + Math.cos(a) * spd * dt, 30, WORLD.w - 30); e.y = clamp(e.y + Math.sin(a) * spd * dt, 30, WORLD.h - 30); }
function updEnemy(e, dt) {
  const p = G.p, d = Math.hypot(p.x - e.x, p.y - e.y), hd = Math.hypot(e.x - e.sp.x, e.y - e.sp.y);
  e.flash -= dt; e.ph += dt;
  if (!e.aggro && d < (e.kind === 'boss' ? 400 : 290)) e.aggro = true;
  if (e.aggro && (d > 780 || hd > 950)) e.aggro = false;
  if (!e.aggro) {
    if (hd > 8) moveE(e, Math.atan2(e.sp.y - e.y, e.sp.x - e.x), e.spd * 1.6, dt);
    if (e.hp < e.max) e.hp = Math.min(e.max, e.hp + e.max * .25 * dt); e.wind = 0; e.dash = 0; return;
  }
  const a = Math.atan2(p.y - e.y, p.x - e.x); e.cd -= dt; e.face = a;
  if (e.kind === 'boss') return updBoss(e, dt, d, a);
  if (e.wind > 0) { e.wind -= dt; if (e.wind <= 0) { if (e.kind !== 'brute' && d < e.r + 48) hurtPlayer(e.atk); e.cd = rnd(1.1, 1.7); } return; }
  if (e.kind === 'wisp') {
    if (d > 250) moveE(e, a, e.spd, dt); else if (d < 150) moveE(e, a + Math.PI, e.spd, dt);
    if (e.cd <= 0 && d < 420) { G.projs.push({ x: e.x, y: e.y, vx: Math.cos(a) * 210, vy: Math.sin(a) * 210, life: 2.4, dmg: e.atk, foe: true, col: '#ff8fd0', r: 7 }); e.cd = rnd(1.9, 2.7); }
  } else if (d > e.r + 30) moveE(e, a, e.spd, dt);
  else if (e.cd <= 0) { if (e.kind === 'brute') { addTele(e.x, e.y, 95, .85, e.atk); e.wind = .85; } else e.wind = .45; }
}
function updBoss(e, dt, d, a) {
  const p = G.p, ph2 = e.hp < e.max * .5;
  if (e.dash > 0) { e.dash -= dt; moveE(e, e.da, 540, dt); if (!e.dashHit && Math.hypot(p.x - e.x, p.y - e.y) < e.r + 26) { hurtPlayer(e.atk * 1.2); e.dashHit = true; } return; }
  if (e.wind > 0) { e.wind -= dt; if (e.wind <= 0) { e.dash = .45; e.dashHit = false; } return; }
  if (d > e.r + 70) moveE(e, a, e.spd * (ph2 ? 1.25 : 1), dt);
  e.mcd -= dt; if (d < e.r + 50 && e.mcd <= 0) { addTele(e.x, e.y, e.r + 80, .65, e.atk * .8); e.mcd = 2.3; }
  if (e.cd <= 0) {
    const r = Math.random();
    if (r < .4) { addTele(p.x, p.y, 110, .95, e.atk); if (ph2) { addTele(p.x + rnd(-170, 170), p.y + rnd(-170, 170), 110, 1.25, e.atk); addTele(p.x + rnd(-170, 170), p.y + rnd(-170, 170), 110, 1.55, e.atk); } }
    else if (r < .72) { const n = ph2 ? 16 : 10, off = rnd(0, 1); for (let i = 0; i < n; i++) { const an = off + i / n * 6.283; G.projs.push({ x: e.x, y: e.y, vx: Math.cos(an) * 200, vy: Math.sin(an) * 200, life: 3, dmg: e.atk * .7, foe: true, col: EL[e.boss.weak === 'glimmer' ? 'umbra' : 'ember'].c, r: 8 }); } }
    else { e.wind = .7; e.da = a; }
    e.cd = ph2 ? rnd(1.3, 1.9) : rnd(2, 2.8);
  }
}
function hurtPlayer(dmg) {
  const p = G.p; if (p.inv > 0 || G.state !== 'play') return;
  const id = actId(); dmg = Math.round(dmg * rnd(.9, 1.1)); G.hp[id] -= dmg; p.lastHit = G.t; p.inv = .35; G.shake = .2;
  floatText(p.x, p.y - 50, '-' + dmg, '#ff7a8a'); SFX.hurt();
  if (G.hp[id] <= 0) {
    G.hp[id] = 0; const nxt = S.team.findIndex(t => G.hp[t] > 0);
    if (nxt >= 0) { S.active = nxt; p.inv = 1; toast(CHARS[id].n + ' is down! ' + CHARS[actId()].n + ' steps in.'); buildParty(); }
    else wipe();
  }
}
function wipe() {
  const w = WPS.find(w => w.id === S.lastWp) || WPS[0]; G.p.x = w.x; G.p.y = w.y + 50; G.p.inv = 2;
  for (const id in S.chars) { G.hp[id] = charStats(id).hp; }
  for (const e of G.enemies) { e.aggro = false; } G.projs = []; G.teles = [];
  flash('#b9a4ff'); toast('Your team fell and woke up at the beacon. Nothing was lost. Level up and try again!', true); buildParty();
}
function hitEnemy(e, mult, kind) {
  if (e.dead) return; const id = actId(), st = charStats(id), sc = S.chars[id], ti = kind === 'atk' ? 0 : kind === 'skill' ? 1 : 2;
  let d = st.atk * mult * (1 + .08 * (sc.tal[ti] - 1)) * st.awk;
  if (kind === 'skill') d *= 1 + st.skillP; if (kind === 'burst') d *= 1 + st.burstP;
  const weak = e.weak && e.weak === CHARS[id].el; if (weak) d *= 1.25;
  const crit = Math.random() < st.crit; if (crit) d *= 1.6;
  d = Math.max(1, Math.round(d * rnd(.95, 1.05))); e.hp -= d; e.aggro = true; e.flash = .1;
  floatText(e.x, e.y - e.r - 10, d + (crit ? '!' : ''), crit ? '#ffe9a8' : (weak ? '#b6ffe0' : '#ffffff'), crit);
  if (crit) SFX.crit(); else SFX.hit();
  if (kind === 'atk') G.en[id] = Math.min(100, G.en[id] + 5);
  sparks(e.x, e.y, EL[CHARS[id].el].c, 3);
  if (e.hp <= 0) killEnemy(e);
}
function killEnemy(e) {
  e.dead = true; e.sp.e = null; e.sp.respawn = G.t + (e.kind === 'boss' ? 45 : 25);
  const L = e.lvl; let gems = 15, lum = 15 + 5 * L, ore = 8 + 3 * L, sh = 0;
  if (e.kind === 'brute') { gems = 60; lum *= 3; ore *= 3; sh = 1; }
  if (e.kind === 'boss') {
    const first = !S.bossKills[e.boss.id]; S.bossKills[e.boss.id] = (S.bossKills[e.boss.id] || 0) + 1;
    gems = first ? 800 : 400; lum *= 12; ore *= 12; sh = 6; flash('#fff'); SFX.burst();
    toast(e.boss.n + ' defeated!  +' + gems + ' gems', true); G.boss = null;
  }
  S.gems += gems; S.lumen += lum; S.ore += ore; S.shards += sh; S.kills++;
  floatText(e.x, e.y - 30, '+' + gems + ' gems', '#8fe6ff', true); SFX.coin();
  sparks(e.x, e.y, '#c9b6ff', 14); ring(e.x, e.y, e.r * 3, '#c9b6ff', .5);
  if (e.kind === 'boss') qEvent('boss', e.boss.id); else qEvent('kill', e.region);
  save();
}

/* ---------- player actions ---------- */
function nearestEnemy(range) { let b = null, bd = range; for (const e of G.enemies) { const d = Math.hypot(e.x - G.p.x, e.y - G.p.y) - e.r; if (d < bd) { bd = d; b = e; } } return b; }
function doAttack() {
  const p = G.p, c = CHARS[actId()], col = EL[c.el].c; p.swing = .16;
  if (c.rng) {
    p.atkCd = .36; G.projs.push({ x: p.x + Math.cos(p.face) * 18, y: p.y - 18 + Math.sin(p.face) * 18, vx: Math.cos(p.face) * 640, vy: Math.sin(p.face) * 640, life: .75, mult: .9, foe: false, col, r: 6 });
    tone(rnd(700, 820), .06, 'sine', .04);
  } else {
    p.atkCd = .3; let any = false;
    for (const e of G.enemies) {
      const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy); if (d > 88 + e.r) continue;
      let da = Math.atan2(dy, dx) - p.face; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < 1.35 || d < e.r + 20) { hitEnemy(e, 1, 'atk'); any = true; }
    }
    if (!any) tone(rnd(380, 440), .05, 'sine', .03);
  }
}
function doSkill() {
  const p = G.p; if (p.skillCd > 0) return; const id = actId(), c = CHARS[id], col = EL[c.el].c; p.skillCd = 6;
  let cx = p.x, cy = p.y, r = 155, mult = 2.8;
  if (c.rng) { const t = nearestEnemy(430); r = 135; mult = 3; if (t) { cx = t.x; cy = t.y; } else { cx = p.x + Math.cos(p.face) * 190; cy = p.y + Math.sin(p.face) * 190; } }
  ring(cx, cy, r, col, .45); ring(cx, cy, r * .6, EL[c.el].c2, .35); sparks(cx, cy, col, 16); SFX.skill(); G.shake = .12;
  for (const e of G.enemies.slice()) if (Math.hypot(e.x - cx, e.y - cy) < r + e.r) hitEnemy(e, mult, 'skill');
  G.en[id] = Math.min(100, G.en[id] + 18); floatText(p.x, p.y - 64, c.skill, col);
}
function doBurst() {
  const p = G.p, id = actId(); if (G.en[id] < 100) return; const c = CHARS[id], col = EL[c.el].c; G.en[id] = 0;
  flash(col); SFX.burst(); G.shake = .35; p.inv = Math.max(p.inv, .8);
  for (let i = 0; i < 3; i++) ring(p.x, p.y, 300 - i * 80, i % 2 ? EL[c.el].c2 : col, .6 + i * .12); sparks(p.x, p.y, col, 40);
  for (const e of G.enemies.slice()) if (Math.hypot(e.x - p.x, e.y - p.y) < 300 + e.r) hitEnemy(e, 7, 'burst');
  for (const t of S.team) if (G.hp[t] > 0) G.hp[t] = Math.min(charStats(t).hp, G.hp[t] + charStats(t).hp * .15);
  floatText(p.x, p.y - 70, c.burst + '!', '#ffe9a8', true);
}
function doDash() {
  const p = G.p; if (p.dashCd > 0) return; let mx = IN.mx || 0, my = IN.my || 0; const a = Math.hypot(mx, my) > .15 ? Math.atan2(my, mx) : p.face;
  p.dashT = .17; p.dashCd = .8; p.dvx = Math.cos(a) * 720; p.dvy = Math.sin(a) * 720; p.inv = Math.max(p.inv, .38); SFX.dash();
}
function swapTo(i) {
  if (i === S.active || i >= S.team.length || G.p.swapCd > 0) return; if (G.hp[S.team[i]] <= 0) { toast('That character is resting. Touch a beacon to heal.'); return; }
  S.active = i; G.p.swapCd = .6; ring(G.p.x, G.p.y, 60, EL[CHARS[actId()].el].c, .3); SFX.tap(); buildParty(); updateHUD(true);
}

/* ---------- main update ---------- */
function update(dt) {
  G.t += dt; const p = G.p;
  p.atkCd -= dt; p.skillCd -= dt; p.dashCd -= dt; p.inv -= dt; p.swing -= dt; p.swapCd -= dt; if (G.shake > 0) G.shake -= dt;
  let mx = IN.sx, my = IN.sy; const k = IN.keys;
  if (k.a || k.arrowleft) mx -= 1; if (k.d || k.arrowright) mx += 1; if (k.w || k.arrowup) my -= 1; if (k.s || k.arrowdown) my += 1;
  const mag = Math.hypot(mx, my); if (mag > 1) { mx /= mag; my /= mag; } IN.mx = mx; IN.my = my;
  if (p.dashT > 0) { p.dashT -= dt; p.x += p.dvx * dt; p.y += p.dvy * dt; if (Math.random() < .6) G.fx.push({ k: 'sp', x: p.x, y: p.y - 16, vx: 0, vy: 0, col: EL[CHARS[actId()].el].c, t: 0, dur: .3 }); }
  else if (mag > .12) { p.x += mx * 225 * dt; p.y += my * 225 * dt; p.moveA = Math.atan2(my, mx); p.walk += dt * 13; p.moving = true; } else p.moving = false;
  p.x = clamp(p.x, 30, WORLD.w - 30); p.y = clamp(p.y, 40, WORLD.h - 30);
  const c = CHARS[actId()], tgt = nearestEnemy(c.rng ? 430 : 210);
  if (tgt) p.face = Math.atan2(tgt.y - p.y, tgt.x - p.x); else if (p.moving) p.face = p.moveA;
  if ((IN.atk || k.j || k[' ']) && p.atkCd <= 0) doAttack();
  if (IN.skill) { IN.skill = false; doSkill(); } if (IN.burst) { IN.burst = false; doBurst(); } if (IN.dash) { IN.dash = false; doDash(); }
  // spawns
  for (const sp of SPAWNS) if (!sp.e && G.t >= sp.respawn && (sp.respawn === 0 || Math.hypot(sp.x - p.x, sp.y - p.y) > 520)) spawnEnemy(sp);
  // enemies
  let boss = null;
  for (const e of G.enemies) { if (Math.abs(e.x - p.x) < 1500 && Math.abs(e.y - p.y) < 1200) updEnemy(e, dt); if (e.kind === 'boss' && e.aggro && !e.dead) boss = e; }
  G.boss = boss; G.enemies = G.enemies.filter(e => !e.dead);
  // boss intros
  for (const b of BOSSES) if (!S.seen['b_' + b.id] && Math.hypot(b.x - p.x, b.y - p.y) < 430) { S.seen['b_' + b.id] = 1; const sp = b.speaker || b.id; showDialog(b.intro.map(text => ({ pid: sp, text }))); toast('Boss: ' + b.n + ' (Lv ' + b.lvl + ') - weak to ' + EL[b.weak].n, true); }
  // projectiles
  for (const o of G.projs) {
    o.x += o.vx * dt; o.y += o.vy * dt; o.life -= dt;
    if (o.foe) { if (Math.hypot(o.x - p.x, o.y - (p.y - 14)) < o.r + 14) { hurtPlayer(o.dmg); o.life = 0; } }
    else for (const e of G.enemies) if (Math.hypot(o.x - e.x, o.y - (e.y - 8)) < e.r + o.r + 6) { hitEnemy(e, o.mult, 'atk'); o.life = 0; break; }
  }
  G.projs = G.projs.filter(o => o.life > 0);
  // telegraphed attacks
  for (const t of G.teles) { t.t += dt; if (t.t >= t.dur) { t.done = true; ring(t.x, t.y, t.r, '#ff7a9a', .3); if (Math.hypot(p.x - t.x, p.y - t.y) < t.r) hurtPlayer(t.dmg); } }
  G.teles = G.teles.filter(t => !t.done);
  for (const f of G.fx) { f.t += dt; if (f.k === 'sp') { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= .92; f.vy *= .92; } } G.fx = G.fx.filter(f => f.t < f.dur);
  for (const t of G.texts) { t.t += dt; t.y -= 34 * dt; } G.texts = G.texts.filter(t => t.t < 1);
  // regen out of combat
  if (G.t - p.lastHit > 5) for (const id of S.team) { if (G.hp[id] > 0) { const m = charStats(id).hp; if (G.hp[id] < m) G.hp[id] = Math.min(m, G.hp[id] + m * .03 * dt); } }
  // beacons
  for (const w of WPS) if (Math.hypot(w.x - p.x, w.y - p.y) < 52) {
    if (!S.wps[w.id]) { S.wps[w.id] = 1; toast(w.n + ' unlocked! You can fast travel here from the Map.', true); SFX.quest(); save(); }
    S.lastWp = w.id; let healed = false; for (const id of S.team) { const m = charStats(id).hp; if (G.hp[id] < m) { G.hp[id] = m; healed = true; } }
    if (healed) { ring(w.x, w.y, 90, '#b6ffe0', .6); SFX.level(); buildParty(); }
  }
  // chests
  CHESTS.forEach((ch, i) => {
    if (S.chests[i] || Math.hypot(ch.x - p.x, ch.y - p.y) > 42) return; S.chests[i] = 1;
    const L = REGIONS.find(r => r.id === ch.region).lv[1], gems = i % 3 === 0 ? 160 : 80; S.gems += gems; S.lumen += 100 + L * 20; S.ore += 60 + L * 10; S.shards += 2;
    floatText(ch.x, ch.y - 30, '+' + gems + ' gems', '#8fe6ff', true); sparks(ch.x, ch.y, '#ffe9a8', 20); SFX.coin(); toast('Chest opened: +' + gems + ' gems, lumen, ore and 2 shards'); qEvent('chest'); save();
  });
  // people to talk to
  G.nearNpc = null; for (const id in NPCS) if (Math.hypot(NPCS[id].x - p.x, NPCS[id].y - p.y) < 85) G.nearNpc = id;
  // region name
  const rg = regionAt(p.x, p.y); if (rg.id !== G.region) { G.region = rg.id; toast(rg.n + '  (enemies Lv ' + rg.lv[0] + '-' + rg.lv[1] + ')'); }
  S.pos.x = Math.round(p.x); S.pos.y = Math.round(p.y);
}

/* ================= DRAWING ================= */
const cv = $('#game'), ctx = cv.getContext('2d'); let VW = 800, VH = 600, Z = 1, DPR = 1;
function resize() { DPR = Math.min(2, window.devicePixelRatio || 1); VW = window.innerWidth; VH = window.innerHeight; cv.width = Math.round(VW * DPR); cv.height = Math.round(VH * DPR); Z = clamp(Math.min(VW, VH) / 560, .72, 1.3); }
window.addEventListener('resize', resize); resize();
/* soft blended ground, drawn once at low resolution */
const GROUND = document.createElement('canvas');
(function () {
  const sc = 8, w = WORLD.w / sc, h = WORLD.h / sc; GROUND.width = w; GROUND.height = h; const g = GROUND.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const wx = x * sc, wy = y * sc; let r = 0, gg = 0, b = 0, ws = 0;
    for (const R of REGIONS) { const dd = (wx - R.x) * (wx - R.x) + (wy - R.y) * (wy - R.y) + 9000; const wt = 1 / (dd * dd); r += R.col[0] * wt; gg += R.col[1] * wt; b += R.col[2] * wt; ws += wt; }
    const n = 1 + .07 * Math.sin(wx * .012 + Math.sin(wy * .009) * 2) + .05 * Math.sin(wy * .017 + wx * .005);
    const i = (y * w + x) * 4; d[i] = r / ws * n * .82; d[i + 1] = gg / ws * n * .82; d[i + 2] = b / ws * n * .9; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
})();
const MOTES = []; for (let i = 0; i < 46; i++) MOTES.push({ x: Math.random(), y: Math.random(), s: rnd(.6, 2.2), v: rnd(.008, .03), ph: rnd(0, 6) });
const DCOL = { meadow: ['#8ff0c8', '#ffb7e6', '#fff3b0'], shore: ['#9fe9ff', '#d7c4ff', '#ffffff'], ember: ['#ff9a8a', '#ffd08a', '#ff7ab0'], umbral: ['#a890ff', '#6fe3ff', '#ff8fd0'] };
function drawDeco(d) {
  const cols = DCOL[d.region], col = cols[Math.floor(d.hue * 3)], s = d.s; ctx.save(); ctx.translate(d.x, d.y); ctx.scale(s, s);
  if (d.kind === 'tree') {
    ctx.fillStyle = 'rgba(10,5,40,.22)'; ctx.beginPath(); ctx.ellipse(0, 2, 20, 7, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#4a3a6a'; ctx.fillRect(-3, -26, 6, 28);
    const g = ctx.createRadialGradient(-6, -48, 3, 0, -40, 30); g.addColorStop(0, '#ffffff'); g.addColorStop(.3, col); g.addColorStop(1, shade(col, -.45));
    ctx.fillStyle = g; ctx.globalAlpha = .93; ctx.beginPath(); ctx.arc(0, -42, 24, 0, 7); ctx.arc(-16, -30, 15, 0, 7); ctx.arc(16, -30, 15, 0, 7); ctx.fill();
  } else if (d.kind === 'crystal') {
    ctx.fillStyle = 'rgba(10,5,40,.2)'; ctx.beginPath(); ctx.ellipse(0, 2, 13, 4, 0, 0, 7); ctx.fill();
    const g = ctx.createLinearGradient(-8, -34, 8, 0); g.addColorStop(0, '#fff'); g.addColorStop(.5, col); g.addColorStop(1, shade(col, -.5));
    ctx.fillStyle = g; ctx.globalAlpha = .88; ctx.beginPath(); ctx.moveTo(0, -36); ctx.lineTo(9, -12); ctx.lineTo(5, 2); ctx.lineTo(-6, 2); ctx.lineTo(-9, -14); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(12, -18); ctx.lineTo(17, -4); ctx.lineTo(13, 2); ctx.lineTo(8, 2); ctx.closePath(); ctx.fill();
  } else {
    ctx.globalAlpha = .55 + .35 * Math.sin(G.t * 2 + d.hue * 20); ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.arc(0, -6, 3.2, 0, 7); ctx.arc(9, -2, 2.2, 0, 7); ctx.arc(-8, -1, 2.4, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function drawFigure(x, y, o) {
  const s = o.scale || 1, bob = o.moving ? Math.sin(o.walk) * 1.6 : Math.sin(G.t * 2.4 + x) * .7, sw = o.moving ? Math.sin(o.walk) * 4 : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(10,5,40,.3)'; ctx.beginPath(); ctx.ellipse(0, 2, 14, 5, 0, 0, 7); ctx.fill();
  if (o.aura) { const g = ctx.createRadialGradient(0, -20, 4, 0, -20, 44); g.addColorStop(0, o.aura); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = .45 + .15 * Math.sin(G.t * 4); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -20, 44, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  if (o.long) { ctx.fillStyle = o.hair2; ctx.beginPath(); ctx.ellipse(0, -24 + bob, 9.5, 15, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#2a2350'; ctx.lineWidth = 4.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-4, -9); ctx.lineTo(-4 + sw, 0); ctx.moveTo(4, -9); ctx.lineTo(4 - sw, 0); ctx.stroke();
  const g = ctx.createLinearGradient(0, -30, 0, -6); g.addColorStop(0, o.fit); g.addColorStop(1, shade(o.fit, -.3));
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-8, -29 + bob); ctx.lineTo(8, -29 + bob); ctx.lineTo(12, -7); ctx.quadraticCurveTo(0, -3, -12, -7); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = o.acc; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, -28 + bob); ctx.lineTo(0, -6); ctx.stroke();
  ctx.fillStyle = o.skin; ctx.beginPath(); ctx.arc(0, -37 + bob, 8.6, 0, 7); ctx.fill();
  const up = Math.sin(o.face) < -.55, dx = Math.cos(o.face) * 2.6;
  ctx.fillStyle = o.hair; ctx.beginPath(); ctx.arc(0, -38.5 + bob, 9.4, Math.PI * (up ? .0 : .98), Math.PI * (up ? 2 : 2.02)); ctx.fill();
  if (!up) { ctx.beginPath(); ctx.moveTo(-9.4, -39 + bob); ctx.quadraticCurveTo(-6 + dx, -33 + bob, -2 + dx, -38 + bob); ctx.quadraticCurveTo(2 + dx, -33 + bob, 9.4, -39 + bob); ctx.fill();
    ctx.fillStyle = '#2a1c3a'; ctx.beginPath(); ctx.arc(-3 + dx, -35.5 + bob, 1.3, 0, 7); ctx.arc(3 + dx, -35.5 + bob, 1.3, 0, 7); ctx.fill(); }
  if (o.crown) { ctx.fillStyle = o.acc; ctx.beginPath(); ctx.moveTo(-7, -46 + bob); ctx.lineTo(-5, -53 + bob); ctx.lineTo(-2, -47 + bob); ctx.lineTo(0, -55 + bob); ctx.lineTo(2, -47 + bob); ctx.lineTo(5, -53 + bob); ctx.lineTo(7, -46 + bob); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function drawEnemy(e) {
  const tint = DCOL[e.region][0], wob = Math.sin(e.ph * 5) * 1.5, fl = e.flash > 0;
  ctx.save(); ctx.translate(e.x, e.y);
  if (e.wind > 0) { ctx.globalAlpha = .5 + .5 * Math.sin(G.t * 40); ctx.strokeStyle = '#ff7a9a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -e.r * .6, e.r + 10, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
  ctx.fillStyle = 'rgba(10,5,40,.3)'; ctx.beginPath(); ctx.ellipse(0, 3, e.r, e.r * .35, 0, 0, 7); ctx.fill();
  if (e.kind === 'boss' && !e.boss.beast) {
    ctx.restore(); const b = NPCP[e.boss.id]; drawFigure(e.x, e.y, { scale: 2.1, hair: fl ? '#fff' : b.hair, hair2: b.hair2, skin: b.skin, fit: fl ? '#fff' : b.fit, acc: b.acc, face: e.face || 0, walk: e.ph * 6, moving: true, long: true, aura: b.hair2, crown: true });
    ctx.save(); ctx.translate(e.x, e.y);
  } else if (e.kind === 'boss') {
    const dir = Math.cos(e.face || 0) < 0 ? -1 : 1; ctx.scale(dir, 1);
    const g = ctx.createRadialGradient(0, -34, 4, 0, -30, 60); g.addColorStop(0, fl ? '#fff' : '#3f8a7a'); g.addColorStop(1, fl ? '#fff' : '#152a3a');
    ctx.strokeStyle = '#152a3a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (const lx of [-26, -12, 14, 28]) { ctx.beginPath(); ctx.moveTo(lx, -24); ctx.lineTo(lx + Math.sin(e.ph * 6 + lx) * 4, 0); ctx.stroke(); }
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -34, 42, 22, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(44, -56, 15, 12, -.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(26, -40); ctx.lineTo(40, -62); ctx.lineTo(48, -44); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#b6ffe0'; ctx.lineWidth = 3; ctx.shadowColor = '#b6ffe0'; ctx.shadowBlur = 10; ctx.beginPath();
    for (const s of [-1, 1]) { ctx.moveTo(42, -66); ctx.lineTo(40 + s * 10, -88); ctx.lineTo(34 + s * 18, -100); ctx.moveTo(40 + s * 10, -88); ctx.lineTo(48 + s * 14, -98); }
    ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = '#ff7ad1'; ctx.beginPath(); ctx.arc(50, -58, 2.6, 0, 7); ctx.fill();
  } else if (e.kind === 'wisp') {
    const y = -22 + wob * 2, g = ctx.createRadialGradient(0, y, 1, 0, y, e.r + 6); g.addColorStop(0, '#fff'); g.addColorStop(.4, fl ? '#fff' : tint); g.addColorStop(1, 'rgba(60,30,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, y, e.r + 6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2a1c50'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, y, e.r + 2, 5, e.ph, 0, 7); ctx.stroke();
    ctx.fillStyle = '#2a1c50'; ctx.beginPath(); ctx.arc(-3, y, 1.8, 0, 7); ctx.arc(3, y, 1.8, 0, 7); ctx.fill();
  } else {
    const r = e.r, g = ctx.createRadialGradient(-r * .3, -r * 1.2, 2, 0, -r * .8, r * 1.3); g.addColorStop(0, fl ? '#fff' : shade(tint, -.35)); g.addColorStop(1, fl ? '#fff' : '#1c1440');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -r * .8, r + wob, r - wob * .6, 0, 0, 7); ctx.fill();
    if (e.kind === 'brute') { ctx.fillStyle = tint; ctx.beginPath(); ctx.moveTo(-r * .7, -r * 1.4); ctx.lineTo(-r * 1.1, -r * 2.2); ctx.lineTo(-r * .3, -r * 1.6); ctx.moveTo(r * .7, -r * 1.4); ctx.lineTo(r * 1.1, -r * 2.2); ctx.lineTo(r * .3, -r * 1.6); ctx.fill(); }
    ctx.fillStyle = '#fff'; ctx.shadowColor = '#ff8fd0'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.ellipse(-r * .35, -r * .9, r * .16, r * .22, 0, 0, 7); ctx.ellipse(r * .35, -r * .9, r * .16, r * .22, 0, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  }
  // level + hp
  if (e.kind !== 'boss') {
    const w = e.r * 2 + 10, y = -e.r * 2 - 22 - (e.kind === 'wisp' ? 10 : 0);
    ctx.fillStyle = 'rgba(10,6,30,.7)'; ctx.fillRect(-w / 2, y, w, 5); ctx.fillStyle = '#ff7a9a'; ctx.fillRect(-w / 2, y, w * clamp(e.hp / e.max, 0, 1), 5);
    ctx.fillStyle = '#fff'; ctx.font = '600 10px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Lv ' + e.lvl, 0, y - 3);
  }
  ctx.restore();
}
function label(x, y, txt, col) { ctx.font = '600 12px system-ui'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,12,50,.8)'; ctx.strokeText(txt, x, y); ctx.fillStyle = col || '#fff'; ctx.fillText(txt, x, y); }
function draw() {
  const p = G.p, vw = VW / Z, vh = VH / Z;
  G.cam.x = clamp(p.x - vw / 2, 0, Math.max(0, WORLD.w - vw)); G.cam.y = clamp(p.y - 20 - vh / 2, 0, Math.max(0, WORLD.h - vh));
  const cx = G.cam.x + (G.shake > 0 ? rnd(-4, 4) : 0), cy = G.cam.y + (G.shake > 0 ? rnd(-4, 4) : 0);
  ctx.setTransform(DPR * Z, 0, 0, DPR * Z, 0, 0); ctx.fillStyle = '#130e2b'; ctx.fillRect(0, 0, vw, vh);
  ctx.translate(-cx, -cy); ctx.imageSmoothingEnabled = true;
  ctx.drawImage(GROUND, 0, 0, WORLD.w, WORLD.h);
  const inView = (x, y, m) => x > cx - m && x < cx + vw + m && y > cy - m && y < cy + vh + m;
  // boss arenas
  for (const b of BOSSES) if (inView(b.x, b.y, 300)) { ctx.strokeStyle = 'rgba(255,233,168,.35)'; ctx.lineWidth = 3; ctx.setLineDash([10, 12]); ctx.beginPath(); ctx.arc(b.x, b.y, 250, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  for (const d of DECOS) if (d.kind === 'flower' && inView(d.x, d.y, 40)) drawDeco(d);
  // beacons
  for (const w of WPS) if (inView(w.x, w.y, 80)) {
    const on = S.wps[w.id], col = on ? '#b6ffe0' : '#9a8fc0'; ctx.save(); ctx.translate(w.x, w.y);
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 60); g.addColorStop(0, on ? 'rgba(182,255,224,.55)' : 'rgba(180,170,220,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 60, 0, 7); ctx.fill();
    ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 16; const fy = -46 + Math.sin(G.t * 2) * 4; ctx.beginPath(); ctx.moveTo(0, fy - 18); ctx.lineTo(10, fy); ctx.lineTo(0, fy + 18); ctx.lineTo(-10, fy); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = '#3a2f6a'; ctx.fillRect(-12, -8, 24, 10); ctx.restore(); label(w.x, w.y + 20, on ? 'Beacon' : 'Beacon (touch to unlock)', col);
  }
  // chests
  CHESTS.forEach((c, i) => { if (S.chests[i] || !inView(c.x, c.y, 40)) return; ctx.save(); ctx.translate(c.x, c.y); ctx.shadowColor = '#ffe9a8'; ctx.shadowBlur = 10 + Math.sin(G.t * 3 + i) * 6; ctx.fillStyle = '#7a4fd0'; ctx.fillRect(-13, -14, 26, 16); ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-13, -9, 26, 3); ctx.fillRect(-3, -11, 6, 7); ctx.restore(); });
  // everything that stands up, sorted by y
  const list = [];
  for (const d of DECOS) if (d.kind !== 'flower' && inView(d.x, d.y, 70)) list.push({ y: d.y, f: () => drawDeco(d) });
  for (const id in NPCS) { const n = NPCS[id]; if (inView(n.x, n.y, 80)) list.push({ y: n.y, f: () => { const c = NPCP[id]; drawFigure(n.x, n.y, { hair: c.hair, hair2: c.hair2, skin: c.skin, fit: c.fit, acc: c.acc, face: 1.57, long: c.style === 'long' }); label(n.x, n.y - 54, n.n, '#ffe9a8'); const q = MAIN[S.q.main]; if (q && q.type === 'talk' && q.arg === id) { ctx.fillStyle = '#ffe9a8'; ctx.font = '700 22px system-ui'; ctx.fillText('!', n.x, n.y - 70 + Math.sin(G.t * 4) * 3); } } }); }
  for (const e of G.enemies) if (inView(e.x, e.y, 140)) list.push({ y: e.y, f: () => drawEnemy(e) });
  const c = CHARS[actId()];
  list.push({ y: p.y, f: () => { if (p.inv > 0 && Math.floor(G.t * 20) % 2) ctx.globalAlpha = .55; drawFigure(p.x, p.y, { hair: c.hair, hair2: c.hair2, skin: c.skin, fit: c.fit, acc: c.acc, face: p.moving ? p.moveA : p.face, walk: p.walk, moving: p.moving, long: c.style === 'long' || c.style === 'twin' || c.style === 'pony' }); ctx.globalAlpha = 1; } });
  list.sort((a, b) => a.y - b.y); for (const o of list) o.f();
  // telegraphs
  for (const t of G.teles) { const k = t.t / t.dur; ctx.fillStyle = 'rgba(255,90,130,.16)'; ctx.strokeStyle = 'rgba(255,120,150,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,90,130,.3)'; ctx.beginPath(); ctx.arc(t.x, t.y, t.r * k, 0, 7); ctx.fill(); }
  // swing
  if (p.swing > 0 && !c.rng) { const k = 1 - p.swing / .16; ctx.strokeStyle = EL[c.el].c; ctx.globalAlpha = 1 - k; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.shadowColor = EL[c.el].c2; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(p.x, p.y - 18, 58, p.face - 1.2 + k * .9, p.face + .2 + k * 1.1); ctx.stroke(); ctx.shadowBlur = 0; ctx.globalAlpha = 1; }
  for (const o of G.projs) { ctx.fillStyle = o.col; ctx.shadowColor = o.col; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(o.x, o.y, o.r * .45, 0, 7); ctx.fill(); } ctx.shadowBlur = 0;
  for (const f of G.fx) { const k = f.t / f.dur; ctx.globalAlpha = 1 - k; if (f.k === 'ring') { ctx.strokeStyle = f.col; ctx.lineWidth = 6 * (1 - k) + 1; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.25 + .75 * k), 0, 7); ctx.stroke(); } else { ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(f.x, f.y, 3 * (1 - k) + 1, 0, 7); ctx.fill(); } } ctx.globalAlpha = 1;
  for (const t of G.texts) { ctx.globalAlpha = 1 - t.t * t.t; ctx.font = (t.big ? '800 19px' : '700 14px') + ' system-ui'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,12,50,.85)'; ctx.strokeText(t.txt, t.x, t.y); ctx.fillStyle = t.col; ctx.fillText(t.txt, t.x, t.y); } ctx.globalAlpha = 1;
  // screen-space glimmer and quest arrow
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  for (const m of MOTES) { m.y -= m.v * .016; if (m.y < -.02) { m.y = 1.02; m.x = Math.random(); } ctx.globalAlpha = .25 + .35 * Math.sin(G.t * 1.5 + m.ph); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(m.x * VW + Math.sin(G.t * .6 + m.ph) * 14, m.y * VH, m.s, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
  const v = ctx.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .35, VW / 2, VH / 2, Math.max(VW, VH) * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(30,14,80,.5)'); ctx.fillStyle = v; ctx.fillRect(0, 0, VW, VH);
  const qt = questTarget();
  if (qt) {
    const sx = (qt.x - G.cam.x) * Z, sy = (qt.y - G.cam.y) * Z, off = sx < 30 || sx > VW - 30 || sy < 30 || sy > VH - 30;
    if (off) {
      const a = Math.atan2(sy - VH / 2, sx - VW / 2), rr = Math.min(VW, VH) * .34, ax = VW / 2 + Math.cos(a) * rr, ay = VH / 2 + Math.sin(a) * rr;
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(a); ctx.fillStyle = '#ffe9a8'; ctx.shadowColor = '#ffe9a8'; ctx.shadowBlur = 12; ctx.globalAlpha = .7 + .3 * Math.sin(G.t * 5); ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-8, -10); ctx.lineTo(-3, 0); ctx.lineTo(-8, 10); ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.font = '600 11px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9a8'; ctx.fillText(Math.round(Math.hypot(qt.x - p.x, qt.y - p.y) / 10) + ' m', ax, ay + 26);
    }
  }
}

/* ================= HUD ================= */
let hudT = 0;
function buildParty() {
  $('#party').innerHTML = S.team.map((id, i) => '<button class="pm' + (i === S.active ? ' on' : '') + (G.hp[id] <= 0 ? ' dead' : '') + '" data-i="' + i + '" aria-label="Switch to ' + CHARS[id].n + '"><img src="' + portrait(id) + '" alt=""><em>' + (i + 1) + '</em><i></i></button>').join('');
  $('#party').style.display = S.team.length > 1 ? 'flex' : 'none';
}
function updateHUD(force) {
  if (!force && G.t - hudT < .1) return; hudT = G.t;
  const id = actId(), c = CHARS[id], st = charStats(id), hp = Math.max(0, G.hp[id]);
  if ($('#actP').dataset.id !== id) { $('#actP').src = portrait(id); $('#actP').dataset.id = id; }
  $('#actName').textContent = c.n + '  Lv ' + S.chars[id].lvl; $('#hpFill').style.width = (hp / st.hp * 100) + '%'; $('#hpTxt').textContent = Math.ceil(hp) + ' / ' + st.hp;
  $('#enFill').style.width = G.en[id] + '%'; $('#gems').textContent = '◆ ' + S.gems.toLocaleString('en-US');
  const q = MAIN[S.q.main];
  $('#tracker').innerHTML = q ? '<b>STORY: ' + q.t + '</b>' + q.d + (q.n > 1 ? ' (' + Math.min(S.q.prog, q.n) + '/' + q.n + ')' : '') : '<b>STORY COMPLETE</b>The light is back. Keep exploring, pulling and farming bosses!';
  $('#bSkill').classList.toggle('cd', G.p.skillCd > 0); $('#bSkill').textContent = G.p.skillCd > 0 ? Math.ceil(G.p.skillCd) : 'Skill';
  $('#bBurst').classList.toggle('ready', G.en[id] >= 100); $('#bBurst').classList.toggle('cd', G.en[id] < 100); $('#bDash').classList.toggle('cd', G.p.dashCd > 0);
  $('#btnTalk').classList.toggle('hidden', !G.nearNpc || paused()); if (G.nearNpc) $('#btnTalk').textContent = 'Talk to ' + NPCS[G.nearNpc].n;
  const bb = $('#bossBar'); bb.classList.toggle('hidden', !G.boss); if (G.boss) { $('#bossName').textContent = G.boss.boss.n + '  Lv ' + G.boss.lvl; $('#bossFill').style.width = clamp(G.boss.hp / G.boss.max * 100, 0, 100) + '%'; }
  document.querySelectorAll('#party .pm').forEach((b, i) => { const t = S.team[i]; if (!t) return; b.querySelector('i').style.width = clamp(G.hp[t] / charStats(t).hp * 100, 0, 100) + '%'; b.classList.toggle('dead', G.hp[t] <= 0); });
}

/* ================= PANELS ================= */
const UI = { panel: null, sel: null, pickW: false, banner: 'char' };
function openPanel(name) { if (DLG) return; UI.panel = name; if (name === 'team') { UI.sel = null; UI.pickW = false; } $('#panel').classList.remove('hidden'); renderPanel(); SFX.tap(); for (const k in IN.keys) IN.keys[k] = false; IN.atk = false; IN.sx = IN.sy = 0; }
function closePanel() { UI.panel = null; $('#panel').classList.add('hidden'); buildParty(); updateHUD(true); save(); }
function cardHTML(id, o) {
  o = o || {}; const isC = !!CHARS[id], d = isC ? CHARS[id] : WEAPONS[id];
  return '<button class="card r' + d.rar + '" ' + (o.attr || '') + (o.style ? ' style="' + o.style + '"' : '') + '>' + (isC ? '<img src="' + portrait(id) + '" alt="">' : '<div class="wicon">' + d.icon + '</div>') +
    (o.tg ? '<span class="tg">' + o.tg + '</span>' : '') + (o.tm ? '<span class="tm">' + o.tm + '</span>' : '') + '<div class="nm">' + d.n + '<br>' + stars(d.rar) + '</div></button>';
}
const resHTML = () => '<div class="res"><span>◆ ' + S.gems + ' gems</span><span>✦ ' + S.lumen + ' lumen</span><span>⬢ ' + S.ore + ' ore</span><span>❖ ' + S.shards + ' shards</span></div>';
function renderPanel() {
  const B = $('#panelBody'), T = $('#panelTitle'); let h = '';
  if (UI.panel === 'team') {
    if (!UI.sel) {
      T.textContent = 'Team'; h = resHTML() + '<p>Your fighting team is up to 3 characters. Tap a character to level them up, change weapons or add them to the team.</p><div class="grid">';
      Object.keys(S.chars).sort((a, b) => CHARS[b].rar - CHARS[a].rar || S.chars[b].lvl - S.chars[a].lvl).forEach(id => { h += cardHTML(id, { attr: 'data-a="sel" data-v="' + id + '"', tg: 'Lv ' + S.chars[id].lvl, tm: S.team.includes(id) ? 'Team' : '' }); });
      h += '</div><h3>Weapons you own</h3><div class="grid">';
      Object.keys(S.weapons).sort((a, b) => WEAPONS[b].rar - WEAPONS[a].rar).forEach(id => { const o = weaponOwner(id); h += cardHTML(id, { attr: 'disabled', tg: 'Lv ' + S.weapons[id].lvl + ' R' + S.weapons[id].rank, tm: o ? CHARS[o].n : '' }); });
      h += '</div>';
    } else if (UI.pickW) {
      T.textContent = 'Choose a weapon'; h = '<button class="btn small" data-a="backW">‹ Back</button><div class="grid" style="margin-top:10px">';
      Object.keys(S.weapons).sort((a, b) => WEAPONS[b].rar - WEAPONS[a].rar).forEach(id => { const o = weaponOwner(id); h += cardHTML(id, { attr: 'data-a="equip" data-v="' + id + '"', tg: 'Lv ' + S.weapons[id].lvl + ' R' + S.weapons[id].rank, tm: o ? CHARS[o].n : '' }); });
      h += '</div><p>If another character is holding the weapon, they will swap with you.</p>';
    } else {
      const id = UI.sel, c = CHARS[id], s = S.chars[id], st = charStats(id), inT = S.team.includes(id), w = s.weapon && WEAPONS[s.weapon], ws = s.weapon && S.weapons[s.weapon];
      T.textContent = c.n;
      h = '<div class="row" style="margin-bottom:10px"><button class="btn small" data-a="back">‹ All characters</button><button class="btn small ' + (inT ? '' : 'glow') + '" data-a="team">' + (inT ? 'Remove from team' : 'Add to team') + '</button></div>' + resHTML() +
        '<div class="detail"><img src="' + portrait(id) + '" class="card r' + c.rar + '" alt=""><div><div>' + stars(c.rar) + '  ' + EL[c.el].n + ' · ' + (c.rng ? 'Ranged' : 'Melee') + '</div><p><i>' + c.title + '</i>. ' + c.bio + '</p>' +
        '<div class="stat"><span>Power</span><b>' + st.power + '</b></div><div class="stat"><span>HP</span><b>' + st.hp + '</b></div><div class="stat"><span>Attack</span><b>' + st.atk + '</b></div><div class="stat"><span>Crit chance</span><b>' + Math.round(st.crit * 100) + '%</b></div></div></div>' +
        '<h3>Level</h3><div class="line"><div>Level ' + s.lvl + ' / ' + MAX_LVL + '<small>' + (s.lvl < MAX_LVL ? 'Next level: ' + lvlCost(s.lvl) + ' lumen' : 'Max level') + '</small></div><div class="row"><button class="btn small" data-a="lv" data-v="1"' + (s.lvl >= MAX_LVL || S.lumen < lvlCost(s.lvl) ? ' disabled' : '') + '>+1</button><button class="btn small" data-a="lv" data-v="5"' + (s.lvl >= MAX_LVL || S.lumen < lvlCost(s.lvl) ? ' disabled' : '') + '>+5</button></div></div>' +
        '<h3>Weapon</h3><div class="line"><div>' + (w ? w.icon + ' ' + w.n + ' ' + stars(w.rar) + '<small>Lv ' + ws.lvl + ' · Rank ' + ws.rank + ' · ' + w.desc + (ws.lvl < MAX_LVL ? ' · Next: ' + wCost(ws.lvl) + ' ore' : '') + '</small>' : 'No weapon') + '</div><div class="row"><button class="btn small" data-a="pickW">Change</button>' + (w ? '<button class="btn small" data-a="wlv" data-v="1"' + (ws.lvl >= MAX_LVL || S.ore < wCost(ws.lvl) ? ' disabled' : '') + '>+1</button><button class="btn small" data-a="wlv" data-v="5"' + (ws.lvl >= MAX_LVL || S.ore < wCost(ws.lvl) ? ' disabled' : '') + '>+5</button>' : '') + '</div></div>' +
        '<h3>Talents (each level: +8% damage)</h3>' + [['Attack', 'Basic attack'], ['Skill', c.skill], ['Burst', c.burst]].map((t, i) => '<div class="line"><div>' + t[0] + ': ' + t[1] + '<small>Level ' + s.tal[i] + ' / 10' + (s.tal[i] < 10 ? ' · Next: ' + talCost(s.tal[i]) + ' shards' : '') + '</small></div><button class="btn small" data-a="tal" data-v="' + i + '"' + (s.tal[i] >= 10 || S.shards < talCost(s.tal[i]) ? ' disabled' : '') + '>Upgrade</button></div>').join('') +
        '<h3>Awakening (+8% damage each)</h3><div class="line"><div class="pips">' + [0, 1, 2, 3, 4, 5].map(i => '<b class="' + (i < s.awk ? 'on' : '') + '"></b>').join('') + '<small>Pull this character again to awaken them.</small></div></div>';
    }
  } else if (UI.panel === 'pull') {
    const bk = UI.banner, b = BANNERS[bk], p = S.pity[bk]; T.textContent = 'Pull';
    h = '<div class="tabs"><button class="btn small ' + (bk === 'char' ? 'sel' : '') + '" data-a="ban" data-v="char">Characters</button><button class="btn small ' + (bk === 'weap' ? 'sel' : '') + '" data-a="ban" data-v="weap">Weapons</button></div>' +
      '<div class="banner">' + cardHTML(b.f6, { attr: 'disabled' }) + cardHTML(b.f5, { attr: 'disabled' }) + '<div class="t"><h4>' + b.n + '</h4><div style="font-size:13px">Featured: ' + (CHARS[b.f6] || WEAPONS[b.f6]).n + ' (6★) and ' + (CHARS[b.f5] || WEAPONS[b.f5]).n + ' (5★)</div></div></div>' +
      '<div class="line"><div>Pity: <b>' + p.n + ' / ' + HARD_PITY + '</b><small>' + (p.guar ? 'Your next 5★/6★ is GUARANTEED to be a featured one.' : 'Next 5★/6★: 50% featured, 50% a standard one.') + '</small></div><div>◆ ' + S.gems + '</div></div>' +
      '<div class="row" style="justify-content:center;margin:10px 0"><button class="btn glow" data-a="pull" data-v="1">Pull ×1<br><small>◆ ' + PULL_COST + '</small></button><button class="btn glow" data-a="pull" data-v="10">Pull ×10<br><small>◆ ' + PULL_COST * 10 + '</small></button></div>' +
      '<h3>How it works</h3><p>Each pull costs ' + PULL_COST + ' gems. Gems only come from playing: enemies, chests, bosses and quests.<br>• A 5★ or 6★ is guaranteed within ' + HARD_PITY + ' pulls (the chance climbs fast after 60).<br>• When you hit, there is a 20% chance it is a 6★ (rarer) and 80% a 5★.<br>• 50/50: half the time it is the featured one. If you lose to a standard 5★/6★, your next one is guaranteed featured.<br>• A 4★ or better is guaranteed every 10 pulls.<br>• Duplicates make characters (Awakening) and weapons (Rank) stronger.</p>' +
      '<h3>Standard 5★ / 6★ you can lose to</h3><div class="grid">' + b.s6.concat(b.s5).map(id => cardHTML(id, { attr: 'disabled' })).join('') + '</div>' +
      '<h3>Last pulls</h3><p>' + (S.hist.length ? S.hist.slice(0, 14).map(x => '<span class="st' + x.rar + '">' + (CHARS[x.id] || WEAPONS[x.id]).n + '</span>').join(' · ') : 'Nothing yet.') + '</p>';
  } else if (UI.panel === 'quests') {
    T.textContent = 'Quests'; const q = MAIN[S.q.main];
    h = '<h3>Story (' + S.q.main + ' / ' + MAIN.length + ' done)</h3>' + (q ? '<div class="line"><div><b>' + q.t + '</b><small>' + q.d + (q.n > 1 ? ' (' + Math.min(S.q.prog, q.n) + '/' + q.n + ')' : '') + '</small></div><div>◆ ' + q.gems + '</div></div><p>Follow the golden arrow on screen to find where to go.</p>' : '<p>You finished the story. Thank you for saving Paki!</p>') +
      '<h3>Bosses (beat them again any time for 400 gems)</h3>' + BOSSES.map(b => '<div class="line"><div>' + b.n + '<small>Lv ' + b.lvl + ' · weak to ' + EL[b.weak].n + ' · ' + regionAt(b.x, b.y).n + '</small></div><div>' + (S.bossKills[b.id] ? 'Beaten ×' + S.bossKills[b.id] : 'Not beaten') + '</div></div>').join('') +
      '<h3>Side quests</h3>' + SIDE.map(s => { const st = S.q.side[s.id] || { prog: 0 }; return '<div class="line' + (st.done ? ' done' : '') + '"><div>' + s.t + '<small>' + s.d + ' (' + Math.min(st.prog, s.n) + '/' + s.n + ')</small></div><div>' + (st.done ? 'Done ✓' : '◆ ' + s.gems) + '</div></div>'; }).join('');
  } else if (UI.panel === 'map') {
    T.textContent = 'World Map';
    h = '<canvas id="mapC" width="720" height="520"></canvas><h3>Fast travel (beacons you have touched)</h3><div class="row">' + WPS.map(w => '<button class="btn small" data-a="tp" data-v="' + w.id + '"' + (S.wps[w.id] ? '' : ' disabled') + '>' + w.n + '</button>').join('') + '</div><p>Gold star = you. Diamonds = beacons. Red marks = bosses. Yellow dots = people.</p>';
  } else if (UI.panel === 'settings') {
    T.textContent = 'Menu';
    h = '<h3>How to play</h3><p><b>Touch:</b> drag the left side of the screen to walk. Buttons on the right: Attack (hold it), Skill, Burst (when it glows) and Dash to dodge. Tap a team picture to switch character.<br><b>Keyboard:</b> WASD or arrows to walk, J or Space attack, K skill, L burst, Shift dash, 1-2-3 switch, E talk, M map.</p><p>Red circles on the ground are enemy attacks. Step out of them or Dash. Touch a beacon to heal everyone.</p>' +
      '<h3>Options</h3><div class="row"><button class="btn small" data-a="snd">Sound: ' + (S.sound ? 'On' : 'Off') + '</button><button class="btn small" data-a="mus">Music: ' + (S.music ? 'On' : 'Off') + '</button></div>' +
      '<h3>Save</h3><p>The game saves by itself on this device.</p><button class="btn small" data-a="reset">Delete save and start over</button>';
  } else if (UI.panel === 'win') {
    T.textContent = 'Victory!';
    h = '<div class="detail"><img src="' + portrait(S.main) + '" class="card r5" alt=""><div><p><b>You beat Ophira and finished the story of Paki.</b></p><p>The glimmer flows back into the world, and the Dawn Twins stand in the first real sunrise in years.</p><p>You can keep playing: bosses come back for 400 gems each, so you can keep pulling for every character and weapon.</p><div class="stat"><span>Enemies defeated</span><b>' + S.kills + '</b></div><div class="stat"><span>Pulls made</span><b>' + S.pulls + '</b></div><div class="stat"><span>Characters owned</span><b>' + Object.keys(S.chars).length + ' / ' + Object.keys(CHARS).length + '</b></div></div></div><div class="row" style="justify-content:center;margin-top:12px"><button class="btn glow" data-a="close">Keep playing</button></div>';
  }
  B.innerHTML = h; if (UI.panel === 'map') drawMap();
}
function drawMap() {
  const c = $('#mapC'); if (!c) return; const m = c.getContext('2d'), k = c.width / WORLD.w; m.drawImage(GROUND, 0, 0, c.width, c.height);
  m.textAlign = 'center'; m.font = '300 22px system-ui'; for (const r of REGIONS) { m.fillStyle = 'rgba(255,255,255,.9)'; m.fillText(r.n, r.x * k, r.y * k - 46); m.font = '12px system-ui'; m.fillText('Lv ' + r.lv[0] + '-' + r.lv[1], r.x * k, r.y * k - 30); m.font = '300 22px system-ui'; }
  for (const w of WPS) { m.fillStyle = S.wps[w.id] ? '#b6ffe0' : '#7a70a0'; m.beginPath(); m.moveTo(w.x * k, w.y * k - 9); m.lineTo(w.x * k + 6, w.y * k); m.lineTo(w.x * k, w.y * k + 9); m.lineTo(w.x * k - 6, w.y * k); m.fill(); }
  for (const b of BOSSES) { m.strokeStyle = '#ff5a8a'; m.lineWidth = 3; m.beginPath(); m.moveTo(b.x * k - 7, b.y * k - 7); m.lineTo(b.x * k + 7, b.y * k + 7); m.moveTo(b.x * k + 7, b.y * k - 7); m.lineTo(b.x * k - 7, b.y * k + 7); m.stroke(); m.fillStyle = '#ffd0dc'; m.font = '11px system-ui'; m.fillText(b.n.split(',')[0] + (S.bossKills[b.id] ? ' ✓' : ''), b.x * k, b.y * k + 22); }
  for (const id in NPCS) { m.fillStyle = '#ffe9a8'; m.beginPath(); m.arc(NPCS[id].x * k, NPCS[id].y * k, 4, 0, 7); m.fill(); }
  m.fillStyle = '#ffd36b'; m.strokeStyle = '#fff'; m.lineWidth = 1.5; m.save(); m.translate(G.p.x * k, G.p.y * k); m.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 5 : 11; m.lineTo(Math.cos(a) * r, Math.sin(a) * r); } m.closePath(); m.fill(); m.stroke(); m.restore();
}
function panelAction(a, v) {
  const id = UI.sel, s = id && S.chars[id];
  if (a === 'sel') { UI.sel = v; } else if (a === 'back') { UI.sel = null; } else if (a === 'backW') { UI.pickW = false; } else if (a === 'pickW') { UI.pickW = true; }
  else if (a === 'close') { closePanel(); return; }
  else if (a === 'lv') { let n = 0; while (n < +v && s.lvl < MAX_LVL && S.lumen >= lvlCost(s.lvl)) { S.lumen -= lvlCost(s.lvl); s.lvl++; n++; } if (n) { G.hp[id] = charStats(id).hp; SFX.level(); syncAbs(); } }
  else if (a === 'wlv') { const ws = S.weapons[s.weapon]; let n = 0; while (n < +v && ws.lvl < MAX_LVL && S.ore >= wCost(ws.lvl)) { S.ore -= wCost(ws.lvl); ws.lvl++; n++; } if (n) { SFX.level(); syncAbs(); } }
  else if (a === 'tal') { const i = +v; if (s.tal[i] < 10 && S.shards >= talCost(s.tal[i])) { S.shards -= talCost(s.tal[i]); s.tal[i]++; SFX.level(); } }
  else if (a === 'equip') { const o = weaponOwner(v); if (o && o !== id) S.chars[o].weapon = s.weapon; s.weapon = v; UI.pickW = false; SFX.tap(); for (const t in S.chars) G.hp[t] = Math.min(G.hp[t], charStats(t).hp); }
  else if (a === 'team') {
    const i = S.team.indexOf(id), cur = actId();
    if (i >= 0) { if (S.team.length <= 1) { toast('You need at least one character in the team.'); return; } S.team.splice(i, 1); }
    else if (S.team.length >= 3) { toast('The team is full (3). Remove someone first.'); return; } else S.team.push(id);
    S.active = Math.max(0, S.team.indexOf(cur)); if (G.hp[actId()] <= 0) { const n = S.team.findIndex(t => G.hp[t] > 0); if (n >= 0) S.active = n; else G.hp[actId()] = charStats(actId()).hp; }
  }
  else if (a === 'ban') { UI.banner = v; } else if (a === 'pull') { doPull(UI.banner, +v); return; }
  else if (a === 'tp') { const w = WPS.find(w => w.id === v); if (w && S.wps[v]) { G.p.x = w.x; G.p.y = w.y + 60; for (const e of G.enemies) e.aggro = false; G.projs = []; G.teles = []; closePanel(); flash('#b6ffe0'); toast('Traveled to ' + w.n); return; } }
  else if (a === 'snd') { S.sound = !S.sound; } else if (a === 'mus') { S.music = !S.music; }
  else if (a === 'reset') { if (window.confirm('Delete your save and start a new game? This cannot be undone.')) { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } location.reload(); } return; }
  save(); renderPanel();
}
function doPull(bk, n) {
  const cost = PULL_COST * n; if (S.gems < cost) { toast('Not enough gems (need ' + cost + '). Beat enemies and bosses, open chests and finish quests to earn more.'); return; }
  S.gems -= cost; const res = []; for (let i = 0; i < n; i++) res.push(pullOnce(bk));
  save(); const best = Math.max.apply(null, res.map(r => r.rar)); SFX.pull(best);
  const fx = $('#pullFx'), col = best >= 6 ? '#ff8fd0' : best === 5 ? '#ffd36b' : best === 4 ? '#c79bff' : '#7fb4ff';
  fx.classList.remove('hidden'); fx.innerHTML = '<div class="meteor" style="color:' + col + '"></div>' + (best >= 6 ? '<div class="meteor" style="color:#8fe6ff;animation-delay:.12s"></div><div class="meteor" style="color:#ffe9a8;animation-delay:.24s"></div>' : '');
  let shown = false; const show = () => {
    if (shown) return; shown = true; const lost = res.some(r => r.lost), top = res.filter(r => r.rar >= 5);
    fx.innerHTML = '<div class="reveal' + (n === 1 ? ' one' : '') + '">' + res.map((r, i) => cardHTML(r.id, { attr: 'disabled', tm: r.note, style: 'animation-delay:' + (i * .09) + 's' })).join('') + '</div>' +
      (top.length ? '<div class="lostNote">' + (lost ? 'You lost the 50/50 to a standard ' + (top.find(r => r.lost).rar) + '★. Your next 5★/6★ is guaranteed to be featured!' : 'You got a featured ' + top[0].rar + '★!') + '</div>' : '') + '<button class="btn glow" id="pullOk">OK</button>';
    $('#pullOk').onclick = () => { fx.classList.add('hidden'); fx.innerHTML = ''; qEvent('pull', null, n); syncAbs(); save(); if (UI.panel) renderPanel(); buildParty(); };
  };
  setTimeout(show, 1350); fx.onclick = e => { if (!shown) show(); };
}

/* ================= INPUT ================= */
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase(); if (G.state !== 'play') return;
  if (DLG) { if (k === ' ' || k === 'enter' || k === 'e') { e.preventDefault(); nextDialog(); } return; }
  if (k === 'escape') { if (UI.panel) closePanel(); return; }
  if (UI.panel) return;
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  if (!e.repeat) { if (k === 'k') IN.skill = true; if (k === 'l') IN.burst = true; if (k === 'shift') IN.dash = true; if (k === '1' || k === '2' || k === '3') swapTo(+k - 1); if (k === 'e' && G.nearNpc) talkTo(G.nearNpc); if (k === 'm') openPanel('map'); }
  IN.keys[k] = true; initAudio();
});
window.addEventListener('keyup', e => { IN.keys[e.key.toLowerCase()] = false; });
window.addEventListener('blur', () => { for (const k in IN.keys) IN.keys[k] = false; IN.atk = false; IN.sx = IN.sy = 0; });
(function stick() {
  const z = $('#stickZone'), base = $('#stickBase'), knob = $('#stickKnob'); let pid = null, ox = 0, oy = 0;
  const set = (x, y) => { let dx = x - ox, dy = y - oy; const m = Math.hypot(dx, dy), mx = 48; if (m > mx) { dx = dx / m * mx; dy = dy / m * mx; } IN.sx = dx / mx; IN.sy = dy / mx; knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; };
  z.addEventListener('pointerdown', e => { if (pid !== null) return; pid = e.pointerId; try { z.setPointerCapture(pid); } catch (er) { /* ignore */ } const r = base.getBoundingClientRect(); ox = r.left + r.width / 2; oy = r.top + r.height / 2; if (Math.hypot(e.clientX - ox, e.clientY - oy) > 70) { ox = e.clientX; oy = e.clientY; base.style.transform = 'translate(' + (ox - r.left - r.width / 2) + 'px,' + (oy - r.top - r.height / 2) + 'px)'; } set(e.clientX, e.clientY); initAudio(); e.preventDefault(); });
  z.addEventListener('pointermove', e => { if (e.pointerId === pid) set(e.clientX, e.clientY); });
  const end = e => { if (e.pointerId !== pid) return; pid = null; IN.sx = IN.sy = 0; knob.style.transform = ''; base.style.transform = ''; };
  z.addEventListener('pointerup', end); z.addEventListener('pointercancel', end);
})();
function hold(sel, on, off) { const b = $(sel); b.addEventListener('pointerdown', e => { e.preventDefault(); initAudio(); on(); }); if (off) { ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, off)); } b.addEventListener('contextmenu', e => e.preventDefault()); }
hold('#bAtk', () => { IN.atk = true; }, () => { IN.atk = false; });
hold('#bSkill', () => { IN.skill = true; }); hold('#bBurst', () => { IN.burst = true; }); hold('#bDash', () => { IN.dash = true; });
$('#party').addEventListener('pointerdown', e => { const b = e.target.closest('.pm'); if (b) swapTo(+b.dataset.i); });
$('#btnTalk').addEventListener('click', () => { if (G.nearNpc) talkTo(G.nearNpc); });
$('#topR').addEventListener('click', e => { const b = e.target.closest('[data-panel]'); if (b) { initAudio(); openPanel(b.dataset.panel); } });
$('#panelClose').addEventListener('click', closePanel);
$('#panel').addEventListener('click', e => { if (e.target === $('#panel')) closePanel(); });
$('#panelBody').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) panelAction(b.dataset.a, b.dataset.v); });
$('#dialog').addEventListener('click', nextDialog);
document.addEventListener('gesturestart', e => e.preventDefault());
cv.addEventListener('contextmenu', e => e.preventDefault());

/* ================= TITLE AND START ================= */
function showSelect() {
  $('#title').classList.add('hidden'); $('#select').classList.remove('hidden');
  $('#pick').innerHTML = ['solenne', 'veyr'].map(id => '<button class="pickCard" data-id="' + id + '"><img src="' + portrait(id) + '" alt=""><h3>' + CHARS[id].n + '</h3><div>' + stars(5) + ' · ' + EL[CHARS[id].el].n + '</div><p>' + CHARS[id].bio + '</p></button>').join('');
}
$('#pick').addEventListener('click', e => {
  const b = e.target.closest('.pickCard'); if (!b) return; initAudio(); S = newSave(b.dataset.id); save(); startGame();
  const other = S.main === 'solenne' ? 'veyr' : 'solenne';
  showDialog([
    { pid: S.main, text: 'The sky has been dim for so long... but I can still feel a little glimmer left in Paki.' },
    { pid: other, text: 'Go on ahead. I will check the old road and catch up with you.' },
    { pid: S.main, text: 'Elder Mira is nearby. I should talk to her first. (Follow the golden arrow.)' }
  ], () => toast('You start with 1,600 gems. That is 10 pulls! Open Pull at the top right.', true));
});
$('#btnNew').addEventListener('click', () => { initAudio(); if (load() && !window.confirm('Start a new game? Your old save will be replaced.')) return; showSelect(); });
$('#btnContinue').addEventListener('click', () => { initAudio(); S = load(); if (!S) { showSelect(); return; } startGame(); toast('Welcome back to Paki!'); });
if (load()) $('#btnContinue').classList.remove('hidden');

/* ================= LOOP ================= */
let last = 0, saveT = 0;
function frame(ts) {
  const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
  if (G.state === 'play') {
    if (!paused()) { update(dt); saveT += dt; if (saveT > 8) { saveT = 0; save(); } }
    draw(); updateHUD();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
window.addEventListener('pagehide', save);
window.__paki = { G, IN, get S() { return S; }, pullOnce, charStats, SPAWNS, BOSSES, hitEnemy, update };
})();
