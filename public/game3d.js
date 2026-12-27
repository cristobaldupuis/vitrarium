import * as THREE from './vendor/three.module.js';

/* ============================================================================
   VITRARIUM: MICRO-GENESIS 3D
   Exponential Micro-to-Macro 3D Terrarium Evolution + Tougher Vertical AI
   + Mobile-First Dual-Thumb 3D Controls + EP-Powered 3D Terrarium Architect
============================================================================ */

/* ----------------------------------------------------------------------------
   1. SYNTHESIZED WEB AUDIO ENGINE
---------------------------------------------------------------------------- */
class BioSoundEngine {
  constructor() { this.enabled = true; this.ctx = null; }
  init() {
    if (!this.enabled) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }
  tone(freq, dur, type = 'sine', vol = 0.09, slideTo = null, delay = 0) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(35, slideTo), now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }
  playEat(pitch = 480) { this.init(); this.tone(pitch, 0.095, 'sine', 0.08, pitch * 1.6); }
  playBite() { this.init(); this.tone(210, 0.14, 'sawtooth', 0.11, 54); }
  playTentacle() { this.init(); this.tone(185, 0.16, 'triangle', 0.1, 620); }
  playPsionic() {
    this.init();
    this.tone(520, 0.28, 'sine', 0.08, 310);
    this.tone(780, 0.28, 'sine', 0.07, 460);
  }
  playHurt() {
    this.init();
    this.tone(145, 0.22, 'sawtooth', 0.12, 52);
    this.tone(95, 0.24, 'square', 0.07, 42, 0.04);
  }
  playEvolve() {
    this.init();
    [392, 493.88, 587.33, 783.99].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.095, f * 1.02, i * 0.07));
  }
  playGlassCrack() {
    this.init();
    this.tone(1780, 0.18, 'triangle', 0.11, 620);
    this.tone(2380, 0.22, 'triangle', 0.09, 880, 0.02);
  }
  playGlassShatter() {
    this.init();
    [1200, 1850, 2400, 3100, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, i < 4 ? 0.22 : 0.42, i < 4 ? 'sawtooth' : 'triangle', 0.09, f * (i < 4 ? 0.45 : 1.02), i * 0.055);
    });
  }
}
const sfx = new BioSoundEngine();

/* ----------------------------------------------------------------------------
   2. VESSEL PROFILES, CAMPAIGN TERRARIUMS & 2-AXIS EVOLUTION DATA
---------------------------------------------------------------------------- */
const BASE_VESSEL_SHAPES = [
  {
    id: 'globe', name: 'Dewdrop Globe', cost: 0,
    bottomY: -3.5, topY: 4.0, lidY: 3.9, lidRadius: 2.05, isFaceted: false,
    baseUnitRadius(y) {
      const t = (y + 3.5) / 7.5;
      if (t < 0.08) return 2.8 + (t / 0.08) * 1.1;
      if (t < 0.85) return 3.9 + Math.sin(((t - 0.08) / 0.77) * Math.PI) * 1.15;
      return 3.9 - ((t - 0.85) / 0.15) * 1.85;
    }
  },
  {
    id: 'flask', name: "Alchemist's Flask", cost: 0,
    bottomY: -3.8, topY: 4.5, lidY: 4.45, lidRadius: 1.55, isFaceted: false,
    baseUnitRadius(y) {
      if (y < -3.0) return 3.4 + ((y + 3.8) / 0.8) * 1.3;
      if (y < 0.8) return 4.7 - ((y + 3.0) / 3.8) * 1.1;
      if (y < 2.8) return 3.6 - ((y - 0.8) / 2.0) * 2.05;
      return 1.55;
    }
  },
  {
    id: 'cloche', name: 'Victorian Bell Dome', cost: 40,
    bottomY: -3.6, topY: 4.4, lidY: 4.4, lidRadius: 0, hasGlassKnob: true, isFaceted: false,
    baseUnitRadius(y) {
      if (y < 1.2) return 4.25;
      const t = Math.min(1, (y - 1.2) / 3.2);
      return Math.max(0.25, 4.25 * Math.cos(t * Math.PI * 0.49));
    }
  },
  {
    id: 'wardian', name: 'Brass Octagon Citadel', cost: 60,
    bottomY: -3.8, topY: 4.6, lidY: 4.55, lidRadius: 1.4, isFaceted: true, segments: 8,
    baseUnitRadius(y) {
      if (y < 1.8) return 4.35;
      const t = Math.min(1, (y - 1.8) / 2.8);
      return 4.35 - t * 2.95;
    }
  },
  {
    id: 'apothecary', name: 'Apothecary Vault', cost: 80,
    bottomY: -4.0, topY: 4.5, lidY: 4.5, lidRadius: 2.35, isFaceted: false,
    baseUnitRadius(y) {
      if (y < -3.5) return 3.3 + Math.sin(((y + 4.0) / 0.5) * Math.PI * 0.5) * 0.7;
      if (y < 2.6) return 4.1;
      if (y < 3.6) return 4.1 - Math.sin(((y - 2.6) / 1.0) * Math.PI * 0.5) * 1.75;
      return 2.35;
    }
  },
];

const CAMPAIGN_LEVELS = [
  {
    level: 1,
    title: 'Dewdrop Pond Globe',
    biomeLabel: '82% Aquatic · Sunlit Pond Bowl',
    waterPct: 82,
    vesselId: 'globe',
    worldScale: 32,
    lighting: 'day',
    glassMaxHp: 2400,
    breachBiomass: 1600,
    rewardEP: 170,
    difficulty: 1.0,
    layers: [
      { id: 'pebbles', color: '#78716c', topColor: '#a8a29e', style: 'pebbles', thickness: 0.65 },
      { id: 'soil', color: '#3b2414', topColor: '#4f3520', style: 'soil', thickness: 0.95 },
      { id: 'moss', color: '#3f6212', topColor: '#65a30d', style: 'moss', thickness: 0.6 },
    ],
    decor: [
      { id: 'fern', x: -45, z: -38, scale: 18 },
      { id: 'fern', x: 52, z: -28, scale: 16 },
      { id: 'echeveria', x: 38, z: 42, scale: 17 },
      { id: 'moss_mound', x: -35, z: 44, scale: 20 },
      { id: 'amethyst', x: 48, z: -48, scale: 19 },
      { id: 'amethyst', x: -58, z: 12, scale: 16 },
      { id: 'amanita', x: 14, z: -55, scale: 15 },
      { id: 'driftwood', x: -8, z: 18, scale: 24 },
      { id: 'jade', x: 0, z: -28, scale: 21 },
    ],
  },
  {
    level: 2,
    title: 'Moss & Bark Vivarium',
    biomeLabel: '18% Forest Puddle · 82% Land',
    waterPct: 18,
    vesselId: 'flask',
    worldScale: 36,
    lighting: 'grow',
    glassMaxHp: 3100,
    breachBiomass: 2100,
    rewardEP: 220,
    difficulty: 1.18,
    layers: [
      { id: 'charcoal', color: '#1e293b', topColor: '#334155', style: 'grit', thickness: 0.7 },
      { id: 'soil', color: '#3b2414', topColor: '#4f3520', style: 'soil', thickness: 0.95 },
      { id: 'moss', color: '#365314', topColor: '#4d7c0f', style: 'moss', thickness: 0.65 },
    ],
    decor: [
      { id: 'bio_shroom', x: -42, z: -32, scale: 20 },
      { id: 'bio_shroom', x: 44, z: 36, scale: 19 },
      { id: 'amethyst', x: 0, z: -52, scale: 22 },
      { id: 'quartz', x: -54, z: 24, scale: 20 },
      { id: 'haworthia', x: 32, z: -38, scale: 17 },
      { id: 'driftwood', x: 12, z: 14, scale: 25 },
      { id: 'fern', x: -24, z: 44, scale: 19 },
    ],
  },
  {
    level: 3,
    title: 'Mangrove Tidal Paludarium',
    biomeLabel: '50% Live Tidal Water · 50% Canopy',
    waterPct: 50,
    hasTide: true,
    vesselId: 'apothecary',
    worldScale: 39,
    lighting: 'day',
    glassMaxHp: 3900,
    breachBiomass: 2600,
    rewardEP: 280,
    difficulty: 1.32,
    layers: [
      { id: 'pebbles', color: '#64748b', topColor: '#94a3b8', style: 'pebbles', thickness: 0.7 },
      { id: 'clay', color: '#78350f', topColor: '#92400e', style: 'sand', thickness: 0.95 },
      { id: 'moss', color: '#2d5a27', topColor: '#4d7c0f', style: 'moss', thickness: 0.55 },
    ],
    decor: [
      { id: 'jade', x: -46, z: -34, scale: 24 },
      { id: 'fern', x: 48, z: -26, scale: 20 },
      { id: 'driftwood', x: 0, z: 10, scale: 28 },
      { id: 'fittonia', x: -42, z: 46, scale: 19 },
      { id: 'quartz', x: 46, z: 44, scale: 22 },
      { id: 'bio_shroom', x: 10, z: -52, scale: 20 },
    ],
  },
  {
    level: 4,
    title: 'Victorian Desert Cloche',
    biomeLabel: '12% Oasis · 88% Scorching Dome',
    waterPct: 12,
    hasHeat: true,
    vesselId: 'cloche',
    worldScale: 42,
    lighting: 'sunset',
    glassMaxHp: 4800,
    breachBiomass: 3200,
    rewardEP: 340,
    difficulty: 1.48,
    layers: [
      { id: 'pebbles', color: '#78716c', topColor: '#a8a29e', style: 'pebbles', thickness: 0.75 },
      { id: 'sand', color: '#d97706', topColor: '#f59e0b', style: 'sand', thickness: 1.25 },
    ],
    decor: [
      { id: 'cactus', x: -48, z: -28, scale: 22 },
      { id: 'jade', x: 46, z: -32, scale: 24 },
      { id: 'echeveria', x: -34, z: 50, scale: 19 },
      { id: 'quartz', x: 44, z: 44, scale: 22 },
      { id: 'slate_rock', x: 0, z: -56, scale: 24 },
      { id: 'driftwood', x: -16, z: -12, scale: 25 },
    ],
  },
  {
    level: 5,
    title: 'Abyssal Octagon Citadel',
    biomeLabel: '76% Deep Glow Water · Apex Vault',
    waterPct: 76,
    vesselId: 'wardian',
    worldScale: 45,
    lighting: 'night',
    glassMaxHp: 6000,
    breachBiomass: 3900,
    rewardEP: 450,
    difficulty: 1.65,
    layers: [
      { id: 'charcoal', color: '#1e293b', topColor: '#334155', style: 'grit', thickness: 0.85 },
      { id: 'soil', color: '#1e1b4b', topColor: '#312e81', style: 'soil', thickness: 1.05 },
    ],
    decor: [
      { id: 'amethyst', x: -58, z: -44, scale: 26 },
      { id: 'quartz', x: 58, z: -40, scale: 25 },
      { id: 'bio_shroom', x: -46, z: 48, scale: 23 },
      { id: 'fittonia', x: 48, z: 44, scale: 20 },
      { id: 'lantern', x: 0, z: -56, scale: 24 },
      { id: 'driftwood', x: 0, z: 8, scale: 28 },
    ],
  },
];

const WEAPON_EVOLUTIONS = [
  {
    id: 'jaws', name: 'Crushing Mandibles', dnaType: 'red', dnaLabel: '🥩 Carnivore',
    icon: '🦷', skill1: 'BITE', skill2: 'LUNGE', skillIcon: '💥', color: '#fb7185',
    desc: 'Armored chitin pincers (+30% bite dmg & +25% glass-ram force). Lunge dashes forward into a heavy crunch.'
  },
  {
    id: 'tentacles', name: 'Grasping Tentacles', dnaType: 'teal', dnaLabel: '🌿 Flora-Hydro',
    icon: '🐙', skill1: 'LASH', skill2: 'VORTEX', skillIcon: '🌀', color: '#2dd4bf',
    desc: '6 long-reach whipping tentacles reel in fleeing prey & plankton, siphoning HP from targets pulled by Vortex.'
  },
  {
    id: 'psionic', name: 'Psionic Mind Core', dnaType: 'purple', dnaLabel: '🔮 Psionic',
    icon: '🧠', skill1: 'PULSE', skill2: 'BLAST', skillIcon: '✨', color: '#c084fc',
    desc: 'Floating crystal neural crown. Wider suction & harmonic blasts that repel hunters and crack glass from afar.'
  },
];

const LOCOMOTION_EVOLUTIONS = [
  {
    id: 'swimmer', name: 'Hydro-Jet Fins', dnaType: 'teal', icon: '🐟', color: '#38bdf8',
    desc: 'Undulating bioluminescent tail & side fins. Maximum speed and crisp vertical diving inside aquatic layers.'
  },
  {
    id: 'walker', name: 'Arthropod Chitin Legs', dnaType: 'red', icon: '🪲', color: '#fb7185',
    desc: '6 jointed insectoid legs + hardened carapace (+25% damage resistance & desert heat immunity).'
  },
  {
    id: 'flyer', name: 'Iridescent Glider Wings', dnaType: 'purple', icon: '🦋', color: '#c084fc',
    desc: 'Translucent fluttering wings grant effortless vertical ascent through dry air & canopy strata up to the lid.'
  },
];

const BUILDER_CATALOG = [
  { id: 'echeveria', name: 'Echeveria Rosette', cost: 20, badge: '+Flora', color: '#34d399' },
  { id: 'fern', name: 'Sword Fern', cost: 20, badge: '+Flora', color: '#10b981' },
  { id: 'haworthia', name: 'Zebra Spire', cost: 25, badge: '+Flora', color: '#059669' },
  { id: 'cactus', name: 'Barrel Cactus', cost: 30, badge: '+Carniv', color: '#f43f5e' },
  { id: 'jade', name: 'Jade Canopy Tree', cost: 35, badge: '+Flora', color: '#34d399' },
  { id: 'fittonia', name: 'Crimson Jungle', cost: 30, badge: '+Carniv', color: '#fb7185' },
  { id: 'moss_mound', name: 'Moss Cushion', cost: 15, badge: '+Flora', color: '#84cc16' },
  { id: 'amethyst', name: 'Amethyst Monolith', cost: 40, badge: '+Psionic', color: '#a855f7' },
  { id: 'quartz', name: 'Quartz Obelisk', cost: 40, badge: '+Psionic', color: '#38bdf8' },
  { id: 'bio_shroom', name: 'Glow Mycena', cost: 35, badge: '+Psionic', color: '#c084fc' },
  { id: 'amanita', name: 'Titan Toadstool', cost: 35, badge: '+Carniv', color: '#ef4444' },
  { id: 'driftwood', name: 'Driftwood Arch', cost: 30, badge: 'Arch', color: '#a16207' },
  { id: 'slate_rock', name: 'Slate Peak', cost: 25, badge: 'Cliff', color: '#64748b' },
  { id: 'lantern', name: 'Zen Stone Shrine', cost: 45, badge: 'Beacon', color: '#fbbf24' },
];

const SUBSTRATE_DEFS = [
  { id: 'pebbles', name: 'River Gravel', cost: 10, color: '#78716c', topColor: '#a8a29e', style: 'pebbles', thickness: 0.7 },
  { id: 'charcoal', name: 'Charcoal', cost: 10, color: '#1e293b', topColor: '#334155', style: 'grit', thickness: 0.6 },
  { id: 'soil', name: 'Humus Soil', cost: 10, color: '#3b2414', topColor: '#4f3520', style: 'soil', thickness: 0.95 },
  { id: 'sand', name: 'Silica Sand', cost: 10, color: '#d97706', topColor: '#f59e0b', style: 'sand', thickness: 0.85 },
  { id: 'clay', name: 'Canyon Clay', cost: 10, color: '#9a3412', topColor: '#c2410c', style: 'sand', thickness: 0.8 },
  { id: 'moss', name: 'Living Moss', cost: 15, color: '#3f6212', topColor: '#65a30d', style: 'moss', thickness: 0.65 },
];

/* ----------------------------------------------------------------------------
   3. SAVE STATE (EARNED ECO-POINTS & CUSTOM 3D TERRARIUM)
---------------------------------------------------------------------------- */
const SAVE_KEY = 'vitrarium_microgenesis_save_v1';
function defaultCustom() {
  return {
    vesselId: 'globe',
    waterPct: 52,
    lighting: 'day',
    mound: 0.45,
    slope: 0.25,
    layers: [
      { id: 'pebbles', color: '#78716c', topColor: '#a8a29e', style: 'pebbles', thickness: 0.7 },
      { id: 'soil', color: '#3b2414', topColor: '#4f3520', style: 'soil', thickness: 0.95 },
      { id: 'moss', color: '#3f6212', topColor: '#65a30d', style: 'moss', thickness: 0.6 },
    ],
    decor: [
      { id: 'fern', x: -40, z: -32, scale: 18 },
      { id: 'amethyst', x: 42, z: -36, scale: 19 },
      { id: 'bio_shroom', x: -34, z: 42, scale: 18 },
      { id: 'driftwood', x: 10, z: 12, scale: 24 },
      { id: 'echeveria', x: 38, z: 36, scale: 17 },
    ],
  };
}
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.ep === 'number') {
        if (!parsed.custom || !Array.isArray(parsed.custom.layers)) parsed.custom = defaultCustom();
        if (!Array.isArray(parsed.unlockedVessels)) parsed.unlockedVessels = ['globe', 'flask'];
        return parsed;
      }
    }
  } catch (_) {}
  return { ep: 120, cleared: [], unlockedVessels: ['globe', 'flask'], custom: defaultCustom() };
}
let saveData = loadSave();
function persistSave() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveData)); } catch (_) {}
}

/* ----------------------------------------------------------------------------
   4. GLOBAL MULTI-SCALE ENGINE STATE
---------------------------------------------------------------------------- */
const state = {
  mode: 'home', // home | play | evo | pause | result | builder
  campaignLevel: 1,
  isCustomRun: false,
  difficulty: 1.0,
  vesselId: 'globe',
  worldScale: 32,
  waterPct: 82,
  waterY: 60,
  hasTide: false,
  hasHeat: false,
  hasLid: true,
  lightingMode: 'day',
  terrain: { mound: 0.45, slope: 0.25, ripples: 0.45, seed: 1.4 },
  layers: [],
  decorObjects: [],
  sandBoulders: [],
  waterDomes: [],
  bloomHotspots: [],

  hudCollapsed: window.innerWidth < 540,
  runTime: 0,
  runId: 0,
  calmTimer: 0,
  lastHitTime: -99,
  tidePhase: 0,
  stats: { eaten: 0, predatorsEaten: 0, maxAltPct: 0 },

  camYaw: 0,
  camPitch: 0.3,
  camZoomMult: 1.0,
  builderYaw: 0.5,
  builderPitch: 0.34,
  builderDist: 360,

  player: {
    pos: new THREE.Vector3(),
    vel: new THREE.Vector3(),
    yaw: 0,
    hp: 100,
    maxHp: 100,
    energy: 100,
    biomass: 12,
    breachThreshold: 1700,
    visualScale: 0.14,
    stage: 1,
    dna: { red: 1, teal: 1, purple: 1 },
    mutationPoints: 2,
    weapon: 'jaws',
    locomotion: 'swimmer',
    attackCooldown: 0,
    specialCooldown: 0,
    attackAnimTimer: 0,
    invulnTimer: 4.0,
    frenzyCount: 0,
    frenzyTimer: 0,
    lastGlassWarnTime: 0,
    lastSiegeHitTime: 0,
  },

  glassHp: 1000,
  glassMaxHp: 1000,
  isShattered: false,
  screenShake: 0,

  planktonCloud: [],
  nutrients: [],
  creatures: [],
  particles: [],
  cracks: [],

  builder: {
    tab: 'flora',
    selectedId: 'echeveria',
    watchMode: false,
  },
};

