// The Pit 3D — a small Hypixel Pit-style 3D arena prototype.
// Three.js (ES module, loaded from a CDN via the import map in index.html).
// Everything is client-side: bots are AI, progress is saved in localStorage.

import * as THREE from 'three';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const lerp = (a, b, t) => a + (b - a) * t;

// ---------------------------------------------------------------------------
// Config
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
  xpPerLevel: (level) => 100 * level,
  saveKey: 'pit3d_save_v1',
};

// ---------------------------------------------------------------------------
// Save / load
// ---------------------------------------------------------------------------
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

function saveProgress() {
  try {
    localStorage.setItem(CONFIG.saveKey, JSON.stringify({
      gold: player.gold,
      xp: player.xp,
      level: player.level,
      kills: player.kills,
      bestStreak: player.bestStreak,
      weapon: player.weapon,
      armor: player.armor,
    }));
  } catch {
    /* storage unavailable (private mode) — ignore */
  }
}

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
const saved = loadSave();
const player = {
  hp: 20, maxHp: 20,
  gold: Number.isFinite(saved.gold) ? saved.gold : 100,
  xp: Number.isFinite(saved.xp) ? saved.xp : 0,
  level: Number.isFinite(saved.level) && saved.level > 0 ? saved.level : 1,
  kills: Number.isFinite(saved.kills) ? saved.kills : 0,
  streak: 0,
  bestStreak: Number.isFinite(saved.bestStreak) ? saved.bestStreak : 0,
  weapon: CONFIG.weapons[saved.weapon] ? saved.weapon : 'wood',
  armor: !!saved.armor,
  pos: new THREE.Vector3(0, 0, 0),
  vel: new THREE.Vector3(),
  knock: new THREE.Vector3(),
  yaw: 0,
  pitch: 0,
  onGround: true,
  cooldown: 0,
  dead: false,
  respawnTimer: 0,
  walkPhase: 0,
};

let locked = false;
let shopOpen = false;
let mouseDown = false;
let swing = 0;
let hurtFlash = 0;
let boardTimer = 0;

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

const hemi = new THREE.HemisphereLight(0xffffff, 0x55607a, 1.25);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xfff1cf, 2.4);
sun.position.set(28, 42, 18);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -38;
sun.shadow.camera.right = 38;
sun.shadow.camera.top = 38;
sun.shadow.camera.bottom = -38;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 120;
sun.shadow.bias = -0.0005;
scene.add(sun);
scene.add(sun.target);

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

const obstacles = []; // { minX, maxX, minZ, maxZ }
function addObstacle(mesh, halfX, halfZ) {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  obstacles.push({
    minX: mesh.position.x - halfX,
    maxX: mesh.position.x + halfX,
    minZ: mesh.position.z - halfZ,
    maxZ: mesh.position.z + halfZ,
  });
}

