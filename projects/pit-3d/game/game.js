// The Pit 3D — a Hypixel Pit-style 3D arena prototype (Three.js ES module).
// Includes: levels 1-120, the full 50-prestige table, renown shop, Mystic Well,
// mystic items (sword / bow / pants) with lives + enchants from pit.wiki,
// bows + arrows, golden apples, bots with armor/bows/bounties, and more.

import * as THREE from 'three';
import { ENCHANTS } from './enchants.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const now = () => performance.now() / 1000;

function roman(num) {
  if (num <= 0) return '0';
  const map = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let n = num, out = '';
  for (const [v, s] of map) while (n >= v) { out += s; n -= v; }
  return out;
}

// ---------------------------------------------------------------------------
// Config & game data
// ---------------------------------------------------------------------------
const CONFIG = {
  arenaHalf: 30,
  eyeHeight: 1.62,
  playerRadius: 0.42,
  walkSpeed: 6.2,
  sprintSpeed: 8.8,
  jumpSpeed: 8.8,
  gravity: 25,
  attackRange: 4.4,
  attackCooldown: 0.45,
  botCount: 7,
  botRespawn: 6,
  botMaxHp: 20,
  botDamage: 4,
  botAttackRange: 2.35,
  botAttackCooldown: 1.1,
  botChaseRange: 16,
  botNames: ['xX_Moose_Xx', 'Steve', 'Alex', 'Herobrine', 'PitLord', 'CreeperFan', 'Glitch', 'Nova', 'Rekt', 'Soggy', 'Blaze', 'Frost', 'Ender', 'Kai'],
  botColors: [0x3b82f6, 0xef4444, 0x22c55e, 0xa855f7, 0xf59e0b, 0x06b6d4, 0xec4899, 0x84cc16, 0xf97316, 0x14b8a6],
  weapons: {
    wood: { name: 'Wooden Sword', dmg: 6, color: 0x9c6b30 },
    iron: { name: 'Iron Sword', dmg: 8, color: 0xdadada },
    diamond: { name: 'Diamond Sword', dmg: 11, color: 0x4fe3d0 },
  },
  shop: [
    { id: 'iron', name: 'Iron Sword', cost: 50, desc: 'Upgrade your sword: +2 damage' },
    { id: 'diamond', name: 'Diamond Sword', cost: 200, desc: 'Upgrade your sword: +5 damage' },
    { id: 'armor', name: 'Diamond Armor', cost: 300, desc: 'Take 3 less damage from every hit' },
  ],
  maxLevel: 120,
  maxPrestige: 50,
  saveKey: 'pit3d_save_v2',
};

// Level XP table from pit.wiki/Level (base XP to level up, before prestige multiplier)
function baseXpForLevel(level) {
  if (level <= 9) return 15;
  if (level <= 19) return 30;
  if (level <= 29) return 50;
  if (level <= 39) return 75;
  if (level <= 49) return 125;
  if (level <= 59) return 300;
  if (level <= 69) return 600;
  if (level <= 79) return 800;
  if (level <= 89) return 900;
  if (level <= 99) return 1000;
  if (level <= 109) return 1200;
  if (level <= 119) return 1500;
  return 0; // level 120 = max
}

// Full prestige table from pit.wiki/Prestige: [multiplier, gold needed to prestige]
const PRESTIGE_TABLE = [
  [1, 10000], [1.1, 20000], [1.2, 20000], [1.3, 20000], [1.4, 30000], [1.5, 35000], [1.75, 40000], [2, 45000],
  [2.5, 50000], [3, 60000], [4, 70000], [5, 80000], [6, 90000], [7, 100000], [8, 125000], [9, 150000],
  [10, 175000], [12, 200000], [14, 250000], [16, 300000], [18, 350000], [20, 400000], [24, 500000], [28, 600000],
  [32, 700000], [36, 800000], [40, 900000], [45, 1000000], [50, 1000000], [75, 1000000], [100, 1000000], [101, 1000000],
  [101, 1000000], [101, 1000000], [101, 1000000], [101, 2000000], [200, 2000000], [300, 2000000], [400, 2000000], [500, 2000000],
  [750, 2000000], [1000, 2000000], [1250, 2000000], [1500, 2000000], [1750, 2000000], [2000, 2000000], [3000, 2000000], [5000, 2000000],
  [10000, 2000000], [50000, 2000000], [100000, null],
];

// Renown gained when reaching prestige p (pit.wiki/Renown)
function renownGainForPrestige(p) {
  if (p <= 4) return 10;
  if (p <= 10) return 20;
  if (p <= 15) return 30;
  if (p <= 20) return 40;
  if (p <= 25) return 50;
  if (p <= 28) return 75;
  if (p === 29) return 100;
  if (p === 30) return 250;
  return 100;
}

// Bracket colors per prestige tier (pit.wiki/Prestige)
function bracketColor(p) {
  if (p === 0) return '#aaaaaa';
  if (p <= 4) return '#6a8dff';
  if (p <= 9) return '#ffff55';
  if (p <= 14) return '#ffaa00';
  if (p <= 19) return '#ff5555';
  if (p <= 24) return '#c56bff';
  if (p <= 29) return '#ff7bd5';
  if (p <= 34) return '#ffffff';
  if (p <= 39) return '#55ffff';
  if (p <= 44) return '#4f6bff';
  if (p <= 47) return '#777777';
  if (p <= 49) return '#cc3333';
  return '#888888';
}

// Renown shop — upgrades with real effects in this prototype (names/costs/descriptions from pit.wiki/Renown)
const RENOWN_UPGRADES = [
  { id: 'tenacity', name: 'Tenacity', max: 5, costs: [10, 20, 30, 40, 50], req: 1, desc: 'Heal 0.5♥ per tier on kill.' },
  { id: 'scam_artist', name: 'Scam Artist', max: 5, costs: [10, 20, 30, 40, 50], req: 1, desc: 'Decrease Mystic Well prices by 5% per tier.' },
  { id: 'gold_boost', name: 'Renown Gold Boost', max: 10, costs: [5, 10, 10, 10, 10, 10, 10, 10, 10, 10], req: 1, desc: 'Gain +2.5% gold on kills per tier.' },
  { id: 'xp_bump', name: 'Renown XP Bump', max: 10, costs: [5, 10, 10, 10, 10, 10, 10, 10, 10, 10], req: 1, desc: 'Gain +1 XP on kill per tier.' },
  { id: 'mysticism', name: 'Mysticism', max: 10, costs: [10, 5, 5, 10, 5, 10, 10, 15, 20, 25], req: 1, desc: '+mystic drop chance per tier. IV unlocks Tier III sword/bow enchanting; IX unlocks enchanting fresh pants.' },
  { id: 'extra_hearts', name: 'Extra Hearts', max: 2, costs: [20, 100], req: 1, desc: 'Increases max health by 1♥ per tier.' },
  { id: 'armory', name: 'Armory', max: 4, costs: [5, 5, 5, 5], req: 1, desc: 'Spawn with +8 arrows per tier (also +8 arrows on kill).' },
  { id: 'celebrity', name: 'Celebrity', max: 1, costs: [100], req: 1, desc: 'Earn double gold from all kills.' },
  { id: 'divine_intervention', name: 'Divine Intervention', max: 3, costs: [50, 50, 50], req: 5, desc: '5% chance per tier to keep your mystics\' lives when you die.' },
  { id: 'fast_pass', name: 'Fast Pass', max: 1, costs: [50], req: 10, desc: 'Start at level 50 on all future prestiges.' },
];

// Mystic items
const MYSTIC_BASE = {
  sword: { name: 'Mystic Sword', baseDmg: 9, lives: 5, icon: '🗡️' },
  bow: { name: 'Mystic Bow', baseDmg: 8, lives: 5, icon: '🏹' },
  pants: { name: 'Mystic Pants', lives: 5, icon: '👖' },
};
const WELL_COSTS = { 1: 1000, 2: 4000, 3: 8000 };
const WELL_REQ = { sword: { 1: 1, 2: 1, 3: 4 }, bow: { 1: 1, 2: 1, 3: 4 }, pants: { 1: 9, 2: 9, 3: 9 } };
const REPAIR_COST_PER_LIFE = 300;
const MYSTIC_DROP_BASE = 0.05; // prototype-friendly drop chance (real Pit is ~0.2-0.6%)
// Enchants present in enchants.js (full pit.wiki data) whose effects need systems this
// prototype doesn't have (bounties, water, mining, contracts, events, placeable items…).
// They are excluded from the Mystic Well roll pool so every rolled enchant does something.
const UNSUPPORTED_ENCHANTS = new Set([]); // v3: all 141 Pit enchants are wired

// Perks (pit.wiki/Perks) — bought with gold, level-gated, up to PERK_SLOTS active
const PERK_SLOTS = 3;
const PERKS = [
  { id: 'golden_heads', name: 'Golden Heads', cost: 500, level: 10, desc: 'Golden apples become golden heads: instantly eaten, Speed I (8s), Regen II (5s), +3♥ absorption.' },
  { id: 'trickle_down', name: 'Trickle-down', cost: 1000, level: 40, desc: 'Gold ingots heal 2♥ and give +10g more.' },
  { id: 'strength_chaining', name: 'Strength-Chaining', cost: 2000, level: 20, desc: '+8% damage for 7s on kill; stacks up to 5 (+40%).' },
  { id: 'bonk', name: 'Bonk!', cost: 2000, level: 35, desc: 'The first hit per life from a bot is blocked and grants Resistance I (2s).' },
  { id: 'bounty_hunter', name: 'Bounty Hunter', cost: 2000, level: 50, desc: '+4g on kills; +1% damage per 100g of the victim\'s bounty.' },
  { id: 'safety_first', name: 'Safety First', cost: 3000, level: 20, desc: 'Spawn with a chainmail helmet: take 1 less damage per hit.' },
  { id: 'spammer', name: 'Spammer', cost: 4000, level: 40, desc: 'Get 3 arrows when hitting a player with an arrow; triples base gold on arrow-hit targets.' },
  { id: 'gladiator', name: 'Gladiator', cost: 4000, level: 60, desc: '−3% damage per bot within 12 blocks (needs 3+, caps at 10 = −30%).' },
  { id: 'vampire', name: 'Vampire', cost: 4000, level: 60, desc: 'No golden apples; heal 0.5♥ per melee hit (1.5♥ on fully charged arrows); Regen I (8s) on kill.' },
  { id: 'overheal', name: 'Overheal', cost: 6000, level: 70, desc: 'Double healing item limits (golden apples).' },
  { id: 'rambo', name: 'Rambo', cost: 6000, level: 70, desc: 'Heal to full on kill instead of apples. Max health −2♥.' },
  { id: 'dirty', name: 'Dirty', cost: 8000, level: 80, desc: 'Gain Resistance II (4s) on kill.' },
  { id: 'first_strike', name: 'First Strike', cost: 8000, level: 80, desc: 'The first hit on a bot deals +35% damage and grants Speed I (5s).' },
  { id: 'streaker', name: 'Streaker', cost: 8000, level: 50, desc: 'Triple the streak XP bonus earned on each kill.' },
  { id: 'thick', name: 'Thick', cost: 10000, level: 90, desc: 'Increases max health by 2♥.' },
  { id: 'recon', name: 'Recon', cost: 6000, level: 60, desc: 'Every 4th arrow hit deals +50% damage and grants 40 XP.' },
  { id: 'marathon', name: 'Marathon', cost: 8000, level: 90, desc: 'While you have Speed: deal +18% damage and take −18% damage.' },
];

// ---------------------------------------------------------------------------
// Save / load
// ---------------------------------------------------------------------------
function defaultUpgrades() {
  const u = {};
  for (const up of RENOWN_UPGRADES) u[up.id] = 0;
  return u;
}

function loadSave() {
  try {
    const raw = localStorage.getItem(CONFIG.saveKey);
    if (!raw) return {};
    const data = JSON.parse(raw);
    return (data && typeof data === 'object') ? data : {};
  } catch {
    return {};
  }
}

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
const saved = loadSave();
const num = (v, d) => (Number.isFinite(v) ? v : d);
let nextMysticId = num(saved.nextMysticId, 1);

const player = {
  hp: 20, maxHp: 20, absorption: 0,
  gold: num(saved.gold, 100),
  prestigeGold: num(saved.prestigeGold, 0),
  xp: num(saved.xp, 0),
  level: clamp(num(saved.level, 1), 1, CONFIG.maxLevel),
  prestige: clamp(num(saved.prestige, 0), 0, CONFIG.maxPrestige),
  renown: num(saved.renown, 0),
  kills: num(saved.kills, 0),
  streak: 0,
  bestStreak: num(saved.bestStreak, 0),
  weapon: CONFIG.weapons[saved.weapon] ? saved.weapon : 'wood',
  armor: !!saved.armor,
  held: 'sword',
  pos: new THREE.Vector3(0, 0, 0),
  vel: new THREE.Vector3(),
  knock: new THREE.Vector3(),
  yaw: 0, pitch: 0,
  onGround: true,
  cooldown: 0,
  dead: false, respawnTimer: 0,
  walkPhase: 0,
  // resources
  arrows: 32,
  apples: 2,
  // mystics
  mystics: Array.isArray(saved.mystics) ? saved.mystics : [],
  equipped: (saved.equipped && typeof saved.equipped === 'object') ? saved.equipped : { sword: null, bow: null, pants: null },
  fresh: { sword: 1, bow: 1, pants: 1, ...(saved.fresh || {}) },
  upgrades: { ...defaultUpgrades(), ...(saved.upgrades || {}) },
  // combat state
  blocking: false, drawing: false, bowDraw: 0,
  speedUntil: 0, speedLevel: 0,
  resistUntil: 0, resistLevel: 0,
  regenUntil: 0, regenRate: 0,
  comboHits: 0,
  hitsTaken: 0,
  lastKillerId: null,
  firstStrikeReady: true,
  funkyBonus: 0,
  phoenixUsed: false,
  escapePodUsed: false,
  doubleJumpCd: 0,
  arrowStreak: 0,
  arrowHitCounter: 0,
  steaksStacks: 0, steaksUntil: 0,
  lastHurtTime: 0,
  lastPvPTime: 0,
  // cooldown timers
  cds: {},
  // v3 systems
  bounty: 0,
  perks: Array.isArray(saved.perks) ? saved.perks : [],
  perkActive: Array.isArray(saved.perkActive) ? saved.perkActive : [],
  items: { eggs: 0, snowballs: 0, tnt: 0, instaboom: 0, snowBlocks: 0, planks: 0, ...(saved.items || {}) },
  bonkUsed: false,
  strengthStacks: 0, strengthUntil: 0,
  reconCounter: 0,
  mixedCombatReady: false,
  wolfKills: 0, blobKills: 0,
  contract: null,
};

// Sanitize equipped ids
for (const kind of ['sword', 'bow', 'pants']) {
  const id = player.equipped[kind];
  if (id && !player.mystics.find((m) => m.id === id && m.kind === kind)) player.equipped[kind] = null;
}

let locked = false;
let activePanel = null; // 'shop' | 'mystic' | 'prestige' | null
let mouseDown = false;
let swing = 0;
let hurtFlash = 0;
let boardTimer = 0;
let mysticTab = 'sword';

// ---------------------------------------------------------------------------
// Enchant helpers
// ---------------------------------------------------------------------------
function getEquipped(kind) {
  const id = player.equipped[kind];
  if (!id) return null;
  return player.mystics.find((m) => m.id === id && m.kind === kind) || null;
}
function enchLevelFrom(item, name) {
  if (!item) return 0;
  const e = item.enchants.find((x) => x.name === name);
  return e ? e.level : 0;
}
/** Enchant level across ALL equipped mystics (pants + global/kill rewards). */
function ench(name) {
  let lvl = 0;
  for (const kind of ['sword', 'bow', 'pants']) {
    const l = enchLevelFrom(getEquipped(kind), name);
    if (l > lvl) lvl = l;
  }
  return lvl;
}
/** Enchant level on the currently held weapon only (sword or bow). */
function heldEnch(name) {
  return enchLevelFrom(getEquipped(player.held), name);
}
function upgLevel(id) {
  return player.upgrades[id] || 0;
}
function tierVal(level, arr) {
  return arr[level] || 0;
}

function computeMaxHp() {
  let hp = 20;
  hp += 2 * upgLevel('extra_hearts');
  const hearts = enchLevelFrom(getEquipped('pants'), 'Hearts');
  hp += tierVal(hearts, [0, 0.5, 1, 2]);
  if (hasPerk('thick')) hp += 4;
  if (hasPerk('rambo')) hp -= 4;
  return Math.max(4, hp);
}

function maxApples() {
  if (hasPerk('vampire')) return 0;
  let n = 2 + enchLevelFrom(getEquipped('pants'), 'Excess');
  if (hasPerk('overheal')) n *= 2;
  return n;
}

// ---------------------------------------------------------------------------
// Renderer / scene / camera / lights
// ---------------------------------------------------------------------------
const canvas = $('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8fc7ff);
scene.fog = new THREE.Fog(0x8fc7ff, 45, 95);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.05, 250);
camera.rotation.order = 'YXZ';
scene.add(camera);