function getActiveVesselWorldMetrics() {
  const raw = BASE_VESSEL_SHAPES.find(v => v.id === state.vesselId) || BASE_VESSEL_SHAPES[0];
  const S = state.worldScale;
  return {
    id: raw.id,
    name: raw.name,
    bottomY: raw.bottomY * S,
    topY: raw.topY * S,
    lidY: raw.lidY * S,
    lidRadius: raw.lidRadius * S,
    hasGlassKnob: !!raw.hasGlassKnob,
    isFaceted: !!raw.isFaceted,
    segments: raw.segments || 56,
    getRadiusAtY(worldY) { return raw.baseUnitRadius(worldY / S) * S; },
  };
}

/* ----------------------------------------------------------------------------
   5. THREE.JS SCENE & PROCEDURAL TEXTURES
---------------------------------------------------------------------------- */
const viewportEl = document.getElementById('viewport');
const joyCanvas = document.getElementById('joystickOverlay');
const jctx = joyCanvas.getContext('2d');

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
viewportEl.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07131e);
scene.fog = new THREE.FogExp2(0x07131e, 0.036);

const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.01, 2400);
camera.position.set(0, 80, 320);

function createEnvTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.28, '#bae6fd');
  grad.addColorStop(0.6, '#334155');
  grad.addColorStop(1, '#04070f');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 128);
  g.fillStyle = '#ffffff';
  g.fillRect(28, 12, 52, 55);
  g.fillRect(164, 15, 58, 48);
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  return tex;
}
const envTexture = createEnvTexture();
scene.environment = envTexture;

const texCache = {};
function createSubstrateTexture(style, baseHex, topHex) {
  const key = `${style}_${baseHex}`;
  if (texCache[key]) return texCache[key];
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = baseHex;
  g.fillRect(0, 0, 512, 512);
  const count = style === 'pebbles' ? 850 : 2800;
  for (let i = 0; i < count; i++) {
    const x = Math.random() * 512, y = Math.random() * 512;
    const r = style === 'pebbles' ? (3 + Math.random() * 7) : (1 + Math.random() * 3.2);
    g.fillStyle = Math.random() > 0.45 ? topHex : 'rgba(0,0,0,0.3)';
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  texCache[key] = tex;
  return tex;
}

const ambientLight = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.88);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.4);
dirLight.position.set(180, 340, 200);
scene.add(dirLight);
const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
fillLight.position.set(-220, 120, -180);
scene.add(fillLight);
const growSpotLight = new THREE.SpotLight(0xe879f9, 0, 750, Math.PI * 0.35, 0.5, 1.2);
growSpotLight.position.set(0, 320, 0);
scene.add(growSpotLight);

const glassMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xffffff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.05,
  reflectivity: 0.95, envMap: envTexture, envMapIntensity: 1.7, clearcoat: 1.0,
  side: THREE.DoubleSide, depthWrite: false,
});
const waterDropMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xe0f2fe, transparent: true, opacity: 0.52, roughness: 0.02, reflectivity: 1.0,
  envMap: envTexture, envMapIntensity: 2.0, clearcoat: 1.0,
});
const corkMaterial = new THREE.MeshStandardMaterial({
  color: 0xb5835a, roughness: 0.88, bumpMap: createSubstrateTexture('grit', '#8c6239', '#c9976b'), bumpScale: 0.25,
});
const brassMaterial = new THREE.MeshStandardMaterial({
  color: 0xd4af37, roughness: 0.26, metalness: 0.88, envMap: envTexture,
});

const pedestalGroup = new THREE.Group();
const substrateGroup = new THREE.Group();
const microBiomeGroup = new THREE.Group();
const bloomHotspotGroup = new THREE.Group();
const decorGroup = new THREE.Group();
const nutrientGroup = new THREE.Group();
const creatureGroup = new THREE.Group();
const fxGroup = new THREE.Group();
const crackGroup = new THREE.Group();
const vesselGroup = new THREE.Group();
scene.add(pedestalGroup, substrateGroup, microBiomeGroup, bloomHotspotGroup, decorGroup, nutrientGroup, creatureGroup, fxGroup, crackGroup, vesselGroup);

let corkLidMesh = null;
let waterSurfaceMesh = null;

// High-density Instanced Plankton Cloud (420 motes)
const PLANKTON_COUNT = 420;
const planktonDummy = new THREE.Object3D();
const planktonGeo = new THREE.IcosahedronGeometry(1.0, 1);
planktonGeo.scale(1.25, 0.85, 1.0);
const planktonInstancedMesh = new THREE.InstancedMesh(
  planktonGeo,
  new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.88 }),
  PLANKTON_COUNT
);
planktonInstancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
scene.add(planktonInstancedMesh);

// Floating Tyndall Microscopic Bokeh Motes
const tyndallGeo = new THREE.BufferGeometry();
const tPos = new Float32Array(360 * 3);
for (let i = 0; i < 360; i++) {
  tPos[i * 3] = (Math.random() - 0.5) * 18;
  tPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
  tPos[i * 3 + 2] = (Math.random() - 0.5) * 18;
}
tyndallGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
const tyndallMotesMesh = new THREE.Points(tyndallGeo, new THREE.PointsMaterial({ color: 0x99f6e4, size: 0.08, transparent: true, opacity: 0.6 }));
scene.add(tyndallMotesMesh);

// Player Organism Container
const playerGroup = new THREE.Group();
const playerWeaponGroup = new THREE.Group();
const playerLocoGroup = new THREE.Group();
const playerPointLight = new THREE.PointLight(0x2dd4bf, 1.4, 18);
playerPointLight.position.set(0, 0.4, 0);
playerGroup.add(playerWeaponGroup, playerLocoGroup, playerPointLight);
scene.add(playerGroup);
let playerCoreMesh = null;

function handleResize() {
  const w = window.innerWidth, h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  joyCanvas.width = w;
  joyCanvas.height = h;
}
window.addEventListener('resize', handleResize);
handleResize();

/* ----------------------------------------------------------------------------
   6. PROCEDURAL 3D PLAYER ORGANISM (2-AXIS MORPHING)
---------------------------------------------------------------------------- */
function getDominantDnaColor() {
  const { red, teal, purple } = state.player.dna;
  if (red >= teal && red >= purple) return { primary: 0xf43f5e, secondary: 0x9f1239, emissive: 0x881337, light: 0xfb7185 };
  if (purple >= red && purple >= teal) return { primary: 0xa855f7, secondary: 0x6b21a8, emissive: 0x581c87, light: 0xc084fc };
  return { primary: 0x14b8a6, secondary: 0x115e59, emissive: 0x0f766e, light: 0x2dd4bf };
}

function rebuildPlayerOrganismMesh() {
  if (playerCoreMesh) playerGroup.remove(playerCoreMesh);
  while (playerWeaponGroup.children.length > 0) playerWeaponGroup.remove(playerWeaponGroup.children[0]);
  while (playerLocoGroup.children.length > 0) playerLocoGroup.remove(playerLocoGroup.children[0]);

  const pal = getDominantDnaColor();
  playerPointLight.color.setHex(pal.light);

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: pal.primary, emissive: pal.emissive, emissiveIntensity: 0.48,
    roughness: 0.22, metalness: 0.1, clearcoat: 0.9,
    transparent: state.player.stage === 1, opacity: state.player.stage === 1 ? 0.85 : 1.0,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: pal.secondary, emissive: pal.primary, emissiveIntensity: 0.26, roughness: 0.35,
  });

  playerCoreMesh = new THREE.Group();
  const headGeo = new THREE.SphereGeometry(0.36, 22, 18);
  headGeo.scale(1.0, 0.82, 1.35);
  playerCoreMesh.add(new THREE.Mesh(headGeo, bodyMat));

  if (state.player.stage === 1) {
    playerCoreMesh.add(new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfef08a })));
  }

  const segCount = state.player.stage + 1;
  for (let s = 1; s < segCount; s++) {
    const sr = Math.max(0.14, 0.32 - s * 0.052);
    const sg = new THREE.SphereGeometry(sr, 16, 12);
    sg.scale(0.95, 0.78, 1.15);
    const sm = new THREE.Mesh(sg, s % 2 === 0 ? bodyMat : accentMat);
    sm.position.set(0, -s * 0.03, -0.32 * s);
    playerCoreMesh.add(sm);
  }

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const pupMat = new THREE.MeshBasicMaterial({ color: 0x090d16 });
  [-1, 1].forEach(side => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), eyeMat);
    eye.position.set(side * 0.22, 0.12, 0.34);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), pupMat);
    pup.position.set(side * 0.24, 0.12, 0.40);
    playerCoreMesh.add(eye, pup);
  });
  playerGroup.add(playerCoreMesh);

  // Weapon Anatomy
  if (state.player.weapon === 'jaws') {
    const jawMat = new THREE.MeshStandardMaterial({ color: 0xffe4e6, emissive: 0x9f1239, emissiveIntensity: 0.25, roughness: 0.2, metalness: 0.3 });
    [-1, 1].forEach(side => {
      const piv = new THREE.Group();
      piv.position.set(side * 0.18, -0.04, 0.42);
      piv.userData = { side, type: 'mandible' };
      const pg = new THREE.ConeGeometry(0.09, 0.48, 8);
      pg.rotateX(Math.PI * 0.48); pg.translate(0, 0, 0.22);
      piv.add(new THREE.Mesh(pg, jawMat));
      playerWeaponGroup.add(piv);
    });
    for (let i = 0; i < 3; i++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.26, 6), jawMat);
      sp.position.set(0, 0.32 - i * 0.04, 0.05 - i * 0.28);
      sp.rotation.x = -0.35;
      playerWeaponGroup.add(sp);
    }
  } else if (state.player.weapon === 'tentacles') {
    const tMat = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x0f766e, emissiveIntensity: 0.4, roughness: 0.3 });
    const tipMat = new THREE.MeshBasicMaterial({ color: 0xa7f3d0 });
    for (let t = 0; t < 6; t++) {
      const ang = (t / 6) * Math.PI * 2;
      const root = new THREE.Group();
      root.position.set(Math.cos(ang) * 0.22, Math.sin(ang) * 0.16 - 0.04, 0.40);
      root.userData = { index: t, type: 'tentacle' };
      for (let seg = 0; seg < 5; seg++) {
        const sr = 0.065 * (1 - seg * 0.15);
        const sm = new THREE.Mesh(new THREE.SphereGeometry(sr, 7, 7), seg === 4 ? tipMat : tMat);
        sm.scale.set(1, 1, 1.8);
        sm.position.z = seg * 0.14;
        root.add(sm);
      }
      playerWeaponGroup.add(root);
    }
  } else {
    const psiMat = new THREE.MeshPhysicalMaterial({ color: 0xd8b4fe, emissive: 0x9333ea, emissiveIntensity: 0.9, roughness: 0.1, transparent: true, opacity: 0.92 });
    const eye3 = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 1), psiMat);
    eye3.position.set(0, 0.22, 0.42);
    eye3.userData = { type: 'psiCore' };
    playerWeaponGroup.add(eye3);
    const crown = new THREE.Group();
    crown.position.set(0, 0.36, 0.1);
    crown.userData = { type: 'psiCrown' };
    for (let c = 0; c < 5; c++) {
      const a = (c / 5) * Math.PI * 2;
      const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), psiMat);
      sh.scale.set(0.7, 1.8, 0.7);
      sh.position.set(Math.cos(a) * 0.38, Math.sin(a * 2) * 0.05, Math.sin(a) * 0.38);
      crown.add(sh);
    }
    playerWeaponGroup.add(crown);
  }

  // Locomotion Anatomy
  if (state.player.locomotion === 'swimmer') {
    const fMat = new THREE.MeshPhysicalMaterial({ color: pal.light, emissive: pal.emissive, emissiveIntensity: 0.35, transparent: true, opacity: 0.78, side: THREE.DoubleSide });
    [-1, 1].forEach(side => {
      const fg = new THREE.SphereGeometry(0.28, 10, 8);
      fg.scale(1.3, 0.08, 0.65);
      const fm = new THREE.Mesh(fg, fMat);
      fm.position.set(side * 0.38, -0.04, -0.05);
      fm.userData = { side, type: 'swimFin' };
      playerLocoGroup.add(fm);
    });
    const tg = new THREE.ConeGeometry(0.24, 0.68, 10);
    tg.scale(0.25, 1.0, 1.0); tg.rotateX(-Math.PI / 2);
    const tm = new THREE.Mesh(tg, fMat);
    tm.position.set(0, 0, -0.32 * segCount - 0.18);
    tm.userData = { type: 'tailFin' };
    playerLocoGroup.add(tm);
  } else if (state.player.locomotion === 'walker') {
    const lMat = new THREE.MeshStandardMaterial({ color: pal.secondary, roughness: 0.4, metalness: 0.2 });
    for (let pair = 0; pair < 3; pair++) {
      [-1, 1].forEach(side => {
        const lg = new THREE.Group();
        lg.position.set(side * 0.28, -0.1, 0.12 - pair * 0.26);
        lg.userData = { side, pair, type: 'walkerLeg' };
        const fem = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.03, 0.34, 7), lMat);
        fem.position.set(side * 0.14, 0.06, 0); fem.rotation.z = -side * 1.1;
        const tib = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.42, 7), lMat);
        tib.position.set(side * 0.32, -0.14, 0); tib.rotation.z = side * 2.75;
        lg.add(fem, tib);
        playerLocoGroup.add(lg);
      });
    }
  } else {
    const wMat = new THREE.MeshPhysicalMaterial({ color: 0xe0e7ff, emissive: pal.primary, emissiveIntensity: 0.45, transparent: true, opacity: 0.68, roughness: 0.1, side: THREE.DoubleSide });
    [-1, 1].forEach(side => {
      const w1 = new THREE.Group();
      w1.position.set(side * 0.22, 0.18, 0.05);
      w1.userData = { side, wingIdx: 0, type: 'flyWing' };
      const g1 = new THREE.SphereGeometry(0.45, 10, 8);
      g1.scale(1.4, 0.04, 0.55); g1.translate(side * 0.48, 0, -0.1);
      w1.add(new THREE.Mesh(g1, wMat));
      playerLocoGroup.add(w1);
      const w2 = new THREE.Group();
      w2.position.set(side * 0.2, 0.14, -0.18);
      w2.userData = { side, wingIdx: 1, type: 'flyWing' };
      const g2 = new THREE.SphereGeometry(0.32, 9, 7);
      g2.scale(1.2, 0.04, 0.5); g2.translate(side * 0.34, 0, -0.12);
      w2.add(new THREE.Mesh(g2, wMat));
      playerLocoGroup.add(w2);
    });
  }

  updatePlayerScaleAndEpoch(true);
  updateActionButtonsUI();
}

/* ----------------------------------------------------------------------------
   7. EXPONENTIAL 4-EPOCH SCALING (12 μm -> 20 cm)
---------------------------------------------------------------------------- */
function computeVisualScale(biomass, maxBio) {
  const prog = Math.min(1.22, Math.max(0, (biomass - 10) / (maxBio - 10)));
  return 0.14 * Math.pow(125, prog);
}

function formatRealPhysicalSize(visualScale) {
  const t = Math.max(0, Math.min(1, Math.log(visualScale / 0.14) / Math.log(125)));
  const um = 12 * Math.pow(16500, t);
  if (um < 250) return { sizeStr: `${um.toFixed(1)} μm`, compStr: '🔬 Sand grains are boulders', pct: t * 100 };
  if (um < 1000) return { sizeStr: `${Math.round(um)} μm`, compStr: '🦠 Tardigrade scale · Climb ridges', pct: t * 100 };
  if (um < 12000) return { sizeStr: `${(um / 1000).toFixed(2)} mm`, compStr: '🕷️ Spider scale · Moss is a forest', pct: t * 100 };
  if (um < 45000) return { sizeStr: `${(um / 10000).toFixed(2)} cm`, compStr: '🪲 Beetle scale · Devouring flora', pct: t * 100 };
  return { sizeStr: `${(um / 10000).toFixed(1)} cm`, compStr: '🐉 Apex Titan · SHATTER THE GLASS!', pct: 100 };
}

function updatePlayerScaleAndEpoch(skipRebuild = false) {
  const p = state.player;
  const prog = Math.min(1.0, p.biomass / p.breachThreshold);

  let newStage = 1;
  if (prog >= 0.84) newStage = 4;
  else if (prog >= 0.48) newStage = 3;
  else if (prog >= 0.18) newStage = 2;

  if (newStage > p.stage) {
    p.stage = newStage;
    p.mutationPoints += 2;
    p.maxHp = 100 + (newStage - 1) * 35;
    p.hp = Math.min(p.maxHp, p.hp + 45);
    p.invulnTimer = Math.max(p.invulnTimer, 2.8);
    state.calmTimer = Math.max(state.calmTimer, 3.0);
    state.runId++;
    sfx.playEvolve();

    const msgs = [
      '', '',
      '🧬 EPOCH II: Micro-Fauna! Former stalkers are shrinking — tap 🧬 to morph!',
      '🧬 EPOCH III: Macro-Predator! Stress-fracture glass & uproot giant flora!',
      '💥 EPOCH IV: APEX TITAN! Shatter the glass wall or crown lid to ESCAPE!'
    ];
    showToast(msgs[newStage], 'purple');
    populateEcosystemForCurrentScale();

    if (!skipRebuild) {
      rebuildPlayerOrganismMesh();
      if (state.mode === 'play') openEvolutionModal();
      return;
    }
  }

  p.visualScale = computeVisualScale(p.biomass, p.breachThreshold);
  playerGroup.scale.setScalar(p.visualScale);
  playerPointLight.distance = Math.max(8, p.visualScale * 14);

  const vig = document.getElementById('microscopeVignette');
  if (vig) {
    vig.style.opacity = state.mode === 'play'
      ? String(p.stage === 1 ? 0.92 : (p.stage === 2 ? 0.5 : (p.stage === 3 ? 0.18 : 0)))
      : '0';
  }
}

/* ----------------------------------------------------------------------------
   8. 3D GLASS VESSEL, VOLUMETRIC SUBSTRATES, WATER SURFACE & MICRO LANDMARKS
---------------------------------------------------------------------------- */
function clearGroup(grp) {
  while (grp.children.length > 0) {
    const c = grp.children[0];
    if (c.geometry) c.geometry.dispose();
    grp.remove(c);
  }
}

function getTerrainOffsetAtXZ(wx, wz, phase = 0) {
  const S = state.worldScale;
  const nx = wx / S, nz = wz / S;
  const r2 = nx * nx + nz * nz;
  const macroMound = state.terrain.mound * Math.exp(-r2 * 0.12) * S;
  const macroSlope = -nz * state.terrain.slope * 0.25 * S;
  const mesoWaves = Math.sin(nx * 2.2 + state.terrain.seed + phase) * Math.cos(nz * 2.2 - state.terrain.seed) * state.terrain.ripples * 0.38 * S;
  const microFurrows = (Math.sin(wx * 0.42 + state.terrain.seed) * Math.cos(wz * 0.42) * 0.85) + (Math.sin(wx * 1.15 - wz * 0.9) * 0.24);
  return macroMound + macroSlope + mesoWaves + microFurrows;
}

function getTopSurfaceYAtXZ(wx, wz) {
  const def = getActiveVesselWorldMetrics();
  const S = state.worldScale;
  const totalThick = state.layers.reduce((a, l) => a + l.thickness * S, 0);
  if (state.layers.length === 0) return def.bottomY + 0.2 * S;
  return def.bottomY + totalThick + getTerrainOffsetAtXZ(wx, wz, 0);
}

function computeBaseWaterY() {
  const def = getActiveVesselWorldMetrics();
  const floorBase = getTopSurfaceYAtXZ(0, 0);
  const airSpan = Math.max(10, def.topY - floorBase);
  return floorBase + (state.waterPct / 100) * airSpan;
}