function buildWorld() {
  const H = CONFIG.arenaHalf;

  // Floor
  const floorTex = makeTexture('#6f7480', '#4a4e58', 80);
  floorTex.repeat.set(20, 20);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(H * 2, H * 2),
    new THREE.MeshLambertMaterial({ map: floorTex })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Spawn ring
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(2.2, 2.6, 48),
    new THREE.MeshBasicMaterial({ color: 0xffaa00, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  scene.add(ring);

  // Walls
  const wallTex = makeTexture('#4b4f5c', '#2e313a', 30);
  wallTex.repeat.set(12, 2);
  const wallMat = new THREE.MeshLambertMaterial({ map: wallTex });
  const wallH = 6;
  const walls = [
    { x: 0, z: -H - 0.5, w: H * 2 + 2, d: 1 },
    { x: 0, z: H + 0.5, w: H * 2 + 2, d: 1 },
    { x: -H - 0.5, z: 0, w: 1, d: H * 2 + 2 },
    { x: H + 0.5, z: 0, w: 1, d: H * 2 + 2 },
  ];
  for (const w of walls) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w.w, wallH, w.d), wallMat);
    mesh.position.set(w.x, wallH / 2, w.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  // Pillars
  const pillarMat = new THREE.MeshLambertMaterial({ map: makeTexture('#8a8f9c', '#5b606c', 50) });
  const pillarPositions = [
    [-14, -12], [14, -12], [-14, 12], [14, 12],
    [-22, 0], [22, 0], [0, -20], [0, 20],
  ];
  for (const [x, z] of pillarPositions) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(1.8, 5.5, 1.8), pillarMat);
    p.position.set(x, 2.75, z);
    addObstacle(p, 0.9, 0.9);
  }

  // Crates / chests
  const crateMat = new THREE.MeshLambertMaterial({ map: makeTexture('#8a5a2b', '#5a3815', 60) });
  const goldMat = new THREE.MeshLambertMaterial({ color: 0xffc247, emissive: 0x6b4200 });
  const cratePositions = [
    [-6, -8], [6, -8], [-6, 8], [6, 8],
    [-18, -20], [18, 20], [20, -18], [-20, 18],
  ];
  for (const [x, z] of cratePositions) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 1.3), crateMat);
    c.position.set(x, 0.65, z);
    addObstacle(c, 0.65, 0.65);
    const band = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.16, 1.36), goldMat);
    band.position.set(x, 1.02, z);
    scene.add(band);
  }

  // Torches on four pillars
  for (const [x, z] of [[-14, -12], [14, -12], [-14, 12], [14, 12]]) {
    const torch = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.5, 0.16),
      new THREE.MeshBasicMaterial({ color: 0xffb347 })
    );
    torch.position.set(x, 3.3, z);
    scene.add(torch);
    const light = new THREE.PointLight(0xffa64d, 18, 16, 1.8);
    light.position.set(x, 3.5, z);
    scene.add(light);
  }

  // A few floating dust particles for depth
  const dustGeo = new THREE.BufferGeometry();
  const dustCount = 160;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = rand(-H, H);
    dustPos[i * 3 + 1] = rand(0.5, 7);
    dustPos[i * 3 + 2] = rand(-H, H);
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xffffff, size: 0.06, transparent: true, opacity: 0.45, depthWrite: false,
  }));
  scene.add(dust);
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
        const left = pos.x - o.minX;
        const right = o.maxX - pos.x;
        const top = pos.z - o.minZ;
        const bottom = o.maxZ - pos.z;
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
// First-person sword viewmodel
// ---------------------------------------------------------------------------
const viewmodel = new THREE.Group();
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
  viewmodel.add(handle, guard, blade);
}
const VM_BASE = { x: 0.36, y: -0.46, z: -0.62, rx: 0.18, ry: -0.38, rz: 0.32 };
viewmodel.position.set(VM_BASE.x, VM_BASE.y, VM_BASE.z);
viewmodel.rotation.set(VM_BASE.rx, VM_BASE.ry, VM_BASE.rz);
camera.add(viewmodel);

function updateViewmodelColor() {
  bladeMat.color.setHex(CONFIG.weapons[player.weapon].color);
}

// ---------------------------------------------------------------------------
// Bots
// ---------------------------------------------------------------------------
const bots = [];
const labelsEl = $('labels');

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
  for (const m of [body, head, armL, armR, legL, legR]) {
    m.castShadow = true;
    g.add(m);
  }
  g.userData.parts = { body, head, armL, armR, legL, legR };
  return g;
}

function createBotLabel(name) {
  const el = document.createElement('div');
  el.className = 'bot-label';
  const nm = document.createElement('div');
  nm.className = 'bname';
  nm.textContent = name;
  const bar = document.createElement('div');
  bar.className = 'bbar';
  const fill = document.createElement('div');
  fill.className = 'bfill';
  bar.appendChild(fill);
  el.append(nm, bar);
  labelsEl.appendChild(el);
  return { el, fill };
}

function spawnBot(bot, initial = false) {
  const p = randomSpawnPoint(initial ? 12 : 10);
  bot.group.position.set(p.x, 0, p.z);
  bot.group.visible = true;
  bot.alive = true;
  bot.hp = bot.maxHp;
  bot.respawn = 0;
  bot.attackCd = 0;
  bot.hitFlash = 0;
  bot.target.set(rand(-24, 24), 0, rand(-24, 24));
  bot.wander = rand(1, 3);
  bot.kills = bot.kills || 0;
  bot.label.el.style.display = '';
}