scene.add(new THREE.HemisphereLight(0xffffff, 0x55607a, 1.25));
const sun = new THREE.DirectionalLight(0xfff1cf, 2.4);
sun.position.set(28, 42, 18);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -38; sun.shadow.camera.right = 38;
sun.shadow.camera.top = 38; sun.shadow.camera.bottom = -38;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 120;
sun.shadow.bias = -0.0005;
scene.add(sun, sun.target);

// ---------------------------------------------------------------------------
// World
// ---------------------------------------------------------------------------
function makeTexture(base, accent, specks = 40) {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);
  for (let i = 0; i < specks; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.10)';
    const s = randInt(2, 6);
    ctx.fillRect(randInt(0, size - s), randInt(0, size - s), s, s);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const obstacles = [];
function addObstacle(mesh, halfX, halfZ) {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  obstacles.push({ minX: mesh.position.x - halfX, maxX: mesh.position.x + halfX, minZ: mesh.position.z - halfZ, maxZ: mesh.position.z + halfZ });
}

const grassZones = [
  { x: -8, z: 6 }, { x: 8, z: 6 }, { x: -8, z: -6 }, { x: 8, z: -6 },
];
function onGrass(pos) {
  for (const g of grassZones) {
    if (Math.abs(pos.x - g.x) < 3 && Math.abs(pos.z - g.z) < 3) return true;
  }
  return false;
}

// v3: water + lava pools (McSwimmer) and obsidian blocks (Purple Gold)
const waterZones = [{ x: -22, z: 14, w: 8, d: 8 }];
const lavaZones = [{ x: 22, z: -14, w: 6, d: 6 }];
function inRect(pos, z0) { return Math.abs(pos.x - z0.x) < z0.w / 2 && Math.abs(pos.z - z0.z) < z0.d / 2; }
const inWater = (pos) => waterZones.some((z0) => inRect(pos, z0));
const inLava = (pos) => lavaZones.some((z0) => inRect(pos, z0));
const obsidians = [];

function buildWorld() {
  const H = CONFIG.arenaHalf;

  const floorTex = makeTexture('#6f7480', '#4a4e58', 80);
  floorTex.repeat.set(20, 20);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(H * 2, H * 2), new THREE.MeshLambertMaterial({ map: floorTex }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Grass patches (Grasshopper / Cricket / Grass Colormap vibes)
  const grassTex = makeTexture('#4f8f3a', '#3a6b2a', 60);
  grassTex.repeat.set(4, 4);
  const grassMat = new THREE.MeshLambertMaterial({ map: grassTex });
  for (const g of grassZones) {
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), grassMat);
    patch.rotation.x = -Math.PI / 2;
    patch.position.set(g.x, 0.015, g.z);
    patch.receiveShadow = true;
    scene.add(patch);
  }

  const ring = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.6, 48), new THREE.MeshBasicMaterial({ color: 0xffaa00, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  scene.add(ring);

  const wallTex = makeTexture('#4b4f5c', '#2e313a', 30);
  wallTex.repeat.set(12, 2);
  const wallMat = new THREE.MeshLambertMaterial({ map: wallTex });
  const wallH = 6;
  const walls = [
    { x: 0, z: -H - 0.5, w: H * 2 + 2, d: 1 }, { x: 0, z: H + 0.5, w: H * 2 + 2, d: 1 },
    { x: -H - 0.5, z: 0, w: 1, d: H * 2 + 2 }, { x: H + 0.5, z: 0, w: 1, d: H * 2 + 2 },
  ];
  for (const w of walls) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w.w, wallH, w.d), wallMat);
    mesh.position.set(w.x, wallH / 2, w.z);
    mesh.castShadow = true; mesh.receiveShadow = true;
    scene.add(mesh);
  }

  const pillarMat = new THREE.MeshLambertMaterial({ map: makeTexture('#8a8f9c', '#5b606c', 50) });
  for (const [x, z] of [[-14, -12], [14, -12], [-14, 12], [14, 12], [-22, 0], [22, 0], [0, -20], [0, 20]]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(1.8, 5.5, 1.8), pillarMat);
    p.position.set(x, 2.75, z);
    addObstacle(p, 0.9, 0.9);
  }

  const crateMat = new THREE.MeshLambertMaterial({ map: makeTexture('#8a5a2b', '#5a3815', 60) });
  const goldMat = new THREE.MeshLambertMaterial({ color: 0xffc247, emissive: 0x6b4200 });
  for (const [x, z] of [[-6, -8], [6, -8], [-6, 8], [6, 8], [-18, -20], [18, 20], [20, -18], [-20, 18]]) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 1.3), crateMat);
    c.position.set(x, 0.65, z);
    addObstacle(c, 0.65, 0.65);
    const band = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.16, 1.36), goldMat);
    band.position.set(x, 1.02, z);
    scene.add(band);
  }

  for (const [x, z] of [[-14, -12], [14, -12], [-14, 12], [14, 12]]) {
    const torch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.16), new THREE.MeshBasicMaterial({ color: 0xffb347 }));
    torch.position.set(x, 3.3, z);
    scene.add(torch);
    const light = new THREE.PointLight(0xffa64d, 18, 16, 1.8);
    light.position.set(x, 3.5, z);
    scene.add(light);
  }

  // v3: water pool, lava pool, obsidian blocks
  for (const z0 of waterZones) {
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(z0.w, z0.d), new THREE.MeshLambertMaterial({ color: 0x2f7fd6, transparent: true, opacity: 0.72 }));
    pool.rotation.x = -Math.PI / 2; pool.position.set(z0.x, 0.03, z0.z); scene.add(pool);
  }
  for (const z0 of lavaZones) {
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(z0.w, z0.d), new THREE.MeshBasicMaterial({ color: 0xff6a1a }));
    pool.rotation.x = -Math.PI / 2; pool.position.set(z0.x, 0.03, z0.z); scene.add(pool);
  }
  const obsMat = new THREE.MeshLambertMaterial({ color: 0x1a1426, emissive: 0x0a0612 });
  for (const [ox, oz] of [[-24, 22], [-18, 22], [24, 22], [24, 16], [-24, -22], [24, -22]]) {
    const o = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), obsMat);
    o.position.set(ox, 0.55, oz); o.castShadow = true; o.receiveShadow = true; scene.add(o);
    obsidians.push({ mesh: o, alive: true, respawn: 0 });
  }

  const dustGeo = new THREE.BufferGeometry();
  const dustCount = 160;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = rand(-H, H); dustPos[i * 3 + 1] = rand(0.5, 7); dustPos[i * 3 + 2] = rand(-H, H);
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  scene.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.06, transparent: true, opacity: 0.45, depthWrite: false })));
}

function resolveObstacles(pos, radius) {
  for (const o of obstacles) {
    const cx = clamp(pos.x, o.minX, o.maxX);
    const cz = clamp(pos.z, o.minZ, o.maxZ);
    const dx = pos.x - cx;
    const dz = pos.z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 < radius * radius) {
      if (d2 > 1e-6) {
        const d = Math.sqrt(d2);
        const push = radius - d;
        pos.x += (dx / d) * push;
        pos.z += (dz / d) * push;
      } else {
        const left = pos.x - o.minX, right = o.maxX - pos.x, top = pos.z - o.minZ, bottom = o.maxZ - pos.z;
        const m = Math.min(left, right, top, bottom);
        if (m === left) pos.x = o.minX - radius;
        else if (m === right) pos.x = o.maxX + radius;
        else if (m === top) pos.z = o.minZ - radius;
        else pos.z = o.maxZ + radius;
      }
    }
  }
  const lim = CONFIG.arenaHalf - 1 - radius;
  pos.x = clamp(pos.x, -lim, lim);
  pos.z = clamp(pos.z, -lim, lim);
}

function randomSpawnPoint(minDistFromPlayer = 9) {
  for (let i = 0; i < 20; i++) {
    const p = new THREE.Vector3(rand(-24, 24), 0, rand(-24, 24));
    resolveObstacles(p, 0.6);
    if (p.distanceTo(player.pos) >= minDistFromPlayer) return p;
  }
  return new THREE.Vector3(rand(-24, 24), 0, rand(-24, 24));
}

// ---------------------------------------------------------------------------
// First-person viewmodel (sword + bow)
// ---------------------------------------------------------------------------
const viewmodel = new THREE.Group();
const swordGroup = new THREE.Group();
const bladeMat = new THREE.MeshLambertMaterial({ color: 0x9c6b30 });
{
  const handleMat = new THREE.MeshLambertMaterial({ color: 0x5a3815 });
  const guardMat = new THREE.MeshLambertMaterial({ color: 0x2a2a2e });
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.06), handleMat);
  handle.position.y = 0.11;
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.08), guardMat);
  guard.position.y = 0.23;
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.03), bladeMat);
  blade.position.y = 0.62;
  swordGroup.add(handle, guard, blade);
}
const bowGroup = new THREE.Group();
{
  const wood = new THREE.MeshLambertMaterial({ color: 0x7a4a22 });
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.022, 6, 18, Math.PI), wood);
  arc.rotation.z = Math.PI / 2;
  const string = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.52, 0.012), new THREE.MeshBasicMaterial({ color: 0xeeeeee }));
  bowGroup.add(arc, string);
  bowGroup.userData.string = string;
  bowGroup.userData.arc = arc;
}
viewmodel.add(swordGroup, bowGroup);
camera.add(viewmodel);
const VM_BASE = { x: 0.36, y: -0.46, z: -0.62, rx: 0.18, ry: -0.38, rz: 0.32 };
const BOW_BASE = { x: 0.34, y: -0.36, z: -0.58, rx: 0.1, ry: -0.25, rz: 0.15 };

function updateViewmodel() {
  swordGroup.visible = player.held === 'sword';
  bowGroup.visible = player.held === 'bow';
  const ms = getEquipped('sword');
  bladeMat.color.setHex(ms ? 0xc58cff : CONFIG.weapons[player.weapon].color);
  bowGroup.userData.arc.material.color.setHex(getEquipped('bow') ? 0xc58cff : 0x7a4a22);
}

// ---------------------------------------------------------------------------
// Bots
// ---------------------------------------------------------------------------
const bots = [];
const labelsEl = $('labels');
let nextBotId = 1;

function createBotMesh(shirtColor) {
  const g = new THREE.Group();
  const shirt = new THREE.MeshLambertMaterial({ color: shirtColor });
  const pants = new THREE.MeshLambertMaterial({ color: 0x2b2f3a });
  const skin = new THREE.MeshLambertMaterial({ color: 0xe0ac69 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.75, 0.3), shirt);
  body.position.y = 1.05;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), skin);
  head.position.y = 1.72;
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.7, 0.22), shirt);
  armL.position.set(-0.4, 1.05, 0);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.7, 0.22), shirt);
  armR.position.set(0.4, 1.05, 0);
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.68, 0.26), pants);
  legL.position.set(-0.15, 0.34, 0);
  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.68, 0.26), pants);
  legR.position.set(0.15, 0.34, 0);
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.02, 5, 12, Math.PI), new THREE.MeshLambertMaterial({ color: 0x7a4a22 }));
  bow.rotation.z = Math.PI / 2;
  bow.position.set(0.42, 1.0, 0.3);
  bow.visible = false;
  for (const m of [body, head, armL, armR, legL, legR]) { m.castShadow = true; g.add(m); }
  g.add(bow);
  g.userData.parts = { body, head, armL, armR, legL, legR, bow, shirt, pants, skin };
  return g;
}

function createBotLabel(name) {
  const el = document.createElement('div');
  el.className = 'bot-label';
  const nm = document.createElement('div');
  nm.className = 'bname';
  nm.textContent = name;
  const tag = document.createElement('div');
  tag.className = 'tag';
  const bar = document.createElement('div');
  bar.className = 'bbar';
  const fill = document.createElement('div');
  fill.className = 'bfill';
  bar.appendChild(fill);
  el.append(nm, tag, bar);
  labelsEl.appendChild(el);
  return { el, fill, tag };
}

function randomBotLoadout(bot) {
  bot.armor = Math.random() < 0.3 ? 'diamond' : (Math.random() < 0.35 ? 'leather' : 'none');
  bot.holdingBow = Math.random() < 0.28;
  bot.bounty = Math.random() < 0.18 ? randInt(2, 6) * 100 : 0;
  bot.gold = randInt(20, 120);
  const parts = bot.group.userData.parts;
  if (bot.armor === 'diamond') {
    parts.body.material.color.setHex(0x7fd4e8);
    parts.legL.material.color.setHex(0x5fb8d0);
    parts.legR.material.color.setHex(0x5fb8d0);
  } else if (bot.armor === 'leather') {
    parts.body.material.color.setHex(0x9c6b30);
    parts.legL.material.color.setHex(0x6b4a22);
    parts.legR.material.color.setHex(0x6b4a22);
  }
  parts.bow.visible = bot.holdingBow;
  bot.label.tag.textContent = bot.holdingBow ? '🏹' : '';
}

function spawnBot(bot, initial = false) {
  const p = randomSpawnPoint(initial ? 12 : 10);
  bot.group.position.set(p.x, 0, p.z);
  bot.group.visible = true;
  bot.alive = true;
  bot.hp = bot.maxHp;
  bot.respawn = 0;
  bot.attackCd = rand(0.2, 1.2);
  bot.hitFlash = 0;
  bot.target.set(rand(-24, 24), 0, rand(-24, 24));
  bot.wander = rand(1, 3);
  bot.kills = bot.kills || 0;
  bot.stunUntil = 0; bot.slowUntil = 0; bot.weakUntil = 0;
  bot.noAbsorbUntil = 0;
  bot.velY = 0; bot.airborne = false;
  bot.firstArrowHit = false;
  bot.duelistBlocked = 0;
  bot.blockedByPlayer = 0;
  bot.arrowHitUntil = 0;
  bot.firstStrikeDone = false;
  if (bot.isBeast) { bot.isBeast = false; bot.maxHp = CONFIG.botMaxHp; bot.group.scale.setScalar(1); bot.bounty = 0; }
  bot.label.el.style.display = '';
  bot.label.fill.style.width = '100%';
  randomBotLoadout(bot);
}

function createBots() {
  const names = [...CONFIG.botNames].sort(() => Math.random() - 0.5);
  for (let i = 0; i < CONFIG.botCount; i++) {
    const name = names[i % names.length];
    const group = createBotMesh(pick(CONFIG.botColors));
    scene.add(group);
    const label = createBotLabel(name);
    const bot = {
      id: nextBotId++, name, group, label,
      hp: CONFIG.botMaxHp, maxHp: CONFIG.botMaxHp,
      alive: true, respawn: 0, attackCd: 0, hitFlash: 0,
      kills: 0, target: new THREE.Vector3(), wander: 1, walk: 0, swing: 0,
      armor: 'none', holdingBow: false, bounty: 0, gold: 50,
      stunUntil: 0, slowUntil: 0, weakUntil: 0, noAbsorbUntil: 0,
      velY: 0, airborne: false, firstArrowHit: false, duelistBlocked: 0, blockedByPlayer: 0,
      arrowHitUntil: 0, firstStrikeDone: false, isBeast: false,
    };
    bots.push(bot);
    spawnBot(bot, true);
  }
}

// ---------------------------------------------------------------------------
// Arrows
// ---------------------------------------------------------------------------
const arrows = [];

function spawnArrow(origin, dir, speed, damage, owner, ownerBot = null, opts = {}) {
  const shaftMat = new THREE.MeshLambertMaterial({ color: opts.lucky ? 0xffd54a : 0xdddddd });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.7, 5), shaftMat);
  shaft.rotation.x = Math.PI / 2;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 5), new THREE.MeshLambertMaterial({ color: 0x333333 }));
  tip.rotation.x = Math.PI / 2;
  tip.position.z = 0.4;
  const group = new THREE.Group();
  group.add(shaft, tip);
  group.position.copy(origin);
  scene.add(group);
  arrows.push({
    group, pos: origin.clone(), vel: dir.clone().multiplyScalar(speed),
    damage, owner, ownerBot, life: 4,
    homing: !!opts.homing, lucky: !!opts.lucky, power: opts.power ?? 1, trueFrac: opts.trueFrac ?? 0,
    teleport: !!opts.teleport,
  });
}

function clearArrows() {
  for (const a of arrows) scene.remove(a.group);
  arrows.length = 0;
}

function arrowHitsWorld(pos) {
  if (Math.abs(pos.x) > CONFIG.arenaHalf - 0.6 || Math.abs(pos.z) > CONFIG.arenaHalf - 0.6) return true;
  if (pos.y < 0.05) return true;
  if (pos.y < 5.4) {
    for (const o of obstacles) {
      if (pos.x > o.minX && pos.x < o.maxX && pos.z > o.minZ && pos.z < o.maxZ) return true;
    }
  }
  return false;
}