function rebuildVesselMesh() {
  clearGroup(vesselGroup);
  clearGroup(crackGroup);
  clearGroup(pedestalGroup);
  state.cracks = [];
  corkLidMesh = null;
  waterSurfaceMesh = null;

  const def = getActiveVesselWorldMetrics();
  const S = state.worldScale;
  const pts = [];
  for (let i = 0; i <= 44; i++) {
    const y = def.bottomY + (i / 44) * (def.topY - def.bottomY);
    pts.push(new THREE.Vector2(def.getRadiusAtY(y), y));
  }
  const segs = def.isFaceted ? def.segments : 56;
  const latheGeo = new THREE.LatheGeometry(pts, segs);
  latheGeo.computeVertexNormals();
  const glassMesh = new THREE.Mesh(latheGeo, glassMaterial);
  glassMesh.renderOrder = 3;
  glassMesh.name = 'mainGlassWall';
  vesselGroup.add(glassMesh);

  if (def.lidRadius > 0) {
    const lipGeo = new THREE.TorusGeometry(def.lidRadius, 0.08 * S, 12, segs);
    lipGeo.rotateX(Math.PI / 2);
    const lip = new THREE.Mesh(lipGeo, glassMaterial);
    lip.position.y = def.topY;
    vesselGroup.add(lip);
  }
  if (def.hasGlassKnob) {
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.45 * S, 20, 16), glassMaterial);
    knob.position.y = def.topY + 0.35 * S;
    vesselGroup.add(knob);
  }
  if (def.isFaceted) {
    [def.bottomY, -1.5 * S, 1.6 * S, def.topY].forEach(ky => {
      const rg = new THREE.TorusGeometry(def.getRadiusAtY(ky), 0.055 * S, 8, def.segments);
      rg.rotateX(Math.PI / 2);
      const rm = new THREE.Mesh(rg, brassMaterial);
      rm.position.y = ky;
      vesselGroup.add(rm);
    });
  }
  if (state.hasLid && def.lidRadius > 0) {
    const corkGeo = new THREE.CylinderGeometry(def.lidRadius * 1.04, def.lidRadius * 0.88, 0.7 * S, segs);
    corkLidMesh = new THREE.Mesh(corkGeo, corkMaterial);
    corkLidMesh.position.y = def.lidY + 0.05 * S;
    vesselGroup.add(corkLidMesh);
  }

  // Walnut & Brass Pedestal
  const woodMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2 * S, 4.5 * S, 0.55 * S, 56),
    new THREE.MeshStandardMaterial({ color: 0x3b2313, roughness: 0.65 })
  );
  woodMesh.position.y = def.bottomY - 0.28 * S;
  pedestalGroup.add(woodMesh);
  const brassRingGeo = new THREE.TorusGeometry(4.32 * S, 0.05 * S, 12, 56);
  brassRingGeo.rotateX(Math.PI / 2);
  const brassRing = new THREE.Mesh(brassRingGeo, brassMaterial);
  brassRing.position.y = def.bottomY - 0.28 * S;
  pedestalGroup.add(brassRing);

  rebuildWaterSurface();
}

function rebuildWaterSurface() {
  if (waterSurfaceMesh) {
    vesselGroup.remove(waterSurfaceMesh);
    waterSurfaceMesh.geometry.dispose();
    waterSurfaceMesh = null;
  }
  state.waterY = computeBaseWaterY();
  if (state.waterPct <= 4) return;
  const def = getActiveVesselWorldMetrics();
  const r = Math.max(4, def.getRadiusAtY(state.waterY) - 0.8);
  const wGeo = new THREE.CircleGeometry(r, def.isFaceted ? def.segments : 48);
  wGeo.rotateX(-Math.PI / 2);
  const wMat = new THREE.MeshPhysicalMaterial({
    color: state.lightingMode === 'night' ? 0x1e3a8a : 0x0ea5e9,
    emissive: state.lightingMode === 'night' ? 0x1e1b4b : 0x0369a1,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.26,
    roughness: 0.08,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  waterSurfaceMesh = new THREE.Mesh(wGeo, wMat);
  waterSurfaceMesh.position.y = state.waterY;
  waterSurfaceMesh.renderOrder = 2;
  vesselGroup.add(waterSurfaceMesh);
}

function rebuildSubstrateMeshes() {
  clearGroup(substrateGroup);
  const def = getActiveVesselWorldMetrics();
  const S = state.worldScale;
  const segs = def.isFaceted ? def.segments : 64;
  let curY = def.bottomY + 0.04 * S;

  state.layers.forEach((layer, idx) => {
    const h = layer.thickness * S;
    const nextY = curY + h;
    const isTop = idx === state.layers.length - 1;
    const rBot = Math.max(2, def.getRadiusAtY(curY) - 0.08 * S);
    const rTop = Math.max(2, def.getRadiusAtY(nextY) - 0.08 * S);

    const geo = new THREE.CylinderGeometry(rTop, rBot, h, segs, 10, false);
    geo.translate(0, curY + h / 2, 0);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i), vz = pos.getZ(i);
      let vy = pos.getY(i);
      const t = (vy - curY) / h;
      if (t > 0.1 || idx > 0) {
        vy = Math.max(def.bottomY + 0.05 * S, vy + getTerrainOffsetAtXZ(vx, vz, idx * 0.5) * (isTop ? t : t * 0.5));
      }
      const maxR = Math.max(1.5, def.getRadiusAtY(vy) - 0.09 * S);
      const d = Math.hypot(vx, vz);
      if (d > maxR) {
        pos.setX(i, (vx / d) * maxR);
        pos.setZ(i, (vz / d) * maxR);
      }
      pos.setY(i, vy);
    }
    geo.computeVertexNormals();
    const tex = createSubstrateTexture(layer.style, layer.color, layer.topColor);
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.35, roughness: 0.9 }));
    substrateGroup.add(mesh);
    curY = nextY;
  });

  state.decorObjects.forEach(d => {
    d.mesh.position.set(d.x, getTopSurfaceYAtXZ(d.x, d.z) - 0.25, d.z);
  });

  rebuildWaterSurface();
  rebuildMicroLandmarks();
}

function rebuildMicroLandmarks() {
  clearGroup(microBiomeGroup);
  clearGroup(bloomHotspotGroup);
  state.sandBoulders = [];
  state.waterDomes = [];
  state.bloomHotspots = [];

  const def = getActiveVesselWorldMetrics();
  const maxSpreadR = Math.max(25, def.getRadiusAtY(getTopSurfaceYAtXZ(0, 0)) * 0.84);
  const dummy = new THREE.Object3D();

  // 1. 480 Sand Boulders (huge cliffs in Epoch I!)
  const bCount = 480;
  const bInst = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1.0, 1),
    new THREE.MeshStandardMaterial({ color: 0xd6b88c, roughness: 0.82, flatShading: true }),
    bCount
  );
  for (let i = 0; i < bCount; i++) {
    const r = i < 150 ? Math.pow(Math.random(), 1.6) * 34 : Math.sqrt(Math.random()) * maxSpreadR;
    const a = Math.random() * Math.PI * 2;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.hypot(x, z) < 5.0) { dummy.scale.setScalar(0.0001); dummy.updateMatrix(); bInst.setMatrixAt(i, dummy.matrix); continue; }
    const rad = 0.45 + Math.random() * 1.4;
    const y = getTopSurfaceYAtXZ(x, z) + rad * 0.45;
    dummy.position.set(x, y, z);
    dummy.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    dummy.scale.set(rad * 1.15, rad * 0.85, rad);
    dummy.updateMatrix();
    bInst.setMatrixAt(i, dummy.matrix);
    state.sandBoulders.push({ x, y, z, radius: rad });
  }
  bInst.instanceMatrix.needsUpdate = true;
  microBiomeGroup.add(bInst);

  // 2. 800 Moss Filament Redwoods
  const mCount = 800;
  const mGeo = new THREE.ConeGeometry(0.18, 1.0, 5);
  mGeo.translate(0, 0.5, 0);
  const mInst = new THREE.InstancedMesh(mGeo, new THREE.MeshStandardMaterial({ color: 0x4d7c0f, emissive: 0x1a2e05, emissiveIntensity: 0.25, roughness: 0.78 }), mCount);
  for (let i = 0; i < mCount; i++) {
    const r = i < 220 ? Math.random() * 38 : Math.sqrt(Math.random()) * maxSpreadR;
    const a = Math.random() * Math.PI * 2;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const y = getTopSurfaceYAtXZ(x, z) - 0.1;
    const h = 2.2 + Math.random() * 4.8;
    dummy.position.set(x, y, z);
    dummy.rotation.set((Math.random() - 0.5) * 0.35, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.35);
    dummy.scale.set(1 + Math.random() * 0.7, h, 1 + Math.random() * 0.7);
    dummy.updateMatrix();
    mInst.setMatrixAt(i, dummy.matrix);
  }
  mInst.instanceMatrix.needsUpdate = true;
  microBiomeGroup.add(mInst);

  // 3. 24 Refractive Water Droplet Domes
  const dGeo = new THREE.SphereGeometry(1.0, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58);
  for (let d = 0; d < 24; d++) {
    const r = d < 7 ? 7 + Math.random() * 25 : 16 + Math.random() * (maxSpreadR * 0.8);
    const a = (d / 24) * Math.PI * 2 + Math.random() * 0.3;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const rad = 2.2 + Math.random() * 3.4;
    const y = getTopSurfaceYAtXZ(x, z) - 0.2;
    const dome = new THREE.Mesh(dGeo, waterDropMaterial);
    dome.position.set(x, y, z);
    dome.scale.set(rad, rad * 0.72, rad);
    microBiomeGroup.add(dome);
    state.waterDomes.push({ x, y, z, radius: rad });
  }

  // 4. 16 Bioluminescent Plankton Bloom Hotspots
  const dnaPal = [
    { type: 'teal', hex: 0x2dd4bf },
    { type: 'red', hex: 0xfb7185 },
    { type: 'purple', hex: 0xc084fc },
  ];
  for (let b = 0; b < 16; b++) {
    const r = b < 4 ? (4.5 + b * 3.5) : (15 + Math.random() * (maxSpreadR * 0.8));
    const a = (b / 16) * Math.PI * 2 + (b < 4 ? b * 1.5 : Math.random() * 0.4);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const y = getTopSurfaceYAtXZ(x, z);
    const pal = dnaPal[b % 3];
    const ch = 10 + Math.random() * 14;
    const cr = 1.1 + Math.random() * 1.3;
    const cGeo = new THREE.CylinderGeometry(cr * 1.6, cr * 0.65, ch, 14, 1, true);
    cGeo.translate(0, ch / 2, 0);
    const cm = new THREE.Mesh(cGeo, new THREE.MeshBasicMaterial({ color: pal.hex, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }));
    cm.position.set(x, y - 0.1, z);
    bloomHotspotGroup.add(cm);

    const rGeo = new THREE.RingGeometry(cr * 0.4, cr * 1.35, 22);
    rGeo.rotateX(-Math.PI / 2);
    const rm = new THREE.Mesh(rGeo, new THREE.MeshBasicMaterial({ color: pal.hex, transparent: true, opacity: 0.42, side: THREE.DoubleSide }));
    rm.position.set(x, y + 0.06, z);
    bloomHotspotGroup.add(rm);
    state.bloomHotspots.push({ x, y, z, radius: cr * 1.8, height: ch, dnaType: pal.type, colorHex: pal.hex });
  }
}

function build3DCatalogMesh(id) {
  const g = new THREE.Group();
  if (id === 'echeveria' || id === 'haworthia') {
    const mat = new THREE.MeshStandardMaterial({ color: id === 'haworthia' ? 0x1b4332 : 0x34d399, roughness: 0.4 });
    [5, 8, 10].forEach((cnt, ri) => {
      for (let i = 0; i < cnt; i++) {
        const p = new THREE.Group();
        p.rotation.y = (i / cnt) * Math.PI * 2 + ri * 0.4;
        p.rotation.x = 0.3 + ri * 0.32;
        const cg = new THREE.ConeGeometry(0.18, 0.65, 6);
        cg.scale(1, 1, 0.4); cg.translate(0, 0.32, 0);
        p.add(new THREE.Mesh(cg, mat));
        g.add(p);
      }
    });
  } else if (id === 'fern' || id === 'fittonia') {
    const mat = new THREE.MeshStandardMaterial({ color: id === 'fittonia' ? 0xf43f5e : 0x2d6a4f, roughness: 0.5 });
    for (let f = 0; f < 8; f++) {
      const p = new THREE.Group();
      p.rotation.y = (f / 8) * Math.PI * 2;
      p.rotation.x = 0.5 + (f % 2) * 0.25;
      const sg = new THREE.SphereGeometry(0.26, 9, 7);
      sg.scale(0.65, 0.14, 1.85); sg.translate(0, 0.1, 0.45);
      p.add(new THREE.Mesh(sg, mat));
      g.add(p);
    }
  } else if (id === 'cactus') {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.58, 16, 14), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55 }));
    b.scale.set(1, 1.2, 1); b.position.y = 0.55;
    g.add(b);
  } else if (id === 'jade') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.15, 9), new THREE.MeshStandardMaterial({ color: 0x6e472b, roughness: 0.85 }));
    trunk.position.y = 0.55; g.add(trunk);
    const lMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.35 });
    for (let i = 0; i < 8; i++) {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.25, 9, 7), lMat);
      pad.scale.set(1.1, 0.35, 0.9);
      pad.position.set((Math.random() - 0.5) * 0.7, 0.95 + Math.random() * 0.4, (Math.random() - 0.5) * 0.7);
      g.add(pad);
    }
  } else if (id === 'moss_mound') {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.65, 14, 10), new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.92 }));
    m.scale.set(1.15, 0.45, 1.15); m.position.y = 0.12;
    g.add(m);
  } else if (id === 'amethyst' || id === 'quartz') {
    const isAm = id === 'amethyst';
    const mat = new THREE.MeshPhysicalMaterial({ color: isAm ? 0x9333ea : 0xbae6fd, emissive: isAm ? 0x6b21a8 : 0x0284c7, emissiveIntensity: 0.55, roughness: 0.12, transparent: true, opacity: 0.88, flatShading: true });
    for (let i = 0; i < 5; i++) {
      const h = 0.75 + (i === 0 ? 0.65 : Math.random() * 0.45);
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.22, h, 6), mat);
      sp.position.set((Math.random() - 0.5) * 0.4, h / 2, (Math.random() - 0.5) * 0.4);
      sp.rotation.set((Math.random() - 0.5) * 0.4, 0, (Math.random() - 0.5) * 0.4);
      g.add(sp);
    }
  } else if (id === 'bio_shroom' || id === 'amanita') {
    const isBio = id === 'bio_shroom';
    const sMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7 });
    const cMat = new THREE.MeshStandardMaterial({ color: isBio ? 0x38bdf8 : 0xef4444, emissive: isBio ? 0x0284c7 : 0x7f1d1d, emissiveIntensity: isBio ? 0.85 : 0.25 });
    for (let s = 0; s < 3; s++) {
      const sg = new THREE.Group();
      sg.position.set((s - 1) * 0.28, 0, (s % 2) * 0.2);
      sg.scale.setScalar(s === 0 ? 1.0 : 0.65);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.65, 9), sMat); stem.position.y = 0.32;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), cMat); cap.position.y = 0.58;
      sg.add(stem, cap); g.add(sg);
    }
  } else if (id === 'driftwood') {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.7, 0, -0.2), new THREE.Vector3(0, 0.58, 0.15), new THREE.Vector3(0.8, 0.02, -0.1)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.14, 9, false), new THREE.MeshStandardMaterial({ color: 0x7c5338, roughness: 0.88 })));
  } else if (id === 'slate_rock') {
    const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85, flatShading: true }));
    rk.scale.set(0.9, 1.45, 0.75); rk.position.y = 0.55; g.add(rk);
  } else if (id === 'lantern') {
    const st = new THREE.MeshStandardMaterial({ color: 0x94a3b8 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.6, 6), st); base.position.y = 0.3;
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a })); lamp.position.y = 0.72;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.32, 6), st); roof.position.y = 0.98;
    g.add(base, lamp, roof);
  }
  return g;
}

function spawnDecorItem(id, x = null, z = null, scale = 18.0) {
  const def = getActiveVesselWorldMetrics();
  const spread = def.getRadiusAtY(0) * 0.62;
  const px = x !== null ? x : (Math.random() - 0.5) * spread * 1.4;
  const pz = z !== null ? z : (Math.random() - 0.5) * spread * 1.4;
  const mesh = build3DCatalogMesh(id);
  mesh.position.set(px, getTopSurfaceYAtXZ(px, pz) - 0.25, pz);
  mesh.scale.setScalar(scale);
  mesh.rotation.y = Math.random() * Math.PI * 2;
  decorGroup.add(mesh);
  const isCrystal = (id === 'amethyst' || id === 'quartz' || id === 'bio_shroom');
  state.decorObjects.push({ id, x: px, z: pz, scale, mesh, isCrystal, hp: 3 });
}

/* ----------------------------------------------------------------------------
   9. STRATIFIED ECOSYSTEM SPAWNING (FAIR START + HEIGHT RISK + SCALING)
---------------------------------------------------------------------------- */
function spawnOrRecyclePlanktonMote(index, nearPlayer = false) {
  const p = state.player;
  const def = getActiveVesselWorldMetrics();
  const maxWorldR = def.getRadiusAtY(0) * 0.85;
  const types = ['teal', 'teal', 'red', 'purple'];
  const dnaType = types[index % types.length];

  let x, z;
  if (nearPlayer || index < PLANKTON_COUNT * 0.62) {
    const bubbleR = Math.max(5.0, Math.min(maxWorldR * 0.85, p.visualScale * 34));
    const minR = Math.max(0.85, p.visualScale * 4.5);
    const dist = minR + Math.pow(Math.random(), 0.8) * (bubbleR - minR);
    const a = Math.random() * Math.PI * 2;
    x = p.pos.x + Math.cos(a) * dist;
    z = p.pos.z + Math.sin(a) * dist;
  } else if (state.bloomHotspots.length > 0) {
    const spot = state.bloomHotspots[index % state.bloomHotspots.length];
    const a = Math.random() * Math.PI * 2;
    const dist = Math.random() * spot.radius * 1.6;
    x = spot.x + Math.cos(a) * dist;
    z = spot.z + Math.sin(a) * dist;
  } else {
    const a = Math.random() * Math.PI * 2;
    const dist = Math.random() * maxWorldR;
    x = Math.cos(a) * dist; z = Math.sin(a) * dist;
  }
  const rd = Math.hypot(x, z);
  if (rd > maxWorldR) { x = (x / rd) * maxWorldR * 0.92; z = (z / rd) * maxWorldR * 0.92; }

  const floorY = getTopSurfaceYAtXZ(x, z);
  const y = floorY + 0.05 + Math.random() * Math.min(2.4, 0.35 + p.visualScale * 1.8);
  const moteScale = Math.max(0.01, p.visualScale * 0.36 * (0.12 + Math.random() * 0.12));
  // Deliberate steady grazing pace so plankton doesn't turbo-level you in seconds
  const bioValue = 0.15 + (p.stage - 1) * 0.09;

  planktonInstancedMesh.setColorAt(index, new THREE.Color(dnaType === 'red' ? 0xfb7185 : (dnaType === 'purple' ? 0xd8b4fe : (index % 2 === 0 ? 0x5eead4 : 0xa3e635))));
  state.planktonCloud[index] = {
    index, x, y, z, baseY: y, scale: moteScale, dnaType, biomassValue: bioValue,
    phase: Math.random() * Math.PI * 2, driftSpeed: 0.3 + Math.random() * 0.6, driftAngle: Math.random() * Math.PI * 2,
  };
}