function createBots() {
  const names = [...CONFIG.botNames].sort(() => Math.random() - 0.5);
  for (let i = 0; i < CONFIG.botCount; i++) {
    const name = names[i % names.length];
    const group = createBotMesh(pick(CONFIG.botColors));
    scene.add(group);
    const label = createBotLabel(name);
    const bot = {
      name, group, label,
      hp: CONFIG.botMaxHp, maxHp: CONFIG.botMaxHp,
      alive: true, respawn: 0, attackCd: 0, hitFlash: 0,
      kills: 0, target: new THREE.Vector3(), wander: 1, walk: 0, swing: 0,
    };
    bots.push(bot);
    spawnBot(bot, true);
  }
}

function botTakeDamage(bot, dmg) {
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

  player.kills += 1;
  player.streak += 1;
  player.bestStreak = Math.max(player.bestStreak, player.streak);
  player.gold += 10;
  addXp(20);
  feed(`Killed ${bot.name}  (+10 gold, +20 XP)`, 'good');
  sfxKill();
  renderBoard();
  saveProgress();
}

function addXp(amount) {
  player.xp += amount;
  let leveled = false;
  while (player.xp >= CONFIG.xpPerLevel(player.level)) {
    player.xp -= CONFIG.xpPerLevel(player.level);
    player.level += 1;
    player.gold += 50;
    leveled = true;
  }
  if (leveled) {
    feed(`LEVEL UP! You are now level ${player.level}  (+50 gold)`, 'gold');
    sfxLevelUp();
  }
  saveProgress();
}

// ---------------------------------------------------------------------------
// Combat
// ---------------------------------------------------------------------------
function playerAttack() {
  if (player.dead || player.cooldown > 0) return;
  player.cooldown = CONFIG.attackCooldown;
  swing = 1;

  const origin = camera.position.clone();
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  dir.y = 0;
  if (dir.lengthSq() < 1e-6) return;
  dir.normalize();

  let best = null;
  let bestDist = Infinity;
  for (const bot of bots) {
    if (!bot.alive) continue;
    const to = new THREE.Vector3(bot.group.position.x - origin.x, 0, bot.group.position.z - origin.z);
    const dist = to.length();
    if (dist > CONFIG.attackRange + 0.5) continue;
    if (dist > 1e-3 && dir.dot(to.clone().normalize()) < 0.5) continue;
    if (dist < bestDist) {
      bestDist = dist;
      best = bot;
    }
  }
  if (!best) return;

  const weapon = CONFIG.weapons[player.weapon];
  const dmg = weapon.dmg + randInt(0, 2);
  botTakeDamage(best, dmg);
  sfxHit();

  // knock the bot back a little
  const kb = new THREE.Vector3(best.group.position.x - player.pos.x, 0, best.group.position.z - player.pos.z);
  if (kb.lengthSq() > 1e-6) {
    kb.normalize().multiplyScalar(0.55);
    best.group.position.add(kb);
    resolveObstacles(best.group.position, 0.45);
  }
}

function damagePlayer(amount, attacker) {
  if (player.dead) return;
  const dmg = Math.max(1, amount - (player.armor ? 3 : 0));
  player.hp -= dmg;
  hurtFlash = 1;

  // knockback away from attacker
  const away = new THREE.Vector3(player.pos.x - attacker.group.position.x, 0, player.pos.z - attacker.group.position.z);
  if (away.lengthSq() > 1e-6) {
    away.normalize().multiplyScalar(6.5);
    player.knock.x += away.x;
    player.knock.z += away.z;
  }

  if (player.hp <= 0) {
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
  const lost = Math.min(5, player.gold);
  player.gold -= lost;
  attacker.kills += 1;
  feed(`You were killed by ${attacker.name}  (-${lost} gold)`, 'bad');
  sfxDeath();
  saveProgress();
  renderBoard();
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  showOverlay('YOU DIED', `Killed by ${attacker.name}. Respawning...`, false);
}

function respawnPlayer() {
  player.dead = false;
  player.hp = player.maxHp;
  player.pos.set(0, 0, 0);
  player.vel.set(0, 0, 0);
  player.knock.set(0, 0, 0);
  player.pitch = 0;
  showOverlay('THE PIT 3D', 'Click to jump back in.', true);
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
  if (player.gold < item.cost) {
    feed(`Not enough gold for ${item.name} (${item.cost} needed)`, 'bad');
    return false;
  }
  player.gold -= item.cost;
  if (id === 'iron') player.weapon = 'iron';
  else if (id === 'diamond') player.weapon = 'diamond';
  else if (id === 'armor') player.armor = true;
  updateViewmodelColor();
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
    const nm = document.createElement('div');
    nm.className = 'name';
    nm.textContent = item.name;
    const ds = document.createElement('div');
    ds.className = 'desc';
    ds.textContent = item.desc;
    left.append(nm, ds);
    const right = document.createElement('div');
    right.style.display = 'flex';
    right.style.alignItems = 'center';
    right.style.gap = '12px';
    const cost = document.createElement('span');
    cost.className = 'cost';
    cost.textContent = owned ? 'OWNED' : `${item.cost} gold`;
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.style.padding = '8px 16px';
    btn.style.fontSize = '13px';
    btn.textContent = owned ? '✓' : 'Buy';
    btn.disabled = owned || player.gold < item.cost;
    btn.addEventListener('click', () => buyItem(item.id));
    right.append(cost, btn);
    row.append(left, right);
    list.appendChild(row);
  }
  $('shop-gold').textContent = String(player.gold);
}