const tmpA = new THREE.Vector3();
function updateArrows(dt) {
  for (let i = arrows.length - 1; i >= 0; i--) {
    const a = arrows[i];
    a.life -= dt;
    let remove = a.life <= 0;

    if (!remove && a.homing && a.owner === 'player') {
      let best = null, bd = 1e9;
      for (const bot of bots) {
        if (!bot.alive) continue;
        const d = bot.group.position.distanceTo(a.pos);
        if (d < bd) { bd = d; best = bot; }
      }
      if (best) {
        tmpA.set(best.group.position.x, 1.2, best.group.position.z).sub(a.pos).normalize().multiplyScalar(a.vel.length());
        a.vel.lerp(tmpA, Math.min(1, dt * 5));
      }
    }

    a.vel.y -= 9 * dt;
    a.pos.addScaledVector(a.vel, dt);
    a.group.position.copy(a.pos);
    a.group.lookAt(tmpA.copy(a.pos).add(a.vel));

    if (!remove && arrowHitsWorld(a.pos)) remove = true;

    if (!remove && a.owner === 'player') {
      // What doesn't kill you: your own arrow hitting you heals
      if (a.life < 3.5 && !player.dead && Math.hypot(player.pos.x - a.pos.x, player.pos.z - a.pos.z) < 0.6 && a.pos.y > player.pos.y && a.pos.y < player.pos.y + 2.1) {
        const wky = ench("What doesn't kill you");
        if (wky && cd('wky', 3)) { heal(tierVal(wky, [0, 3, 5, 7])); feed("💚 What doesn't kill you — healed!", 'good'); }
        remove = true;
      }
      if (!remove) for (const bot of bots) {
        if (!bot.alive) continue;
        const dx = bot.group.position.x - a.pos.x;
        const dz = bot.group.position.z - a.pos.z;
        if (dx * dx + dz * dz < 0.6 * 0.6 && a.pos.y > 0 && a.pos.y < 2.3) {
          onArrowHit(bot, a);
          remove = true;
          break;
        }
      }
    } else if (!remove && a.owner === 'bot') {
      const dx = player.pos.x - a.pos.x;
      const dz = player.pos.z - a.pos.z;
      if (!player.dead && dx * dx + dz * dz < 0.55 * 0.55 && a.pos.y > player.pos.y && a.pos.y < player.pos.y + 2.1) {
        // Bullet Time: blocking with a sword makes arrows miss + heals
        const bt = heldEnch('Bullet Time');
        if (player.held === 'sword' && player.blocking && bt) {
          heal(tierVal(bt, [0, 1, 2, 3]));
          feed('Bullet Time — arrow deflected!', 'good');
        } else {
          damagePlayer(a.damage, a.ownerBot, { isArrow: true });
        }
        remove = true;
      }
    }

    if (remove) {
      if (a.teleport && a.owner === 'player' && !player.dead) {
        const tp = a.pos.clone(); tp.y = 0; resolveObstacles(tp, CONFIG.playerRadius);
        player.pos.copy(tp); player.vel.set(0, 0, 0); player.knock.set(0, 0, 0);
        feed('✨ Telebow — teleported!', 'good');
      }
      scene.remove(a.group);
      arrows.splice(i, 1);
    }
  }
}

function onArrowHit(bot, arrow) {
  const be = (n) => enchLevelFrom(getEquipped('bow'), n);
  const dist = Math.hypot(bot.group.position.x - player.pos.x, bot.group.position.z - player.pos.z);
  let dmg = arrow.damage;
  let l;

  if ((l = be('Fletching'))) dmg *= 1 + tierVal(l, [0, 0.07, 0.12, 0.20]);
  if ((l = be('Jumpspammer')) && !player.onGround) dmg *= 1 + tierVal(l, [0, 0.10, 0.16, 0.24]);
  if ((l = be('Sniper')) && dist >= 24) dmg *= 1 + tierVal(l, [0, 0.09, 0.18, 0.30]);
  if ((l = be('Spammer and Proud')) && dist <= 8) dmg *= 1 + tierVal(l, [0, 0.09, 0.15, 0.21]);
  if ((l = be('First Shot')) && !bot.firstArrowHit) { dmg *= 1 + tierVal(l, [0, 0.10, 0.16, 0.25]); bot.firstArrowHit = true; }

  if ((l = be('Chipping'))) botTakeDamage(bot, tierVal(l, [0, 1, 2, 3]), { isTrue: true });

  // True Shot
  const ts = be('True Shot');
  if (ts) {
    const trueDmg = dmg * tierVal(ts, [0, 0.25, 0.35, 0.45]) + tierVal(ts, [0, 0, 0.5, 1]);
    dmg -= trueDmg;
    botTakeDamage(bot, trueDmg, { isTrue: true });
  }

  player.arrowHitCounter += 1;
  player.arrowStreak += 1;
  bot.arrowHitUntil = now() + 5;
  progressContract('arrows', 1);
  if (hasPerk('spammer')) player.arrows = Math.min(999, player.arrows + 3);
  if (hasPerk('vampire') && arrow.power >= 0.99) heal(3);
  if (ench('Mixed Combat')) player.mixedCombatReady = true;
  if (hasPerk('recon')) {
    player.reconCounter += 1;
    if (player.reconCounter % 4 === 0) { dmg *= 1.5; addXp(40); feed('🎯 Recon!', 'good'); }
  }
  if (arrow.teleport) { const tb = heldEnch('Telebow'); if (tb) player.cds.telebow = Math.max(0, (player.cds.telebow || 0) - 3); }

  // Push comes to shove
  const pts = be('Push comes to shove');
  if (pts && player.arrowHitCounter % 3 === 0) {
    dmg += tierVal(pts, [0, 0, 1, 2]);
    knockBot(bot, 2.5 + pts);
  }

  botTakeDamage(bot, dmg);

  if (!bot.alive) return;

  // On-hit bow effects
  if ((l = be('Wasp'))) { bot.weakUntil = now() + tierVal(l, [0, 6, 11, 16]); bot.weakPct = 0.25 * l; }
  if ((l = be('Pin down')) && arrow.power >= 0.99) { bot.slowUntil = now() + tierVal(l, [0, 3,5,10]); bot.slowedByPin = true; }
  if ((l = be('Sprint Drain'))) {
    if (l === 1) speedBoost(1, 3);
    else if (l === 2) { speedBoost(1, 5); bot.slowUntil = now() + 3; }
    else { speedBoost(2, 7); bot.slowUntil = now() + 3; }
  }
  if ((l = be('Faster than their shadow'))) {
    const need = l === 1 ? 3 : 2;
    if (player.arrowStreak >= need) { speedBoost(l === 1 ? 2 : (l === 2 ? 3 : 4), 4); player.arrowStreak = 0; }
  }
  if ((l = be('Parasite'))) heal(tierVal(l, [0, 0.5, 1, 2]));
  if ((l = be('Bottomless Quiver'))) player.arrows = Math.min(999, player.arrows + tierVal(l, [0, 1, 3, 8]));
  if ((l = be('Critically Rich')) && arrow.power >= 0.99) gainGold(tierVal(l, [0, 2, 4, 6]));
  if ((l = be('Strike Gold')) && cd('strikeGold', 1)) gainGold(tierVal(l, [0, 1, 2, 3]));
  if ((l = be('Pullbow'))) {
    const pull = tierVal(l, [0, 2.5, 4, 7]);
    const dir = new THREE.Vector3(player.pos.x - bot.group.position.x, 0, player.pos.z - bot.group.position.z).normalize();
    bot.group.position.addScaledVector(dir, pull);
    if (l >= 2) {
      for (const b of bots) {
        if (b === bot || !b.alive) continue;
        if (b.group.position.distanceTo(bot.group.position) < 5) b.group.position.addScaledVector(dir, pull * 0.7);
      }
    }
    resolveObstacles(bot.group.position, 0.45);
  }
  if ((l = be('Explosive')) && cd('explosive', tierVal(l, [0, 5, 3, 5]))) {
    const boom = tierVal(l, [0, 1, 2, 3]);
    for (const b of bots) {
      if (!b.alive) continue;
      if (b.group.position.distanceTo(bot.group.position) < 4.5) {
        botTakeDamage(b, boom, { isTrue: true });
        knockBot(b, 2);
      }
    }
    feed('💥 Explosive!', 'epic');
  }
  if ((l = be('Devil Chicks!'))) {
    const boom = 1.2 * l;
    for (const b of bots) {
      if (!b.alive) continue;
      if (b.group.position.distanceTo(bot.group.position) < 4) {
        botTakeDamage(b, boom, { isTrue: true });
        knockBot(b, 2.2);
      }
    }
    feed('🐔 Devil Chicks!', 'epic');
  }
}

// ---------------------------------------------------------------------------
// Cooldown helper (per-name, seconds)
// ---------------------------------------------------------------------------
function cd(name, seconds) {
  const t = now();
  if ((player.cds[name] || 0) > t) return false;
  player.cds[name] = t + seconds;
  return true;
}

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------
let audioCtx = null;
function initAudio() {
  if (audioCtx) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  } catch { /* audio unavailable */ }
}
function beep(freq, dur, type = 'square', gain = 0.045, slideTo = 0) {
  if (!audioCtx) return;
  try {
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* ignore */ }
}
const sfxHit = () => beep(220, 0.07, 'square', 0.05, 120);
const sfxKill = () => { beep(440, 0.08, 'square', 0.05); setTimeout(() => beep(660, 0.12, 'square', 0.05), 70); };
const sfxLevelUp = () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.12, 'triangle', 0.06), i * 90)); };
const sfxHurt = () => beep(140, 0.12, 'sawtooth', 0.06, 80);
const sfxDeath = () => { beep(200, 0.3, 'sawtooth', 0.06, 60); setTimeout(() => beep(120, 0.4, 'sawtooth', 0.05, 50), 150); };
const sfxBuy = () => { beep(880, 0.06, 'triangle', 0.05); setTimeout(() => beep(1320, 0.1, 'triangle', 0.05), 60); };
const sfxBow = () => beep(320, 0.08, 'triangle', 0.04, 520);
const sfxMagic = () => { [660, 880, 1320].forEach((f, i) => setTimeout(() => beep(f, 0.1, 'sine', 0.05), i * 70)); };

// ---------------------------------------------------------------------------
// HUD
// ---------------------------------------------------------------------------
const feedItems = [];
function feed(text, cls = '') {
  feedItems.push({ text, cls, t: 6 });
  if (feedItems.length > 7) feedItems.shift();
  renderFeed();
}
function renderFeed() {
  const el = $('feed');
  el.innerHTML = '';
  for (const item of feedItems) {
    const d = document.createElement('div');
    d.className = `msg ${item.cls}`;
    d.textContent = item.text;
    el.appendChild(d);
  }
}

function renderBoard() {
  const entries = [
    { name: 'You', kills: player.kills, me: true },
    ...bots.map((b) => ({ name: b.name, kills: b.kills, me: false })),
  ];
  entries.sort((a, b) => b.kills - a.kills);
  const ol = $('board');
  ol.innerHTML = '';
  for (const e of entries.slice(0, 5)) {
    const li = document.createElement('li');
    if (e.me) li.className = 'me';
    const n = document.createElement('span');
    n.textContent = e.name;
    const k = document.createElement('span');
    k.textContent = `${e.kills} kills`;
    li.append(n, k);
    ol.appendChild(li);
  }
}

const tmpVec = new THREE.Vector3();
function updateLabels() {
  const w = window.innerWidth, h = window.innerHeight;
  for (const bot of bots) {
    if (!bot.alive) { bot.label.el.style.display = 'none'; continue; }
    tmpVec.set(bot.group.position.x, 2.25 + bot.group.position.y, bot.group.position.z);
    tmpVec.project(camera);
    if (tmpVec.z > 1 || tmpVec.z < -1) { bot.label.el.style.display = 'none'; continue; }
    bot.label.el.style.display = '';
    bot.label.el.style.transform = `translate(-50%, -100%) translate(${(tmpVec.x * 0.5 + 0.5) * w}px, ${(-tmpVec.y * 0.5 + 0.5) * h}px)`;
  }
}

function xpToNext() {
  if (player.level >= CONFIG.maxLevel) return 0;
  return Math.round(baseXpForLevel(player.level) * PRESTIGE_TABLE[player.prestige][0]);
}

function updateHud() {
  $('level').textContent = roman(player.level);
  $('level').style.color = bracketColor(player.prestige);
  $('xp-text').textContent = player.level >= CONFIG.maxLevel ? 'MAX' : `${Math.floor(player.xp)} / ${xpToNext()}`;
  $('xp-fill').style.width = player.level >= CONFIG.maxLevel ? '100%' : `${clamp((player.xp / xpToNext()) * 100, 0, 100)}%`;
  $('prestige-label').textContent = roman(player.prestige);
  $('prestige-label').style.color = bracketColor(player.prestige);
  $('renown').textContent = String(player.renown);
  $('gold').textContent = String(Math.floor(player.gold));
  $('kills').textContent = String(player.kills);
  $('streak').textContent = String(player.streak);
  $('bounty').textContent = String(Math.floor(player.bounty));
  $('contract').textContent = player.contract ? `${player.contract.text} (${Math.min(player.contract.have, player.contract.need)}/${player.contract.need})` : '—';
  const evb = $('event-banner');
  if (evb) {
    if (event.active) { evb.style.display = ''; evb.textContent = `👹 BEAST EVENT — ${Math.max(0, Math.ceil(event.until - now()))}s left`; }
    else evb.style.display = 'none';
  }
  const itm = $('items');
  if (itm) itm.textContent = `X: 🥚${player.items.eggs} ❄${player.items.snowballs} 🧨${player.items.tnt + player.items.instaboom} ⛄${player.items.snowBlocks} 🪵${player.items.planks}`;
  $('hp-fill').style.width = `${clamp((player.hp / player.maxHp) * 100, 0, 100)}%`;
  $('abs-fill').style.width = `${clamp((player.absorption / player.maxHp) * 100, 0, 100)}%`;
  $('hp-text').textContent = `${Math.max(0, Math.ceil(player.hp))}${player.absorption > 0 ? ' +' + Math.ceil(player.absorption) : ''} / ${player.maxHp}`;
  const ms = getEquipped('sword');
  $('weapon').textContent = player.held === 'bow'
    ? (getEquipped('bow') ? getEquipped('bow').name : 'Bow')
    : (ms ? ms.name : CONFIG.weapons[player.weapon].name);
  $('mystic-tag').textContent = (player.held === 'sword' ? (ms ? '✦' : '') : (getEquipped('bow') ? '✦' : ''));
  $('bow').textContent = getEquipped('bow') ? getEquipped('bow').name : 'Bow';
  $('arrows').textContent = String(player.arrows);
  $('armor').textContent = player.armor ? 'Diamond Armor' : 'None';
  $('apples').textContent = String(player.apples);
  $('bots-alive').textContent = String(bots.filter((b) => b.alive).length);
  $('vignette').style.opacity = String(clamp(hurtFlash, 0, 1));
}

function showOverlay(title, sub, showButton) {
  $('overlay-title').textContent = title;
  $('overlay-sub').textContent = sub;
  $('play-btn').style.display = showButton ? '' : 'none';
  const controls = document.querySelector('#overlay .controls');
  if (controls) controls.style.display = showButton ? '' : 'none';
  $('overlay').classList.remove('hidden');
}
function hideOverlay() { $('overlay').classList.add('hidden'); }

// ---------------------------------------------------------------------------
// Player resources / progression
// ---------------------------------------------------------------------------
function heal(amount) {
  if (player.dead) return;
  player.hp = Math.min(player.maxHp, player.hp + amount);
}
function addAbsorption(amount, max = 16) {
  player.absorption = Math.min(max, player.absorption + amount);
}
function gainGold(amount) {
  if (amount <= 0) return;
  player.gold += amount;
  player.prestigeGold += amount;
  progressContract('gold', Math.round(amount));
}
function speedBoost(level, seconds) {
  const t = now();
  if (player.speedUntil > t && player.speedLevel > level) {
    player.speedUntil = Math.max(player.speedUntil, t + seconds);
    return;
  }
  player.speedLevel = level;
  player.speedUntil = Math.max(player.speedUntil, t + seconds);
}
function resistBoost(level, seconds) {
  const t = now();
  if (player.resistUntil > t && player.resistLevel > level) {
    player.resistUntil = Math.max(player.resistUntil, t + seconds);
    return;
  }
  player.resistLevel = level;
  player.resistUntil = Math.max(player.resistUntil, t + seconds);
}
function regen(rate, seconds) {
  player.regenRate = Math.max(player.regenRate || 0, rate);
  player.regenUntil = Math.max(player.regenUntil, now() + seconds);
}

function addXp(amount) {
  if (player.level >= CONFIG.maxLevel || amount <= 0) return 0;
  player.xp += amount;
  let gained = 0;
  while (player.level < CONFIG.maxLevel && player.xp >= xpToNext()) {
    player.xp -= xpToNext();
    player.level += 1;
    gained += 1;
  }
  if (gained) {
    if (player.level >= CONFIG.maxLevel) {
      player.xp = 0;
      feed(`LEVEL 120! You can now prestige (press P)`, 'epic');
    } else {
      feed(`LEVEL UP! You are now level ${player.level}`, 'gold');
    }
    sfxLevelUp();
  }
  saveProgress();
  return gained;
}

function canPrestige() {
  return player.level >= CONFIG.maxLevel && player.prestige < CONFIG.maxPrestige && player.prestigeGold >= PRESTIGE_TABLE[player.prestige][1];
}