function spawnNutrientNode(dnaType = null, forceNear = false, highAltitudeBonus = false) {
  const types = ['red', 'teal', 'purple'];
  const type = dnaType || types[Math.floor(Math.random() * types.length)];
  const p = state.player;
  const def = getActiveVesselWorldMetrics();
  const maxR = def.getRadiusAtY(0) * 0.84;

  const minRange = Math.max(1.0, p.visualScale * 5.0);
  const maxRange = forceNear ? Math.max(5.0, p.visualScale * 24) : Math.min(maxR, Math.max(14, p.visualScale * 48));
  const a = Math.random() * Math.PI * 2;
  const dist = minRange + Math.random() * (maxRange - minRange);
  let x = p.pos.x + Math.cos(a) * dist;
  let z = p.pos.z + Math.sin(a) * dist;
  const rd = Math.hypot(x, z);
  if (rd > maxR) { x = (x / rd) * maxR * 0.9; z = (z / rd) * maxR * 0.9; }

  const floorY = getTopSurfaceYAtXZ(x, z);
  const y = highAltitudeBonus
    ? Math.min(def.topY - 4, floorY + Math.max(3.6, p.visualScale * 14) + Math.random() * (p.visualScale * 16))
    : floorY + 0.08 + Math.random() * Math.min(2.8, 0.45 + p.visualScale * 2.0);

  const nodeScale = Math.max(0.03, p.visualScale * (highAltitudeBonus ? 0.36 : 0.24));
  const bioValue = (highAltitudeBonus ? 2.5 : 0.78) + (p.stage - 1) * (highAltitudeBonus ? 0.95 : 0.35);
  const hex = type === 'red' ? 0xf43f5e : (type === 'teal' ? 0x2dd4bf : 0xc084fc);

  const mesh = new THREE.Mesh(
    type === 'purple' ? new THREE.OctahedronGeometry(0.45, 0) : new THREE.SphereGeometry(0.38, 9, 9),
    new THREE.MeshBasicMaterial({ color: hex })
  );
  mesh.position.set(x, y, z);
  mesh.scale.setScalar(nodeScale);
  nutrientGroup.add(mesh);
  state.nutrients.push({ mesh, dnaType: type, biomassValue: bioValue, baseY: y, phase: Math.random() * Math.PI * 2 });
}

function spawnAICreature(role = null, forceNear = false) {
  const p = state.player;
  const def = getActiveVesselWorldMetrics();
  const maxR = def.getRadiusAtY(0) * 0.84;

  const rRoll = Math.random();
  const chosenRole = role || (rRoll < 0.34 ? 'micro_prey' : (rRoll < 0.58 ? 'prey' : (rRoll < 0.74 ? 'rival' : (rRoll < 0.86 ? 'stalker' : 'canopy_predator'))));
  const multMap = {
    micro_prey: 0.30 + Math.random() * 0.24,
    prey: 0.58 + Math.random() * 0.24,
    rival: 0.95 + Math.random() * 0.24,
    stalker: 1.35 + Math.random() * 0.52,
    canopy_predator: 2.8 + Math.random() * 2.8,
    crown_apex: 5.0 + Math.random() * 2.0,
  };
  const mult = multMap[chosenRole] || 1.0;
  const cScale = Math.max(0.055, p.visualScale * mult);
  // Scale HP with both Epoch stage and relative size so tiny cells cannot one-shot large predators
  const hp = Math.max(12, Math.round((16 + p.stage * 22) * Math.pow(mult, 1.35) * state.difficulty));

  const dnaTypes = ['red', 'teal', 'purple'];
  const dnaType = (chosenRole === 'canopy_predator' || chosenRole === 'crown_apex' || chosenRole === 'stalker')
    ? 'red' : dnaTypes[Math.floor(Math.random() * dnaTypes.length)];
  const hex = chosenRole === 'crown_apex' ? 0xdc2626
    : (chosenRole === 'canopy_predator' ? 0xe11d48
      : (chosenRole === 'stalker' ? 0xf97316
        : (dnaType === 'red' ? 0xfb7185 : (dnaType === 'teal' ? 0x34d399 : 0xa78bfa))));

  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: chosenRole === 'crown_apex' ? 0.65 : 0.36, roughness: 0.3 });
  const isPred = chosenRole === 'stalker' || chosenRole === 'canopy_predator' || chosenRole === 'crown_apex';

  const coreGeo = isPred ? new THREE.OctahedronGeometry(0.48, 1) : new THREE.SphereGeometry(chosenRole === 'micro_prey' ? 0.28 : 0.38, 11, 9);
  const core = new THREE.Mesh(coreGeo, bodyMat);
  core.scale.set(0.92, 0.76, 1.48);
  group.add(core);

  if (chosenRole === 'canopy_predator' || chosenRole === 'crown_apex') {
    const wMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
    [-1, 1].forEach(side => {
      const wg = new THREE.ConeGeometry(0.4, 1.25, 5);
      wg.rotateZ(side * Math.PI * 0.45); wg.scale(1, 0.14, 0.65);
      const wm = new THREE.Mesh(wg, wMat);
      wm.position.set(side * 0.56, 0.06, 0);
      group.add(wm);
    });
  }
  if (isPred) {
    const fMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    [-1, 1].forEach(side => {
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.38, 5), fMat);
      fang.rotation.x = Math.PI * 0.5;
      fang.position.set(side * 0.2, -0.05, 0.65);
      group.add(fang);
    });
  }

  const rGeo = new THREE.RingGeometry(0.46, 0.62, 20);
  rGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 0.82 });
  const ring = new THREE.Mesh(rGeo, ringMat);
  ring.position.y = -0.24;
  group.add(ring);

  // Wide spawn clearance for predators (especially in Epoch I) for a peaceful opening
  const predClearance = p.stage === 1 ? Math.max(13.0, p.visualScale * 42) : Math.max(6.5, p.visualScale * 17);
  const minDist = isPred ? predClearance : Math.max(1.4, p.visualScale * 3.2);
  const maxDist = forceNear ? Math.max(minDist + 5, p.visualScale * 24) : Math.max(minDist + 16, p.visualScale * 54);
  const dist = minDist + Math.random() * (maxDist - minDist);
  const a = Math.random() * Math.PI * 2;
  let x = p.pos.x + Math.cos(a) * dist;
  let z = p.pos.z + Math.sin(a) * dist;
  const rd = Math.hypot(x, z);
  if (rd > maxR) { x = (x / rd) * maxR * 0.85; z = (z / rd) * maxR * 0.85; }

  const floorY = getTopSurfaceYAtXZ(x, z);
  let y;
  if (chosenRole === 'crown_apex') {
    y = Math.min(def.topY - cScale * 2.2, floorY + Math.max(10, p.visualScale * 28) + Math.random() * (p.visualScale * 14));
  } else if (chosenRole === 'canopy_predator') {
    const highMin = Math.max(4.5, p.visualScale * 14);
    const highMax = Math.max(13.0, p.visualScale * 38);
    y = Math.min(def.topY - cScale * 2, floorY + highMin + Math.random() * (highMax - highMin));
  } else if (chosenRole === 'stalker') {
    y = floorY + cScale * 0.7 + Math.random() * Math.max(2.8, p.visualScale * 6.5);
  } else {
    y = floorY + cScale * 0.5 + Math.random() * Math.min(2.0, 0.35 + p.visualScale * 1.6);
  }

  group.position.set(x, y, z);
  group.scale.setScalar(cScale);
  creatureGroup.add(group);

  state.creatures.push({
    mesh: group, ringMat, role: chosenRole, dnaType, scale: cScale, hp, maxHp: hp,
    vel: new THREE.Vector3((Math.random() - 0.5) * 2, 0, (Math.random() - 0.5) * 2),
    changeDirTimer: Math.random() * 2.5,
    lungeCooldown: 2.0 + Math.random() * 2.5,
    stunTimer: 0,
    stunImmune: 0,
    alertTimer: 0,
    scanTimer: Math.random() * 0.4,
    satedTimer: 0,
    preyCommit: 0,
    preyTarget: null,
    chasingPlayer: false,
    dead: false,
  });
}

function populateEcosystemForCurrentScale() {
  clearGroup(nutrientGroup);
  clearGroup(creatureGroup);
  state.nutrients = [];
  state.creatures = [];
  state.planktonCloud = [];

  for (let i = 0; i < PLANKTON_COUNT; i++) spawnOrRecyclePlanktonMote(i, i < PLANKTON_COUNT * 0.62);
  if (planktonInstancedMesh.instanceColor) planktonInstancedMesh.instanceColor.needsUpdate = true;

  for (let i = 0; i < 68; i++) spawnNutrientNode(null, i < 30, i >= 50);

  const stage = state.player.stage;
  // Calm start with very few predators in Epoch I, ramping up across Epochs II–IV
  const stalkerCount = stage === 1 ? (state.campaignLevel === 1 ? 1 : 2) : (stage === 2 ? 4 : (stage === 3 ? 6 : 8));
  const rivalCount = stage === 1 ? 4 : 8;
  const canopyCount = stage === 1 ? 6 : (stage === 2 ? 10 : 13);
  const crownCount = stage === 1 ? 1 : 2;

  for (let i = 0; i < 32; i++) spawnAICreature('micro_prey', i < 18);
  for (let i = 0; i < 20; i++) spawnAICreature('prey', i < 12);
  for (let i = 0; i < rivalCount; i++) spawnAICreature('rival', false);
  for (let i = 0; i < stalkerCount; i++) spawnAICreature('stalker', false);
  for (let i = 0; i < canopyCount; i++) spawnAICreature('canopy_predator', false);
  for (let i = 0; i < crownCount; i++) spawnAICreature('crown_apex', false);
}

/* ----------------------------------------------------------------------------
   10. COMBAT, SKILLS & SCALE-GATED GLASS SIEGE PHYSICS
---------------------------------------------------------------------------- */
function computeGlassSiegeMetrics() {
  const p = state.player;
  const domDna = Math.max(p.dna.red, p.dna.teal, p.dna.purple);
  const strBonus = 1 + Math.min(18, domDna - 1) * 0.04;
  const weaponGlassMult = p.weapon === 'jaws' ? 1.25 : (p.weapon === 'psionic' ? 0.9 : 1.0);

  if (p.stage === 1) return { newtons: 0, dmg: 0, status: '🔒 Impenetrable at μm', color: '#fda4af', canCrack: false };
  if (p.stage === 2) return { newtons: 0.04, dmg: 0, status: '🔒 Too light for glass', color: '#fcd34d', canCrack: false };
  if (p.stage === 3) {
    const sf = Math.min(1.6, Math.max(1.0, p.visualScale / 2.6));
    return { newtons: 18 * sf * strBonus * weaponGlassMult, dmg: Math.round(22 * sf * strBonus * weaponGlassMult), status: '🔨 Stress-Fracture (65% min)', color: '#7dd3fc', canCrack: true };
  }
  const sf = Math.min(1.5, Math.max(1.0, p.visualScale / 10.0));
  return { newtons: 180 * sf * strBonus * weaponGlassMult, dmg: Math.round(85 * sf * strBonus * weaponGlassMult), status: '💥 TITAN SIEGE READY!', color: '#6ee7b7', canCrack: true };
}

function triggerPrimaryAttack(options = {}) {
  const p = state.player;
  const bypassCooldown = !!options.bypassCooldown;
  const bonusDmgMult = options.dmgMult || 1.0;
  const glassMult = options.glassMult || 1.0;
  if (state.mode !== 'play' || (!bypassCooldown && p.attackCooldown > 0) || state.isShattered) return;
  p.attackCooldown = 0.38;
  p.attackAnimTimer = 0.3;

  const reach = p.visualScale * (p.weapon === 'tentacles' ? 4.5 : (p.weapon === 'psionic' ? 3.6 : 3.25));
  const dnaTier = p.dna[p.weapon === 'jaws' ? 'red' : (p.weapon === 'tentacles' ? 'teal' : 'purple')] || 1;
  const weaponDmgMult = p.weapon === 'jaws' ? 1.3 : (p.weapon === 'psionic' ? 0.9 : 1.0);
  const baseDmg = (14 + p.stage * 11 + Math.min(20, dnaTier) * 2.2) * weaponDmgMult * bonusDmgMult;

  if (p.weapon === 'jaws') sfx.playBite();
  else if (p.weapon === 'tentacles') sfx.playTentacle();
  else sfx.playPsionic();

  spawnPulseRing(p.pos, reach, getDominantDnaColor().primary);

  for (let i = 0; i < state.planktonCloud.length; i++) {
    const m = state.planktonCloud[i];
    if (m && Math.hypot(m.x - p.pos.x, m.y - p.pos.y, m.z - p.pos.z) <= reach * 1.1) consumePlanktonMote(i);
  }

  for (let i = state.creatures.length - 1; i >= 0; i--) {
    const c = state.creatures[i];
    if (c.dead) continue;
    if (c.mesh.position.distanceTo(p.pos) <= reach + c.scale * 0.55) {
      const sizeRatio = c.scale / Math.max(0.05, p.visualScale);
      if (p.weapon === 'tentacles' && sizeRatio <= 1.2) c.mesh.position.lerp(p.pos, 0.52);
      if (p.weapon === 'psionic' && c.stunImmune <= 0) c.stunTimer = Math.max(c.stunTimer, 0.45);
      c.alertTimer = 4.5;
      c.preyTarget = null;

      // Size-armor: small microbes can't one-shot massive predators; grow or lure them into prey!
      let finalDmg = baseDmg;
      if (sizeRatio > 1.75) {
        finalDmg = Math.max(1, baseDmg * 0.08);
        if (Math.random() < 0.45) spawnFloatingText('🛡 TOO HUGE!', c.mesh.position, '#fda4af');
      } else if (sizeRatio > 1.18) {
        finalDmg = baseDmg * 0.55;
      } else if (sizeRatio <= 0.86) {
        finalDmg = baseDmg * 1.5;
      }

      c.hp -= finalDmg;
      spawnParticleBurst(c.mesh.position, 0xf43f5e, 6, p.visualScale);
      if (c.hp <= 0) consumeCreature(i);
    }
  }

  // Devour Giant Plants & Crystals at Epoch III+ (requires 3 bites to uproot!)
  if (p.stage >= 3) {
    for (let i = state.decorObjects.length - 1; i >= 0; i--) {
      const d = state.decorObjects[i];
      if (d.mesh.position.distanceTo(p.pos) <= reach + d.scale * 0.45) {
        d.hp = (d.hp || 3) - 1;
        spawnParticleBurst(d.mesh.position, d.isCrystal ? 0xc084fc : 0x34d399, 10, p.visualScale * 1.1);
        if (d.hp <= 0) {
          gainBiomassAndDna(Math.round(p.breachThreshold * 0.03), d.isCrystal ? 'purple' : 'teal', d.mesh.position, false);
          decorGroup.remove(d.mesh);
          state.decorObjects.splice(i, 1);
          showToast(`Uprooted giant ${d.id}!`, 'prey');
        } else {
          d.mesh.scale.multiplyScalar(0.86);
          spawnFloatingText(`CRUNCH (${d.hp} left)`, d.mesh.position, '#a7f3d0');
        }
        break;
      }
    }
  }

  // Scale-Gated Glass Wall & Lid Siege Impact
  const def = getActiveVesselWorldMetrics();
  const wallR = def.getRadiusAtY(p.pos.y);
  const radDist = Math.hypot(p.pos.x, p.pos.z);
  const nearWall = radDist >= wallR - reach * 1.25;
  const nearLid = p.pos.y >= def.topY - reach * 1.25;
  if (nearWall || nearLid || (p.weapon === 'psionic' && p.stage >= 4 && radDist >= wallR * 0.82)) {
    const hitPos = nearLid
      ? new THREE.Vector3(p.pos.x * 0.5, def.topY, p.pos.z * 0.5)
      : new THREE.Vector3((p.pos.x / (radDist || 1)) * wallR, p.pos.y, (p.pos.z / (radDist || 1)) * wallR);
    attemptGlassSiegeStrike(glassMult, hitPos);
  }
}

function getSpecialCost() {
  return state.player.weapon === 'jaws' ? 28 : (state.player.weapon === 'tentacles' ? 32 : 30);
}

function triggerSpecialSkill() {
  const p = state.player;
  const cost = getSpecialCost();
  if (state.mode !== 'play' || state.isShattered) return;
  if (p.specialCooldown > 0) return;
  if (p.energy < cost) {
    spawnFloatingText(`NEED ${cost} ATP`, p.pos, '#fcd34d');
    return;
  }
  p.energy = Math.max(0, p.energy - cost);

  const fwd = new THREE.Vector3(Math.sin(p.yaw), 0, Math.cos(p.yaw)).normalize();
  const impulse = Math.max(6.5, p.visualScale * 16);

  if (p.weapon === 'jaws') {
    p.specialCooldown = 2.4;
    sfx.playBite();
    p.vel.addScaledVector(fwd, impulse);
    p.invulnTimer = Math.max(p.invulnTimer, 0.3); // brief lunge graze armor
    spawnParticleBurst(p.pos, 0xf43f5e, 12, p.visualScale);
    triggerPrimaryAttack({ bypassCooldown: true, dmgMult: 1.45, glassMult: 1.15 });
  } else if (p.weapon === 'tentacles') {
    p.specialCooldown = 3.2;
    sfx.playTentacle();
    const pullR = p.visualScale * 10.5;
    spawnPulseRing(p.pos, pullR, 0x2dd4bf);
    let motesPulled = 0;
    state.planktonCloud.forEach(m => {
      if (m && Math.hypot(m.x - p.pos.x, m.y - p.pos.y, m.z - p.pos.z) < pullR) {
        m.x = THREE.MathUtils.lerp(m.x, p.pos.x, 0.78);
        m.y = THREE.MathUtils.lerp(m.y, p.pos.y, 0.78);
        m.z = THREE.MathUtils.lerp(m.z, p.pos.z, 0.78);
        motesPulled++;
      }
    });
    let creaturesPulled = 0;
    state.creatures.forEach(c => {
      if (!c.dead && c.mesh.position.distanceTo(p.pos) < pullR && c.scale <= p.visualScale * 1.15) {
        c.mesh.position.lerp(p.pos, 0.7);
        creaturesPulled++;
      }
    });
    // Siphon HP only from actual targets pulled (prevents infinite empty-air healing!)
    const heal = Math.min(14, Math.round(creaturesPulled * 2.5 + motesPulled * 0.4));
    if (heal > 0) {
      p.hp = Math.min(p.maxHp, p.hp + heal);
      spawnFloatingText(`+${heal} HP SIPHON`, p.pos, '#34d399');
    } else {
      spawnFloatingText('VORTEX · NO PREY', p.pos, '#94a3b8');
    }
  } else {
    p.specialCooldown = 3.0;
    sfx.playPsionic();
    const blastR = p.visualScale * 12.5;
    spawnPulseRing(p.pos, blastR, 0xc084fc);
    state.creatures.forEach(c => {
      if (!c.dead && c.mesh.position.distanceTo(p.pos) < blastR) {
        const push = c.mesh.position.clone().sub(p.pos).normalize();
        const massResist = Math.min(1.0, Math.max(0.32, p.visualScale / Math.max(0.1, c.scale * 0.65)));
        c.vel.addScaledVector(push, Math.max(6, p.visualScale * 11) * massResist);
        if (c.stunImmune <= 0) c.stunTimer = Math.max(c.stunTimer, 1.25);
      }
    });
    const def = getActiveVesselWorldMetrics();
    const r = def.getRadiusAtY(p.pos.y);
    if (Math.hypot(p.pos.x, p.pos.z) >= r * 0.78 && p.stage >= 3) {
      const ang = Math.atan2(p.pos.z, p.pos.x);
      attemptGlassSiegeStrike(1.15, new THREE.Vector3(Math.cos(ang) * r, p.pos.y, Math.sin(ang) * r));
    }
  }
}