function toggleShop(force) {
  if (player.dead) return;
  const open = force !== undefined ? force : !shopOpen;
  if (open) {
    shopOpen = true;
    renderShop();
    $('shop').classList.remove('hidden');
    if (document.pointerLockElement === canvas) document.exitPointerLock();
  } else {
    shopOpen = false;
    $('shop').classList.add('hidden');
    if (document.pointerLockElement !== canvas && !player.dead) {
      showOverlay('THE PIT 3D', 'Click to jump back in.', true);
    }
  }
}

// ---------------------------------------------------------------------------
// Audio (tiny WebAudio synth — no assets)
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
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch { /* ignore */ }
}
const sfxHit = () => beep(220, 0.07, 'square', 0.05, 120);
const sfxKill = () => { beep(440, 0.08, 'square', 0.05); setTimeout(() => beep(660, 0.12, 'square', 0.05), 70); };
const sfxLevelUp = () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.12, 'triangle', 0.06), i * 90)); };
const sfxHurt = () => beep(140, 0.12, 'sawtooth', 0.06, 80);
const sfxDeath = () => { beep(200, 0.3, 'sawtooth', 0.06, 60); setTimeout(() => beep(120, 0.4, 'sawtooth', 0.05, 50), 150); };
const sfxBuy = () => { beep(880, 0.06, 'triangle', 0.05); setTimeout(() => beep(1320, 0.1, 'triangle', 0.05), 60); };