function doPrestige() {
  if (!canPrestige()) return false;
  player.prestige += 1;
  const gain = renownGainForPrestige(player.prestige);
  player.renown += gain;
  player.level = upgLevel('fast_pass') ? 50 : 1;
  player.xp = 0;
  player.gold = 0;
  player.prestigeGold = 0;
  player.streak = 0;
  player.maxHp = computeMaxHp();
  player.hp = player.maxHp;
  player.absorption = 0;
  feed(`⭐ PRESTIGE ${roman(player.prestige)}! +${gain} renown`, 'epic');
  sfxMagic();
  saveProgress();
  renderPrestige();
  renderBoard();
  return true;
}

function buyRenown(id) {
  const u = RENOWN_UPGRADES.find((x) => x.id === id);
  if (!u) return false;
  const lvl = upgLevel(id);
  if (lvl >= u.max || player.prestige < u.req) return false;
  const cost = u.costs[lvl];
  if (player.renown < cost) return false;
  player.renown -= cost;
  player.upgrades[id] = lvl + 1;
  if (id === 'extra_hearts') { player.maxHp = computeMaxHp(); player.hp = Math.min(player.maxHp, player.hp + 2); }
  feed(`Bought ${u.name} ${roman(lvl + 1)}`, 'gold');
  sfxBuy();
  saveProgress();
  renderPrestige();
  return true;
}

function saveProgress() {
  try {
    localStorage.setItem(CONFIG.saveKey, JSON.stringify({
      gold: player.gold, prestigeGold: player.prestigeGold, xp: player.xp, level: player.level,
      prestige: player.prestige, renown: player.renown, kills: player.kills, bestStreak: player.bestStreak,
      weapon: player.weapon, armor: player.armor,
      mystics: player.mystics, equipped: player.equipped, fresh: player.fresh, upgrades: player.upgrades,
      perks: player.perks, perkActive: player.perkActive, items: player.items,
      nextMysticId,
    }));
  } catch { /* storage unavailable */ }
}

// ---------------------------------------------------------------------------
// Shop
// ---------------------------------------------------------------------------
function ownsUpgrade(id) {
  if (id === 'iron') return player.weapon === 'iron' || player.weapon === 'diamond';
  if (id === 'diamond') return player.weapon === 'diamond';
  if (id === 'armor') return player.armor;
  return false;
}

function buyItem(id) {
  const item = CONFIG.shop.find((i) => i.id === id);
  if (!item || ownsUpgrade(id)) return false;
  if (player.gold < item.cost) { feed(`Not enough gold for ${item.name} (${item.cost} needed)`, 'bad'); return false; }
  player.gold -= item.cost;
  if (id === 'iron') player.weapon = 'iron';
  else if (id === 'diamond') player.weapon = 'diamond';
  else if (id === 'armor') player.armor = true;
  updateViewmodel();
  feed(`Bought ${item.name}!`, 'gold');
  sfxBuy();
  saveProgress();
  renderShop();
  return true;
}

function renderShop() {
  const list = $('shop-items');
  list.innerHTML = '';
  for (const item of CONFIG.shop) {
    const owned = ownsUpgrade(item.id);
    const row = document.createElement('div');
    row.className = 'shop-item';
    const left = document.createElement('div');
    const nm = document.createElement('div'); nm.className = 'name'; nm.textContent = item.name;
    const ds = document.createElement('div'); ds.className = 'desc'; ds.textContent = item.desc;
    left.append(nm, ds);
    const right = document.createElement('div');
    right.style.cssText = 'display:flex;align-items:center;gap:12px';
    const cost = document.createElement('span'); cost.className = 'cost'; cost.textContent = owned ? 'OWNED' : `${item.cost} gold`;
    const btn = document.createElement('button');
    btn.className = 'btn small'; btn.textContent = owned ? '✓' : 'Buy';
    btn.disabled = owned || player.gold < item.cost;
    btn.addEventListener('click', () => buyItem(item.id));
    right.append(cost, btn);
    row.append(left, right);
    list.appendChild(row);
  }
  $('shop-gold').textContent = String(Math.floor(player.gold));
}

// ---------------------------------------------------------------------------
// Mystic Well & mystic items
// ---------------------------------------------------------------------------
function rollEnchants(kind, tier) {
  const pool = ENCHANTS[kind];
  const supported = (n) => !UNSUPPORTED_ENCHANTS.has(n);
  const commons = Object.keys(pool).filter((n) => !pool[n].rare && supported(n));
  const rares = Object.keys(pool).filter((n) => pool[n].rare && supported(n));
  const out = [];
  const add = (name, level) => {
    if (!out.find((e) => e.name === name)) out.push({ name, level });
  };
  if (tier === 1) {
    add(pick(commons), randInt(1, 2));
  } else if (tier === 2) {
    const count = randInt(1, 2);
    let guard = 0;
    while (out.length < count && guard++ < 50) add(pick(commons), randInt(1, 2));
  } else {
    add(pick(rares), randInt(1, 3));
    const count = randInt(2, 3);
    let guard = 0;
    while (out.length < count && guard++ < 50) add(pick(commons), randInt(1, 3));
  }
  return out;
}

function createMystic(kind, tier) {
  const base = MYSTIC_BASE[kind];
  return {
    id: 'm' + (nextMysticId++),
    kind,
    name: `${base.name} ${roman(tier)}`,
    tier,
    lives: base.lives,
    maxLives: base.lives,
    enchants: rollEnchants(kind, tier),
  };
}

function wellCost(tier) {
  const cost = WELL_COSTS[tier] * (1 - 0.05 * upgLevel('scam_artist'));
  return Math.round(cost);
}
function wellRequirementMet(kind, tier) {
  return upgLevel('mysticism') >= WELL_REQ[kind][tier];
}
function freshNeeded(kind, tier) {
  let n = 1;
  if (tier === 3) n += 1; // sacrifice a fresh pants
  if (kind === 'pants' && tier === 3) n = 3; // fresh pants + sacrifice pants + ... keep simple: 2 fresh pants
  if (kind === 'pants' && tier === 3) n = 2;
  return n;
}

function enchantFresh(kind, tier) {
  if (!wellRequirementMet(kind, tier)) {
    const need = WELL_REQ[kind][tier];
    return { ok: false, msg: `Requires Mysticism ${roman(need)}` };
  }
  if ((player.fresh[kind] || 0) < 1) return { ok: false, msg: `No fresh ${kind} — kill bots to find one` };
  if (tier === 3 && (player.fresh.pants || 0) < 1) return { ok: false, msg: 'Tier III needs a fresh pants sacrifice' };
  const cost = wellCost(tier);
  if (player.gold < cost) return { ok: false, msg: `Not enough gold (${cost} needed)` };
  player.gold -= cost;
  player.fresh[kind] -= 1;
  if (tier === 3) player.fresh.pants -= 1;
  const item = createMystic(kind, tier);
  player.mystics.push(item);
  if (!player.equipped[kind]) equipMystic(item.id, true);
  feed(`Enchanted ${item.name}: ${item.enchants.map((e) => `${e.name} ${roman(e.level)}`).join(', ')}`, 'epic');
  sfxMagic();
  saveProgress();
  renderMystic();
  return { ok: true, item };
}

function equipMystic(id, silent = false) {
  const item = player.mystics.find((m) => m.id === id);
  if (!item) return;
  player.equipped[item.kind] = item.id;
  player.maxHp = computeMaxHp();
  player.hp = Math.min(player.hp, player.maxHp);
  updateViewmodel();
  if (!silent) { feed(`Equipped ${item.name}`, ''); sfxBuy(); }
  saveProgress();
  renderMystic();
}

function repairMystic(id) {
  const item = player.mystics.find((m) => m.id === id);
  if (!item || item.lives >= item.maxLives) return false;
  const cost = (item.maxLives - item.lives) * REPAIR_COST_PER_LIFE;
  if (player.gold < cost) { feed(`Repair needs ${cost} gold`, 'bad'); return false; }
  player.gold -= cost;
  item.lives = item.maxLives;
  feed(`Repaired ${item.name}`, 'gold');
  sfxBuy();
  saveProgress();
  renderMystic();
  return true;
}

function enchantSummary(e) {
  const pool = ENCHANTS;
  for (const kind of ['sword', 'bow', 'pants']) {
    if (pool[kind] && pool[kind][e.name]) {
      return { rare: pool[kind][e.name].rare, desc: pool[kind][e.name].tiers[roman(e.level)] || '' };
    }
  }
  return { rare: false, desc: '' };
}

function renderMystic() {
  // Tabs
  for (const tab of document.querySelectorAll('#mystic-tabs .tab')) {
    tab.classList.toggle('active', tab.dataset.kind === mysticTab);
  }
  // Well options
  const well = $('mystic-well');
  well.innerHTML = '';
  const kind = mysticTab;
  const base = MYSTIC_BASE[kind];
  for (const tier of [1, 2, 3]) {
    const req = WELL_REQ[kind][tier];
    const met = wellRequirementMet(kind, tier);
    const cost = wellCost(tier);
    const sacrifice = tier === 3 ? ' + 1 fresh pants' : '';
    const row = document.createElement('div');
    row.className = 'shop-item';
    const left = document.createElement('div');
    const nm = document.createElement('div'); nm.className = 'name';
    nm.textContent = `${base.icon} ${base.name} — Tier ${roman(tier)}`;
    const ds = document.createElement('div'); ds.className = 'desc';
    ds.textContent = tier === 1 ? '1 common enchant (I–II).'
      : tier === 2 ? '1–2 common enchants (I–II).'
      : '1 RARE enchant + 1–2 common enchants (I–III).';
    left.append(nm, ds);
    const right = document.createElement('div');
    right.style.cssText = 'display:flex;align-items:center;gap:12px';
    const c = document.createElement('span'); c.className = 'cost';
    c.textContent = met ? `${cost} gold${sacrifice}` : `Mysticism ${roman(req)} required`;
    const btn = document.createElement('button');
    btn.className = 'btn small'; btn.textContent = 'Enchant';
    btn.disabled = !met || (player.fresh[kind] || 0) < 1 || player.gold < cost || (tier === 3 && (player.fresh.pants || 0) < 1);
    btn.addEventListener('click', () => enchantFresh(kind, tier));
    right.append(c, btn);
    row.append(left, right);
    well.appendChild(row);
  }
  // Fresh counts
  $('mystic-fresh').textContent = `sword ${player.fresh.sword || 0} · bow ${player.fresh.bow || 0} · pants ${player.fresh.pants || 0}`;
  $('mystic-gold').textContent = String(Math.floor(player.gold));

  // Owned mystics
  const list = $('mystic-list');
  list.innerHTML = '';
  if (!player.mystics.length) {
    const empty = document.createElement('div');
    empty.className = 'mystic-item';
    empty.textContent = 'No mystic items yet. Enchant a fresh item above, or find fresh items from kills.';
    list.appendChild(empty);
  }
  for (const item of player.mystics) {
    const equipped = player.equipped[item.kind] === item.id;
    const div = document.createElement('div');
    div.className = 'mystic-item';
    const head = document.createElement('div');
    head.style.cssText = 'display:flex;justify-content:space-between;gap:10px;align-items:center';
    const nm = document.createElement('div'); nm.className = 'mname';
    nm.innerHTML = `${MYSTIC_BASE[item.kind].icon} ${item.name} <span class="tier">T${item.tier}</span>${equipped ? ' <span style="color:#ffaa00">· EQUIPPED</span>' : ''}`;
    const lives = document.createElement('div'); lives.className = 'lives';
    lives.textContent = `♥ ${item.lives}/${item.maxLives} lives`;
    head.append(nm, lives);
    div.appendChild(head);
    for (const e of item.enchants) {
      const sum = enchantSummary(e);
      const en = document.createElement('div');
      en.className = 'ench' + (sum.rare ? ' rare' : '');
      en.textContent = `${sum.rare ? '★ ' : ''}${e.name} ${roman(e.level)}`;
      const de = document.createElement('div');
      de.className = 'mdesc';
      de.textContent = sum.desc;
      div.append(en, de);
    }
    const actions = document.createElement('div');
    actions.className = 'mactions';
    if (!equipped) {
      const eq = document.createElement('button');
      eq.className = 'btn small'; eq.textContent = 'Equip';
      eq.addEventListener('click', () => equipMystic(item.id));
      actions.appendChild(eq);
    }
    if (item.lives < item.maxLives) {
      const cost = (item.maxLives - item.lives) * REPAIR_COST_PER_LIFE;
      const rp = document.createElement('button');
      rp.className = 'btn small secondary'; rp.textContent = `Repair (${cost}g)`;
      rp.disabled = player.gold < cost;
      rp.addEventListener('click', () => repairMystic(item.id));
      actions.appendChild(rp);
    }
    if (actions.children.length) div.appendChild(actions);
    list.appendChild(div);
  }
}

// ---------------------------------------------------------------------------
// Prestige & renown panel
// ---------------------------------------------------------------------------
function renderPrestige() {
  const status = $('prestige-status');
  const next = PRESTIGE_TABLE[player.prestige];
  if (player.prestige >= CONFIG.maxPrestige) {
    status.innerHTML = 'You reached the maximum prestige <b>L</b>. Legend.';
  } else {
    const goldNeed = next[1];
    const goldHave = Math.floor(player.prestigeGold);
    const goldOk = goldHave >= goldNeed;
    const levelOk = player.level >= CONFIG.maxLevel;
    const nextGain = renownGainForPrestige(player.prestige + 1);
    status.innerHTML = `
      Current prestige: <b>${roman(player.prestige)}</b> (XP multiplier <b>${next[0]}×</b>)<br>
      Level: <b>${roman(player.level)} / CXX</b> ${levelOk ? '✅' : '❌'}<br>
      Gold earned this prestige: <b>${goldHave.toLocaleString()} / ${goldNeed.toLocaleString()}</b> ${goldOk ? '✅' : '❌'}<br>
      Next prestige gives: <b>+${nextGain} renown</b> · resets level to <b>${upgLevel('fast_pass') ? 50 : 1}</b>, gold to 0 (mystics &amp; upgrades are kept).`;
  }
  $('prestige-btn').disabled = !canPrestige();
  $('prestige-btn').textContent = canPrestige() ? `Prestige to ${roman(player.prestige + 1)}!` : 'Prestige (need level 120 + gold)';
  $('prestige-renown').textContent = String(player.renown);
  $('prestige-gold').textContent = String(Math.floor(player.gold));

  const shop = $('renown-shop');
  shop.innerHTML = '';
  for (const u of RENOWN_UPGRADES) {
    const lvl = upgLevel(u.id);
    const maxed = lvl >= u.max;
    const locked = player.prestige < u.req;
    const cost = maxed ? 0 : u.costs[lvl];
    const row = document.createElement('div');
    row.className = 'upg-item' + (locked ? ' locked' : '');
    const left = document.createElement('div');
    const nm = document.createElement('div'); nm.className = 'name';
    nm.textContent = `${u.name}${u.max > 1 ? ' ' + roman(lvl) + (maxed ? ' (MAX)' : '') : (maxed ? ' ✓' : '')}`;
    const ds = document.createElement('div'); ds.className = 'desc'; ds.textContent = u.desc;
    left.append(nm, ds);
    const right = document.createElement('div');
    right.style.cssText = 'display:flex;align-items:center;gap:10px';
    const c = document.createElement('span'); c.className = 'cost';
    c.textContent = locked ? `Prestige ${roman(u.req)}+` : maxed ? 'MAX' : `${cost} renown`;
    const btn = document.createElement('button');
    btn.className = 'btn small'; btn.textContent = maxed ? '✓' : 'Buy';
    btn.disabled = locked || maxed || player.renown < cost;
    btn.addEventListener('click', () => buyRenown(u.id));
    right.append(c, btn);
    row.append(left, right);
    shop.appendChild(row);
  }
  renderPerks();
}

function renderPerks() {
  const wrap = $('perks-shop');
  if (!wrap) return;
  wrap.innerHTML = '';
  for (const pk of PERKS) {
    const owned = player.perks.includes(pk.id);
    const active = player.perkActive.includes(pk.id);
    const locked = player.level < pk.level;
    const row = document.createElement('div');
    row.className = 'upg-item' + (locked && !owned ? ' locked' : '');
    const left = document.createElement('div');
    const nm = document.createElement('div'); nm.className = 'name';
    nm.textContent = `${pk.name}${active ? ' · ACTIVE' : ''}`;
    const ds = document.createElement('div'); ds.className = 'desc';
    ds.textContent = `${pk.desc} (level ${pk.level}+)`;
    left.append(nm, ds);
    const right = document.createElement('div');
    right.style.cssText = 'display:flex;align-items:center;gap:10px';
    const c = document.createElement('span'); c.className = 'cost';
    c.textContent = owned ? (active ? 'on' : 'off') : `${pk.cost} gold`;
    const btn = document.createElement('button');
    btn.className = 'btn small';
    btn.textContent = owned ? (active ? 'Deactivate' : 'Activate') : 'Buy';
    btn.disabled = !owned && (locked || player.gold < pk.cost);
    btn.addEventListener('click', () => { if (owned) togglePerk(pk.id); else buyPerk(pk.id); });
    right.append(c, btn);
    row.append(left, right);
    wrap.appendChild(row);
  }
}