function attemptGlassSiegeStrike(mult, impactPos) {
  if (state.isShattered) return;
  const p = state.player;
  const siege = computeGlassSiegeMetrics();
  const nowSec = performance.now() / 1000;

  if (!siege.canCrack) {
    if (nowSec - p.lastGlassWarnTime > 1.8) {
      p.lastGlassWarnTime = nowSec;
      sfx.playEat(240);
      spawnFloatingText(p.stage === 1 ? '0 DMG · TOO MICROSCOPIC!' : 'NEED EPOCH III+ TO CRACK GLASS', impactPos, '#fb7185');
    }
    return;
  }

  // Enforce deliberate 1.05s structural cooldown so glass can't be spam-melted in 2 seconds
  if (nowSec - (p.lastSiegeHitTime || 0) < 1.05) return;
  p.lastSiegeHitTime = nowSec;

  // Epoch III can only stress-fracture the glass down to 65% HP; Epoch IV Apex Titan is required to shatter!
  const minAllowedHp = p.stage < 4 ? Math.ceil(state.glassMaxHp * 0.65) : 0;
  if (p.stage < 4 && state.glassHp <= minAllowedHp) {
    if (nowSec - p.lastGlassWarnTime > 2.2) {
      p.lastGlassWarnTime = nowSec;
      sfx.playGlassCrack();
      spawnFloatingText('STRESSED TO 65% · NEED EPOCH IV TITAN TO SHATTER!', impactPos, '#fde68a');
      showToast('Glass is fractured to 65%! Grow to Epoch IV (Apex Titan) to break all the way through!', 'gold');
    }
    return;
  }

  const finalDmg = Math.max(10, Math.round(siege.dmg * mult));
  state.glassHp = Math.max(minAllowedHp, state.glassHp - finalDmg);
  state.screenShake = Math.min(1.4, 0.3 + (p.stage - 2) * 0.38);
  sfx.playGlassCrack();
  spawn3DGlassCrack(impactPos, p.stage >= 4 ? 7 : 3);
  spawnFloatingText(`-${finalDmg} GLASS (${Math.round((state.glassHp / state.glassMaxHp) * 100)}%)`, impactPos, p.stage >= 4 ? '#34d399' : '#38bdf8');

  // Glass resonance alerts nearby Apex & Canopy Guardians to defend the vessel!
  let alerted = 0;
  for (const c of state.creatures) {
    if (c.role === 'crown_apex' || c.role === 'canopy_predator') {
      c.alertTimer = 7.0;
      alerted++;
    }
  }
  if (p.stage >= 4 && alerted > 0 && Math.random() < 0.35) {
    showToast('⚠ Glass resonance alerted Crown Guardians — they are converging!', 'danger');
  }

  updateHUD();
  if (state.glassHp <= 0) triggerContainmentShatter();
}

function spawn3DGlassCrack(center, branches = 6) {
  const S = state.worldScale;
  const mat = new THREE.LineBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.92 });
  const reach = state.player.stage >= 4 ? 1.15 : 0.45;
  for (let b = 0; b < branches; b++) {
    const pts = [center.clone()];
    let cur = center.clone();
    for (let s = 0; s < 5; s++) {
      cur = cur.clone().add(new THREE.Vector3((Math.random() - 0.5) * reach * S, (Math.random() - 0.5) * reach * S, (Math.random() - 0.5) * reach * S));
      pts.push(cur);
    }
    crackGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));
  }
}

function triggerContainmentShatter() {
  state.isShattered = true;
  state.screenShake = 1.5;
  sfx.playGlassShatter();

  const wall = vesselGroup.getObjectByName('mainGlassWall');
  if (wall) wall.visible = false;
  crackGroup.visible = false;

  const S = state.worldScale;
  const def = getActiveVesselWorldMetrics();
  if (corkLidMesh) {
    state.particles.push({ mesh: corkLidMesh, vel: new THREE.Vector3((Math.random() - 0.5) * 4 * S, 12 * S, (Math.random() - 0.5) * 4 * S), rotVel: new THREE.Vector3(0.08, 0.06, 0.1), life: 2.8, isShard: true });
  }
  const shardGeo = new THREE.ConeGeometry(0.35 * S, 0.75 * S, 3);
  shardGeo.scale(1, 0.15, 1);
  for (let i = 0; i < 75; i++) {
    const y = def.bottomY + 0.5 * S + Math.random() * (def.topY - def.bottomY - 0.5 * S);
    const r = def.getRadiusAtY(y);
    const a = Math.random() * Math.PI * 2;
    const shard = new THREE.Mesh(shardGeo, glassMaterial);
    shard.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    shard.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    fxGroup.add(shard);
    state.particles.push({
      mesh: shard,
      vel: new THREE.Vector3(Math.cos(a), 0.35 + Math.random() * 0.5, Math.sin(a)).normalize().multiplyScalar((5 + Math.random() * 8) * S),
      rotVel: new THREE.Vector3(Math.random() * 0.2, Math.random() * 0.2, Math.random() * 0.2),
      life: 2.4, isShard: true,
    });
  }
  state.player.vel.set(0, 5.5 * S, 0);
  setTimeout(handleVictory, 1450);
}

/* ----------------------------------------------------------------------------
   11. FEEDING, PARTICLES & FLOATING TEXT
---------------------------------------------------------------------------- */
function spawnParticleBurst(pos, hex, count = 8, scaleRef = 1.0) {
  const r = Math.max(0.04, scaleRef * 0.14);
  const geo = new THREE.SphereGeometry(r, 6, 6);
  const mat = new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.9 });
  const sp = Math.max(1.5, scaleRef * 6);
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.position.copy(pos);
    fxGroup.add(m);
    state.particles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * sp, (Math.random() - 0.2) * sp, (Math.random() - 0.5) * sp),
      life: 0.45 + Math.random() * 0.3,
    });
  }
}

function spawnPulseRing(pos, maxR, hex) {
  const geo = new THREE.RingGeometry(0.18, 0.32, 28);
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
  m.position.copy(pos);
  fxGroup.add(m);
  state.particles.push({ mesh: m, vel: new THREE.Vector3(), life: 0.36, maxLife: 0.36, isRing: true, maxScale: maxR * 2.6 });
}

function spawnFloatingText(text, worldPos, color = '#34d399') {
  const v = worldPos.clone().project(camera);
  if (v.z > 1) return;
  const x = (v.x * 0.5 + 0.5) * window.innerWidth;
  const y = (-(v.y * 0.5) + 0.5) * window.innerHeight;
  const el = document.createElement('div');
  el.className = 'float-pop';
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.color = color;
  el.textContent = text;
  document.getElementById('floatingLabels').appendChild(el);
  requestAnimationFrame(() => {
    el.style.transform = 'translate(-50%, -44px)';
    el.style.opacity = '0';
  });
  setTimeout(() => el.remove(), 700);
}

function consumePlanktonMote(idx) {
  const m = state.planktonCloud[idx];
  if (!m) return;
  sfx.playEat(600 + (state.player.frenzyCount % 12) * 32);
  gainBiomassAndDna(m.biomassValue, m.dnaType, new THREE.Vector3(m.x, m.y, m.z), true);
  spawnOrRecyclePlanktonMote(idx, true);
  if (planktonInstancedMesh.instanceColor) planktonInstancedMesh.instanceColor.needsUpdate = true;
}

function consumeCreature(idx) {
  const c = state.creatures[idx];
  if (!c || c.dead) return;
  c.dead = true;
  const pos = c.mesh.position.clone();
  const bonusMap = { micro_prey: 0.0022, prey: 0.0052, rival: 0.011, stalker: 0.02, canopy_predator: 0.036, crown_apex: 0.062 };
  const bioGain = Math.max(1.8, Number((state.player.breachThreshold * (bonusMap[c.role] || 0.006)).toFixed(1)));
  const roleRespawn = c.role;
  creatureGroup.remove(c.mesh);
  state.creatures.splice(idx, 1);

  state.stats.eaten++;
  if (state.stats.eaten % 12 === 0) {
    state.player.mutationPoints++;
    showToast('🧬 +1 Bonus Mutation Point earned!', 'purple');
  }
  if (roleRespawn === 'stalker' || roleRespawn === 'canopy_predator' || roleRespawn === 'crown_apex') {
    state.stats.predatorsEaten++;
  }
  sfx.playEat(370);
  spawnParticleBurst(pos, 0xf43f5e, 9, state.player.visualScale);
  gainBiomassAndDna(bioGain, c.dnaType, pos, false);

  const rid = state.runId;
  setTimeout(() => { if (state.mode === 'play' && !state.isShattered && state.runId === rid) spawnAICreature(roleRespawn, false); }, 1600);
}

function gainBiomassAndDna(amount, dnaType, worldPos, isPlankton) {
  const p = state.player;
  p.frenzyCount = Math.min(25, p.frenzyCount + 1);
  p.frenzyTimer = 2.4;
  const mult = p.frenzyCount >= 20 ? 1.35 : (p.frenzyCount >= 10 ? 1.15 : 1.0);
  const boosted = Number((amount * mult).toFixed(2));
  p.biomass += boosted;
  if (!isPlankton || p.frenzyCount % 7 === 0) p.dna[dnaType] = (p.dna[dnaType] || 1) + 1;
  p.hp = Math.min(p.maxHp, p.hp + (isPlankton ? 0.35 : 5.5));
  p.energy = Math.min(100, p.energy + (isPlankton ? 2.2 : 9));

  if (worldPos && (!isPlankton || p.frenzyCount % 6 === 1)) {
    const col = dnaType === 'red' ? '#fb7185' : (dnaType === 'teal' ? '#2dd4bf' : '#c084fc');
    spawnFloatingText(`+${boosted < 1 ? boosted.toFixed(1) : Math.round(boosted)} Mass`, worldPos, col);
  }
  updatePlayerScaleAndEpoch();
  updateHUD();
}

/* ----------------------------------------------------------------------------
   12. MOBILE-FIRST MULTI-TOUCH + DESKTOP 3D INPUTS
---------------------------------------------------------------------------- */
const keys = new Set();
const input = {
  joyId: null, joyOX: 0, joyOY: 0, joyX: 0, joyY: 0, joyDx: 0, joyDy: 0,
  orbitId: null, orbitLX: 0, orbitLY: 0, orbitSX: 0, orbitSY: 0, orbitDragged: false,
  up: false, down: false, sprint: false,
};