// ---------------------------------------------------------------------------
// HUD
// ---------------------------------------------------------------------------
const feedItems = [];
function feed(text, cls = '') {
  feedItems.push({ text, cls, t: 5.5 });
  if (feedItems.length > 6) feedItems.shift();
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
  const top = entries.slice(0, 5);
  const ol = $('board');
  ol.innerHTML = '';
  for (const e of top) {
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
  const w = window.innerWidth;
  const h = window.innerHeight;
  for (const bot of bots) {
    if (!bot.alive) {
      bot.label.el.style.display = 'none';
      continue;
    }
    tmpVec.set(bot.group.position.x, 2.25, bot.group.position.z);
    tmpVec.project(camera);
    if (tmpVec.z > 1 || tmpVec.z < -1) {
      bot.label.el.style.display = 'none';
      continue;
    }
    const x = (tmpVec.x * 0.5 + 0.5) * w;
    const y = (-tmpVec.y * 0.5 + 0.5) * h;
    bot.label.el.style.display = '';
    bot.label.el.style.transform = `translate(-50%, -100%) translate(${x}px, ${y}px)`;
  }
}

function updateHud() {
  $('level').textContent = String(player.level);
  $('xp-text').textContent = `${player.xp} / ${CONFIG.xpPerLevel(player.level)}`;
  $('xp-fill').style.width = `${clamp((player.xp / CONFIG.xpPerLevel(player.level)) * 100, 0, 100)}%`;
  $('gold').textContent = String(player.gold);
  $('kills').textContent = String(player.kills);
  $('streak').textContent = String(player.streak);
  $('hp-fill').style.width = `${clamp((player.hp / player.maxHp) * 100, 0, 100)}%`;
  $('hp-text').textContent = `${Math.max(0, Math.ceil(player.hp))} / ${player.maxHp}`;
  $('weapon').textContent = CONFIG.weapons[player.weapon].name;
  $('armor').textContent = player.armor ? 'Diamond Armor' : 'None';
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
function hideOverlay() {
  $('overlay').classList.add('hidden');
}

// ---------------------------------------------------------------------------
// Input
// ---------------------------------------------------------------------------
const keys = new Set();

function requestLock() {
  initAudio();
  if (player.dead) return;
  try {
    const p = canvas.requestPointerLock();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } catch { /* pointer lock not available */ }
}

$('play-btn').addEventListener('click', (e) => {
  e.stopPropagation();
  requestLock();
});
$('shop-close').addEventListener('click', () => {
  shopOpen = false;
  $('shop').classList.add('hidden');
  requestLock();
});
canvas.addEventListener('click', () => {
  if (!locked && !shopOpen && !player.dead) requestLock();
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('mousedown', (e) => {
  if (!locked) return;
  if (e.button === 0) {
    mouseDown = true;
    playerAttack();
  }
});
window.addEventListener('mouseup', (e) => {
  if (e.button === 0) mouseDown = false;
});
window.addEventListener('mousemove', (e) => {
  if (!locked) return;
  player.yaw -= e.movementX * 0.0022;
  player.pitch = clamp(player.pitch - e.movementY * 0.0022, -1.45, 1.45);
});
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyB') {
    if (!player.dead) toggleShop();
    e.preventDefault();
    return;
  }
  if (e.code === 'Escape' && shopOpen) {
    toggleShop(false);
    return;
  }
  keys.add(e.code);
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => {
  keys.clear();
  mouseDown = false;
});

document.addEventListener('pointerlockchange', () => {
  locked = document.pointerLockElement === canvas;
  if (locked) {
    hideOverlay();
    if (shopOpen) {
      shopOpen = false;
      $('shop').classList.add('hidden');
    }
  } else if (!player.dead && !shopOpen) {
    showOverlay('PAUSED', 'Click to jump back in.', true);
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------------------------------------------------------------------------
// Update: player
// ---------------------------------------------------------------------------
function updatePlayer(dt) {
  player.cooldown = Math.max(0, player.cooldown - dt);

  // Movement input relative to yaw
  const fwd = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
  const strafe = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  const sprinting = keys.has('ShiftLeft') || keys.has('ShiftRight');
  const speed = sprinting ? CONFIG.sprintSpeed : CONFIG.walkSpeed;

  const sin = Math.sin(player.yaw);
  const cos = Math.cos(player.yaw);
  let mx = (-sin * fwd + cos * strafe);
  let mz = (-cos * fwd - sin * strafe);
  const len = Math.hypot(mx, mz);
  if (len > 1e-6) {
    mx = (mx / len) * speed;
    mz = (mz / len) * speed;
    player.walkPhase += dt * (sprinting ? 12 : 9);
  }

  // Jump / gravity
  if ((keys.has('Space')) && player.onGround) {
    player.vel.y = CONFIG.jumpSpeed;
    player.onGround = false;
  }
  player.vel.y -= CONFIG.gravity * dt;
  player.pos.y += player.vel.y * dt;
  if (player.pos.y <= 0) {
    player.pos.y = 0;
    player.vel.y = 0;
    player.onGround = true;
  }

  // Horizontal move + knockback decay
  player.pos.x += (mx + player.knock.x) * dt;
  player.pos.z += (mz + player.knock.z) * dt;
  const decay = Math.exp(-7 * dt);
  player.knock.x *= decay;
  player.knock.z *= decay;

  resolveObstacles(player.pos, CONFIG.playerRadius);

  // Camera
  const bob = (len > 1e-6 && player.onGround) ? Math.sin(player.walkPhase) * 0.045 : 0;
  camera.position.set(player.pos.x, player.pos.y + CONFIG.eyeHeight + bob, player.pos.z);
  camera.rotation.set(player.pitch, player.yaw, 0);

  if (mouseDown) playerAttack();
}

// ---------------------------------------------------------------------------
// Update: bots
// ---------------------------------------------------------------------------
function updateBots(dt) {
  for (const bot of bots) {
    if (!bot.alive) {
      bot.respawn -= dt;
      if (bot.respawn <= 0) {
        spawnBot(bot);
        feed(`${bot.name} respawned.`, '');
      }
      continue;
    }

    bot.attackCd = Math.max(0, bot.attackCd - dt);
    bot.hitFlash = Math.max(0, bot.hitFlash - dt);

    const pos = bot.group.position;
    const toPlayerX = player.pos.x - pos.x;
    const toPlayerZ = player.pos.z - pos.z;
    const distToPlayer = Math.hypot(toPlayerX, toPlayerZ);
    const chasing = !player.dead && distToPlayer < CONFIG.botChaseRange;

    let moveX = 0;
    let moveZ = 0;
    let moving = false;

    if (chasing && distToPlayer > 0.01) {
      if (distToPlayer > CONFIG.botAttackRange - 0.3) {
        moveX = toPlayerX / distToPlayer;
        moveZ = toPlayerZ / distToPlayer;
        moving = true;
      }
      if (distToPlayer <= CONFIG.botAttackRange && bot.attackCd <= 0) {
        bot.attackCd = CONFIG.botAttackCooldown;
        bot.swing = 1;
        damagePlayer(CONFIG.botDamage + randInt(0, 1), bot);
      }
      bot.group.rotation.y = Math.atan2(toPlayerX, toPlayerZ);
    } else {
      // Wander
      bot.wander -= dt;
      const tx = bot.target.x - pos.x;
      const tz = bot.target.z - pos.z;
      const td = Math.hypot(tx, tz);
      if (bot.wander <= 0 || td < 0.8) {
        bot.target.set(rand(-24, 24), 0, rand(-24, 24));
        bot.wander = rand(2, 5);
      } else {
        moveX = tx / td;
        moveZ = tz / td;
        moving = true;
        bot.group.rotation.y = Math.atan2(tx, tz);
      }
    }

    if (moving) {
      const sp = chasing ? 2.9 : 1.9;
      pos.x += moveX * sp * dt;
      pos.z += moveZ * sp * dt;
      bot.walk += dt * 9;
    }
    resolveObstacles(pos, 0.45);

    // Animate limbs
    const parts = bot.group.userData.parts;
    const swingAmp = moving ? Math.sin(bot.walk) * 0.55 : 0;
    parts.legL.rotation.x = swingAmp;
    parts.legR.rotation.x = -swingAmp;
    parts.armL.rotation.x = -swingAmp * 0.8;

    bot.swing = Math.max(0, bot.swing - dt / 0.25);
    const punch = Math.sin(bot.swing * Math.PI);
    parts.armR.rotation.x = moving ? swingAmp * 0.8 : 0;
    parts.armR.rotation.x -= punch * 1.5;

    // Hit flash (tint shirt/body via emissive)
    const flash = bot.hitFlash > 0 ? 0.8 : 0;
    parts.body.material.emissive.setRGB(flash, 0, 0);
  }
}

// ---------------------------------------------------------------------------
// Update: effects + main loop
// ---------------------------------------------------------------------------
function update(dt) {
  // Timers that always run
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

  if (locked && !shopOpen) {
    if (!player.dead) updatePlayer(dt);
    updateBots(dt);
    boardTimer -= dt;
    if (boardTimer <= 0) {
      boardTimer = 1;
      renderBoard();
    }
  }

  // Viewmodel swing / bob
  const s = Math.sin(swing * Math.PI);
  viewmodel.position.set(VM_BASE.x, VM_BASE.y - s * 0.05, VM_BASE.z - s * 0.12);
  viewmodel.rotation.set(VM_BASE.rx - s * 0.75, VM_BASE.ry + s * 0.35, VM_BASE.rz - s * 1.15);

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
updateViewmodelColor();
renderBoard();
renderFeed();
updateHud();
showOverlay('THE PIT 3D', 'A 3D Hypixel Pit-style arena prototype. Kill bots, earn gold and XP, buy better gear.', true);

let lastFrame = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const t = typeof now === 'number' ? now : performance.now();
  const dt = Math.min(Math.max((t - lastFrame) / 1000, 0), 0.05);
  lastFrame = t;
  update(dt);
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);

// Debug / test hooks (used by the headless smoke test; harmless in normal play)
window.__pit = {
  player, bots, CONFIG, scene, camera, renderer,
  attack: playerAttack,
  damageBot: botTakeDamage,
  damagePlayer,
  addXp,
  buy: buyItem,
  feed,
  spawnBot,
  resetSave: () => { try { localStorage.removeItem(CONFIG.saveKey); } catch {} },
};