// ---------------------------------------------------------------------------
// Panel management
// ---------------------------------------------------------------------------
function openPanel(name) {
  if (player.dead) return;
  activePanel = name;
  $('overlay').classList.add('hidden');
  if (name === 'shop') { renderShop(); $('shop').classList.remove('hidden'); }
  if (name === 'mystic') { renderMystic(); $('mystic').classList.remove('hidden'); }
  if (name === 'prestige') { renderPrestige(); $('prestige').classList.remove('hidden'); }
  if (document.pointerLockElement === canvas) document.exitPointerLock();
}

function closePanel(relock = true) {
  if (!activePanel) return;
  $('shop').classList.add('hidden');
  $('mystic').classList.add('hidden');
  $('prestige').classList.add('hidden');
  activePanel = null;
  if (relock && !player.dead) requestLock();
  else if (!player.dead) showOverlay('THE PIT 3D', 'Click to jump back in.', true);
}

function togglePanel(name) {
  if (activePanel === name) closePanel(false);
  else openPanel(name);
}

// ---------------------------------------------------------------------------
// Combat
// ---------------------------------------------------------------------------
function swordBaseDamage() {
  if (getEquipped('sword')) return MYSTIC_BASE.sword.baseDmg;
  return CONFIG.weapons[player.weapon].dmg;
}
function bowBaseDamage() {
  return getEquipped('bow') ? MYSTIC_BASE.bow.baseDmg : 8;
}

function computeSwordDamage(bot, isCrit) {
  let mult = 1;
  const e = (n) => heldEnch(n);
  let l;
  if ((l = e('Sharp'))) mult *= 1 + tierVal(l, [0, 0.04, 0.07, 0.12]);
  if ((l = e('Beat the Spammers')) && bot.holdingBow) mult *= 1 + tierVal(l, [0, 0.10, 0.25, 0.40]);
  if ((l = e('Bounty Reaper')) && bot.bounty > 0) mult *= 1 + tierVal(l, [0, 0.07, 0.15, 0.25]);
  if ((l = e('Diamond Stomp')) && bot.armor === 'diamond') mult *= 1 + tierVal(l, [0, 0.06, 0.12, 0.25]);
  if ((l = e('Fancy Raider')) && bot.armor === 'leather') mult *= 1 + tierVal(l, [0, 0.05, 0.09, 0.16]);
  if ((l = e('Grasshopper')) && onGrass(player.pos)) mult *= 1 + tierVal(l, [0, 0.05, 0.09, 0.15]);
  if ((l = e('Gold and Boosted')) && player.absorption > 0) mult *= 1 + tierVal(l, [0, 0.05, 0.09, 0.15]);
  if ((l = e('King Buster')) && bot.hp > bot.maxHp * 0.5) mult *= 1 + tierVal(l, [0, 0.07, 0.13, 0.20]);
  if ((l = e('Punisher')) && bot.hp < bot.maxHp * 0.5) mult *= 1 + tierVal(l, [0, 0.06, 0.12, 0.18]);
  if ((l = e('Pain Focus'))) mult *= 1 + tierVal(l, [0, 0.01, 0.02, 0.05]) * Math.max(0, (player.maxHp - player.hp) / 2);
  if ((l = e('Shark'))) {
    const n = bots.filter((b) => b.alive && b.hp < 12 && b.group.position.distanceTo(player.pos) < 12).length;
    mult *= 1 + tierVal(l, [0, 0.02, 0.04, 0.07]) * n;
  }
  if ((l = e('Revengeance')) && bot.id === player.lastKillerId) mult *= 1 + tierVal(l, [0, 0.08, 0.15, 0.25]);
  if ((l = e('Berserker')) && player.onGround && Math.random() < tierVal(l, [0, 0.12, 0.20, 0.30])) mult *= 1.5;
  if ((l = e('Combo: Damage'))) {
    const need = l === 1 ? 4 : 3;
    if (player.comboHits % need === 0) mult *= 1 + tierVal(l, [0, 0.20, 0.30, 0.45]);
  }
  if ((l = e('Billionaire'))) {
    const cost = tierVal(l, [0, 100, 200, 350]);
    if (player.gold >= cost) { mult *= 1 + tierVal(l, [0, 0.333, 0.667, 1.0]); player._billionaireCost = cost; }
    else player._billionaireCost = 0;
  }
  if (hasPerk('bounty_hunter') && bot.bounty > 0) mult *= 1 + Math.floor(bot.bounty / 100) * 0.01;
  if (hasPerk('strength_chaining') && now() < player.strengthUntil) mult *= 1 + 0.08 * player.strengthStacks;
  if (hasPerk('first_strike') && !bot.firstStrikeDone) mult *= 1.35;
  if (hasPerk('marathon') && player.speedUntil > now()) mult *= 1.18;
  if (ench('Mixed Combat') && player.mixedCombatReady) { mult *= 1 + tierVal(ench('Mixed Combat'), [0, 0.10, 0.20, 0.30]); player.mixedCombatReady = false; }
  if (player.funkyBonus > 0) { mult *= 1 + player.funkyBonus; player.funkyBonus = 0; }
  if (player.steaksStacks > 0 && now() < player.steaksUntil) mult *= 1 + 0.04 * player.steaksStacks;
  if (player.phoenixDmgUntil > now()) mult *= 1 + (player.phoenixDmgBonus || 0);
  if (isCrit) mult *= 1.5;
  return { dmg: swordBaseDamage() * mult, mult };
}

function playerAttack() {
  if (player.dead || player.cooldown > 0 || activePanel) return;
  if (player.held !== 'sword') return;
  player.cooldown = CONFIG.attackCooldown;
  swing = 1;

  const origin = camera.position.clone();
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  dir.y = 0;
  if (dir.lengthSq() < 1e-6) return;
  dir.normalize();

  let best = null, bestDist = Infinity;
  for (const bot of bots) {
    if (!bot.alive) continue;
    const to = new THREE.Vector3(bot.group.position.x - origin.x, 0, bot.group.position.z - origin.z);
    const dist = to.length();
    if (dist > CONFIG.attackRange + 0.5) continue;
    if (dist > 1e-3 && dir.dot(to.clone().normalize()) < 0.5) continue;
    if (dist < bestDist) { bestDist = dist; best = bot; }
  }
  if (!best) return;

  player.comboHits += 1;
  const isCrit = !player.onGround && player.vel.y < 0;
  player._billionaireCost = 0;
  let { dmg } = computeSwordDamage(best, isCrit);
  if (player._billionaireCost) { player.gold -= player._billionaireCost; player._billionaireCost = 0; }

  // Duelist: if we blocked 2 hits from this bot, next strike heals + bonus damage
  const duel = heldEnch('Duelist');
  if (duel && best.duelistBlocked >= 2) {
    heal(tierVal(duel, [0, 1, 2, 3]));
    dmg *= 1 + tierVal(duel, [0, 0.20, 0.40, 0.75]);
    best.duelistBlocked = 0;
  }

  const before = best.hp;
  botTakeDamage(best, dmg);
  sfxHit();

  // Knockback (base + Knockback enchant)
  const kb = new THREE.Vector3(best.group.position.x - player.pos.x, 0, best.group.position.z - player.pos.z);
  const kbl = heldEnch('Knockback');
  if (kb.lengthSq() > 1e-6) {
    const power = 0.55 * (1 + (kbl ? tierVal(kbl, [0, 1.5, 3, 4.5]) : 0));
    kb.normalize().multiplyScalar(power);
    best.group.position.add(kb);
    resolveObstacles(best.group.position, 0.45);
  }

  applySwordOnHit(best, dmg, isCrit, before);
}

function knockBot(bot, strength) {
  const dir = new THREE.Vector3(bot.group.position.x - player.pos.x, 0, bot.group.position.z - player.pos.z);
  if (dir.lengthSq() > 1e-6) {
    dir.normalize().multiplyScalar(strength);
    bot.group.position.add(dir);
    resolveObstacles(bot.group.position, 0.45);
  }
}

function applySwordOnHit(bot, dmg, isCrit, before) {
  const e = (n) => heldEnch(n);
  const t = now();
  let l;

  if ((l = e('Lifesteal'))) heal(Math.min(3, dmg * tierVal(l, [0, 0.04, 0.08, 0.13])));
  if (hasPerk('first_strike') && !bot.firstStrikeDone) { bot.firstStrikeDone = true; speedBoost(1, 5); feed('💥 First Strike!', 'good'); }
  if (hasPerk('vampire')) heal(1);
  if ((l = e('Strike Gold')) && cd('strikeGold', 1)) gainGold(tierVal(l, [0, 1, 2, 3]));
  if ((l = e('Critically Rich')) && isCrit) gainGold(tierVal(l, [0, 2, 4, 6]));
  if ((l = e('Pitpocket')) && bot.gold > 0 && cd('pitpocket', tierVal(l, [0, 25, 20, 13]))) {
    const steal = Math.min(bot.gold, tierVal(l, [0, 15, 20, 25]));
    bot.gold -= steal; gainGold(steal);
    feed(`Pitpocket: stole ${steal}g`, 'gold');
  }
  if ((l = e('Combo: XP')) && player.comboHits % 5 === 0) addXp(tierVal(l, [0, 20, 28, 36]));
  if ((l = e('Combo: Heal')) && player.comboHits % 4 === 0) {
    const amt = tierVal(l, [0, 0.8, 1.6, 2.4]);
    heal(amt); addAbsorption(amt, 16);
  }
  if ((l = e('Combo: Swift'))) {
    const need = l === 1 ? 4 : 3;
    if (player.comboHits % need === 0) speedBoost(l === 1 ? 1 : 2, tierVal(l, [0, 3, 4, 5]));
  }
  if ((l = e('Combo: Perun\'s Wrath'))) {
    const need = l === 1 ? 5 : 4;
    if (player.comboHits % need === 0) {
      let trueDmg = l === 3 ? 2 + (bot.armor === 'diamond' ? 2 : 0) : tierVal(l, [0, 3, 4, 2]);
      botTakeDamage(bot, trueDmg, { isTrue: true });
      feed('⚡ Perun\'s Wrath!', 'epic');
    }
  }
  if ((l = e('Combo: Stun')) && player.comboHits % 5 === 0 && cd('comboStun', 8)) {
    bot.stunUntil = t + tierVal(l, [0, 0.5, 0.8, 1.2]);
    feed('💫 Stunned!', 'good');
  }
  if ((l = e('Executioner')) && bot.alive) {
    const thresh = tierVal(l, [0, 2, 3, 4]);
    if (bot.hp < thresh) { botTakeDamage(bot, thresh, { isTrue: true }); feed('☠️ Executioner!', 'epic'); }
  }
  if ((l = e('Gamble')) && Math.random() < 0.5) {
    damagePlayer(tierVal(l, [0, 2, 4, 6]), bot, { isTrue: true, selfHit: true });
    feed('🎲 Gamble — you hurt yourself!', 'bad');
  }
  if ((l = e('Healer')) && cd('healer', 1)) {
    heal(tierVal(l, [0, 1, 1.5, 2]));
    if (bot.alive && t >= bot.noAbsorbUntil) bot.hp = Math.min(bot.maxHp, bot.hp + tierVal(l, [0, 4, 8, 10]));
  }
  if ((l = e('Hemorrhage')) && cd('hemorrhage', tierVal(l, [0, 6, 4, 2]))) {
    bot.noAbsorbUntil = t + tierVal(l, [0, 4, 4, 5]);
    bot.slowUntil = Math.max(bot.slowUntil, t + tierVal(l, [0, 4, 4, 5]));
  }
  if ((l = e('Speedy Hit')) && cd('speedyHit', tierVal(l, [0, 3, 2, 1]))) speedBoost(1, tierVal(l, [0, 5, 7, 9]));
  if ((l = e('The Punch')) && cd('thePunch', tierVal(l, [0, 30, 25, 20]))) {
    bot.velY = 17; bot.airborne = true;
    feed('👊 THE PUNCH!', 'epic');
  }
  if ((l = e('Crush')) && cd('crush', 1.5)) bot.weakUntil = t + tierVal(l, [0, 0.3, 0.5, 0.7]);
}

function botTakeDamage(bot, dmg, opts = {}) {
  if (!bot.alive) return;
  bot.hp -= dmg;
  bot.hitFlash = 0.18;
  bot.label.fill.style.width = `${clamp((bot.hp / bot.maxHp) * 100, 0, 100)}%`;
  if (bot.hp <= 0) killBot(bot);
}

function killBot(bot) {
  bot.alive = false;
  bot.respawn = CONFIG.botRespawn;
  bot.group.visible = false;
  bot.label.el.style.display = 'none';
  player.lastKillerId = player.lastKillerId === bot.id ? null : player.lastKillerId;
  onBotKilled(bot);
}

function onBotKilled(bot) {
  const e = (n) => ench(n);
  const t = now();
  let l;

  player.kills += 1;
  player.streak += 1;
  player.bestStreak = Math.max(player.bestStreak, player.streak);

  // ---- Gold ----
  let gold = 10 + randInt(3, 12);
  if ((l = e('Gold Bump'))) gold += tierVal(l, [0, 4, 8, 12]);
  if ((l = e('Moctezuma'))) gold += tierVal(l, [0, 6, 12, 18]);
  if ((l = e('Sierra')) && bot.armor === 'diamond') gold += tierVal(l, [0, 30, 60, 90]);
  if (bot.bounty > 0) gold += Math.round(bot.bounty * 0.5);
  let goldMult = 1;
  if ((l = e('Gold Boost'))) goldMult *= 1 + tierVal(l, [0, 0.15, 0.30, 0.45]);
  goldMult *= 1 + 0.025 * upgLevel('gold_boost');
  if (upgLevel('celebrity')) goldMult *= 2;
  if ((l = e('Pit MBA'))) {
    const near = bots.filter((b) => b !== bot && b.alive && b.group.position.distanceTo(player.pos) < 15).length;
    if (near >= 5) goldMult *= 1 + tierVal(l, [0, 0.10, 0.30, 0.50]);
  }
  gainGold(Math.round(gold * goldMult));

  // ---- XP ----
  let xp = 20;
  if ((l = e('XP Bump'))) xp += tierVal(l, [0, 2, 4, 6]);
  xp += upgLevel('xp_bump');
  // streak bonus: +2% per streak (capped +30, Sweaty raises cap / bonus)
  const sweaty = e('Sweaty');
  let streakBonus = Math.min(player.streak, 100) * 0.3;
  let maxStreakBonus = 30;
  if (sweaty) {
    streakBonus *= 1 + tierVal(sweaty, [0, 0.20, 0.40, 0.60]);
    maxStreakBonus += tierVal(sweaty, [0, 0, 50, 100]);
  }
  xp += Math.min(maxStreakBonus, streakBonus);
  let xpMult = 1;
  if ((l = e('XP Boost'))) xpMult *= 1 + tierVal(l, [0, 0.10, 0.20, 0.30]);
  if ((l = e('Pit MBA'))) {
    const near = bots.filter((b) => b !== bot && b.alive && b.group.position.distanceTo(player.pos) < 15).length;
    if (near >= 5) xpMult *= 1 + tierVal(l, [0, 0.10, 0.20, 0.30]);
  }
  addXp(Math.round(xp * xpMult));

  // ---- Heal / buffs on kill ----
  if ((l = e('Guts'))) heal(tierVal(l, [0, 0.5, 1, 2]));
  if ((l = e('Tenacity'))) heal(1 * upgLevel('tenacity')); // 0.5♥ = 1 HP per tier
  if ((l = e('Golden Heart'))) addAbsorption(tierVal(l, [0, 1, 2, 4]), tierVal(l, [0, 8, 10, 12]));
  if ((l = e('Counter-Janitor'))) resistBoost(1, tierVal(l, [0, 2, 3, 5]));
  if ((l = e('Speedy Kill'))) speedBoost(1, tierVal(l, [0, 4, 7, 12]));
  if ((l = e('Electrolytes')) && player.speedUntil > t) {
    player.speedUntil += player.speedLevel >= 2 ? tierVal(l, [0, 1, 2, 3]) : tierVal(l, [0, 2, 4, 6]);
  }
  if ((l = e('Steaks'))) {
    addAbsorption(4, 16); regen(2, 2);
    player.steaksStacks = Math.min(5, (now() < player.steaksUntil ? player.steaksStacks : 0) + 1);
    player.steaksUntil = t + 30;
  }
  // Golden apples + arrows refill
  player.apples = maxApples();
  player.arrows = Math.min(999, player.arrows + 8 + 8 * upgLevel('armory'));

  // ---- Mystic drops ----
  const radar = e('Pants Radar');
  const dropChance = MYSTIC_DROP_BASE * (1 + (radar ? tierVal(radar, [0, 0.3, 0.6, 0.9]) : 0) + 0.15 * upgLevel('mysticism'));
  if (Math.random() < dropChance) {
    const kind = pick(['sword', 'bow', 'pants']);
    player.fresh[kind] = (player.fresh[kind] || 0) + 1;
    feed(`✨ Found a Fresh Mystic ${kind[0].toUpperCase() + kind.slice(1)}!`, 'epic');
  }

  // ---- v3: bounty, perks, items, allies, contracts, events ----
  player.bounty = Math.min(5000, player.bounty + 50);
  progressContract('kills', 1);
  if (bot.isBeast) {
    const pap = e('Paparazzi');
    const mult = 1 + (pap ? tierVal(pap, [0, 0.5, 1.0, 1.5]) : 0);
    const reward = Math.round(500 * mult);
    gainGold(reward);
    if (player.prestige >= 1) { const rn = Math.round(2 * mult); player.renown += rn; feed(`👹 Beast slain! +${reward}g, +${rn} renown`, 'epic'); }
    else feed(`👹 Beast slain! +${reward}g`, 'epic');
    endEvent(true);
    sfxLevelUp();
  }
  if (hasPerk('bounty_hunter')) gainGold(4);
  if (hasPerk('spammer') && bot.arrowHitUntil > t) gold += 20;
  if (hasPerk('rambo')) heal(player.maxHp);
  else if (hasPerk('vampire')) regen(1, 8);
  if (hasPerk('dirty')) resistBoost(2, 4);
  if (hasPerk('strength_chaining')) {
    player.strengthStacks = Math.min(5, (now() < player.strengthUntil ? player.strengthStacks : 0) + 1);
    player.strengthUntil = now() + 7;
  }
  const it = player.items;
  if ((l = e('Creative'))) it.planks = Math.min(64, it.planks + tierVal(l, [0, 6, 12, 18]));
  if ((l = e('Eggs'))) it.eggs = Math.min(16, it.eggs + tierVal(l, [0, 4, 8, 16]));
  if ((l = e('Snowballs'))) it.snowballs = l === 3 ? 16 : Math.min(16, it.snowballs + 8);
  if ((l = e('TNT'))) it.tnt = Math.min(3, it.tnt + 1);
  if ((l = e('Snowmen Army'))) it.snowBlocks = Math.min(12, it.snowBlocks + l);
  if ((l = e('Wolf Pack'))) {
    player.wolfKills += 1;
    const need = l === 1 ? 4 : 3;
    if (player.wolfKills >= need && allies.filter((a) => a.kind === 'wolf').length < [0, 5, 7, 9][l]) {
      player.wolfKills = 0; spawnAlly('wolf', player.pos.x + rand(-2, 2), player.pos.z + rand(-2, 2));
      feed('🐺 A wolf joins you!', '');
    }
  }
  if ((l = e('Pit Blob'))) {
    player.blobKills += 1;
    const need = tierVal(l, [0, 4, 3, 2]);
    if (allies.filter((a) => a.kind === 'blob').length < 1 && player.blobKills >= need) {
      player.blobKills = 0; spawnAlly('blob', player.pos.x + 1.5, player.pos.z + 1.5);
      feed('🟢 The Blob awakens!', 'epic');
    }
  }
  if (bot.armor === 'diamond') {
    const lod = e('Lodbrok');
    const chance = lod ? tierVal(lod, [0, 0.40, 0.55, 0.75]) : 0.30;
    if (Math.random() < chance) spawnPickup('armor', bot.group.position.x + rand(-0.6, 0.6), bot.group.position.z + rand(-0.6, 0.6));
  }
  for (let gi = 0, gn = randInt(1, 2); gi < gn; gi++) spawnPickup('gold', bot.group.position.x + rand(-0.9, 0.9), bot.group.position.z + rand(-0.9, 0.9));

  feed(`Killed ${bot.name}  (+${Math.round(gold * goldMult)} gold, +${Math.round(xp * xpMult)} XP)`, 'good');
  sfxKill();
  renderBoard();
  saveProgress();
}