function clearActiveInputs() {
  keys.clear();
  input.joyId = null;
  input.joyDx = 0;
  input.joyDy = 0;
  input.orbitId = null;
  input.up = false;
  input.down = false;
  input.sprint = false;
  ['upBtn', 'downBtn', 'surgeBtn'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('pressed');
  });
}
window.addEventListener('blur', clearActiveInputs);

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'c', 'shift'].includes(k)) {
    keys.add(k);
    if (k === ' ' && state.mode === 'play') e.preventDefault();
  }
  if (k === 'e') triggerPrimaryAttack();
  if (k === 'q') triggerSpecialSkill();
  if (k === 'm' && (state.mode === 'play' || state.mode === 'evo')) {
    if (state.mode === 'play') openEvolutionModal();
    else closeEvolutionModal();
  }
  if (k === 'h' && state.mode === 'play') toggleHudCollapse();
  if (k === 'p' || k === 'escape') {
    if (state.mode === 'play') togglePause(true);
    else if (state.mode === 'pause') togglePause(false);
    else if (state.mode === 'evo') closeEvolutionModal();
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
renderer.domElement.addEventListener('wheel', (e) => {
  if (state.mode === 'play') state.camZoomMult = Math.max(0.55, Math.min(2.2, state.camZoomMult + e.deltaY * 0.0008));
  else if (state.mode === 'builder') state.builderDist = Math.max(140, Math.min(620, state.builderDist + e.deltaY * 0.25));
}, { passive: true });

renderer.domElement.addEventListener('pointerdown', (e) => {
  sfx.init();
  if (state.mode === 'builder') {
    input.orbitId = e.pointerId;
    input.orbitLX = input.orbitSX = e.clientX;
    input.orbitLY = input.orbitSY = e.clientY;
    input.orbitDragged = false;
    return;
  }
  if (state.mode !== 'play') return;

  if (e.pointerType === 'touch') {
    if (e.clientX < window.innerWidth * 0.56 && input.joyId === null) {
      input.joyId = e.pointerId;
      input.joyOX = input.joyX = e.clientX;
      input.joyOY = input.joyY = e.clientY;
      input.joyDx = input.joyDy = 0;
    } else if (input.orbitId === null) {
      input.orbitId = e.pointerId;
      input.orbitLX = input.orbitSX = e.clientX;
      input.orbitLY = input.orbitSY = e.clientY;
      input.orbitDragged = false;
    }
  } else {
    if (e.button === 2) { triggerSpecialSkill(); return; }
    input.orbitId = e.pointerId;
    input.orbitLX = input.orbitSX = e.clientX;
    input.orbitLY = input.orbitSY = e.clientY;
    input.orbitDragged = false;
  }
});

window.addEventListener('pointermove', (e) => {
  if (e.pointerId === input.joyId) {
    const dx = e.clientX - input.joyOX, dy = e.clientY - input.joyOY;
    const maxR = 52;
    const d = Math.hypot(dx, dy);
    if (d > 4) {
      const cl = Math.min(d, maxR);
      input.joyX = input.joyOX + (dx / d) * cl;
      input.joyY = input.joyOY + (dy / d) * cl;
      input.joyDx = (dx / d) * (cl / maxR);
      input.joyDy = (dy / d) * (cl / maxR);
    } else {
      input.joyDx = input.joyDy = 0;
    }
  }
  if (e.pointerId === input.orbitId) {
    const dx = e.clientX - input.orbitLX, dy = e.clientY - input.orbitLY;
    if (Math.hypot(e.clientX - input.orbitSX, e.clientY - input.orbitSY) > 7) input.orbitDragged = true;
    input.orbitLX = e.clientX; input.orbitLY = e.clientY;
    if (state.mode === 'play') {
      state.camYaw -= dx * 0.0068;
      state.camPitch = Math.max(-0.42, Math.min(0.88, state.camPitch + dy * 0.0055));
    } else if (state.mode === 'builder') {
      state.builderYaw -= dx * 0.007;
      state.builderPitch = Math.max(0.05, Math.min(0.95, state.builderPitch + dy * 0.0055));
    }
  }
});

function releasePointer(e) {
  if (e.pointerId === input.joyId) { input.joyId = null; input.joyDx = input.joyDy = 0; }
  if (e.pointerId === input.orbitId) {
    if (!input.orbitDragged) {
      if (state.mode === 'play' && e.pointerType !== 'touch') triggerPrimaryAttack();
      else if (state.mode === 'builder' && !state.builder.watchMode) placeBuilderSelection();
    }
    input.orbitId = null;
  }
}
window.addEventListener('pointerup', releasePointer);
window.addEventListener('pointercancel', releasePointer);

function bindHold(id, key) {
  const el = document.getElementById(id);
  el.addEventListener('pointerdown', (e) => { e.stopPropagation(); sfx.init(); input[key] = true; el.classList.add('pressed'); });
  const end = () => { input[key] = false; el.classList.remove('pressed'); };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointerleave', end);
  el.addEventListener('pointercancel', end);
}
bindHold('upBtn', 'up');
bindHold('downBtn', 'down');
bindHold('surgeBtn', 'sprint');

document.getElementById('attackBtn').addEventListener('pointerdown', (e) => { e.stopPropagation(); sfx.init(); triggerPrimaryAttack(); });
document.getElementById('skillBtn').addEventListener('pointerdown', (e) => { e.stopPropagation(); sfx.init(); triggerSpecialSkill(); });

function drawJoystick() {
  jctx.clearRect(0, 0, joyCanvas.width, joyCanvas.height);
  if (input.joyId === null || state.mode !== 'play') return;
  jctx.save();
  jctx.strokeStyle = 'rgba(167, 243, 208, 0.45)';
  jctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
  jctx.lineWidth = 2;
  jctx.beginPath(); jctx.arc(input.joyOX, input.joyOY, 52, 0, Math.PI * 2); jctx.fill(); jctx.stroke();
  jctx.fillStyle = 'rgba(110, 231, 183, 0.8)';
  jctx.beginPath(); jctx.arc(input.joyX, input.joyY, 21, 0, Math.PI * 2); jctx.fill();
  jctx.restore();
}

/* ----------------------------------------------------------------------------
   13. BIO-SONAR RADAR RENDERER
---------------------------------------------------------------------------- */
function renderBioSonar() {
  const c = document.getElementById('sonarCanvas');
  if (!c) return;
  const g = c.getContext('2d');
  const w = c.width, h = c.height, cx = w / 2, cy = h / 2, R = cx - 5;
  g.clearRect(0, 0, w, h);

  const p = state.player;
  const def = getActiveVesselWorldMetrics();
  const wallR = def.getRadiusAtY(p.pos.y);
  const range = Math.min(wallR * 1.18, Math.max(36, p.visualScale * 42));
  document.getElementById('sonarRangeLbl').textContent = `${Math.round(range)}u`;

  g.strokeStyle = 'rgba(16, 185, 129, 0.2)';
  g.lineWidth = 1;
  [0.33, 0.66, 1.0].forEach(f => { g.beginPath(); g.arc(cx, cy, R * f, 0, Math.PI * 2); g.stroke(); });

  const toR = (wx, wz) => {
    // Rotate radar relative to camera yaw so "up" on radar matches screen forward!
    const rx = wx - p.pos.x, rz = wz - p.pos.z;
    const cosY = Math.cos(state.camYaw), sinY = Math.sin(state.camYaw);
    const sx = (rx * cosY - rz * sinY) / range;
    const sy = (rx * sinY + rz * cosY) / range;
    return { x: cx + sx * R, y: cy + sy * R, d: Math.hypot(sx, sy) };
  };

  // Vessel boundary
  const vc = toR(0, 0);
  g.strokeStyle = 'rgba(56, 189, 248, 0.72)';
  g.lineWidth = 1.6;
  g.beginPath(); g.arc(vc.x, vc.y, (wallR / range) * R, 0, Math.PI * 2); g.stroke();

  // Bloom Hotspots
  g.strokeStyle = 'rgba(251, 191, 36, 0.7)';
  state.bloomHotspots.forEach(b => {
    const pt = toR(b.x, b.z);
    if (pt.d < 0.94) { g.beginPath(); g.arc(pt.x, pt.y, 3.8, 0, Math.PI * 2); g.stroke(); }
  });

  // Creatures (Green = Edible, Amber = Rival, Orange = Distracted Pred, Soft Rose = Sated/Calm, Red = Hunting!)
  state.creatures.forEach(cr => {
    const pt = toR(cr.mesh.position.x, cr.mesh.position.z);
    if (pt.d < 0.95) {
      const edible = cr.scale <= p.visualScale * 0.86;
      const danger = cr.scale > p.visualScale * 1.18;
      if (edible) g.fillStyle = '#10b981';
      else if (danger) g.fillStyle = cr.preyTarget ? '#fb923c' : ((cr.satedTimer > 0 || state.calmTimer > 0) ? '#fda4af' : '#f43f5e');
      else g.fillStyle = '#f59e0b';
      g.beginPath(); g.arc(pt.x, pt.y, danger ? 3.0 : 2.1, 0, Math.PI * 2); g.fill();
    }
  });

  // Player center dot
  g.fillStyle = '#ffffff';
  g.beginPath(); g.arc(cx, cy, 3.2, 0, Math.PI * 2); g.fill();
}

/* ----------------------------------------------------------------------------
   14. LEVEL LOADER, LIGHTING & VICTORY/DEFEAT
---------------------------------------------------------------------------- */
function setLightingMode(mode) {
  state.lightingMode = mode;
  if (mode === 'day') {
    scene.background.setHex(0x07131e); scene.fog.color.setHex(0x07131e);
    ambientLight.intensity = 0.86; dirLight.color.setHex(0xfffbeb); dirLight.intensity = 1.4; growSpotLight.intensity = 0;
  } else if (mode === 'sunset') {
    scene.background.setHex(0x1f0f14); scene.fog.color.setHex(0x1f0f14);
    ambientLight.intensity = 0.68; dirLight.color.setHex(0xf97316); dirLight.intensity = 1.7; growSpotLight.intensity = 0;
  } else if (mode === 'night') {
    scene.background.setHex(0x040710); scene.fog.color.setHex(0x040710);
    ambientLight.intensity = 0.45; dirLight.color.setHex(0x818cf8); dirLight.intensity = 0.65; growSpotLight.intensity = 0;
  } else {
    scene.background.setHex(0x110a22); scene.fog.color.setHex(0x110a22);
    ambientLight.intensity = 0.55; dirLight.color.setHex(0xe879f9); dirLight.intensity = 0.6; growSpotLight.intensity = 2.4;
  }
}

function loadLevel(lvlNum, customObj = null) {
  const lvl = customObj || CAMPAIGN_LEVELS.find(l => l.level === lvlNum) || CAMPAIGN_LEVELS[0];
  clearActiveInputs();
  state.mode = 'play';
  state.runId++;
  state.campaignLevel = lvl.level || 99;
  state.isCustomRun = !!customObj;
  state.difficulty = lvl.difficulty || 1.15;
  state.vesselId = lvl.vesselId;
  state.worldScale = lvl.worldScale || 34;
  state.waterPct = lvl.waterPct !== undefined ? lvl.waterPct : 50;
  state.hasTide = !!lvl.hasTide;
  state.hasHeat = !!lvl.hasHeat;
  state.glassMaxHp = lvl.glassMaxHp || 2600;
  state.glassHp = state.glassMaxHp;
  state.isShattered = false;
  state.runTime = 0;
  state.calmTimer = 14.0; // Peaceful 14s opening window while floor predators forage on other prey
  state.lastHitTime = -99;
  state.tidePhase = 0;
  state.camYaw = 0;
  state.camPitch = 0.28;
  state.camZoomMult = 1.0;
  state.stats = { eaten: 0, predatorsEaten: 0, maxAltPct: 0 };

  const p = state.player;
  p.breachThreshold = lvl.breachBiomass || 1700;
  p.biomass = 12;
  p.stage = 1;
  p.visualScale = 0.14;
  p.maxHp = 100;
  p.hp = 100;
  p.energy = 100;
  p.dna = { red: 1, teal: 1, purple: 1 };
  p.mutationPoints = 2;
  p.invulnTimer = 4.0;
  p.attackCooldown = 0;
  p.specialCooldown = 0;
  p.lastSiegeHitTime = 0;
  p.lastGlassWarnTime = 0;
  p.frenzyCount = 0;
  p.frenzyTimer = 0;

  state.layers = lvl.layers.map(l => ({ ...l }));
  clearGroup(decorGroup);
  clearGroup(fxGroup);
  state.decorObjects = [];
  state.particles = [];

  setLightingMode(lvl.lighting || 'day');
  rebuildVesselMesh();
  rebuildSubstrateMeshes();
  (lvl.decor || []).forEach(d => spawnDecorItem(d.id, d.x, d.z, d.scale || 18));

  const startFloorY = getTopSurfaceYAtXZ(0, 0);
  p.pos.set(0, startFloorY + 0.16, 0);
  p.vel.set(0, 0, 0);
  playerGroup.visible = true;
  rebuildPlayerOrganismMesh();
  updateActionButtonsUI();
  populateEcosystemForCurrentScale();

  hideAllOverlays();
  document.getElementById('hud').classList.remove('hidden');
  applyHudCollapseState();
  updateHUD();
  showToast(`Peaceful opening in ${lvl.title} — Feed on micro-prey & lure hunters into schools to shake them!`, 'info');
}

function handleVictory() {
  clearActiveInputs();
  state.mode = 'result';
  const lvl = state.isCustomRun ? { rewardEP: 160, title: 'Your Custom Terrarium' } : CAMPAIGN_LEVELS.find(l => l.level === state.campaignLevel);
  const ep = (lvl?.rewardEP || 160) + Math.max(0, Math.round(65 - state.runTime * 0.2)) + state.stats.predatorsEaten * 10;
  saveData.ep += ep;
  if (!state.isCustomRun && !saveData.cleared.includes(state.campaignLevel)) saveData.cleared.push(state.campaignLevel);
  persistSave();
  showResultModal(true, ep, `Shattered ${lvl?.title || 'Terrarium'}!`, `You outgrew containment to ${formatRealPhysicalSize(state.player.visualScale).sizeStr} and earned +${ep} Eco-Points!`);
}

function handleDefeat() {
  clearActiveInputs();
  state.mode = 'result';
  sfx.playHurt();
  const ep = 20 + state.player.stage * 15 + Math.min(45, state.stats.eaten);
  saveData.ep += ep;
  persistSave();
  showResultModal(false, ep, 'Devoured by a Predator!', `You reached Epoch ${state.player.stage} (${formatRealPhysicalSize(state.player.visualScale).sizeStr}). Earned +${ep} EP from field data.`);
}

function showResultModal(won, ep, title, sub) {
  document.getElementById('hud').classList.add('hidden');
  document.getElementById('altitudeAlert').classList.add('hidden');
  const tag = document.getElementById('resultTag');
  tag.textContent = won ? '✦ CONTAINMENT SHATTERED' : '☠ PREDATOR VICTORY';
  tag.style.color = won ? '#6ee7b7' : '#fda4af';
  tag.style.background = won ? 'rgba(16,185,129,0.22)' : 'rgba(190,18,60,0.26)';
  tag.style.border = `1px solid ${won ? 'rgba(52,211,153,0.48)' : 'rgba(251,113,133,0.48)'}`;

  document.getElementById('resultTitle').textContent = title;
  document.getElementById('resultSub').textContent = sub;
  document.getElementById('resultStatsGrid').innerHTML = `
    <div class="glass" style="padding:10px; border-radius:12px;">
      <div style="font-size:11px; color:#86d9be;">Eco-Points</div>
      <div style="font-size:18px; font-weight:800; color:#fde68a;">+${ep} EP</div>
    </div>
    <div class="glass" style="padding:10px; border-radius:12px;">
      <div style="font-size:11px; color:#86d9be;">Final Size</div>
      <div style="font-size:18px; font-weight:800; color:#6ee7b7;">${formatRealPhysicalSize(state.player.visualScale).sizeStr}</div>
    </div>
    <div class="glass" style="padding:10px; border-radius:12px;">
      <div style="font-size:11px; color:#86d9be;">Prey Eaten</div>
      <div style="font-size:18px; font-weight:800; color:#7dd3fc;">${state.stats.eaten}</div>
    </div>
  `;

  const nextBtn = document.getElementById('resultNextBtn');
  const hasNext = won && !state.isCustomRun && state.campaignLevel < CAMPAIGN_LEVELS.length;
  nextBtn.classList.toggle('hidden', !hasNext);
  if (hasNext) {
    const nextLvl = CAMPAIGN_LEVELS[state.campaignLevel];
    nextBtn.textContent = `Next: ${nextLvl.title} →`;
    nextBtn.onclick = () => loadLevel(nextLvl.level);
  }
  document.getElementById('resultOverlay').classList.remove('hidden');
}

/* ----------------------------------------------------------------------------
   15. 2-AXIS EVOLUTION CHAMBER & HUD UPDATERS
---------------------------------------------------------------------------- */
function openEvolutionModal() {
  clearActiveInputs();
  state.mode = 'evo';
  renderEvolutionCards();
  document.getElementById('evoOverlay').classList.remove('hidden');
}
function closeEvolutionModal() {
  document.getElementById('evoOverlay').classList.add('hidden');
  state.mode = 'play';
}

function renderEvolutionCards() {
  const p = state.player;
  const subEl = document.getElementById('evoSub');
  if (subEl) {
    subEl.textContent = `Mutation Points: ${p.mutationPoints} MP · Each morph costs 1 MP (earn +2 MP per Epoch & +1 MP every 12 prey eaten).`;
  }

  const canMorph = p.mutationPoints > 0;
  document.getElementById('weaponGrid').innerHTML = WEAPON_EVOLUTIONS.map(w => {
    const active = p.weapon === w.id;
    const tier = p.dna[w.dnaType] || 1;
    return `
      <button class="evo-card ${active ? 'active' : ''}" data-weapon="${w.id}" style="${!active && !canMorph ? 'opacity:0.65;' : ''}">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:22px;">${w.icon}</span>
          <span class="badge" style="background:${w.color}22; color:${w.color}; border:1px solid ${w.color}55;">${w.dnaLabel} Lv.${tier}</span>
        </div>
        <div style="font-weight:800; font-size:15px; color:#fff;">${w.name}</div>
        <div style="font-size:11px; color:#b5dbd0; line-height:1.4; flex:1;">${w.desc}</div>
        <div style="font-size:11px; font-weight:800; color:${active ? '#6ee7b7' : (canMorph ? '#d8b4fe' : '#94a3b8')};">${active ? '✓ Active' : (canMorph ? 'Morph (1 MP) →' : '🔒 Need 1 MP')}</div>
      </button>
    `;
  }).join('');

  document.getElementById('locoGrid').innerHTML = LOCOMOTION_EVOLUTIONS.map(l => {
    const active = p.locomotion === l.id;
    const tier = p.dna[l.dnaType] || 1;
    return `
      <button class="evo-card ${active ? 'active' : ''}" data-loco="${l.id}" style="${!active && !canMorph ? 'opacity:0.65;' : ''}">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:22px;">${l.icon}</span>
          <span class="badge" style="background:${l.color}22; color:${l.color}; border:1px solid ${l.color}55;">Tier ${tier}</span>
        </div>
        <div style="font-weight:800; font-size:15px; color:#fff;">${l.name}</div>
        <div style="font-size:11px; color:#b5dbd0; line-height:1.4; flex:1;">${l.desc}</div>
        <div style="font-size:11px; font-weight:800; color:${active ? '#6ee7b7' : (canMorph ? '#d8b4fe' : '#94a3b8')};">${active ? '✓ Active' : (canMorph ? 'Morph (1 MP) →' : '🔒 Need 1 MP')}</div>
      </button>
    `;
  }).join('');

  document.querySelectorAll('[data-weapon]').forEach(b => b.addEventListener('click', () => {
    if (p.weapon === b.dataset.weapon) return;
    if (p.mutationPoints <= 0) {
      showToast('Need 1 Mutation Point — evolve an Epoch or eat 12 prey!', 'info');
      return;
    }
    p.weapon = b.dataset.weapon;
    p.mutationPoints--;
    sfx.playEvolve();
    rebuildPlayerOrganismMesh();
    updateActionButtonsUI();
    renderEvolutionCards();
    updateHUD();
  }));
  document.querySelectorAll('[data-loco]').forEach(b => b.addEventListener('click', () => {
    if (p.locomotion === b.dataset.loco) return;
    if (p.mutationPoints <= 0) {
      showToast('Need 1 Mutation Point — evolve an Epoch or eat 12 prey!', 'info');
      return;
    }
    p.locomotion = b.dataset.loco;
    p.mutationPoints--;
    sfx.playEvolve();
    rebuildPlayerOrganismMesh();
    renderEvolutionCards();
    updateHUD();
  }));
}

function updateActionButtonsUI() {
  const w = WEAPON_EVOLUTIONS.find(x => x.id === state.player.weapon) || WEAPON_EVOLUTIONS[0];
  document.getElementById('attackIcon').textContent = w.icon;
  document.getElementById('attackLbl').textContent = w.skill1;
  document.getElementById('skillIcon').textContent = w.skillIcon;
  document.getElementById('skillLbl').textContent = w.skill2;
}

function updateHUD() {
  const p = state.player;
  const def = getActiveVesselWorldMetrics();
  const sizeInfo = formatRealPhysicalSize(p.visualScale);

  const wTitle = p.weapon === 'jaws' ? 'Raptor' : (p.weapon === 'tentacles' ? 'Hydra' : 'Psion');
  const lTitle = p.locomotion === 'swimmer' ? 'Nautilus' : (p.locomotion === 'walker' ? 'Mantis' : 'Seraph');
  document.getElementById('hudSpecies').textContent = `${wTitle}-${lTitle}`;
  document.getElementById('hudEpochPill').textContent = ['Epoch I', 'Epoch II', 'Epoch III', 'TITAN'][p.stage - 1] || 'Epoch I';
  document.getElementById('hudRealSize').textContent = sizeInfo.sizeStr;
  document.getElementById('hudScaleComp').textContent = sizeInfo.compStr;

  const wallR = def.getRadiusAtY(p.pos.y);
  const bl = Math.round(Math.max(0, wallR - Math.hypot(p.pos.x, p.pos.z)) / Math.max(0.12, p.visualScale));
  document.getElementById('hudWallBL').textContent = `${bl.toLocaleString()} BL to glass`;

  document.getElementById('hudHpText').textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;
  document.getElementById('hudHpBar').style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
  document.getElementById('hudBioText').textContent = `${Math.floor(p.biomass)}/${p.breachThreshold}`;
  document.getElementById('hudBioBar').style.width = `${Math.min(100, (p.biomass / p.breachThreshold) * 100)}%`;
  document.getElementById('hudAtpText').textContent = `${Math.round(p.energy)}%`;

  const glassPct = Math.max(0, Math.round((state.glassHp / state.glassMaxHp) * 100));
  document.getElementById('hudGlassBadge').textContent = `🛡 Glass ${glassPct}%`;
  const siege = computeGlassSiegeMetrics();
  const sEl = document.getElementById('hudSiegeStatus');
  sEl.textContent = siege.status;
  sEl.style.color = siege.color;

  const tot = Math.max(1, p.dna.red + p.dna.teal + p.dna.purple);
  document.getElementById('dnaRed').style.width = `${(p.dna.red / tot) * 100}%`;
  document.getElementById('dnaTeal').style.width = `${(p.dna.teal / tot) * 100}%`;
  document.getElementById('dnaPurple').style.width = `${(p.dna.purple / tot) * 100}%`;
  document.getElementById('hudDnaNums').innerHTML = `<span style="color:#fb7185;">🥩${p.dna.red}</span><span style="color:#2dd4bf;">🌿${p.dna.teal}</span><span style="color:#c084fc;">🔮${p.dna.purple}</span>`;
  document.getElementById('morphBadge').textContent = p.mutationPoints;

  // Altitude & Strata Gauge
  const floorY = getTopSurfaceYAtXZ(p.pos.x, p.pos.z);
  const altSpan = Math.max(10, def.topY - floorY);
  const altPct = Math.max(0, Math.min(100, ((p.pos.y - floorY) / altSpan) * 100));
  const wPct = Math.max(0, Math.min(100, ((state.waterY - floorY) / altSpan) * 100));
  document.getElementById('altMarker').style.bottom = `${altPct}%`;
  document.getElementById('altWaterLine').style.bottom = `${wPct}%`;

  const inWater = p.pos.y <= state.waterY && state.waterPct > 4;
  const medium = inWater ? '💧 Water' : (state.hasHeat && altPct > 45 ? '🔥 Sun Heat' : '🌿 Canopy Air');
  const zLbl = document.getElementById('altZoneLbl');
  const zPill = document.getElementById('zonePill');
  if (altPct > 62) {
    zLbl.textContent = 'HIGH'; zLbl.style.color = '#fda4af';
    zPill.textContent = `🔴 High Apex Canopy · ${medium}`; zPill.style.color = '#fda4af';
  } else if (altPct > 28) {
    zLbl.textContent = 'MID'; zLbl.style.color = '#fcd34d';
    zPill.textContent = `🟡 Mid Hunting Strata · ${medium}`; zPill.style.color = '#fcd34d';
  } else {
    zLbl.textContent = 'LOW'; zLbl.style.color = '#6ee7b7';
    const calmTag = state.calmTimer > 0 ? ` · 🕊 Calm ${Math.ceil(state.calmTimer)}s` : '';
    zPill.textContent = `🟢 Substrate Floor · ${medium}${calmTag}`; zPill.style.color = '#6ee7b7';
  }

  const skillCost = getSpecialCost();
  const w = WEAPON_EVOLUTIONS.find(x => x.id === p.weapon) || WEAPON_EVOLUTIONS[0];
  document.getElementById('attackBtn').classList.toggle('cooling', p.attackCooldown > 0);
  document.getElementById('skillBtn').classList.toggle('cooling', p.specialCooldown > 0 || p.energy < skillCost);
  document.getElementById('skillLbl').textContent = p.specialCooldown > 0 ? `${p.specialCooldown.toFixed(1)}s` : w.skill2;
}

/* ----------------------------------------------------------------------------
   16. 3D TERRARIUM ARCHITECT STUDIO (SPEND EARNED EP + PLAY YOUR OWN!)
---------------------------------------------------------------------------- */
function openBuilder() {
  state.mode = 'builder';
  state.builder.watchMode = false;
  const c = saveData.custom;
  state.vesselId = c.vesselId;
  state.worldScale = 34;
  state.waterPct = c.waterPct;
  state.terrain.mound = c.mound;
  state.terrain.slope = c.slope;
  state.layers = c.layers.map(l => ({ ...l }));

  clearGroup(decorGroup);
  clearGroup(creatureGroup);
  clearGroup(nutrientGroup);
  clearGroup(fxGroup);
  state.decorObjects = [];
  playerGroup.visible = false;
  planktonInstancedMesh.visible = false;
  tyndallMotesMesh.visible = false;

  setLightingMode(c.lighting || 'day');
  scene.fog.density = 0.0005;
  rebuildVesselMesh();
  rebuildSubstrateMeshes();
  c.decor.forEach(d => spawnDecorItem(d.id, d.x, d.z, d.scale || 18));

  hideAllOverlays();
  document.getElementById('builderUI').classList.remove('hidden');
  document.getElementById('waterSlider').value = c.waterPct;
  document.getElementById('waterSliderVal').textContent = `${c.waterPct}%`;
  document.getElementById('moundSlider').value = c.mound;
  updateBuilderUI();
}

function placeBuilderSelection() {
  if (state.builder.tab !== 'flora') return;
  const item = BUILDER_CATALOG.find(i => i.id === state.builder.selectedId);
  if (!item) return;
  if (saveData.ep < item.cost) { showToast(`Need ${item.cost} EP! Escape terrariums to earn more.`, 'danger'); return; }
  saveData.ep -= item.cost;
  const def = getActiveVesselWorldMetrics();
  const spread = def.getRadiusAtY(0) * 0.58;
  const x = Math.round((Math.random() - 0.5) * spread * 1.4);
  const z = Math.round((Math.random() - 0.5) * spread * 1.4);
  const sc = 16 + Math.round(Math.random() * 8);
  saveData.custom.decor.push({ id: item.id, x, z, scale: sc });
  persistSave();
  spawnDecorItem(item.id, x, z, sc);
  sfx.playEat(540);
  showToast(`Planted ${item.name}!`, 'prey');
  updateBuilderUI();
}

function updateBuilderUI() {
  const c = saveData.custom;
  document.getElementById('builderStats').textContent = `Water ${c.waterPct}% · ${c.decor.length} 3D Specimens · Drag to orbit, tap glass to plant`;
  document.getElementById('builderEpBadge').textContent = `✦ ${saveData.ep} EP`;
  document.getElementById('builderModeBtn').textContent = state.builder.watchMode ? '✏️ Edit' : '👁 Watch';
  document.getElementById('builderPalette').classList.toggle('hidden', state.builder.watchMode);
  document.querySelectorAll('[data-btab]').forEach(b => b.classList.toggle('active', b.dataset.btab === state.builder.tab));

  const strip = document.getElementById('builderTools');
  strip.innerHTML = '';

  if (state.builder.tab === 'flora') {
    BUILDER_CATALOG.forEach(it => {
      const btn = document.createElement('button');
      btn.className = `tool-pill ${state.builder.selectedId === it.id ? 'active' : ''}`;
      btn.textContent = `${it.name} · ${it.cost} EP`;
      btn.onclick = () => { state.builder.selectedId = it.id; updateBuilderUI(); };
      strip.appendChild(btn);
    });
  } else if (state.builder.tab === 'substrate') {
    SUBSTRATE_DEFS.forEach(sub => {
      const btn = document.createElement('button');
      btn.className = 'tool-pill';
      btn.textContent = `🪨 Pour ${sub.name} (${sub.cost} EP)`;
      btn.onclick = () => {
        if (saveData.ep < sub.cost) { showToast(`Need ${sub.cost} EP!`, 'danger'); return; }
        saveData.ep -= sub.cost;
        if (saveData.custom.layers.length >= 4) saveData.custom.layers.shift();
        saveData.custom.layers.push({ id: sub.id, color: sub.color, topColor: sub.topColor, style: sub.style, thickness: sub.thickness });
        state.layers = saveData.custom.layers.map(l => ({ ...l }));
        persistSave();
        rebuildSubstrateMeshes();
        sfx.playEat(340);
        updateBuilderUI();
      };
      strip.appendChild(btn);
    });
  } else {
    BASE_VESSEL_SHAPES.forEach(v => {
      const owned = saveData.unlockedVessels.includes(v.id);
      const btn = document.createElement('button');
      btn.className = `tool-pill ${saveData.custom.vesselId === v.id ? 'active' : ''}`;
      btn.textContent = `🏺 ${v.name}${owned ? ' ✓' : ` (${v.cost} EP)`}`;
      btn.onclick = () => {
        if (!owned) {
          if (saveData.ep < v.cost) { showToast(`Need ${v.cost} EP!`, 'danger'); return; }
          saveData.ep -= v.cost;
          saveData.unlockedVessels.push(v.id);
        }
        saveData.custom.vesselId = v.id;
        state.vesselId = v.id;
        persistSave();
        rebuildVesselMesh();
        rebuildSubstrateMeshes();
        sfx.playEat(480);
        updateBuilderUI();
      };
      strip.appendChild(btn);
    });
    [['day', '☀️ Day'], ['sunset', '🌅 Sunset'], ['night', '🌙 Abyss'], ['grow', '🔮 UV Lamp']].forEach(([m, lbl]) => {
      const btn = document.createElement('button');
      btn.className = `tool-pill ${saveData.custom.lighting === m ? 'active' : ''}`;
      btn.textContent = lbl;
      btn.onclick = () => { saveData.custom.lighting = m; persistSave(); setLightingMode(m); updateBuilderUI(); };
      strip.appendChild(btn);
    });
  }
}

/* ----------------------------------------------------------------------------
   17. MAIN 3D SIMULATION & RENDER LOOP
---------------------------------------------------------------------------- */
let lastTime = performance.now();
let radarTick = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (state.mode === 'play') {
    updatePlayLoop(dt, now);
  } else if (state.mode === 'builder') {
    if (state.builder.watchMode) state.builderYaw += dt * 0.24;
    const d = state.builderDist;
    camera.position.set(
      Math.sin(state.builderYaw) * Math.cos(state.builderPitch) * d,
      Math.sin(state.builderPitch) * d,
      Math.cos(state.builderYaw) * Math.cos(state.builderPitch) * d
    );
    camera.lookAt(0, -10, 0);
  } else {
    // Cinematic background orbit on Home / Pause / Result
    const a = now * 0.00018;
    const d = 340;
    camera.position.set(Math.sin(a) * d, 55, Math.cos(a) * d);
    camera.lookAt(0, -10, 0);
  }

  renderer.render(scene, camera);
  drawJoystick();
}