// ---- Taking damage ----
function damagePlayer(amount, attacker, opts = {}) {
  if (player.dead) return;
  const t = now();
  const isArrow = !!opts.isArrow;
  const isCrit = !!opts.isCrit;
  const isTrue = !!opts.isTrue;
  let dmg = amount;

  if (isTrue) {
    // Mirror (pants): immune to true damage, reflect 25/50% (T2/T3)
    const mirror = enchLevelFrom(getEquipped('pants'), 'Mirror');
    if (mirror) {
      if (mirror >= 2 && attacker) botTakeDamage(attacker, dmg * tierVal(mirror, [0, 0, 0.25, 0.5]), { isTrue: true });
      return;
    }
  } else {
    if (hasPerk('bonk') && !player.bonkUsed && attacker && !opts.selfHit) {
      player.bonkUsed = true; resistBoost(1, 2);
      feed('🛡️ Bonk! First hit blocked.', 'good');
      return;
    }
    let mult = 1;
    const pe = (n) => enchLevelFrom(getEquipped('pants'), n);
    let l;
    if (player.armor) dmg = Math.max(1, dmg - 3);
    if (hasPerk('safety_first')) dmg = Math.max(1, dmg - 1);
    if (hasPerk('marathon') && player.speedUntil > t) mult *= 0.82;
    if (hasPerk('gladiator')) {
      const gn = bots.filter((b) => b.alive && b.group.position.distanceTo(player.pos) < 12).length;
      if (gn >= 3) mult *= 1 - 0.03 * Math.min(10, gn);
    }
    if ((l = pe('McSwimmer')) && (inWater(player.pos) || inLava(player.pos))) mult *= 1 - tierVal(l, [0, 0.25, 0.40, 0.60]);
    if ((l = pe('Hunt the Hunter')) && attacker && attacker.bounty > 0) mult *= l === 1 ? 0.5 : (l === 2 ? 1 : 0.8);
    if ((l = pe('Protection'))) mult *= 1 - tierVal(l, [0, 0.04, 0.06, 0.10]);
    if ((l = pe('David and Goliath')) && attacker && attacker.bounty > 0) mult *= 1 - tierVal(l, [0, 0.15, 0.25, 0.40]);
    if ((l = pe('Diamond Allergy')) && attacker && attacker.armor === 'diamond') mult *= 1 - tierVal(l, [0, 0.10, 0.20, 0.30]);
    if ((l = pe('"Not" Gladiator'))) {
      const n = Math.min(10, bots.filter((b) => b.alive && b.group.position.distanceTo(player.pos) < 10).length);
      mult *= 1 - tierVal(l, [0, 0.01, 0.015, 0.02]) * n;
    }
    if ((l = pe('Solitude'))) {
      const n = bots.filter((b) => b.alive && b.group.position.distanceTo(player.pos) < 7).length;
      if (n <= (l === 1 ? 1 : 2)) mult *= 1 - tierVal(l, [0, 0.40, 0.50, 0.60]);
    }
    if ((l = pe('Cricket')) && (onGrass(player.pos) || (attacker && onGrass(attacker.group.position)))) mult *= 1 - tierVal(l, [0, 0.05, 0.07, 0.15]);
    if ((l = pe('Fractional Reserve'))) mult *= 1 - Math.min(tierVal(l, [0, 0.15, 0.21, 0.30]), player.gold / 10000 * 0.01);
    if ((l = pe('Ring Armor')) && isArrow) mult *= 1 - tierVal(l, [0, 0.20, 0.40, 0.60]);
    if (isArrow && heldEnch('Jumpspammer') && !player.onGround) mult *= 1 - tierVal(heldEnch('Jumpspammer'), [0, 0, 0.10, 0.20]);
    if ((l = pe('Critically Funky')) && isCrit) {
      mult *= 1 - tierVal(l, [0, 0.20, 0.35, 0.50]);
      if (l >= 2) player.funkyBonus = tierVal(l, [0, 0, 0.14, 0.30]);
    }
    // Resistance effect
    if (player.resistUntil > t) mult *= 1 - 0.2 * player.resistLevel;
    // Bruiser: blocking with sword reduces melee damage flat
    const bruiser = heldEnch('Bruiser');
    if (player.held === 'sword' && player.blocking && bruiser && !isArrow) dmg -= tierVal(bruiser, [0, 1, 2, 4]);
    dmg *= mult;
  }

  // Singularity: cap damage per hit
  const sing = enchLevelFrom(getEquipped('pants'), 'Singularity');
  if (sing && !isTrue) dmg = Math.min(dmg, tierVal(sing, [0, 5, 4, 3]));

  dmg = Math.max(1, dmg);
  player.lastPvPTime = t;
  player.hitsTaken += 1;

  // Absorption first
  if (player.absorption > 0) {
    const absorbed = Math.min(player.absorption, dmg);
    player.absorption -= absorbed;
    dmg -= absorbed;
  }
  if (dmg > 0) {
    player.hp -= dmg;
    hurtFlash = Math.max(hurtFlash, isTrue ? 0.6 : 1);
  }

  // Defensive on-hit triggers
  const pants = getEquipped('pants');
  let l;
  if (attacker && !opts.selfHit) {
    if ((l = enchLevelFrom(pants, 'Prick'))) botTakeDamage(attacker, tierVal(l, [0, 0.5, 0.75, 1]), { isTrue: true });
    if ((l = enchLevelFrom(pants, 'Peroxide')) && cd('peroxide', 1.5)) heal(tierVal(l, [0, 1, 1.4, 2]));
    if ((l = enchLevelFrom(pants, 'Counter-Offensive'))) {
      const need = tierVal(l, [0, 4, 3, 2]);
      if (player.hitsTaken % need === 0) speedBoost(2, tierVal(l, [0, 3, 5, 7]));
    }
    // Assassin approximation: when hit while blocking, teleport behind attacker
    if ((l = enchLevelFrom(pants, 'Assassin')) && player.held === 'sword' && player.blocking && cd('assassin', tierVal(l, [0, 10, 5, 3]))) {
      const p = attacker.group.position;
      const behind = new THREE.Vector3(p.x - Math.sin(attacker.group.rotation.y) * 2.2, 0, p.z - Math.cos(attacker.group.rotation.y) * 2.2);
      resolveObstacles(behind, CONFIG.playerRadius);
      player.pos.copy(behind);
      feed('🗡️ Assassin — teleported behind!', 'good');
    }
    // Duelist block tracking
    if (player.held === 'sword' && player.blocking && heldEnch('Duelist')) attacker.duelistBlocked = (attacker.duelistBlocked || 0) + 1;
  }

  // Low-health triggers
  if (player.hp > 0) {
    if ((l = enchLevelFrom(pants, 'Last Stand')) && player.hp <= 6 && cd('lastStand', 10)) resistBoost(tierVal(l, [0, 1, 2, 3]), tierVal(l, [0, 3, 4, 4]));
    if ((l = enchLevelFrom(pants, 'Danger Close')) && player.hp <= (l === 1 ? 6 : 8) && cd('dangerClose', 10)) speedBoost(3, tierVal(l, [0, 3, 6, 9]));
    if ((l = enchLevelFrom(pants, 'Revitalize')) && player.hp <= 6 && cd('revitalize', 45)) {
      speedBoost(l === 1 ? 1 : 2, tierVal(l, [0, 5, 5, 7]));
      regen(2 * (l === 1 ? 1 : 2) + 1, tierVal(l, [0, 3, 3, 5]));
    }
    if ((l = enchLevelFrom(pants, 'Escape Pod')) && !player.escapePodUsed && player.hp <= 4) {
      player.escapePodUsed = true;
      player.vel.y = 13; player.onGround = false;
      const boom = tierVal(l, [0, 2, 4, 6]);
      for (const b of bots) {
        if (b.alive && b.group.position.distanceTo(player.pos) < 6) botTakeDamage(b, boom, { isTrue: true });
      }
      regen(2 + l, 4);
      feed('🚀 Escape Pod!', 'epic');
    }
  }

  if (player.hp <= 0) {
    // Phoenix (pants): instead of dying, consume a life and heal to full (once per life)
    const phoenix = enchLevelFrom(pants, 'Phoenix');
    if (phoenix && !player.phoenixUsed && pants.lives > 1) {
      player.phoenixUsed = true;
      pants.lives -= 1;
      player.hp = player.maxHp;
      player.absorption = 0;
      if (phoenix >= 2) { player.phoenixDmgUntil = t + 12; player.phoenixDmgBonus = tierVal(phoenix, [0, 0, 0.10, 0.30]); }
      feed('🔥 Phoenix — you rose from the ashes!', 'epic');
      sfxMagic();
      saveProgress();
      return;
    }
    player.hp = 0;
    playerDies(attacker);
  } else {
    sfxHurt();
  }
}

function playerDies(attacker) {
  player.dead = true;
  player.respawnTimer = 3;
  player.streak = 0;
  const lost = Math.min(5, Math.floor(player.gold));
  player.gold -= lost;
  if (attacker) { attacker.kills += 1; player.lastKillerId = attacker.id; }
  feed(`You were killed by ${attacker ? attacker.name : 'the pit'}  (-${lost} gold)`, 'bad');
  player.bounty = 0;
  const marty = enchLevelFrom(getEquipped('pants'), 'Martyrdom');
  if (marty) {
    const mdmg = 2 + Math.floor(tierVal(marty, [0, 10, 20, 40]) / 10);
    for (const b of bots) if (b.alive && b.group.position.distanceTo(player.pos) < 8) botTakeDamage(b, mdmg, { isTrue: true });
    feed('💥 Martyrdom — creepers explode!', 'epic');
  }

  // Mystic lives lost on death
  const saveChance = 0.1 * enchLevelFrom(getEquipped('pants'), 'Divine Miracle') + 0.05 * upgLevel('divine_intervention');
  for (const kind of ['sword', 'bow', 'pants']) {
    const item = getEquipped(kind);
    if (!item) continue;
    if (Math.random() < saveChance) { feed(`✨ ${item.name} kept its life!`, 'good'); continue; }
    item.lives -= 1;
    if (item.lives <= 0) {
      player.mystics = player.mystics.filter((m) => m.id !== item.id);
      player.equipped[kind] = null;
      feed(`💔 ${item.name} broke! (0 lives)`, 'bad');
    } else {
      feed(`${item.name} lost a life (${item.lives}/${item.maxLives} left)`, 'bad');
    }
  }
  player.maxHp = computeMaxHp();
  player.blocking = false; player.drawing = false;
  sfxDeath();
  saveProgress();
  renderBoard();
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  showOverlay('YOU DIED', `Killed by ${attacker ? attacker.name : 'the pit'}. Respawning...`, false);
}

function respawnPlayer() {
  player.dead = false;
  player.maxHp = computeMaxHp();
  player.hp = player.maxHp;
  player.absorption = 0;
  player.pos.set(0, 0, 0);
  player.vel.set(0, 0, 0);
  player.knock.set(0, 0, 0);
  player.pitch = 0;
  player.hitsTaken = 0;
  player.comboHits = 0;
  player.phoenixUsed = false;
  player.escapePodUsed = false;
  player.steaksStacks = 0;
  player.apples = maxApples();
  player.arrows = 32 + 8 * upgLevel('armory');
  player.bonkUsed = false;
  player.strengthStacks = 0;
  player.mixedCombatReady = false;
  player.reconCounter = 0;
  for (const b of bots) b.firstStrikeDone = false;
  {
    const it = player.items;
    it.planks = 0; it.eggs = 0; it.snowballs = 0; it.tnt = 0; it.snowBlocks = 0; it.instaboom = 0;
    const ep = (n) => enchLevelFrom(getEquipped('pants'), n);
    let el;
    if ((el = ep('Creative'))) it.planks = tierVal(el, [0, 16, 32, 48]);
    if ((el = ep('Eggs'))) it.eggs = el === 3 ? 16 : 8;
    if ((el = ep('Snowballs'))) it.snowballs = el === 3 ? 16 : 8;
    if ((el = ep('TNT'))) it.tnt = el;
    if ((el = ep('Snowmen Army'))) it.snowBlocks = 3;
    if ((el = ep('Instaboom'))) it.instaboom = el === 3 ? 2 : 1;
  }
  if (!player.contract) newContract();
  clearArrows();
  // Respawn: Absorption / Respawn: Resistance (pants)
  const ra = enchLevelFrom(getEquipped('pants'), 'Respawn: Absorption');
  if (ra) addAbsorption(tierVal(ra, [0, 10, 20, 30]), 30);
  const rr = enchLevelFrom(getEquipped('pants'), 'Respawn: Resistance');
  if (rr) resistBoost(rr === 3 ? 2 : 1, tierVal(rr, [0, 20, 30, 40]));
  for (const bot of bots) { bot.duelistBlocked = 0; }
  updateViewmodel();
  showOverlay('THE PIT 3D', 'Click to jump back in.', true);
}

// ---------------------------------------------------------------------------
// Bow
// ---------------------------------------------------------------------------
function startDraw() {
  if (player.dead || player.held !== 'bow') return;
  if (player.arrows <= 0) { feed('No arrows! Kill bots to refill.', 'bad'); return; }
  player.drawing = true;
  player.bowDraw = 0;
}