function updatePlayLoop(dt, now) {
  const p = state.player;
  const def = getActiveVesselWorldMetrics();
  state.runTime += dt;
  if (state.calmTimer > 0) state.calmTimer = Math.max(0, state.calmTimer - dt);
  planktonInstancedMesh.visible = true;

  if (p.attackCooldown > 0) p.attackCooldown = Math.max(0, p.attackCooldown - dt);
  if (p.specialCooldown > 0) p.specialCooldown = Math.max(0, p.specialCooldown - dt);
  if (p.attackAnimTimer > 0) p.attackAnimTimer = Math.max(0, p.attackAnimTimer - dt);
  if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);

  // Gentle out-of-combat recovery so early scrapes don't bleed out a run
  if (p.hp < p.maxHp && state.runTime - state.lastHitTime > 4.5) {
    p.hp = Math.min(p.maxHp, p.hp + 1.4 * dt);
  }

  // Live 3D Tide on Paludarium
  if (state.hasTide && waterSurfaceMesh) {
    state.tidePhase += dt * 0.35;
    state.waterY = computeBaseWaterY() + Math.sin(state.tidePhase) * (state.worldScale * 0.55);
    waterSurfaceMesh.position.y = state.waterY;
  }

  // Sprint / Surge Energy
  const sprinting = (keys.has('shift') || input.sprint) && p.energy > 2;
  if (sprinting) {
    p.energy = Math.max(0, p.energy - dt * 26);
    if (Math.random() < 0.4) spawnParticleBurst(p.pos, getDominantDnaColor().light, 1, p.visualScale * 0.5);
  } else {
    p.energy = Math.min(100, p.energy + dt * 15);
  }

  // 1. Scale-Proportional 3D Movement (WASD + Mobile Joystick + Up/Dive)
  let inX = 0, inZ = 0, inY = 0;
  if (keys.has('w') || keys.has('arrowup')) inZ -= 1;
  if (keys.has('s') || keys.has('arrowdown')) inZ += 1;
  if (keys.has('a') || keys.has('arrowleft')) inX -= 1;
  if (keys.has('d') || keys.has('arrowright')) inX += 1;
  if (inX === 0 && inZ === 0 && (Math.abs(input.joyDx) > 0.04 || Math.abs(input.joyDy) > 0.04)) {
    inX = input.joyDx; inZ = input.joyDy;
  }
  if (keys.has(' ') || input.up) inY += 1;
  if (keys.has('c') || input.down) inY -= 1;

  const sinY = Math.sin(state.camYaw), cosY = Math.cos(state.camYaw);
  const moveX = inX * cosY + inZ * sinY;
  const moveZ = -inX * sinY + inZ * cosY;

  const inWater = p.pos.y <= state.waterY && state.waterPct > 4;
  const baseStride = (3.4 + Math.pow(p.visualScale, 0.76) * 7.2) * (sprinting ? 1.82 : 1.0);
  let locoMult = 1.08;
  if (p.locomotion === 'swimmer') locoMult = inWater ? 1.24 : 0.92;
  else if (p.locomotion === 'walker') locoMult = inWater ? 0.94 : 1.2;
  else if (p.locomotion === 'flyer') locoMult = inWater ? 1.02 : 1.28;

  if (Math.hypot(moveX, moveZ) > 0.02) {
    const ml = Math.hypot(moveX, moveZ);
    const nx = moveX / ml, nz = moveZ / ml;
    p.vel.x += nx * baseStride * locoMult * dt * 8.5;
    p.vel.z += nz * baseStride * locoMult * dt * 8.5;
    const tYaw = Math.atan2(nx, nz);
    let diff = tYaw - p.yaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    p.yaw += diff * Math.min(1, dt * 12);
  }

  // Vertical Ascend / Dive / Biome Buoyancy (frame-rate independent damping)
  const vertSpeed = baseStride * (p.locomotion === 'flyer' ? 1.05 : 0.92);
  const dampY = Math.pow(0.89, dt * 60);
  const dampXY = Math.pow(0.84, dt * 60);
  if (inY > 0) p.vel.y += vertSpeed * dt * 6.4;
  else if (inY < 0) p.vel.y -= vertSpeed * dt * 6.8;
  else if (!inWater && p.locomotion === 'walker') p.vel.y -= Math.max(4.0, p.visualScale * 9.2) * dt;
  else p.vel.y *= dampY;

  p.vel.x *= dampXY;
  p.vel.z *= dampXY;
  p.pos.addScaledVector(p.vel, dt);

  // 2. Smooth Sand Boulder Sliding at Epoch I
  if (p.stage === 1) {
    const pr = p.visualScale * 0.35;
    for (let i = 0; i < state.sandBoulders.length; i++) {
      const b = state.sandBoulders[i];
      const dx = p.pos.x - b.x, dz = p.pos.z - b.z;
      const hd = Math.hypot(dx, dz);
      const minSep = b.radius * 0.72 + pr;
      if (hd < minSep && p.pos.y < b.y + b.radius * 0.55) {
        p.pos.x = b.x + (dx / (hd || 1)) * minSep;
        p.pos.z = b.z + (dz / (hd || 1)) * minSep;
        p.pos.y += dt * 1.4;
      }
    }
  }

  // 3. Terrain Floor Clamp & High-Altitude Canopy Hazard Detection
  const rawFloorY = getTopSurfaceYAtXZ(p.pos.x, p.pos.z);
  const minFloorY = rawFloorY + p.visualScale * 0.36;
  if (p.pos.y < minFloorY) { p.pos.y = minFloorY; if (p.vel.y < 0) p.vel.y = 0; }

  const altAboveFloor = p.pos.y - rawFloorY;
  const safeCeiling = Math.max(2.6, p.visualScale * 11.0);
  const inHighHazard = p.stage <= 3 && altAboveFloor > safeCeiling;
  const altBanner = document.getElementById('altitudeAlert');
  if (inHighHazard) {
    altBanner.classList.remove('hidden');
    document.getElementById('altAlertDist').textContent = `${Math.round(altAboveFloor / Math.max(0.14, p.visualScale))} BL UP`;
  } else {
    altBanner.classList.add('hidden');
  }

  // Desert Upper Dome Sun-Heat Hazard
  const altPct = Math.max(0, Math.min(100, ((p.pos.y - rawFloorY) / Math.max(10, def.topY - rawFloorY)) * 100));
  state.stats.maxAltPct = Math.max(state.stats.maxAltPct, Math.round(altPct));
  if (state.hasHeat && altPct > 48 && p.locomotion !== 'walker') {
    p.hp = Math.max(0, p.hp - 5.8 * dt);
    state.lastHitTime = state.runTime;
    if (Math.random() < 0.03) spawnFloatingText('🔥 SCORCHING HEAT! DIVE OR EVOLVE LEGS!', p.pos, '#fb923c');
    if (p.hp <= 0) { handleDefeat(); return; }
  }

  // Vessel Wall & Lid Containment + Kinetic Ramming (requires active Surge/Sprint to crack glass)
  if (!state.isShattered) {
    const maxTopY = def.topY - p.visualScale * 0.6;
    if (p.pos.y > maxTopY) {
      p.pos.y = maxTopY;
      if (sprinting && Math.abs(p.vel.y) > baseStride * 0.55) {
        attemptGlassSiegeStrike(0.95, new THREE.Vector3(p.pos.x, def.topY, p.pos.z));
      }
      p.vel.y = -Math.abs(p.vel.y) * 0.4;
    }
    const maxR = Math.max(2.0, def.getRadiusAtY(p.pos.y) - p.visualScale * 0.65);
    const rd = Math.hypot(p.pos.x, p.pos.z);
    if (rd > maxR) {
      const nx = p.pos.x / rd, nz = p.pos.z / rd;
      const imp = Math.hypot(p.vel.x, p.vel.z);
      p.pos.x = nx * maxR; p.pos.z = nz * maxR;
      if (imp > baseStride * 0.5) {
        if (sprinting) {
          attemptGlassSiegeStrike(0.95, new THREE.Vector3(nx * (maxR + 1), p.pos.y, nz * (maxR + 1)));
        }
        p.vel.x = -nx * baseStride * (p.stage <= 2 ? 0.42 : 0.72);
        p.vel.z = -nz * baseStride * (p.stage <= 2 ? 0.42 : 0.72);
      }
    }
  }

  // Animate Player 3D Mesh
  playerGroup.position.copy(p.pos);
  playerGroup.rotation.y = p.yaw;
  playerGroup.visible = !(p.invulnTimer > 0 && Math.floor(now / 70) % 2 === 0);
  const mv = Math.hypot(p.vel.x, p.vel.z) / Math.max(0.14, p.visualScale);

  playerWeaponGroup.children.forEach(w => {
    if (w.userData.type === 'mandible') w.rotation.y = w.userData.side * (-0.25 + (p.attackAnimTimer > 0 ? Math.sin(p.attackAnimTimer * 28) * 0.65 : Math.sin(now * 0.005) * 0.12));
    else if (w.userData.type === 'tentacle') { const wh = p.attackAnimTimer > 0 ? 0.55 : 0.18; w.rotation.x = Math.sin(now * 0.008 + w.userData.index) * wh; w.rotation.y = Math.cos(now * 0.007 + w.userData.index) * wh; }
    else if (w.userData.type === 'psiCrown') { w.rotation.y = now * 0.003; w.position.y = 0.36 + Math.sin(now * 0.006) * 0.05; }
    else if (w.userData.type === 'psiCore') { w.rotation.x = now * 0.004; w.rotation.z = now * 0.005; }
  });
  playerLocoGroup.children.forEach(l => {
    if (l.userData.type === 'swimFin') l.rotation.z = l.userData.side * Math.sin(now * 0.012) * (0.25 + mv * 0.05);
    else if (l.userData.type === 'tailFin') l.rotation.y = Math.sin(now * 0.016) * (0.35 + mv * 0.08);
    else if (l.userData.type === 'walkerLeg') { const ph = l.userData.pair * 1.1 + (l.userData.side > 0 ? 0 : Math.PI); l.rotation.y = Math.sin(now * 0.018 + ph) * Math.min(0.45, mv * 0.1); }
    else if (l.userData.type === 'flyWing') l.rotation.z = l.userData.side * Math.sin(now * 0.028 + l.userData.wingIdx) * 0.55;
  });

  if (p.frenzyTimer > 0) { p.frenzyTimer = Math.max(0, p.frenzyTimer - dt); if (p.frenzyTimer === 0) p.frenzyCount = 0; }
  tyndallMotesMesh.position.copy(p.pos);
  tyndallMotesMesh.rotation.y = now * 0.00018;
  tyndallMotesMesh.visible = p.stage <= 2;

  // 4. Plankton Cloud + Cilia Filter-Feeding + Nutrients
  const pBodyR = p.visualScale * 0.42;
  const eatR = pBodyR * 1.15;
  const suctionR = pBodyR * (p.weapon === 'psionic' ? 4.0 : (p.weapon === 'tentacles' ? 3.3 : 2.3));
  const maxBubble = Math.max(6.5, p.visualScale * 38);

  for (let i = 0; i < state.planktonCloud.length; i++) {
    const m = state.planktonCloud[i];
    if (!m) continue;
    m.x += Math.cos(now * 0.001 + m.driftAngle) * m.driftSpeed * p.visualScale * dt;
    m.z += Math.sin(now * 0.001 + m.driftAngle) * m.driftSpeed * p.visualScale * dt;
    m.y = m.baseY + Math.sin(now * 0.0035 + m.phase) * (p.visualScale * 0.18);
    const dx = p.pos.x - m.x, dy = p.pos.y - m.y, dz = p.pos.z - m.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < suctionR && dist > 0.001) {
      const pull = (1 - dist / suctionR) * (5.2 + p.stage * 1.4) * dt;
      m.x += dx * pull; m.y += dy * pull; m.z += dz * pull;
    }
    if (dist <= eatR + m.scale) { consumePlanktonMote(i); continue; }
    if (i < PLANKTON_COUNT * 0.62 && dist > maxBubble) spawnOrRecyclePlanktonMote(i, true);
    planktonDummy.position.set(m.x, m.y, m.z);
    planktonDummy.rotation.set(now * 0.0015 + m.phase, now * 0.002 + i, 0);
    planktonDummy.scale.setScalar(m.scale);
    planktonDummy.updateMatrix();
    planktonInstancedMesh.setMatrixAt(i, planktonDummy.matrix);
  }
  planktonInstancedMesh.instanceMatrix.needsUpdate = true;

  for (let i = state.nutrients.length - 1; i >= 0; i--) {
    const n = state.nutrients[i];
    n.mesh.position.y = n.baseY + Math.sin(now * 0.003 + n.phase) * (p.visualScale * 0.22);
    n.mesh.rotation.y += 0.025;
    const dist = n.mesh.position.distanceTo(p.pos);
    if (dist < suctionR * 0.9) n.mesh.position.lerp(p.pos, dt * 4.5);
    if (dist < eatR + n.mesh.scale.x * 0.5) {
      const pos = n.mesh.position.clone();
      nutrientGroup.remove(n.mesh);
      state.nutrients.splice(i, 1);
      sfx.playEat(540);
      gainBiomassAndDna(n.biomassValue, n.dnaType, pos, false);
      spawnNutrientNode(null, true, false);
    }
  }

  // 5. LIVING FOOD CHAIN AI — predators hunt the player AND other prey (lure them through prey to shake them!)
  const devoured = [];
  const calm = state.calmTimer > 0;
  for (let i = state.creatures.length - 1; i >= 0; i--) {
    const c = state.creatures[i];
    if (c.dead) continue;
    if (c.stunTimer > 0) {
      c.stunTimer = Math.max(0, c.stunTimer - dt);
      if (c.stunTimer === 0) c.stunImmune = 2.6; // can't be chain-stunned forever
    } else if (c.stunImmune > 0) {
      c.stunImmune = Math.max(0, c.stunImmune - dt);
    }
    if (c.lungeCooldown > 0) c.lungeCooldown = Math.max(0, c.lungeCooldown - dt);
    if (c.alertTimer > 0) c.alertTimer = Math.max(0, c.alertTimer - dt);
    if (c.satedTimer > 0) c.satedTimer = Math.max(0, c.satedTimer - dt);
    if (c.preyCommit > 0) c.preyCommit = Math.max(0, c.preyCommit - dt);
    c.changeDirTimer -= dt;

    const isCanopyGuardian = c.role === 'canopy_predator' || c.role === 'crown_apex';
    const isPred = c.role === 'stalker' || isCanopyGuardian;
    const isHunter = isPred || c.role === 'rival';
    const baseRoleSpeed = c.role === 'micro_prey'
      ? 0.8
      : (c.role === 'stalker'
        ? (p.stage === 1 ? 1.25 : (p.stage === 2 ? 1.75 : 2.15))
        : (isCanopyGuardian ? 2.15 : 1.2));
    const scaleSpeedFactor = (p.stage === 1 && c.role === 'stalker') ? 3.2 : 4.8;
    const aiSpeed = (baseRoleSpeed + Math.pow(c.scale, 0.75) * scaleSpeedFactor) * state.difficulty;

    if (c.changeDirTimer <= 0) {
      c.changeDirTimer = 1.2 + Math.random() * 2.0;
      c.vel.set((Math.random() - 0.5) * aiSpeed, (Math.random() - 0.5) * aiSpeed * 0.25, (Math.random() - 0.5) * aiSpeed);
    }

    const toPlayer = new THREE.Vector3().subVectors(p.pos, c.mesh.position);
    const distP = toPlayer.length();
    const isEdible = c.scale <= p.visualScale * 0.86;
    const isDangerous = c.scale > p.visualScale * 1.15;

    // Recycle far creatures around player's horizontal zone
    if (Math.hypot(p.pos.x - c.mesh.position.x, p.pos.z - c.mesh.position.z) > maxBubble * 1.75) {
      const a = Math.random() * Math.PI * 2;
      const r = p.visualScale * (isPred ? (p.stage === 1 ? (24 + Math.random() * 14) : (12 + Math.random() * 14)) : (6 + Math.random() * 16));
      c.mesh.position.x = p.pos.x + Math.cos(a) * r;
      c.mesh.position.z = p.pos.z + Math.sin(a) * r;
      const lf = getTopSurfaceYAtXZ(c.mesh.position.x, c.mesh.position.z);
      if (isCanopyGuardian) {
        c.mesh.position.y = lf + Math.max(3.5, p.visualScale * 14) + Math.random() * (p.visualScale * 16);
      } else {
        c.mesh.position.y = lf + c.scale * 0.7;
      }
      c.preyTarget = null;
    }

    // --- Decide whether this hunter is allowed to target the player right now ---
    let playerChaseRange = 0;
    if (isDangerous && c.satedTimer <= 0) {
      if (isCanopyGuardian) {
        playerChaseRange = inHighHazard ? c.scale * 16.0 : c.scale * 4.5;
      } else if (c.role === 'stalker') {
        playerChaseRange = calm ? 0 : (p.stage === 1 ? c.scale * 5.8 : c.scale * 9.2);
      } else {
        playerChaseRange = calm ? 0 : c.scale * 6.0;
      }
      if (c.alertTimer > 0) playerChaseRange = Math.max(playerChaseRange, c.scale * 22.0);
    }
    const wantsPlayer = playerChaseRange > 0 && distP < playerChaseRange;

    // --- Prey scan: hunters look for smaller creatures to eat (the player can lure them onto prey) ---
    if (isHunter && c.satedTimer <= 0 && c.stunTimer <= 0) {
      if (c.preyTarget && (c.preyTarget.dead || c.preyTarget.mesh.position.distanceTo(c.mesh.position) > c.scale * 14)) {
        c.preyTarget = null;
      }
      c.scanTimer -= dt;
      if (c.scanTimer <= 0 && c.preyCommit <= 0) {
        c.scanTimer = 0.25 + Math.random() * 0.2;
        const senseR = c.scale * (isCanopyGuardian ? 7.5 : 9.5);
        const canopyMinPreyY = rawFloorY + Math.max(2.8, p.visualScale * 10);
        let best = null, bestD = Infinity;
        for (let j = 0; j < state.creatures.length; j++) {
          const o = state.creatures[j];
          if (o === c || o.dead || o.scale > c.scale * 0.78) continue;
          if (o.role === 'crown_apex' || o.role === 'canopy_predator') continue;
          if (isCanopyGuardian && !inHighHazard && o.mesh.position.y < canopyMinPreyY) continue;
          const d = o.mesh.position.distanceTo(c.mesh.position);
          if (d < senseR && d < bestD) { best = o; bestD = d; }
        }
        // Provoked/alerted hunters stay locked on the player; otherwise passing near prey distracts them!
        const preferPrey = best && (c.alertTimer <= 0 || !wantsPlayer) && (!wantsPlayer || bestD < distP * 1.3);
        if (preferPrey) {
          if (c.preyTarget !== best && c.chasingPlayer && distP < p.visualScale * 30) {
            spawnFloatingText('🍖 Distracted!', c.mesh.position, '#fde68a');
          }
          c.preyTarget = best;
          c.preyCommit = 2.4 + Math.random() * 1.4;
        } else if (wantsPlayer) {
          c.preyTarget = null;
        }
      }
    } else if (c.satedTimer > 0) {
      c.preyTarget = null;
    }

    c.chasingPlayer = false;
    if (c.stunTimer > 0) {
      c.vel.multiplyScalar(Math.pow(0.86, dt * 60));
    } else if (c.preyTarget && !c.preyTarget.dead) {
      // Hunting another creature
      const prey = c.preyTarget;
      const toPrey = new THREE.Vector3().subVectors(prey.mesh.position, c.mesh.position);
      const dPrey = toPrey.length();
      c.ringMat.color.setHex(isDangerous ? 0xfb923c : (isEdible ? 0x10b981 : 0xf59e0b));
      const dirP = toPrey.normalize();
      c.vel.addScaledVector(dirP, dt * aiSpeed * (isCanopyGuardian ? 2.0 : 1.6));
      // The hunted creature panics and flees (slower than its hunter, so chases resolve)
      prey.vel.addScaledVector(dirP, dt * aiSpeed * 0.7);
      if (dPrey < (c.scale + prey.scale) * 0.5) {
        prey.dead = true;
        devoured.push(prey);
        c.preyTarget = null;
        c.preyCommit = 0;
        c.satedTimer = 5.0 + Math.random() * 3.5; // full belly: wanders off and ignores you for a while
        spawnParticleBurst(prey.mesh.position, 0xfbbf24, 7, Math.max(prey.scale, p.visualScale * 0.6));
        if (distP < p.visualScale * 26) spawnFloatingText('😋 Fed — lost interest', c.mesh.position, '#fcd34d');
      }
    } else if (isEdible) {
      c.ringMat.color.setHex(0x10b981);
      if (c.role === 'micro_prey' && distP < suctionR * 0.85) c.mesh.position.lerp(p.pos, dt * 4.2);
      else if (distP < p.visualScale * 6.5) c.vel.addScaledVector(toPlayer.normalize(), -dt * aiSpeed * 1.15);
    } else if (isDangerous) {
      c.ringMat.color.setHex(c.satedTimer > 0 || calm ? 0xfda4af : 0xf43f5e);
      if (wantsPlayer) {
        c.chasingPlayer = true;
        const dir = toPlayer.normalize();
        const aggroMult = isCanopyGuardian ? 2.1 : (p.stage === 1 ? 1.15 : 1.5);
        c.vel.addScaledVector(dir, dt * aiSpeed * aggroMult);
        // Active Predator Lunge Burst unlocks at Epoch II+ so Epoch I microbes can dodge cleanly
        if (p.stage >= 2 && c.lungeCooldown <= 0 && distP < playerChaseRange * 0.55) {
          c.lungeCooldown = 3.4 + Math.random() * 2.0;
          c.vel.addScaledVector(dir, aiSpeed * 0.92);
        }
      }
    } else {
      // Equal Rival (Amber) — passive in Epoch I / calm unless provoked; territorial in Epoch II+
      c.ringMat.color.setHex(0xf59e0b);
      if ((c.alertTimer > 0 || (p.stage >= 2 && !calm)) && c.satedTimer <= 0 && distP < c.scale * 4.8) {
        c.chasingPlayer = true;
        c.vel.addScaledVector(toPlayer.normalize(), dt * aiSpeed * 0.85);
      }
    }

    const maxSpeedMult = (p.stage === 1 && c.role === 'stalker') ? 1.32 : 1.52;
    c.vel.clampLength(0.2, aiSpeed * maxSpeedMult);
    c.mesh.position.addScaledVector(c.vel, dt);
    c.mesh.lookAt(c.mesh.position.clone().add(c.vel));

    const lFloor = getTopSurfaceYAtXZ(c.mesh.position.x, c.mesh.position.z);
    if (isCanopyGuardian) {
      const minCY = lFloor + Math.max(2.8, p.visualScale * 11);
      if (c.mesh.position.y < minCY && !inHighHazard && c.alertTimer <= 0 && !c.preyTarget) { c.mesh.position.y = minCY; c.vel.y = Math.abs(c.vel.y) + 0.5; }
      else if (c.mesh.position.y < lFloor + c.scale * 0.6) c.mesh.position.y = lFloor + c.scale * 0.6;
    } else if (c.role === 'micro_prey' || c.role === 'prey') {
      const cfY = lFloor + c.scale * 0.4;
      const maxBY = lFloor + Math.min(2.5, 0.45 + p.visualScale * 2.2);
      if (c.mesh.position.y < cfY) { c.mesh.position.y = cfY; c.vel.y = Math.abs(c.vel.y); }
      if (c.mesh.position.y > maxBY) { c.mesh.position.y = maxBY; c.vel.y = -Math.abs(c.vel.y); }
    } else {
      if (c.mesh.position.y < lFloor + c.scale * 0.45) { c.mesh.position.y = lFloor + c.scale * 0.45; c.vel.y = Math.abs(c.vel.y); }
    }
    if (c.mesh.position.y > def.topY - c.scale) { c.mesh.position.y = def.topY - c.scale; c.vel.y = -Math.abs(c.vel.y); }

    const crMax = Math.max(2.0, def.getRadiusAtY(c.mesh.position.y) - c.scale);
    const crDist = Math.hypot(c.mesh.position.x, c.mesh.position.z);
    if (crDist > crMax) {
      c.mesh.position.x = (c.mesh.position.x / crDist) * crMax;
      c.mesh.position.z = (c.mesh.position.z / crDist) * crMax;
      c.vel.x *= -1; c.vel.z *= -1;
    }

    // Contact Collision
    if (distP < eatR + c.scale * 0.42) {
      if (isEdible) {
        consumeCreature(i);
      } else if (p.invulnTimer <= 0 && !(c.satedTimer > 0 && !c.chasingPlayer && c.role !== 'crown_apex')) {
        const stalkerHit = p.stage === 1 ? 12 : (p.stage === 2 ? 18 : 22);
        const rivalHit = p.stage === 1 ? 8 : 14;
        const baseHit = c.role === 'crown_apex' ? 40 : (c.role === 'canopy_predator' ? 30 : (c.role === 'stalker' ? stalkerHit : rivalHit));
        const armorMult = p.locomotion === 'walker' ? 0.75 : 1.0;
        const dmg = Math.round(baseHit * state.difficulty * armorMult);
        p.hp = Math.max(0, p.hp - dmg);
        p.invulnTimer = 1.1;
        state.lastHitTime = state.runTime;
        state.screenShake = 0.75;
        sfx.playHurt();

        // Red damage vignette flash
        const df = document.getElementById('damageFlash');
        df.style.opacity = '1';
        setTimeout(() => { df.style.opacity = '0'; }, 160);

        const knock = p.pos.clone().sub(c.mesh.position).normalize();
        p.vel.copy(knock).multiplyScalar(Math.max(7, baseStride * 1.45));
        spawnFloatingText(`-${dmg} HP!`, p.pos, '#fb7185');
        spawnParticleBurst(p.pos, 0xf43f5e, 10, p.visualScale);
        updateHUD();

        if (p.hp <= 0) {
          handleDefeat();
          return;
        }
      }
    }
  }

  // Remove creatures eaten by other creatures this frame, then respawn them out of sight
  if (devoured.length) {
    const rid = state.runId;
    for (const d of devoured) {
      const idx = state.creatures.indexOf(d);
      if (idx >= 0) state.creatures.splice(idx, 1);
      creatureGroup.remove(d.mesh);
      const role = d.role;
      setTimeout(() => { if (state.mode === 'play' && !state.isShattered && state.runId === rid) spawnAICreature(role, false); }, 2600);
    }
  }

  // 6. Particles & Glass Shards
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.life -= dt;
    if (pt.isRing) {
      const prog = 1 - pt.life / pt.maxLife;
      pt.mesh.scale.setScalar(1 + prog * pt.maxScale);
      pt.mesh.material.opacity = Math.max(0, pt.life / pt.maxLife);
    } else {
      pt.mesh.position.addScaledVector(pt.vel, dt);
      if (pt.isShard) {
        pt.vel.y -= 18 * state.worldScale * dt;
        pt.mesh.rotation.x += pt.rotVel.x;
        pt.mesh.rotation.y += pt.rotVel.y;
      }
    }
    if (pt.life <= 0) { fxGroup.remove(pt.mesh); state.particles.splice(i, 1); }
  }

  // 7. Scale-Adaptive Orbital Camera + Exponential Fog Clearing
  const desiredDist = Math.max(2.1, Math.pow(p.visualScale, 0.82) * 8.0) * state.camZoomMult;
  const cx = p.pos.x + Math.sin(state.camYaw) * Math.cos(state.camPitch) * desiredDist;
  const cy = p.pos.y + Math.sin(state.camPitch) * desiredDist + p.visualScale * 0.4;
  const cz = p.pos.z + Math.cos(state.camYaw) * Math.cos(state.camPitch) * desiredDist;

  const shX = state.screenShake > 0 ? (Math.random() - 0.5) * state.screenShake * Math.max(0.25, p.visualScale * 0.22) : 0;
  const shY = state.screenShake > 0 ? (Math.random() - 0.5) * state.screenShake * Math.max(0.25, p.visualScale * 0.22) : 0;
  if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - dt * 1.9);

  camera.position.lerp(new THREE.Vector3(cx + shX, Math.max(rawFloorY + 0.25, cy + shY), cz), Math.min(1, dt * 8.5));
  camera.lookAt(p.pos.x, p.pos.y + p.visualScale * 0.2, p.pos.z);

  const targetFog = Math.max(0.0009, 0.036 / Math.pow(p.visualScale / 0.14, 0.68));
  scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, targetFog, dt * 2.0);

  radarTick++;
  if (radarTick % 3 === 0) {
    renderBioSonar();
    updateHUD();
  }
}