function releaseArrow() {
  if (!player.drawing) return;
  player.drawing = false;
  if (player.dead || player.held !== 'bow') return;
  if (player.arrows <= 0) return;

  const mega = heldEnch('Mega Longbow');
  const power = mega ? 1 : clamp(player.bowDraw / 0.7, 0.2, 1);

  let arrowsToFire = 1;
  let consume = 1;
  let dmgMult = 1;
  const armory = heldEnch('Arrow Armory');
  if (armory) {
    const extra = tierVal(armory, [0, 2, 4, 7]);
    if (player.arrows >= 1 + extra) { consume += extra; dmgMult *= 1 + tierVal(armory, [0, 0.12, 0.25, 0.60]); }
  }
  if (player.arrows < consume) consume = 1;
  player.arrows -= consume;

  const volley = heldEnch('Volley');
  if (volley) arrowsToFire += tierVal(volley, [0, 2, 3, 4]);

  const lucky = heldEnch('Lucky Shot');
  const isLucky = lucky && Math.random() < tierVal(lucky, [0, 0.02, 0.05, 0.10]);

  const robin = heldEnch('Robinhood');
  let homing = false;
  if (robin && power >= 0.99) { homing = true; dmgMult *= 1 - tierVal(robin, [0, 0.6, 0.5, 0.4]); }

  let damage = bowBaseDamage() * (0.45 + 0.55 * power) * dmgMult;
  if (isLucky) damage *= 4;

  const origin = new THREE.Vector3();
  camera.getWorldPosition(origin);
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);

  const spread = 0.035;
  for (let i = 0; i < arrowsToFire; i++) {
    const d = dir.clone();
    if (i > 0) {
      d.x += rand(-spread, spread) * 2;
      d.y += rand(-spread, spread);
      d.z += rand(-spread, spread) * 2;
      d.normalize();
    }
    spawnArrow(origin.clone().addScaledVector(d, 0.7), d, 26 + 14 * power, damage, 'player', null, {
      homing: homing && i === 0, lucky: isLucky && i === 0, power,
    });
  }
  if (mega) { player.vel.y = Math.max(player.vel.y, 6.5); player.onGround = false; }
  sfxBow();
}

function eatApple() {
  if (player.dead || player.apples <= 0) return false;
  player.apples -= 1;
  if (hasPerk('golden_heads')) {
    speedBoost(1, 8); regen(2, 5); addAbsorption(6, 16);
    feed('💀 Ate a Golden Head', 'good');
  } else {
    heal(4);
    addAbsorption(8, 16);
    regen(1, 2.5);
    feed('🍎 Ate a golden apple', 'good');
  }
  sfxBuy();
  return true;
}

// ---------------------------------------------------------------------------
// Input
// ---------------------------------------------------------------------------
const keys = new Set();

function requestLock() {
  initAudio();
  if (player.dead || activePanel) return;
  try {
    const p = canvas.requestPointerLock();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } catch { /* pointer lock unavailable */ }
}

$('play-btn').addEventListener('click', (e) => { e.stopPropagation(); requestLock(); });
$('shop-close').addEventListener('click', () => closePanel(true));
$('mystic-close').addEventListener('click', () => closePanel(true));
$('prestige-close').addEventListener('click', () => closePanel(true));
$('prestige-btn').addEventListener('click', () => { doPrestige(); });
for (const tab of document.querySelectorAll('#mystic-tabs .tab')) {
  tab.addEventListener('click', () => { mysticTab = tab.dataset.kind; renderMystic(); });
}

canvas.addEventListener('click', () => { if (!locked && !activePanel && !player.dead) requestLock(); });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('mousedown', (e) => {
  if (!locked) return;
  if (e.button === 0) {
    mouseDown = true;
    if (player.held === 'sword') playerAttack();
  } else if (e.button === 2) {
    if (player.held === 'bow') startDraw();
    else if (player.held === 'sword') player.blocking = true;
  }
});
window.addEventListener('mouseup', (e) => {
  if (e.button === 0) mouseDown = false;
  if (e.button === 2) {
    if (player.held === 'bow') releaseArrow();
    player.blocking = false;
  }
});
window.addEventListener('mousemove', (e) => {
  if (!locked) return;
  player.yaw -= e.movementX * 0.0022;
  player.pitch = clamp(player.pitch - e.movementY * 0.0022, -1.45, 1.45);
});
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyB' && !player.dead) { togglePanel('shop'); e.preventDefault(); return; }
  if (e.code === 'KeyM' && !player.dead) { togglePanel('mystic'); e.preventDefault(); return; }
  if (e.code === 'KeyP' && !player.dead) { togglePanel('prestige'); e.preventDefault(); return; }
  if (e.code === 'Escape' && activePanel) { closePanel(false); return; }
  if (e.code === 'Digit1') { player.held = 'sword'; player.drawing = false; updateViewmodel(); return; }
  if (e.code === 'Digit2') { player.held = 'bow'; player.blocking = false; updateViewmodel(); return; }
  if (e.code === 'KeyQ') { eatApple(); return; }
  if (e.code === 'KeyX') { useItem(); return; }
  if (e.code === 'KeyF') { breakObsidian(); return; }
  if (e.code === 'KeyC') { fireTelebow(); return; }
  if (e.code === 'Space') {
    // Double-jump (pants enchant): jump in midair launches you forward
    const dj = enchLevelFrom(getEquipped('pants'), 'Double-jump');
    if (dj && !player.onGround && !player.dead && now() >= player.doubleJumpCd) {
      player.doubleJumpCd = now() + tierVal(dj, [0, 20, 10, 5]);
      const sin = Math.sin(player.yaw), cos = Math.cos(player.yaw);
      player.vel.y = 7;
      player.knock.x += -sin * 9;
      player.knock.z += -cos * 9;
      feed('🦘 Double-jump!', 'good');
      e.preventDefault();
      return;
    }
  }
  keys.add(e.code);
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => { keys.clear(); mouseDown = false; player.blocking = false; if (player.drawing) { player.drawing = false; } });

document.addEventListener('pointerlockchange', () => {
  locked = document.pointerLockElement === canvas;
  if (locked) {
    hideOverlay();
    if (activePanel) closePanel(false);
  } else if (!player.dead && !activePanel) {
    showOverlay('PAUSED', 'Click to jump back in.', true);
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});


// ---------------------------------------------------------------------------
// v3 systems: perks, pickups, allies, TNT, projectiles, obsidian, contracts, events
// ---------------------------------------------------------------------------
function hasPerk(id) { return player.perkActive.includes(id) && player.perks.includes(id); }
function perkOwned(id) { return player.perks.includes(id); }

function buyPerk(id) {
  const pk = PERKS.find((x) => x.id === id);
  if (!pk || perkOwned(id) || player.level < pk.level || player.gold < pk.cost) return false;
  player.gold -= pk.cost;
  player.perks.push(id);
  if (player.perkActive.length < PERK_SLOTS) player.perkActive.push(id);
  player.maxHp = computeMaxHp(); player.hp = Math.min(player.hp, player.maxHp);
  feed(`Perk unlocked: ${pk.name}`, 'gold');
  sfxBuy(); saveProgress(); renderPrestige();
  return true;
}

function togglePerk(id) {
  if (!perkOwned(id)) return false;
  const i = player.perkActive.indexOf(id);
  if (i >= 0) player.perkActive.splice(i, 1);
  else {
    if (player.perkActive.length >= PERK_SLOTS) { feed(`Only ${PERK_SLOTS} active perk slots`, 'bad'); return false; }
    player.perkActive.push(id);
  }
  player.maxHp = computeMaxHp(); player.hp = Math.min(player.hp, player.maxHp);
  saveProgress(); renderPrestige();
  return true;
}

// --- pickups (gold ingots for Pebble / Trickle-down, armor for Lodbrok) ---
const pickups = [];
function spawnPickup(kind, x, z) {
  const mat = new THREE.MeshLambertMaterial({ color: kind === 'gold' ? 0xffc247 : 0x7fd4e8, emissive: kind === 'gold' ? 0x6b4200 : 0x123a44 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.22, 0.22), mat);
  mesh.position.set(x, 0.3, z);
  mesh.castShadow = true;
  scene.add(mesh);
  pickups.push({ kind, mesh, pos: mesh.position, life: 30 });
}
function updatePickups(dt) {
  for (let i = pickups.length - 1; i >= 0; i--) {
    const pk = pickups[i];
    pk.life -= dt;
    pk.mesh.rotation.y += dt * 3;
    const d = Math.hypot(pk.pos.x - player.pos.x, pk.pos.z - player.pos.z);
    let remove = pk.life <= 0;
    if (!remove && !player.dead && d < 1.3) {
      remove = true;
      if (pk.kind === 'gold') {
        let g = 10;
        if (hasPerk('trickle_down')) { g += 10; heal(4); }
        const pebble = ench('Pebble');
        if (pebble) { g += tierVal(pebble, [0, 10, 20, 30]); if (pebble >= 3) addAbsorption(2, 8); }
        gainGold(g);
        feed(`+${g}g (gold ingot)`, 'gold');
      } else if (pk.kind === 'armor') {
        if (!player.armor) { player.armor = true; feed('Picked up Diamond Armor!', 'gold'); }
        else gainGold(20);
      }
    }
    if (remove) { scene.remove(pk.mesh); pickups.splice(i, 1); }
  }
}

// --- allies (Wolf Pack, Snowmen Army, Pit Blob) ---
const allies = [];
function spawnAlly(kind, x, z) {
  const g = new THREE.Group();
  let mat, size;
  if (kind === 'wolf') { mat = new THREE.MeshLambertMaterial({ color: 0xcfcfcf }); size = [0.6, 0.55, 1.0]; }
  else if (kind === 'snowman') { mat = new THREE.MeshLambertMaterial({ color: 0xf2f7ff }); size = [0.6, 1.4, 0.6]; }
  else { mat = new THREE.MeshLambertMaterial({ color: 0x55cc55 }); size = [0.9, 0.9, 0.9]; }
  const body = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), mat);
  body.position.y = size[1] / 2;
  body.castShadow = true;
  g.add(body);
  g.position.set(x, 0, z);
  scene.add(g);
  const ally = { kind, group: g, hp: kind === 'wolf' ? 10 : 20, attackCd: 0, life: kind === 'snowman' ? 30 : 60, walk: 0 };
  allies.push(ally);
  return ally;
}
function updateAllies(dt) {
  const t = now();
  for (let i = allies.length - 1; i >= 0; i--) {
    const a = allies[i];
    a.life -= dt; a.attackCd = Math.max(0, a.attackCd - dt);
    let remove = a.life <= 0 || a.hp <= 0;
    let best = null, bd = 1e9;
    for (const b of bots) { if (!b.alive) continue; const d = b.group.position.distanceTo(a.group.position); if (d < bd) { bd = d; best = b; } }
    if (!remove && best && bd < 22) {
      const dx = best.group.position.x - a.group.position.x, dz = best.group.position.z - a.group.position.z;
      if (bd > 1.6) {
        const sp = a.kind === 'snowman' ? 2.2 : 3.2;
        a.group.position.x += (dx / bd) * sp * dt; a.group.position.z += (dz / bd) * sp * dt;
        a.group.rotation.y = Math.atan2(dx, dz);
        a.walk += dt * 8;
      }
      if (bd < 2.2 && a.attackCd <= 0) {
        a.attackCd = a.kind === 'snowman' ? 1.2 : 0.9;
        if (a.kind === 'snowman') { best.slowUntil = Math.max(best.slowUntil, t + 2); botTakeDamage(best, 2); }
        else if (a.kind === 'wolf') botTakeDamage(best, 3);
        else botTakeDamage(best, 3);
      }
      resolveObstacles(a.group.position, 0.4);
    }
    if (remove) { scene.remove(a.group); allies.splice(i, 1); }
  }
}

// --- TNT (TNT / Instaboom) ---
const tnts = [];
function spawnTNT(x, z, fuse, dmg, radius) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), new THREE.MeshLambertMaterial({ color: 0xcc3333, emissive: 0x330000 }));
  mesh.position.set(x, 0.3, z);
  scene.add(mesh);
  tnts.push({ mesh, fuse, dmg, radius });
}
function explodeTNT(x, z, dmg, radius) {
  for (const b of bots) {
    if (!b.alive) continue;
    if (Math.hypot(b.group.position.x - x, b.group.position.z - z) < radius) {
      botTakeDamage(b, dmg, { isTrue: true });
      knockBot(b, 2);
    }
  }
  feed('💥 BOOM!', 'epic');
  sfxDeath();
}
function updateTNT(dt) {
  for (let i = tnts.length - 1; i >= 0; i--) {
    const tn = tnts[i];
    tn.fuse -= dt;
    tn.mesh.scale.setScalar(1 + Math.sin(now() * 20) * 0.08);
    if (tn.fuse <= 0) {
      explodeTNT(tn.mesh.position.x, tn.mesh.position.z, tn.dmg, tn.radius);
      scene.remove(tn.mesh); tnts.splice(i, 1);
    }
  }
}

// --- thrown projectiles (eggs, snowballs) ---
const projectiles = [];
function throwProjectile(kind, dir) {
  const color = kind === 'egg' ? 0xf5e6c8 : 0xffffff;
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshLambertMaterial({ color }));
  const origin = camera.position.clone().addScaledVector(dir, 0.6);
  mesh.position.copy(origin);
  scene.add(mesh);
  projectiles.push({ kind, mesh, pos: origin.clone(), vel: dir.clone().multiplyScalar(24), life: 3 });
}
function updateProjectiles(dt) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i];
    pr.life -= dt;
    pr.vel.y -= 12 * dt;
    pr.pos.addScaledVector(pr.vel, dt);
    pr.mesh.position.copy(pr.pos);
    let remove = pr.life <= 0 || pr.pos.y < 0.05 || Math.abs(pr.pos.x) > CONFIG.arenaHalf - 0.6 || Math.abs(pr.pos.z) > CONFIG.arenaHalf - 0.6;
    if (!remove) {
      for (const b of bots) {
        if (!b.alive) continue;
        if (Math.hypot(b.group.position.x - pr.pos.x, b.group.position.z - pr.pos.z) < 0.8 && pr.pos.y < 2.4) {
          if (pr.kind === 'egg') { botTakeDamage(b, 2); knockBot(b, 0.8); }
          else {
            const sb = ench('Snowballs');
            b.slowUntil = Math.max(b.slowUntil, now() + tierVal(sb, [0, 3, 4, 5]));
            botTakeDamage(b, 1.5);
          }
          remove = true;
          break;
        }
      }
    }
    if (remove) { scene.remove(pr.mesh); projectiles.splice(i, 1); }
  }
}

// --- placed planks (Creative) ---
const placedBlocks = [];
function placePlank(dir) {
  const pt = player.pos.clone().addScaledVector(dir, 2.2);
  resolveObstacles(pt, 0.6);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ map: makeTexture('#b5854a', '#7a5a2a', 30) }));
  mesh.position.set(pt.x, 0.5, pt.z);
  mesh.castShadow = true; mesh.receiveShadow = true;
  scene.add(mesh);
  const box = { minX: pt.x - 0.5, maxX: pt.x + 0.5, minZ: pt.z - 0.5, maxZ: pt.z + 0.5 };
  obstacles.push(box);
  placedBlocks.push({ mesh, box, life: 30 });
  feed('🪵 Plank placed (30s)', '');
}
function updatePlacedBlocks(dt) {
  for (let i = placedBlocks.length - 1; i >= 0; i--) {
    const b = placedBlocks[i];
    b.life -= dt;
    if (b.life <= 0) {
      scene.remove(b.mesh);
      const idx = obstacles.indexOf(b.box);
      if (idx >= 0) obstacles.splice(idx, 1);
      placedBlocks.splice(i, 1);
    }
  }
}

// --- obsidian (Purple Gold) ---
function breakObsidian() {
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  let best = null, bd = 1e9;
  for (const o of obsidians) {
    if (!o.alive) continue;
    const to = new THREE.Vector3(o.mesh.position.x - player.pos.x, 0, o.mesh.position.z - player.pos.z);
    const d = to.length();
    if (d < 3.4 && dir.dot(to.clone().normalize()) > 0.25 && d < bd) { bd = d; best = o; }
  }
  if (!best) return false;
  best.alive = false; best.mesh.visible = false; best.respawn = 20;
  const pg = ench('Purple Gold');
  if (pg) {
    const g = tierVal(pg, [0, 7, 11, 15]);
    gainGold(g);
    if (pg >= 2) regen(pg, tierVal(pg, [0, 0, 2, 3]));
    feed(`⛏️ Obsidian broken: +${g}g`, 'gold');
  } else {
    gainGold(3);
    feed('⛏️ Obsidian broken: +3g', 'gold');
  }
  return true;
}
function updateObsidians(dt) {
  for (const o of obsidians) {
    if (o.alive) continue;
    o.respawn -= dt;
    if (o.respawn <= 0) { o.alive = true; o.mesh.visible = true; }
  }
}

// --- contracts (Negotiator) ---
const CONTRACT_TYPES = [
  { type: 'kills', need: () => 5, reward: 200 },
  { type: 'gold', need: () => 300, reward: 200 },
  { type: 'arrows', need: () => 8, reward: 200 },
];
const CONTRACT_TEXT = {
  kills: (n) => `Kill ${n} bots`,
  gold: (n) => `Earn ${n} gold`,
  arrows: (n) => `Land ${n} arrow hits`,
};
function newContract() {
  const c = pick(CONTRACT_TYPES);
  const need = c.need();
  player.contract = { type: c.type, need, have: 0, reward: c.reward, text: CONTRACT_TEXT[c.type](need) };
}
function progressContract(type, amount) {
  const c = player.contract;
  if (!c || c.type !== type || c.done) return;
  c.have += amount;
  if (c.have >= c.need) {
    c.done = true;
    const neg = ench('Negotiator');
    const gold = Math.round(c.reward * (1 + (neg ? tierVal(neg, [0, 0.30, 0.60, 1.0]) : 0)));
    newContract(); // replace first so the reward can't re-trigger the finished contract
    player.gold += gold;
    player.prestigeGold += gold;
    feed(`📜 Contract complete: +${gold}g`, 'gold');
    sfxBuy();
  }
}

// --- major events (Beast) + Paparazzi ---
const event = { active: false, until: 0, next: 70, beastId: null };
function startEvent() {
  const bot = bots.find((b) => b.alive) || bots[0];
  if (!bot) return false;
  if (!bot.alive) spawnBot(bot);
  event.active = true; event.until = now() + 60; event.beastId = bot.id;
  bot.isBeast = true; bot.maxHp = 80; bot.hp = 80; bot.bounty = 2000; bot.group.scale.setScalar(1.45);
  bot.label.tag.textContent = '👹 BEAST';
  const pap = ench('Paparazzi');
  if (pap) {
    for (const kind of ['sword', 'bow', 'pants']) { const it = getEquipped(kind); if (it) it.lives = Math.max(1, it.lives - 2); }
  }
  feed('👹 MAJOR EVENT: The Beast has appeared! Kill it for a big reward.', 'epic');
  sfxMagic();
  return true;
}
function endEvent(killed = false) {
  const bot = bots.find((b) => b.id === event.beastId);
  if (bot) {
    bot.isBeast = false; bot.maxHp = CONFIG.botMaxHp; bot.hp = Math.min(bot.hp, bot.maxHp);
    bot.group.scale.setScalar(1); bot.bounty = 0;
    bot.label.tag.textContent = bot.holdingBow ? '🏹' : '';
    if (killed) { bot.alive = false; bot.group.visible = false; bot.label.el.style.display = 'none'; bot.respawn = CONFIG.botRespawn; }
  }
  event.active = false; event.beastId = null; event.next = now() + 110;
}
function updateEvents() {
  const t = now();
  if (event.active) {
    if (t >= event.until) { endEvent(false); feed('The Beast escaped...', ''); }
  } else if (t >= event.next) {
    startEvent();
  }
}

// --- use item (X): TNT > Instaboom > Snowballs > Eggs > Snowmen Army > Creative planks ---
function useItem() {
  if (player.dead) return false;
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  dir.y = 0.12;
  dir.normalize();
  const it = player.items;
  if (it.tnt > 0) {
    it.tnt -= 1;
    const pt = player.pos.clone().addScaledVector(dir, 2.2);
    resolveObstacles(pt, 0.5);
    spawnTNT(pt.x, pt.z, 1.5, tierVal(ench('TNT'), [0, 2, 3, 4]), 5);
    feed('🧨 TNT placed (1.5s)!', '');
    return true;
  }
  if (it.instaboom > 0) {
    it.instaboom -= 1;
    explodeTNT(player.pos.x + dir.x * 3, player.pos.z + dir.z * 3, tierVal(ench('Instaboom'), [0, 0.5, 1, 1.5]), 5);
    return true;
  }
  if (it.snowballs > 0) { it.snowballs -= 1; throwProjectile('snowball', dir); return true; }
  if (it.eggs > 0) { it.eggs -= 1; throwProjectile('egg', dir); return true; }
  if (it.snowBlocks >= 3) {
    it.snowBlocks -= 3;
    spawnAlly('snowman', player.pos.x + dir.x * 2, player.pos.z + dir.z * 2);
    feed('⛄ Snowman summoned!', '');
    return true;
  }
  if (it.planks > 0) { it.planks -= 1; placePlank(dir); return true; }
  feed('Nothing to use (X) — kill bots to get items from your pants enchants.', '');
  return false;
}

// --- Telebow (C): fire a teleportation arrow ---
function fireTelebow() {
  const tb = heldEnch('Telebow');
  if (!tb || player.held !== 'bow' || player.dead) return false;
  if (!cd('telebow', tierVal(tb, [0, 90, 45, 20]))) { feed('Telebow on cooldown', 'bad'); return false; }
  if (player.arrows <= 0) { feed('No arrows!', 'bad'); return false; }
  player.arrows -= 1;
  const origin = new THREE.Vector3();
  camera.getWorldPosition(origin);
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  spawnArrow(origin.clone().addScaledVector(dir, 0.7), dir, 30, 0, 'player', null, { power: 1, teleport: true });
  sfxBow();
  feed('🏹 Telebow arrow fired — teleports where it lands!', '');
  return true;
}

// ---------------------------------------------------------------------------
// Update: player
// ---------------------------------------------------------------------------
function updatePlayer(dt) {
  const t = now();
  player.cooldown = Math.max(0, player.cooldown - dt);
  if (inLava(player.pos)) {
    player.hp -= 6 * dt; hurtFlash = Math.max(hurtFlash, 0.35);
    if (cd('lavaWarn', 1)) feed('🔥 Lava is burning you!', 'bad');
    if (player.hp <= 0) { player.hp = 0; playerDies(null); return; }
  }
  if (player.drawing) player.bowDraw = Math.min(1.2, player.bowDraw + dt);

  // Passive regen effects
  if (player.regenUntil > t && player.regenRate > 0) {
    heal(player.regenRate * dt);
  }
  // Boo-boo: passive heal every 5/4/3 s
  const boo = enchLevelFrom(getEquipped('pants'), 'Boo-boo');
  if (boo && cd('booboo', tierVal(boo, [0, 5, 4, 3]))) heal(2);
  // Cricket: regeneration on grass
  const cricket = enchLevelFrom(getEquipped('pants'), 'Cricket');
  if (cricket && onGrass(player.pos)) heal(1 * dt);
  // Gomraw's Heart: heal to full after 15s out of combat
  const gomraw = enchLevelFrom(getEquipped('pants'), "Gomraw's Heart");
  if (gomraw && player.hp < player.maxHp && t - player.lastPvPTime > 15 && cd('gomraw', 2)) heal(4);

  // Movement input relative to yaw
  const fwd = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
  const strafe = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  const sprinting = keys.has('ShiftLeft') || keys.has('ShiftRight');
  let speed = sprinting ? CONFIG.sprintSpeed : CONFIG.walkSpeed;
  if (player.speedUntil > t) speed *= 1 + 0.2 * player.speedLevel;
  const ggf = enchLevelFrom(getEquipped('pants'), 'Gotta go fast');
  if (ggf) speed *= 1 + tierVal(ggf, [0, 0.05, 0.10, 0.20]);
  if (player.blocking) speed *= 0.65;

  const sin = Math.sin(player.yaw), cos = Math.cos(player.yaw);
  let mx = -sin * fwd + cos * strafe;
  let mz = -cos * fwd - sin * strafe;
  const len = Math.hypot(mx, mz);
  if (len > 1e-6) {
    mx = (mx / len) * speed; mz = (mz / len) * speed;
    player.walkPhase += dt * (sprinting ? 12 : 9);
  }

  // Jump / gravity
  if (keys.has('Space') && player.onGround) { player.vel.y = CONFIG.jumpSpeed; player.onGround = false; }
  player.vel.y -= CONFIG.gravity * dt;
  player.pos.y += player.vel.y * dt;
  if (player.pos.y <= 0) { player.pos.y = 0; player.vel.y = 0; player.onGround = true; }

  player.pos.x += (mx + player.knock.x) * dt;
  player.pos.z += (mz + player.knock.z) * dt;
  const decay = Math.exp(-7 * dt);
  player.knock.x *= decay; player.knock.z *= decay;
  resolveObstacles(player.pos, CONFIG.playerRadius);

  if (mouseDown && player.held === 'sword') playerAttack();
}

// ---------------------------------------------------------------------------
// Update: bots
// ---------------------------------------------------------------------------
function updateBots(dt) {
  const t = now();
  for (const bot of bots) {
    if (!bot.alive) {
      bot.respawn -= dt;
      if (bot.respawn <= 0) { spawnBot(bot); feed(`${bot.name} respawned.`, ''); }
      continue;
    }
    bot.attackCd = Math.max(0, bot.attackCd - dt);
    bot.hitFlash = Math.max(0, bot.hitFlash - dt);

    const pos = bot.group.position;
    const toPlayerX = player.pos.x - pos.x;
    const toPlayerZ = player.pos.z - pos.z;
    const distToPlayer = Math.hypot(toPlayerX, toPlayerZ);
    const stunned = t < bot.stunUntil;
    const slowed = t < bot.slowUntil;
    const chasing = !player.dead && distToPlayer < CONFIG.botChaseRange;

    let moveX = 0, moveZ = 0, moving = false;

    if (!stunned && !bot.airborne) {
      if (chasing && distToPlayer > 0.01) {
        if (bot.holdingBow) {
          // Archers keep distance and shoot
          bot.group.rotation.y = Math.atan2(toPlayerX, toPlayerZ);
          if (distToPlayer < 7) { moveX = -toPlayerX / distToPlayer; moveZ = -toPlayerZ / distToPlayer; moving = true; }
          else if (distToPlayer > 18) { moveX = toPlayerX / distToPlayer; moveZ = toPlayerZ / distToPlayer; moving = true; }
          if (distToPlayer < 26 && bot.attackCd <= 0) {
            bot.attackCd = 2.3;
            bot.swing = 1;
            const origin = new THREE.Vector3(pos.x, 1.5, pos.z);
            const target = new THREE.Vector3(player.pos.x + player.knock.x * 0.15, player.pos.y + 1.0, player.pos.z + player.knock.z * 0.15);
            const dir = target.sub(origin).normalize();
            spawnArrow(origin, dir, 24, CONFIG.botDamage + randInt(0, 1), 'bot', bot, { power: 1 });
          }
        } else {
          if (distToPlayer > CONFIG.botAttackRange - 0.3) {
            moveX = toPlayerX / distToPlayer; moveZ = toPlayerZ / distToPlayer; moving = true;
          }
          if (distToPlayer <= CONFIG.botAttackRange && bot.attackCd <= 0) {
            bot.attackCd = CONFIG.botAttackCooldown;
            bot.swing = 1;
            let dmg = CONFIG.botDamage + randInt(0, 1);
            if (t < bot.weakUntil) dmg *= 1 - (bot.weakPct || 0.25);
            damagePlayer(dmg, bot);
          }
          bot.group.rotation.y = Math.atan2(toPlayerX, toPlayerZ);
        }
      } else {
        bot.wander -= dt;
        const tx = bot.target.x - pos.x, tz = bot.target.z - pos.z;
        const td = Math.hypot(tx, tz);
        if (bot.wander <= 0 || td < 0.8) { bot.target.set(rand(-24, 24), 0, rand(-24, 24)); bot.wander = rand(2, 5); }
        else { moveX = tx / td; moveZ = tz / td; moving = true; bot.group.rotation.y = Math.atan2(tx, tz); }
      }
    }

    if (moving) {
      let sp = (chasing && !bot.holdingBow) ? 2.9 : 1.9;
      if (slowed) sp *= 0.4;
      pos.x += moveX * sp * dt;
      pos.z += moveZ * sp * dt;
      bot.walk += dt * 9;
    }
    resolveObstacles(pos, 0.45);

    // Vertical physics (The Punch, etc.)
    if (bot.airborne) {
      bot.velY -= 22 * dt;
      pos.y += bot.velY * dt;
      if (pos.y <= 0) {
        const fall = Math.abs(bot.velY);
        pos.y = 0; bot.velY = 0; bot.airborne = false;
        if (fall > 14) botTakeDamage(bot, Math.min(10, fall * 0.35), { isTrue: true });
      }
    }

    // Limb animation
    const parts = bot.group.userData.parts;
    const swingAmp = moving ? Math.sin(bot.walk) * 0.55 : 0;
    parts.legL.rotation.x = swingAmp; parts.legR.rotation.x = -swingAmp;
    parts.armL.rotation.x = -swingAmp * 0.8;
    bot.swing = Math.max(0, bot.swing - dt / 0.25);
    const punch = Math.sin(bot.swing * Math.PI);
    parts.armR.rotation.x = (moving ? swingAmp * 0.8 : 0) - punch * 1.5;

    const flash = bot.hitFlash > 0 ? 0.8 : 0;
    parts.body.material.emissive.setRGB(flash, 0, 0);
  }
}

// ---------------------------------------------------------------------------
// Update: effects + main loop
// ---------------------------------------------------------------------------
function update(dt) {
  hurtFlash = Math.max(0, hurtFlash - dt * 2.4);
  swing = Math.max(0, swing - dt / 0.22);

  for (const item of feedItems) item.t -= dt;
  while (feedItems.length && feedItems[0].t <= 0) feedItems.shift();
  renderFeed();

  if (player.dead) {
    player.respawnTimer -= dt;
    if (player.respawnTimer > 0) {
      $('overlay-sub').textContent = `Killed by a bot. Respawning in ${Math.ceil(player.respawnTimer)}...`;
    } else if ($('overlay-title').textContent === 'YOU DIED') {
      respawnPlayer();
    }
  }

  if (locked && !activePanel) {
    if (!player.dead) updatePlayer(dt);
    updateBots(dt);
    updateArrows(dt);
    updatePickups(dt);
    updateAllies(dt);
    updateTNT(dt);
    updateProjectiles(dt);
    updateObsidians(dt);
    updatePlacedBlocks(dt);
    updateEvents();
    boardTimer -= dt;
    if (boardTimer <= 0) { boardTimer = 1; renderBoard(); }
  }

  // Viewmodel
  if (player.held === 'sword') {
    const s = Math.sin(swing * Math.PI);
    viewmodel.position.set(VM_BASE.x, VM_BASE.y - s * 0.05, VM_BASE.z - s * 0.12);
    viewmodel.rotation.set(VM_BASE.rx - s * 0.75, VM_BASE.ry + s * 0.35, VM_BASE.rz - s * 1.15);
    swordGroup.rotation.set(0, 0, 0);
  } else {
    const draw = player.drawing ? clamp(player.bowDraw / 0.7, 0, 1) : 0;
    viewmodel.position.set(BOW_BASE.x, BOW_BASE.y, BOW_BASE.z + draw * 0.08);
    viewmodel.rotation.set(BOW_BASE.rx, BOW_BASE.ry, BOW_BASE.rz);
    bowGroup.userData.string.position.z = -draw * 0.12;
    bowGroup.rotation.x = -0.1;
  }

  camera.position.set(player.pos.x, player.pos.y + CONFIG.eyeHeight + (player.onGround ? Math.sin(player.walkPhase) * 0.04 : 0), player.pos.z);
  camera.rotation.set(player.pitch, player.yaw, 0);

  updateLabels();
  updateHud();
}

// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------
buildWorld();
createBots();
if (!player.contract) newContract();
player.maxHp = computeMaxHp();
player.hp = Math.min(player.hp, player.maxHp);
if (player.apples > maxApples()) player.apples = maxApples();
updateViewmodel();
renderBoard();
renderFeed();
updateHud();
showOverlay('THE PIT 3D', 'A 3D Hypixel Pit-style arena prototype. Kill bots, earn gold and XP, enchant mystics, prestige.', true);

let lastFrame = performance.now();
function animate(frameTime) {
  requestAnimationFrame(animate);
  const t = typeof frameTime === 'number' ? frameTime : performance.now();
  const dt = Math.min(Math.max((t - lastFrame) / 1000, 0), 0.05);
  lastFrame = t;
  update(dt);
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);

// Debug / test hooks (used by the headless smoke test; harmless in normal play)
window.__pit = {
  player, bots, CONFIG, ENCHANTS, RENOWN_UPGRADES, PRESTIGE_TABLE, MYSTIC_BASE, scene, camera, renderer,
  attack: playerAttack,
  damageBot: botTakeDamage,
  damagePlayer,
  addXp,
  gainGold,
  buy: buyItem,
  buyRenown,
  doPrestige,
  canPrestige,
  enchantFresh,
  createMystic,
  equipMystic,
  repairMystic,
  rollEnchants,
  startDraw,
  releaseArrow,
  arrows,
  spawnArrow,
  onArrowHit,
  updateArrows,
  eatApple,
  heal,
  addAbsorption,
  feed,
  spawnBot,
  onBotKilled,
  killBot,
  xpToNext,
  computeMaxHp,
  getEquipped,
  ench,
  heldEnch,
  resetSave: () => { try { localStorage.removeItem(CONFIG.saveKey); } catch {} },
  // v3 hooks
  PERKS, useItem, breakObsidian, fireTelebow, buyPerk, togglePerk, hasPerk, perkOwned,
  startEvent, endEvent, spawnAlly, spawnPickup, pickups, allies, tnts, projectiles, obsidians, placedBlocks, event,
  progressContract, newContract, inWater, inLava, maxApples, swordBaseDamage,
  updatePickups, updateAllies, updateTNT, updateProjectiles, updateObsidians, updatePlacedBlocks, updateEvents,
  respawnPlayer, onBotKilled,
};