/* ----------------------------------------------------------------------------
   18. HOME SCREEN & UI WIRE-UP
---------------------------------------------------------------------------- */
function renderHomeScreen() {
  document.getElementById('homeEpBadge').textContent = `✦ ${saveData.ep} Eco-Points`;
  document.getElementById('homeProgressText').textContent = `${saveData.cleared.length} / ${CAMPAIGN_LEVELS.length} Shattered`;

  const grid = document.getElementById('levelGrid');
  grid.innerHTML = '';
  CAMPAIGN_LEVELS.forEach((lvl, idx) => {
    const unlocked = idx === 0 || saveData.cleared.includes(lvl.level - 1) || saveData.cleared.includes(lvl.level);
    const cleared = saveData.cleared.includes(lvl.level);
    const card = document.createElement('button');
    card.className = `level-card ${unlocked ? '' : 'locked'} ${cleared ? 'cleared' : ''}`;
    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span style="font-size:11px; font-weight:800; color:#86d9be;">LEVEL ${lvl.level}</span>
        <span class="badge" style="background:${cleared ? 'rgba(251,191,36,0.22)' : 'rgba(255,255,255,0.07)'}; color:${cleared ? '#fde68a' : (unlocked ? '#6ee7b7' : '#94a3b8')};">
          ${cleared ? '★ Shattered' : (unlocked ? `+${lvl.rewardEP} EP` : '🔒 Locked')}
        </span>
      </div>
      <div style="font-size:15px; font-weight:800; color:#fff;">${lvl.title}</div>
      <div style="font-size:11px; color:#9ecfc0;">${lvl.biomeLabel}</div>
      <div class="biome-bar">
        <div style="width:${lvl.waterPct}%; background:#38bdf8;"></div>
        <div style="width:${100 - lvl.waterPct}%; background:#4ade80;"></div>
      </div>
      <div style="font-size:11px; color:#7eb3a3;">Glass HP: ${lvl.glassMaxHp} · Threat: ${lvl.difficulty.toFixed(1)}×</div>
    `;
    card.onclick = () => {
      sfx.init();
      if (!unlocked) { showToast('Shatter the previous terrarium to unlock!', 'info'); return; }
      loadLevel(lvl.level);
    };
    grid.appendChild(card);
  });

  // Render live rotating 3D terrarium preview on home screen
  if (state.layers.length === 0) {
    const l1 = CAMPAIGN_LEVELS[0];
    state.vesselId = l1.vesselId; state.worldScale = l1.worldScale; state.waterPct = l1.waterPct;
    state.layers = l1.layers.map(l => ({ ...l }));
    setLightingMode(l1.lighting);
    scene.fog.density = 0.0006;
    rebuildVesselMesh();
    rebuildSubstrateMeshes();
    l1.decor.forEach(d => spawnDecorItem(d.id, d.x, d.z, d.scale));
    playerGroup.visible = false;
    planktonInstancedMesh.visible = false;
    tyndallMotesMesh.visible = false;
  }
}

function hideAllOverlays() {
  ['homeOverlay', 'evoOverlay', 'pauseOverlay', 'resultOverlay', 'hud', 'builderUI', 'altitudeAlert']
    .forEach(id => document.getElementById(id).classList.add('hidden'));
}

function returnToHub() {
  clearActiveInputs();
  state.runId++;
  state.mode = 'home';
  hideAllOverlays();
  document.getElementById('microscopeVignette').style.opacity = '0';
  scene.fog.density = 0.0006;
  renderHomeScreen();
  document.getElementById('homeOverlay').classList.remove('hidden');
}

function togglePause(paused) {
  if (paused) clearActiveInputs();
  state.mode = paused ? 'pause' : 'play';
  document.getElementById('pauseOverlay').classList.toggle('hidden', !paused);
}

function applyHudCollapseState() {
  const det = document.getElementById('hudLeftDetails');
  const btn = document.getElementById('toggleLeftBtn');
  det.classList.toggle('hidden', state.hudCollapsed);
  btn.textContent = state.hudCollapsed ? '▸' : '▾';
}
function toggleHudCollapse() {
  state.hudCollapsed = !state.hudCollapsed;
  applyHudCollapseState();
}

function toggleMute() {
  sfx.enabled = !sfx.enabled;
  document.getElementById('muteBtn').textContent = sfx.enabled ? '🔊' : '🔇';
  document.getElementById('homeMuteBtn').textContent = sfx.enabled ? '🔊 Sound' : '🔇 Muted';
}

function showToast(msg, kind = 'info') {
  const box = document.getElementById('toastBox');
  const el = document.createElement('div');
  el.className = `toast toast-${kind}`;
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity 0.3s ease';
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 310);
  }, 2800);
}

// Wire buttons
document.getElementById('toggleLeftBtn').onclick = toggleHudCollapse;
document.getElementById('morphBtn').onclick = () => { sfx.init(); openEvolutionModal(); };
document.getElementById('closeEvoBtn').onclick = closeEvolutionModal;
document.getElementById('muteBtn').onclick = toggleMute;
document.getElementById('homeMuteBtn').onclick = toggleMute;
document.getElementById('pauseBtn').onclick = () => togglePause(true);
document.getElementById('resumeBtn').onclick = () => togglePause(false);
document.getElementById('openMorphFromPauseBtn').onclick = () => { document.getElementById('pauseOverlay').classList.add('hidden'); openEvolutionModal(); };
document.getElementById('restartBtn').onclick = () => {
  if (state.isCustomRun) loadLevel(99, { ...saveData.custom, level: 99, title: 'My 3D Terrarium', worldScale: 34, glassMaxHp: 2600, breachBiomass: 1700, difficulty: 1.2 });
  else loadLevel(state.campaignLevel);
};
document.getElementById('quitToHubBtn').onclick = returnToHub;

document.getElementById('openBuilderBtn').onclick = () => { sfx.init(); openBuilder(); };
document.getElementById('builderBackBtn').onclick = returnToHub;
document.getElementById('builderModeBtn').onclick = () => { state.builder.watchMode = !state.builder.watchMode; updateBuilderUI(); };
document.getElementById('builderPlayBtn').onclick = () => {
  sfx.init();
  loadLevel(99, { ...saveData.custom, level: 99, title: 'My 3D Terrarium', worldScale: 34, glassMaxHp: 2600, breachBiomass: 1700, difficulty: 1.2 });
};
document.getElementById('waterSlider').oninput = (e) => {
  saveData.custom.waterPct = Number(e.target.value);
  state.waterPct = saveData.custom.waterPct;
  document.getElementById('waterSliderVal').textContent = `${state.waterPct}%`;
  persistSave();
  rebuildWaterSurface();
  updateBuilderUI();
};
document.getElementById('moundSlider').oninput = (e) => {
  saveData.custom.mound = parseFloat(e.target.value);
  state.terrain.mound = saveData.custom.mound;
  persistSave();
  rebuildSubstrateMeshes();
};
document.getElementById('builderRandBtn').onclick = () => {
  state.terrain.seed = Math.random() * 40;
  saveData.custom.mound = +(Math.random() * 1.1 - 0.2).toFixed(2);
  state.terrain.mound = saveData.custom.mound;
  document.getElementById('moundSlider').value = saveData.custom.mound;
  persistSave();
  rebuildSubstrateMeshes();
  sfx.playEat(420);
};
document.querySelectorAll('[data-btab]').forEach(b => b.onclick = () => {
  state.builder.tab = b.dataset.btab;
  updateBuilderUI();
});

document.getElementById('resultBuilderBtn').onclick = openBuilder;
document.getElementById('resultRetryBtn').onclick = () => {
  if (state.isCustomRun) loadLevel(99, { ...saveData.custom, level: 99, title: 'My 3D Terrarium', worldScale: 34, glassMaxHp: 2600, breachBiomass: 1700, difficulty: 1.2 });
  else loadLevel(state.campaignLevel);
};
document.getElementById('resultHubBtn').onclick = returnToHub;

// Boot
renderHomeScreen();
requestAnimationFrame(animate);
