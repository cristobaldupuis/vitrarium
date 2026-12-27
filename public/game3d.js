import * as THREE from './vendor/three.module.js';

/* ============================================================================
   VITRARIUM 3D — Full 3D Vertical Terrarium Evolution Engine & 3D Studio
============================================================================ */

const TANK_R = 23;
const TANK_H = 46;
const STAGE_XP = [0, 75, 195, 390, 660, 999999];
const STAGE_RADII = [0, 0.95, 1.35, 1.8, 2.3, 2.85];

const ESSENCES = {
  chloro: { name: 'Flora', icon: '🌿', color: '#4ade80', hex: 0x4ade80 },
  swift:  { name: 'Swift', icon: '💧', color: '#38bdf8', hex: 0x38bdf8 },
  toxin:  { name: 'Toxin', icon: '🧪', color: '#fb7185', hex: 0xfb7185 },
  chitin: { name: 'Chitin', icon: '🛡', color: '#fbbf24', hex: 0xfbbf24 },
};
const ESSENCE_KEYS = ['chloro', 'swift', 'toxin', 'chitin'];

/* ============================================================================
   WEB AUDIO SYNTHESIZER
============================================================================ */
class SoundFX {
  constructor() { this.ctx = null; this.muted = false; }
  init() {
    if (this.muted) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }
  tone(freq, dur, type = 'sine', vol = 0.075, slideTo = null, delay = 0) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }
  eat(tier = 0) { this.init(); const b = 330 + tier * 70 + Math.random() * 50; this.tone(b, 0.11, 'sine', 0.08, b * 1.48); }
  dash() { this.init(); this.tone(240, 0.16, 'triangle', 0.07, 540); }
  hit() { this.init(); this.tone(155, 0.18, 'sawtooth', 0.09, 62); }
  evolve() { this.init(); [392, 493.88, 587.33, 783.99].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.09, f * 1.02, i * 0.075)); }
  apexAlert() { this.init(); this.tone(128, 0.22, 'sawtooth', 0.07, 94); this.tone(106, 0.26, 'sawtooth', 0.07, 78, 0.16); }
  crack() { this.init(); this.tone(920, 0.09, 'square', 0.07, 310); this.tone(540, 0.12, 'triangle', 0.08, 220, 0.04); }
  escape() { this.init(); [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this.tone(f, 0.36, 'triangle', 0.1, f * 1.01, i * 0.08)); }
  place() { this.init(); this.tone(480 + Math.random() * 140, 0.08, 'sine', 0.06, 680); }
}
const sfx = new SoundFX();

/* ============================================================================
   EVOLUTION TREE (DIET-DRIVEN 3D MORPHOLOGY & VERTICAL ADAPTATIONS)
============================================================================ */
const EVOLUTIONS = {
  2: [
    {
      id: 'flagellate', name: 'Jet Flagellate', essence: 'swift',
      desc: 'Articulated 3D whip-tail & side fins for fast vertical diving and climbing.',
      morph: { tail: 'whip', fins: true },
      stats: { speed: 1.24, vertSpeed: 1.28, waterAff: 1.3, landAff: 0.95, hp: 25 },
      ability: { name: 'Jet Surge', icon: '💨', type: 'dash', cd: 2.2, power: 1.38 }
    },
    {
      id: 'moss_polyp', name: 'Chloro Polyp', essence: 'chloro',
      desc: 'Glowing botanical fronds regenerate health in upper sunbeams & flora ledges.',
      morph: { fronds: true, glow: 0x4ade80 },
      stats: { hp: 48, regen: 3.4, waterAff: 1.08, landAff: 1.16 },
      ability: { name: 'Spore Heal', icon: '🌿', type: 'heal', cd: 4.3, power: 30 }
    },
    {
      id: 'hydra_sting', name: 'Stinging Hydra', essence: 'toxin',
      desc: 'Venomous barbs & mandibles let you puncture mid-layer rivals & cloud pursuers.',
      morph: { spikes: true, mandibles: true },
      stats: { bite: 1.34, speed: 1.08, hp: 28 },
      ability: { name: 'Venom Cloud', icon: '🧪', type: 'venom', cd: 3.3, power: 1.1 }
    },
    {
      id: 'diatom_shell', name: 'Silica Diatom', essence: 'chitin',
      desc: 'Faceted 3D armor plates absorb bites when venturing into higher danger zones.',
      morph: { shell: true, plates: 3 },
      stats: { armor: 0.26, hp: 58, landAff: 1.14, sealDmg: 1.28 },
      ability: { name: 'Shell Curl', icon: '🛡', type: 'shield', cd: 3.9, power: 2.4 }
    },
  ],
  3: [
    {
      id: 'mudskipper', name: 'Tidal Strider', essence: 'swift',
      desc: 'Amphibious fins + legs master both deep water and upper air canopy ledges!',
      morph: { legs: 4, fins: true, tail: 'long' },
      stats: { speed: 1.18, vertSpeed: 1.25, waterAff: 1.3, landAff: 1.3, hp: 40 },
      ability: { name: 'Hydro Leap', icon: '🌊', type: 'dash', cd: 2.0, power: 1.52 }
    },
    {
      id: 'moss_slug', name: 'Canopy Nudibranch', essence: 'chloro',
      desc: 'Camouflage fronds reduce predator detection as you climb into mid-high strata.',
      morph: { fronds: true, glow: 0x86efac },
      stats: { hp: 65, regen: 4.8, stealth: 0.65, landAff: 1.22 },
      ability: { name: 'Bloom Nova', icon: '✨', type: 'heal', cd: 4.0, power: 42 }
    },
    {
      id: 'venom_crawler', name: 'Fang Centipede', essence: 'toxin',
      desc: 'Segmented venomous hunter — ambush larger mid-zone predators after poisoning them!',
      morph: { segments: 3, mandibles: true, legs: 6, glow: 0xfb7185 },
      stats: { bite: 1.44, speed: 1.14, landAff: 1.25, hp: 38 },
      ability: { name: 'Toxic Wake', icon: '☠️', type: 'venom', cd: 2.9, power: 1.4 }
    },
    {
      id: 'trilobite', name: 'Armored Trilobite', essence: 'chitin',
      desc: 'Overlapping carapace plates resist desert sun-heat and shrug off upper predators.',
      morph: { shell: true, plates: 5, legs: 6 },
      stats: { armor: 0.4, hp: 85, heatResist: true, sealDmg: 1.48 },
      ability: { name: 'Iron Guard', icon: '🪨', type: 'shield', cd: 3.7, power: 2.7 }
    },
  ],
  4: [
    {
      id: 'dart_newt', name: 'Prism Sky-Newt', essence: 'swift',
      desc: 'Blistering 3D propulsion & glider fins let you dart past the Apex Guardian.',
      morph: { tail: 'long', legs: 4, wings: true, glow: 0x38bdf8 },
      stats: { speed: 1.22, vertSpeed: 1.32, waterAff: 1.35, landAff: 1.35, hp: 55 },
      ability: { name: 'Sonic Ascent', icon: '⚡', type: 'dash', cd: 1.8, power: 1.7 }
    },
    {
      id: 'vine_stalker', name: 'Symbiotic Vineback', essence: 'chloro',
      desc: 'Living canopy mantle rapidly restores vitality & knocks back hunters in 3D.',
      morph: { fronds: true, spikes: true, legs: 4, glow: 0x4ade80 },
      stats: { hp: 90, regen: 6.5, stealth: 0.55, sealDmg: 1.35 },
      ability: { name: 'Pollen Burst', icon: '🌸', type: 'heal', cd: 3.8, power: 58 }
    },
    {
      id: 'acid_mantis', name: 'Acid-Fang Mantis', essence: 'toxin',
      desc: 'Corrosive enzymes melt rival armor AND start dissolving the top Escape Lid early!',
      morph: { mandibles: true, spikes: true, legs: 6, glow: 0xf43f5e },
      stats: { bite: 1.54, speed: 1.15, sealDmg: 1.6, hp: 60 },
      ability: { name: 'Acid Mist', icon: '☣️', type: 'venom', cd: 2.6, power: 1.65 }
    },
    {
      id: 'crystal_beetle', name: 'Quartz Horn-Beetle', essence: 'chitin',
      desc: 'Gleaming 3D horn cracks the top lid early and deflects Apex strikes.',
      morph: { horn: true, shell: true, plates: 6, legs: 6, glow: 0xfbbf24 },
      stats: { armor: 0.5, hp: 112, sealDmg: 1.8, heatResist: true },
      ability: { name: 'Crystal Aegis', icon: '💎', type: 'shield', cd: 3.5, power: 3.1 }
    },
  ],
  5: [
    {
      id: 'apex_glider', name: 'Apex Sky-Leviathan', essence: 'swift',
      desc: 'BREAKOUT FORM: Iridescent 3D wings soar straight to the crown & shatter the Escape Lid!',
      morph: { wings: true, tail: 'long', glow: 0x38bdf8, crown: true },
      stats: { speed: 1.28, vertSpeed: 1.4, hp: 95, sealDmg: 2.3, waterAff: 1.45, landAff: 1.45 },
      ability: { name: 'Breakout Surge', icon: '🚀', type: 'ram', cd: 1.85, power: 2.3 }
    },
    {
      id: 'apex_bloom', name: 'Apex Verdant Titan', essence: 'chloro',
      desc: 'BREAKOUT FORM: Towering living flora titan — massive HP, regen, & lid-shattering burst!',
      morph: { fronds: true, crown: true, horn: true, wings: true, glow: 0x4ade80 },
      stats: { hp: 155, regen: 9.2, armor: 0.46, sealDmg: 2.15 },
      ability: { name: 'Root Shatter', icon: '🌳', type: 'ram', cd: 2.2, power: 2.15 }
    },
    {
      id: 'apex_reaper', name: 'Apex Venom Sovereign', essence: 'toxin',
      desc: 'BREAKOUT FORM: Devour even the Crown Guardian and corrode straight through the lid!',
      morph: { mandibles: true, spikes: true, wings: true, crown: true, glow: 0xfb7185 },
      stats: { bite: 1.9, speed: 1.2, hp: 115, sealDmg: 2.4 },
      ability: { name: 'Corrosive Lunge', icon: '🔥', type: 'ram', cd: 1.95, power: 2.4 }
    },
    {
      id: 'apex_juggernaut', name: 'Apex Glass-Breaker', essence: 'chitin',
      desc: 'BREAKOUT FORM: Armored 3D battering ram — shrugs off Apex jaws & smashes the ceiling lid!',
      morph: { horn: true, shell: true, plates: 7, crown: true, glow: 0xfbbf24 },
      stats: { armor: 0.62, hp: 175, sealDmg: 2.8, heatResist: true },
      ability: { name: 'Glass Ram', icon: '💥', type: 'ram', cd: 2.0, power: 2.8 }
    },
  ],
};

/* ============================================================================
   5 STRATIFIED 3D CAMPAIGN TERRARIUMS (WATER, LAND, HYBRID, DESERT, ABYSS)
============================================================================ */
const CAMPAIGN_LEVELS = [
  {
    id: 0,
    name: 'The Dewdrop Jar',
    biomeLabel: '85% Water · Vertical Pond Jar',
    waterPct: 85,
    waterY: 39,
    vessel: 'jar',
    starterName: 'Pond Amoeba',
    starterColor: 0x5eead4,
    escapeName: 'Cork Stopper',
    rewardEP: 160,
    fogColor: 0x07262d,
    bgColor: 0x051a20,
    waterColor: 0x0e7490,
    floorColor: 0x1e4d3a,
    ledgeColor: 0x2f6d4a,
    glassColor: 0x99f6e4,
    sunColor: 0xfef9c3,
    species: {
      0: [
        { name: 'Algae Speck', ess: 'chloro', hex: 0x4ade80, r: 0.42 },
        { name: 'Micro Plankton', ess: 'swift', hex: 0x38bdf8, r: 0.4 },
        { name: 'Silica Diatom', ess: 'chitin', hex: 0xfbbf24, r: 0.45 },
      ],
      1: [
        { name: 'Paramecium', ess: 'swift', hex: 0x7dd3fc, r: 0.85, speed: 5.5, yMin: 2, yMax: 18, habitat: 'water', tail: 'whip' },
        { name: 'Rotifer', ess: 'chloro', hex: 0x86efac, r: 0.9, speed: 4.5, yMin: 2, yMax: 16, habitat: 'water', fronds: true },
        { name: 'Red Mite', ess: 'toxin', hex: 0xfda4af, r: 0.85, speed: 5.2, yMin: 3, yMax: 20, habitat: 'both' },
      ],
      2: [
        { name: 'Water Flea', ess: 'swift', hex: 0x38bdf8, r: 1.3, speed: 7.4, yMin: 13, yMax: 30, habitat: 'water', fins: true },
        { name: 'Pond Snail', ess: 'chitin', hex: 0xfbbf24, r: 1.4, speed: 4.6, yMin: 12, yMax: 28, habitat: 'both', shell: true },
        { name: 'Hydra Polyp', ess: 'toxin', hex: 0xfb7185, r: 1.32, speed: 6.0, yMin: 14, yMax: 31, habitat: 'water', spikes: true },
      ],
      3: [
        { name: 'Dart Tadpole', ess: 'swift', hex: 0x2dd4bf, r: 1.85, speed: 8.6, yMin: 22, yMax: 38, habitat: 'water', tail: 'long', fins: true },
        { name: 'Glass Beetle', ess: 'chitin', hex: 0xf59e0b, r: 1.9, speed: 7.2, yMin: 23, yMax: 39, habitat: 'both', shell: true, legs: 6 },
      ],
      4: [
        { name: 'Diving Beetle', ess: 'chitin', hex: 0xeab308, r: 2.45, speed: 9.0, yMin: 30, yMax: 42, habitat: 'water', shell: true, mandibles: true, legs: 6 },
      ],
      5: [
        { name: 'Crown Pond Newt', ess: 'toxin', hex: 0xf97316, r: 3.3, speed: 9.8, yMin: 34, yMax: 43, habitat: 'both', tail: 'long', legs: 4, crown: true, mandibles: true, glow: 0xfb923c },
      ],
    },
  },
  {
    id: 1,
    name: 'Moss & Bark Vivarium',
    biomeLabel: '18% Puddle · 82% Vertical Forest',
    waterPct: 18,
    waterY: 8,
    vessel: 'vivarium',
    starterName: 'Spore Slime',
    starterColor: 0x86efac,
    escapeName: 'Brass Mesh Vent',
    rewardEP: 210,
    fogColor: 0x0e2217,
    bgColor: 0x09170f,
    waterColor: 0x155e63,
    floorColor: 0x23442b,
    ledgeColor: 0x4b3828,
    glassColor: 0x86efac,
    sunColor: 0xdcfce7,
    species: {
      0: [
        { name: 'Moss Spore', ess: 'chloro', hex: 0x4ade80, r: 0.42 },
        { name: 'Amber Sap', ess: 'chitin', hex: 0xfbbf24, r: 0.45 },
        { name: 'Venom Berry', ess: 'toxin', hex: 0xfb7185, r: 0.42 },
      ],
      1: [
        { name: 'Springtail', ess: 'swift', hex: 0x7dd3fc, r: 0.85, speed: 6.0, yMin: 2, yMax: 18, habitat: 'land', legs: 6 },
        { name: 'Bark Mite', ess: 'chloro', hex: 0x86efac, r: 0.88, speed: 4.8, yMin: 2, yMax: 16, habitat: 'land', legs: 4 },
        { name: 'Spore Ant', ess: 'toxin', hex: 0xfb7185, r: 0.88, speed: 5.8, yMin: 4, yMax: 20, habitat: 'land', legs: 6 },
      ],
      2: [
        { name: 'Armored Pillbug', ess: 'chitin', hex: 0xf59e0b, r: 1.35, speed: 5.5, yMin: 12, yMax: 29, habitat: 'land', shell: true, plates: 4 },
        { name: 'Leaf Hopper', ess: 'chloro', hex: 0x4ade80, r: 1.3, speed: 7.4, yMin: 14, yMax: 30, habitat: 'land', legs: 6, wings: true },
        { name: 'Fire Ant', ess: 'toxin', hex: 0xf43f5e, r: 1.34, speed: 7.6, yMin: 14, yMax: 31, habitat: 'land', mandibles: true, legs: 6 },
      ],
      3: [
        { name: 'Stag Grub', ess: 'chitin', hex: 0xfbbf24, r: 1.85, speed: 7.2, yMin: 22, yMax: 37, habitat: 'land', horn: true, segments: 3 },
        { name: 'Canopy Spider', ess: 'toxin', hex: 0xe11d48, r: 1.9, speed: 8.8, yMin: 24, yMax: 39, habitat: 'land', legs: 6, mandibles: true },
      ],
      4: [
        { name: 'Wolf Spider', ess: 'toxin', hex: 0xbe123c, r: 2.5, speed: 9.6, yMin: 30, yMax: 42, habitat: 'land', legs: 6, mandibles: true, spikes: true },
      ],
      5: [
        { name: 'Emerald Mantis', ess: 'chloro', hex: 0x10b981, r: 3.4, speed: 10.4, yMin: 34, yMax: 43, habitat: 'land', legs: 6, mandibles: true, wings: true, crown: true, glow: 0x34d399 },
      ],
    },
  },
  {
    id: 2,
    name: 'Mangrove Paludarium',
    biomeLabel: '50% Tidal Water · 50% Air Canopy',
    waterPct: 50,
    waterY: 23,
    hasTide: true,
    vessel: 'vivarium',
    starterName: 'Tidal Ciliate',
    starterColor: 0x38bdf8,
    escapeName: 'Misting Nozzle',
    rewardEP: 260,
    fogColor: 0x0a252e,
    bgColor: 0x061920,
    waterColor: 0x0284c7,
    floorColor: 0x2d4c34,
    ledgeColor: 0x5c422c,
    glassColor: 0x7dd3fc,
    sunColor: 0xbae6fd,
    species: {
      0: [
        { name: 'Tidal Plankton', ess: 'swift', hex: 0x38bdf8, r: 0.42 },
        { name: 'Mangrove Nectar', ess: 'chloro', hex: 0x4ade80, r: 0.45 },
        { name: 'Dart Pollen', ess: 'toxin', hex: 0xfb7185, r: 0.42 },
        { name: 'Shell Grit', ess: 'chitin', hex: 0xfbbf24, r: 0.45 },
      ],
      1: [
        { name: 'Brine Shrimp', ess: 'swift', hex: 0x38bdf8, r: 0.85, speed: 6.2, yMin: 2, yMax: 20, habitat: 'water', tail: 'whip' },
        { name: 'Mud Mite', ess: 'chitin', hex: 0xfde047, r: 0.9, speed: 5.2, yMin: 4, yMax: 22, habitat: 'both', legs: 4 },
      ],
      2: [
        { name: 'Fiddler Crab', ess: 'chitin', hex: 0xfb923c, r: 1.38, speed: 6.8, yMin: 12, yMax: 29, habitat: 'both', shell: true, mandibles: true, legs: 6 },
        { name: 'Poison Tadpole', ess: 'toxin', hex: 0xf43f5e, r: 1.3, speed: 7.6, yMin: 10, yMax: 24, habitat: 'water', tail: 'long' },
        { name: 'Reed Hopper', ess: 'chloro', hex: 0x4ade80, r: 1.32, speed: 7.4, yMin: 21, yMax: 34, habitat: 'land', legs: 4, wings: true },
      ],
      3: [
        { name: 'Mudskipper', ess: 'swift', hex: 0x22d3ee, r: 1.9, speed: 8.8, yMin: 18, yMax: 36, habitat: 'both', fins: true, legs: 4, tail: 'long' },
        { name: 'Marsh Dart-Frog', ess: 'toxin', hex: 0xec4899, r: 1.9, speed: 8.6, yMin: 22, yMax: 38, habitat: 'both', legs: 4, glow: 0xf472b6 },
      ],
      4: [
        { name: 'Mangrove Snapper', ess: 'chitin', hex: 0xf59e0b, r: 2.5, speed: 9.2, yMin: 28, yMax: 41, habitat: 'both', mandibles: true, fins: true, shell: true },
      ],
      5: [
        { name: 'Glass Gecko', ess: 'swift', hex: 0x34d399, r: 3.4, speed: 10.6, yMin: 33, yMax: 43, habitat: 'both', tail: 'long', legs: 4, crown: true, glow: 0x6ee7b7 },
      ],
    },
  },
  {
    id: 3,
    name: 'Sun-Baked Desert Dome',
    biomeLabel: '15% Oasis · 85% Scorching Dome',
    waterPct: 15,
    waterY: 7,
    hasHeat: true,
    vessel: 'dome',
    starterName: 'Oasis Microbe',
    starterColor: 0xfde047,
    escapeName: 'Cracked Skylight',
    rewardEP: 320,
    fogColor: 0x2a1b0e,
    bgColor: 0x1d1208,
    waterColor: 0x0284c7,
    floorColor: 0x926736,
    ledgeColor: 0x7c4f28,
    glassColor: 0xfde68a,
    sunColor: 0xfed7aa,
    species: {
      0: [
        { name: 'Salt Crystal', ess: 'chitin', hex: 0xfbbf24, r: 0.45 },
        { name: 'Cactus Nectar', ess: 'chloro', hex: 0x4ade80, r: 0.44 },
        { name: 'Scorpion Venom', ess: 'toxin', hex: 0xfb7185, r: 0.42 },
      ],
      1: [
        { name: 'Sand Mite', ess: 'chitin', hex: 0xfcd34d, r: 0.85, speed: 6.0, yMin: 2, yMax: 18, habitat: 'land', legs: 6 },
        { name: 'Oasis Larva', ess: 'swift', hex: 0x38bdf8, r: 0.85, speed: 6.2, yMin: 1, yMax: 12, habitat: 'water' },
      ],
      2: [
        { name: 'Jewel Beetle', ess: 'chitin', hex: 0xeab308, r: 1.4, speed: 7.4, yMin: 13, yMax: 30, habitat: 'land', shell: true, horn: true },
        { name: 'Sun Ant', ess: 'toxin', hex: 0xf43f5e, r: 1.32, speed: 8.0, yMin: 14, yMax: 31, habitat: 'land', mandibles: true, legs: 6 },
        { name: 'Succulent Slug', ess: 'chloro', hex: 0x4ade80, r: 1.35, speed: 5.8, yMin: 12, yMax: 28, habitat: 'land', fronds: true },
      ],
      3: [
        { name: 'Horned Gecko', ess: 'swift', hex: 0xfb923c, r: 1.9, speed: 9.2, yMin: 22, yMax: 37, habitat: 'land', legs: 4, tail: 'long', spikes: true },
        { name: 'Vinegaroon', ess: 'toxin', hex: 0xe11d48, r: 1.95, speed: 8.6, yMin: 24, yMax: 39, habitat: 'land', mandibles: true, tail: 'whip', legs: 6 },
      ],
      4: [
        { name: 'Armored Skink', ess: 'chitin', hex: 0xd97706, r: 2.55, speed: 9.4, yMin: 30, yMax: 41, habitat: 'land', shell: true, tail: 'long', legs: 4 },
      ],
      5: [
        { name: 'Emperor Scorpion', ess: 'toxin', hex: 0xdc2626, r: 3.5, speed: 10.6, yMin: 33, yMax: 42, habitat: 'land', mandibles: true, shell: true, tail: 'long', crown: true, legs: 6, glow: 0xf87171 },
      ],
    },
  },
  {
    id: 4,
    name: 'Bioluminescent Abyss',
    biomeLabel: '80% Deep Glow · Thermal Vents',
    waterPct: 80,
    waterY: 41,
    isAbyss: true,
    vessel: 'hex',
    starterName: 'Abyssal Spark',
    starterColor: 0xc084fc,
    escapeName: 'Pressurized Valve',
    rewardEP: 420,
    fogColor: 0x090e26,
    bgColor: 0x050817,
    waterColor: 0x1e1b4b,
    floorColor: 0x1f1d4a,
    ledgeColor: 0x3b246b,
    glassColor: 0xc084fc,
    sunColor: 0xe879f9,
    species: {
      0: [
        { name: 'Glow Spore', ess: 'chloro', hex: 0x4ade80, r: 0.45 },
        { name: 'Pulse Plankton', ess: 'swift', hex: 0x38bdf8, r: 0.45 },
        { name: 'Abyss Venom', ess: 'toxin', hex: 0xf472b6, r: 0.45 },
        { name: 'Quartz Shard', ess: 'chitin', hex: 0xfbbf24, r: 0.46 },
      ],
      1: [
        { name: 'Neon Copepod', ess: 'swift', hex: 0x38bdf8, r: 0.88, speed: 6.8, yMin: 2, yMax: 18, habitat: 'water', glow: 0x38bdf8 },
        { name: 'Glow Polyp', ess: 'chloro', hex: 0x4ade80, r: 0.9, speed: 5.4, yMin: 2, yMax: 16, habitat: 'water', fronds: true, glow: 0x4ade80 },
      ],
      2: [
        { name: 'Glass Shrimp', ess: 'swift', hex: 0x67e8f9, r: 1.38, speed: 8.2, yMin: 13, yMax: 30, habitat: 'water', tail: 'whip', glow: 0x22d3ee },
        { name: 'Sting Jelly', ess: 'toxin', hex: 0xf472b6, r: 1.42, speed: 6.6, yMin: 14, yMax: 32, habitat: 'water', fronds: true, glow: 0xec4899 },
        { name: 'Crystal Isopod', ess: 'chitin', hex: 0xfcd34d, r: 1.42, speed: 7.0, yMin: 12, yMax: 29, habitat: 'both', shell: true, glow: 0xfbbf24 },
      ],
      3: [
        { name: 'Volt Eel', ess: 'swift', hex: 0x818cf8, r: 1.95, speed: 9.8, yMin: 22, yMax: 38, habitat: 'water', tail: 'long', segments: 3, glow: 0x6366f1 },
        { name: 'Venom Nudibranch', ess: 'toxin', hex: 0xe879f9, r: 1.95, speed: 8.4, yMin: 24, yMax: 39, habitat: 'both', spikes: true, glow: 0xd946ef },
      ],
      4: [
        { name: 'Crystal Crab', ess: 'chitin', hex: 0xf59e0b, r: 2.6, speed: 9.6, yMin: 30, yMax: 42, habitat: 'both', shell: true, mandibles: true, horn: true, glow: 0xfbbf24 },
      ],
      5: [
        { name: 'Leviathan Axolotl', ess: 'swift', hex: 0xe879f9, r: 3.6, speed: 11.0, yMin: 34, yMax: 43, habitat: 'water', fronds: true, tail: 'long', legs: 4, crown: true, glow: 0xf0abfc },
      ],
    },
  },
];

/* ============================================================================
   3D TERRARIUM BUILDER CATALOG & SAVE DATA
============================================================================ */
const BUILDER_ITEMS = {
  flora: [
    { id: 's_ledge', label: 'Moss Ledge', icon: '🌿', cost: 15, kind: 'ledge', hex: 0x2f6d4a },
    { id: 's_shroom', label: 'Glow Mushroom', icon: '🍄', cost: 25, kind: 'shroom', hex: 0x4ade80 },
    { id: 's_crystal', label: 'Quartz Spire', icon: '💎', cost: 35, kind: 'crystal', hex: 0xfbbf24 },
    { id: 's_vent', label: 'Thermal Geyser', icon: '🫧', cost: 45, kind: 'vent', hex: 0x38bdf8 },
    { id: 's_bloom', label: 'Nutrient Bloom', icon: '🌸', cost: 20, kind: 'bloom', hex: 0xf472b6 },
  ],
  fauna: [
    { id: 'c_micro', label: 'Springtail', icon: '🦟', cost: 20, tier: 1, ess: 'swift', hex: 0x7dd3fc, r: 0.9, speed: 6.2, habitat: 'both', legs: 4 },
    { id: 'c_snail', label: 'Armor Snail', icon: '🐌', cost: 35, tier: 2, ess: 'chitin', hex: 0xfbbf24, r: 1.38, speed: 5.4, habitat: 'both', shell: true },
    { id: 'c_ant', label: 'Fire Ant', icon: '🐜', cost: 40, tier: 2, ess: 'toxin', hex: 0xfb7185, r: 1.32, speed: 7.6, habitat: 'land', mandibles: true, legs: 6 },
    { id: 'c_shrimp', label: 'Glow Shrimp', icon: '🦐', cost: 40, tier: 2, ess: 'swift', hex: 0x38bdf8, r: 1.36, speed: 8.0, habitat: 'water', tail: 'whip', glow: 0x38bdf8 },
    { id: 'c_frog', label: 'Dart Frog', icon: '🐸', cost: 65, tier: 3, ess: 'toxin', hex: 0x34d399, r: 1.9, speed: 8.8, habitat: 'both', legs: 4, glow: 0x4ade80 },
    { id: 'c_beetle', label: 'Horn Beetle', icon: '🪲', cost: 75, tier: 4, ess: 'chitin', hex: 0xf59e0b, r: 2.5, speed: 9.2, habitat: 'both', shell: true, horn: true, legs: 6 },
    { id: 'c_axolotl', label: 'Apex Axolotl', icon: '🐉', cost: 110, tier: 5, ess: 'swift', hex: 0xf472b6, r: 3.4, speed: 10.2, habitat: 'both', fronds: true, tail: 'long', crown: true, glow: 0xf472b6 },
  ],
  vessel: [
    { id: 'v_jar', label: 'Mason Jar', icon: '🫙', vessel: 'jar', cost: 0 },
    { id: 'v_vivarium', label: 'Vivarium Box', icon: '📦', vessel: 'vivarium', cost: 0 },
    { id: 'v_dome', label: 'Desert Dome', icon: '🔮', vessel: 'dome', cost: 40 },
    { id: 'v_hex', label: 'Hex Tank', icon: '⬡', vessel: 'hex', cost: 60 },
  ],
};

const STORAGE_KEY = 'vitrarium_3d_save_v1';
function defaultCustom() {
  return {
    vessel: 'jar',
    waterPct: 55,
    items: [
      { id: 's_ledge', x: -7, y: 12, z: -4 },
      { id: 's_ledge', x: 8, y: 22, z: 5 },
      { id: 's_shroom', x: -6, y: 14, z: -3 },
      { id: 's_crystal', x: 9, y: 31, z: -5 },
      { id: 's_vent', x: 0, y: 1, z: 8 },
      { id: 'c_micro', x: -4, y: 7, z: 4 },
      { id: 'c_snail', x: 6, y: 16, z: -3 },
      { id: 'c_shrimp', x: -5, y: 20, z: 6 },
      { id: 'c_frog', x: 4, y: 28, z: -4 },
    ],
  };
}
function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && typeof p.ep === 'number') {
        if (!p.custom || !Array.isArray(p.custom.items)) p.custom = defaultCustom();
        if (!Array.isArray(p.unlockedVessels)) p.unlockedVessels = ['jar', 'vivarium'];
        return p;
      }
    }
  } catch (_) {}
  return { ep: 120, cleared: [], unlockedVessels: ['jar', 'vivarium'], custom: defaultCustom() };
}
let saveData = loadSave();
function persistSave() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData)); } catch (_) {}
}

/* ============================================================================
   THREE.JS SCENE SETUP
============================================================================ */
const viewport = document.getElementById('viewport');
const joyCanvas = document.getElementById('joystickOverlay');
const jctx = joyCanvas.getContext('2d');

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
viewport.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x051418);
scene.fog = new THREE.FogExp2(0x071d22, 0.0115);

const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.2, 220);
camera.position.set(0, 20, 48);

// Global lights
const hemiLight = new THREE.HemisphereLight(0xbefae5, 0x0b221e, 1.05);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.55);
sunLight.position.set(14, 62, 18);
scene.add(sunLight);

const rimLight = new THREE.PointLight(0x38bdf8, 1.4, 90);
rimLight.position.set(-18, 22, -16);
scene.add(rimLight);

const worldGroup = new THREE.Group();
scene.add(worldGroup);

function handleResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  joyCanvas.width = w;
  joyCanvas.height = h;
}
window.addEventListener('resize', handleResize);
handleResize();

/* ============================================================================
   GAME STATE
============================================================================ */
const game = {
  mode: 'home', // home | play | evo | pause | result | builder
  level: null,
  isCustomRun: false,
  time: 0,
  runTime: 0,
  tidePhase: 0,
  waterY: 36,
  eventTimer: 16,
  shake: 0,
  camYaw: 0,
  camPitch: 0.28,
  camDist: 14,
  builderYaw: 0.5,
  builderPitch: 0.34,
  builderDist: 56,
  player: null,
  creatures: [],
  foods: [],
  particles: [],
  hazards: [],
  vents: [],
  platforms: [],
  seal: { x: 0, y: TANK_H - 1.2, z: 0, hp: 100, maxHp: 100, mesh: null, hitFlash: 0 },
  waterMesh: null,
  stats: { eaten: 0, predatorsEaten: 0, peakStage: 1, maxAlt: 0 },
  announcedApex: false,
  lastZone: 'low',
  builder: {
    tab: 'flora',
    selectedTool: 's_ledge',
    layer: 'low',
    watchMode: false,
    simEntities: [],
  },
};

/* ============================================================================
   3D VESSEL BOUNDARY CLAMPING
============================================================================ */
function maxRadiusAtY(vessel, y) {
  if (vessel === 'dome') {
    if (y > TANK_H * 0.42) {
      const ny = (y - TANK_H * 0.42) / (TANK_H * 0.58);
      return Math.max(5.5, TANK_R * Math.sqrt(Math.max(0.06, 1 - ny * ny)));
    }
    return TANK_R;
  }
  if (vessel === 'jar') {
    if (y > TANK_H - 9) {
      const t = (y - (TANK_H - 9)) / 9;
      return TANK_R - t * 8.5;
    }
    return TANK_R;
  }
  return TANK_R;
}

function clamp3DToVessel(vessel, pos, r) {
  pos.y = Math.max(r + 0.6, Math.min(TANK_H - r - 1.2, pos.y));
  if (vessel === 'vivarium') {
    const lim = TANK_R - r - 1.0;
    pos.x = Math.max(-lim, Math.min(lim, pos.x));
    pos.z = Math.max(-lim, Math.min(lim, pos.z));
  } else {
    const lim = maxRadiusAtY(vessel, pos.y) - r - 1.0;
    const d = Math.hypot(pos.x, pos.z);
    if (d > lim && d > 0.001) {
      pos.x = (pos.x / d) * lim;
      pos.z = (pos.z / d) * lim;
    }
  }
}

/* ============================================================================
   PROCEDURAL 3D ORGANISM BUILDER (ARTICULATED MESHES!)
============================================================================ */
const sharedSphereGeo = new THREE.SphereGeometry(1, 18, 14);
const sharedConeGeo = new THREE.ConeGeometry(0.45, 1.3, 10);
const sharedRingGeo = new THREE.RingGeometry(1.18, 1.36, 28);
sharedRingGeo.rotateX(-Math.PI / 2);

function buildOrganismMesh(ent, isPlayer = false) {
  const root = new THREE.Group();
  const r = ent.r;
  const col = new THREE.Color(ent.hex || ent.color || 0x5eead4);
  const m = ent.morph || {};

  const isCell = (isPlayer && ent.stage === 1) || (!isPlayer && ent.tier === 1);

  // Main Body
  const bodyMat = isCell
    ? new THREE.MeshPhysicalMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.25,
        roughness: 0.15,
        metalness: 0.05,
        transparent: true,
        opacity: 0.72,
      })
    : new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: m.glow ? 0.35 : 0.14,
        roughness: m.shell ? 0.28 : 0.38,
        metalness: m.shell ? 0.35 : 0.08,
      });

  const body = new THREE.Mesh(sharedSphereGeo, bodyMat);
  body.scale.set(r * 0.88, r * 0.78, r * 1.16);
  root.add(body);

  // Cell Nucleus & Organelles for Stage 1 / Tier 1
  if (isCell) {
    const nucMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
    const nuc = new THREE.Mesh(sharedSphereGeo, nucMat);
    nuc.scale.setScalar(r * 0.36);
    root.add(nuc);
  }

  // Animated Parts Registry
  const anim = { tails: [], fins: [], legs: [], wings: [], mandibles: [], ring: null, shield: null };

  // Articulated 3D Tail / Flagellum (extends along -Z)
  if (m.tail || isCell) {
    const count = m.tail === 'long' ? 5 : 4;
    const tailMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, emissive: col, emissiveIntensity: 0.15 });
    for (let i = 0; i < count; i++) {
      const seg = new THREE.Mesh(sharedSphereGeo, tailMat);
      const sr = r * (0.42 - i * 0.075);
      seg.scale.set(sr * 0.85, sr * 0.85, sr * 1.35);
      seg.position.set(0, 0, -r * (1.05 + i * 0.56));
      root.add(seg);
      anim.tails.push(seg);
    }
  }

  // Segmented Body Trailing Segments
  if (m.segments && m.segments > 0) {
    const segMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 });
    for (let s = 1; s <= m.segments; s++) {
      const seg = new THREE.Mesh(sharedSphereGeo, segMat);
      const sr = r * (0.76 - s * 0.12);
      seg.scale.set(sr, sr * 0.82, sr);
      seg.position.set(0, 0, -r * (0.85 * s));
      root.add(seg);
      anim.tails.push(seg);
    }
  }

  // Lateral Fins
  if (m.fins) {
    const finMat = new THREE.MeshStandardMaterial({
      color: col, emissive: col, emissiveIntensity: 0.2,
      transparent: true, opacity: 0.78, side: THREE.DoubleSide,
    });
    for (const s of [-1, 1]) {
      const fin = new THREE.Mesh(sharedSphereGeo, finMat);
      fin.scale.set(r * 0.72, r * 0.12, r * 0.46);
      fin.position.set(s * r * 0.92, 0, -r * 0.05);
      root.add(fin);
      anim.fins.push({ mesh: fin, side: s });
    }
  }

  // Iridescent 3D Glider Wings (Stage 4/5!)
  if (m.wings) {
    const wingMat = new THREE.MeshStandardMaterial({
      color: col, emissive: col, emissiveIntensity: 0.35,
      transparent: true, opacity: 0.65, side: THREE.DoubleSide,
    });
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(sharedSphereGeo, wingMat);
      wing.scale.set(r * 1.35, r * 0.09, r * 0.75);
      wing.position.set(s * r * 1.15, r * 0.2, -r * 0.15);
      root.add(wing);
      anim.wings.push({ mesh: wing, side: s });
    }
  }

  // Jointed 3D Legs
  if (m.legs && m.legs > 0) {
    const pairs = Math.floor(m.legs / 2);
    const legGeo = new THREE.CylinderGeometry(r * 0.09, r * 0.06, r * 1.05, 6);
    const legMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 });
    for (let k = 0; k < pairs; k++) {
      const lz = r * (0.45 - (k / Math.max(1, pairs - 1)) * 0.95);
      for (const s of [-1, 1]) {
        const leg = new THREE.Mesh(legGeo, legMat);
        leg.position.set(s * r * 0.85, -r * 0.35, lz);
        leg.rotation.z = s * 0.85;
        root.add(leg);
        anim.legs.push({ mesh: leg, side: s, idx: k });
      }
    }
  }

  // Armored Chitin Shell Plates
  if (m.shell) {
    const plateMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.25, metalness: 0.45 });
    const plates = Math.min(6, m.plates || 3);
    for (let i = 0; i < plates; i++) {
      const pMesh = new THREE.Mesh(sharedSphereGeo, plateMat);
      const t = plates === 1 ? 0 : (i / (plates - 1)) * 2 - 1;
      pMesh.scale.set(r * (0.78 - Math.abs(t) * 0.16), r * 0.28, r * 0.34);
      pMesh.position.set(0, r * 0.56, t * r * 0.58);
      root.add(pMesh);
    }
  }

  // Photosynthetic Fronds
  if (m.fronds) {
    const frondMat = new THREE.MeshStandardMaterial({ color: 0x86efac, emissive: 0x22c55e, emissiveIntensity: 0.35 });
    for (let i = -2; i <= 2; i++) {
      const f = new THREE.Mesh(sharedConeGeo, frondMat);
      f.scale.set(r * 0.32, r * 0.72, r * 0.32);
      f.position.set(i * r * 0.3, r * 0.65, -r * 0.35);
      f.rotation.z = -i * 0.38;
      f.rotation.x = -0.45;
      root.add(f);
    }
  }

  // Dorsal Spikes
  if (m.spikes) {
    const spikeMat = new THREE.MeshStandardMaterial({ color: 0xffe4e6, roughness: 0.3 });
    for (let k = -1; k <= 1; k++) {
      const sp = new THREE.Mesh(sharedConeGeo, spikeMat);
      sp.scale.set(r * 0.26, r * 0.65, r * 0.26);
      sp.position.set(0, r * 0.85, k * r * 0.45);
      root.add(sp);
    }
  }

  // Mandibles / Pincers (+Z is forward)
  if (m.mandibles) {
    const manMat = new THREE.MeshStandardMaterial({ color: 0xfff1f2, roughness: 0.28, metalness: 0.2 });
    for (const s of [-1, 1]) {
      const man = new THREE.Mesh(sharedConeGeo, manMat);
      man.scale.set(r * 0.32, r * 0.78, r * 0.32);
      man.position.set(s * r * 0.42, -r * 0.08, r * 1.2);
      man.rotation.x = Math.PI / 2;
      man.rotation.z = s * 0.32;
      root.add(man);
      anim.mandibles.push({ mesh: man, side: s });
    }
  }

  // Crystal Glass-Breaker Horn
  if (m.horn) {
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.4, metalness: 0.4, roughness: 0.15 });
    const horn = new THREE.Mesh(sharedConeGeo, hornMat);
    horn.scale.set(r * 0.36, r * 1.15, r * 0.36);
    horn.position.set(0, r * 0.12, r * 1.45);
    horn.rotation.x = Math.PI / 2;
    root.add(horn);
  }

  // Apex Crown
  if (m.crown) {
    const crownMat = new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.5, metalness: 0.6, roughness: 0.2 });
    for (let k = -1; k <= 1; k++) {
      const c = new THREE.Mesh(sharedConeGeo, crownMat);
      c.scale.set(r * 0.24, r * 0.58, r * 0.24);
      c.position.set(k * r * 0.32, r * 0.88, r * 0.35);
      c.rotation.z = -k * 0.25;
      root.add(c);
    }
  }

  // 3D Expressive Eyes (+Z forward)
  if (!isCell) {
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x050a0c });
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(sharedSphereGeo, whiteMat);
      eye.scale.setScalar(r * 0.2);
      eye.position.set(s * r * 0.42, r * 0.25, r * 0.82);
      root.add(eye);
      const pup = new THREE.Mesh(sharedSphereGeo, pupilMat);
      pup.scale.setScalar(r * 0.11);
      pup.position.set(s * r * 0.44, r * 0.25, r * 0.96);
      root.add(pup);
    }
  }

  // Risk Ring for AI Creatures (Green = Edible, Red = Danger, Amber = Rival)
  if (!isPlayer) {
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x4ade80, side: THREE.DoubleSide, transparent: true, opacity: 0.72 });
    const ring = new THREE.Mesh(sharedRingGeo, ringMat);
    ring.scale.setScalar(r * 1.15);
    root.add(ring);
    anim.ring = ring;
  } else {
    // Player Shield Bubble (hidden until shield active)
    const shMat = new THREE.MeshBasicMaterial({ color: 0xfde68a, wireframe: true, transparent: true, opacity: 0.5 });
    const sh = new THREE.Mesh(sharedSphereGeo, shMat);
    sh.scale.setScalar(r * 1.48);
    sh.visible = false;
    root.add(sh);
    anim.shield = sh;
  }

  root.userData.anim = anim;
  return root;
}

function animateOrganismMesh(ent, dt) {
  if (!ent.mesh) return;
  const anim = ent.mesh.userData.anim;
  if (!anim) return;
  ent.phase = (ent.phase || 0) + dt * 7.5;
  const ph = ent.phase;

  anim.tails.forEach((seg, idx) => {
    seg.position.x = Math.sin(ph - idx * 0.85) * ent.r * 0.28;
  });
  anim.fins.forEach(({ mesh, side }) => {
    mesh.rotation.z = side * (0.2 + Math.sin(ph * 1.4) * 0.42);
  });
  anim.wings.forEach(({ mesh, side }) => {
    mesh.rotation.z = side * (0.15 + Math.sin(ph * 1.8) * 0.55);
  });
  anim.legs.forEach(({ mesh, side, idx }) => {
    mesh.rotation.x = Math.sin(ph * 1.8 + idx * 1.2) * 0.5;
    mesh.rotation.z = side * 0.85;
  });
  if (ent.chompTimer > 0) {
    const pinch = Math.sin(ent.chompTimer * 30) * 0.35;
    anim.mandibles.forEach(({ mesh, side }) => { mesh.rotation.z = side * (0.32 - pinch); });
  }
  if (anim.shield) {
    anim.shield.visible = (ent.shieldTimer || 0) > 0;
    if (anim.shield.visible) anim.shield.rotation.y += dt * 2.5;
  }
}

/* ============================================================================
   3D GLASS TERRARIUM ENVIRONMENT BUILDER
============================================================================ */
function clearWorldGroup() {
  while (worldGroup.children.length > 0) {
    worldGroup.remove(worldGroup.children[0]);
  }
  game.platforms = [];
  game.vents = [];
  game.waterMesh = null;
}

function build3DTerrariumEnvironment(lvl, customItems = null) {
  clearWorldGroup();

  scene.background = new THREE.Color(lvl.bgColor);
  scene.fog = new THREE.FogExp2(lvl.fogColor, lvl.isAbyss ? 0.0155 : 0.0105);
  sunLight.color.setHex(lvl.sunColor || 0xfffbeb);

  // 1. Substrate Floor Bed
  const floorGeo = lvl.vessel === 'vivarium'
    ? new THREE.BoxGeometry(TANK_R * 2, 2.2, TANK_R * 2)
    : new THREE.CylinderGeometry(TANK_R, TANK_R * 1.03, 2.2, lvl.vessel === 'hex' ? 6 : 36);
  const floorMat = new THREE.MeshStandardMaterial({ color: lvl.floorColor, roughness: 0.88, metalness: 0.05 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.y = -0.9;
  worldGroup.add(floor);

  // Subtle substrate pebbles on floor
  const pebMat = new THREE.MeshStandardMaterial({ color: lvl.ledgeColor, roughness: 0.85 });
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + Math.sin(i * 3.1) * 0.25;
    const dist = 4 + ((i * 7.3) % (TANK_R - 5));
    const peb = new THREE.Mesh(sharedSphereGeo, pebMat);
    const pr = 1.1 + (i % 4) * 0.65;
    peb.scale.set(pr * 1.3, pr * 0.55, pr);
    peb.position.set(Math.cos(a) * dist, 0.35, Math.sin(a) * dist);
    worldGroup.add(peb);
  }

  // 2. Transparent 3D Glass Walls & Frame
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: lvl.glassColor,
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.13,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const rimMat = new THREE.MeshStandardMaterial({ color: lvl.glassColor, emissive: lvl.glassColor, emissiveIntensity: 0.28, metalness: 0.6, roughness: 0.3 });

  if (lvl.vessel === 'vivarium') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(TANK_R * 2, TANK_H, TANK_R * 2), glassMat);
    box.position.y = TANK_H * 0.5;
    worldGroup.add(box);
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(TANK_R * 2, TANK_H, TANK_R * 2)),
      new THREE.LineBasicMaterial({ color: lvl.glassColor, transparent: true, opacity: 0.45 })
    );
    edges.position.y = TANK_H * 0.5;
    worldGroup.add(edges);
  } else if (lvl.vessel === 'dome') {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(TANK_R, TANK_R, TANK_H * 0.44, 32, 1, true), glassMat);
    cyl.position.y = TANK_H * 0.22;
    worldGroup.add(cyl);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(TANK_R, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), glassMat);
    dome.position.y = TANK_H * 0.42;
    dome.scale.set(1, (TANK_H * 0.58) / TANK_R, 1);
    worldGroup.add(dome);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(TANK_R, 0.35, 10, 40), rimMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = TANK_H * 0.42;
    worldGroup.add(ring);
  } else {
    const segs = lvl.vessel === 'hex' ? 6 : 36;
    const topR = lvl.vessel === 'jar' ? TANK_R - 7.5 : TANK_R;
    const bodyH = lvl.vessel === 'jar' ? TANK_H - 9 : TANK_H;
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(TANK_R, TANK_R, bodyH, segs, 1, true), glassMat);
    cyl.position.y = bodyH * 0.5;
    worldGroup.add(cyl);
    if (lvl.vessel === 'jar') {
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(topR, TANK_R, 9, segs, 1, true), glassMat);
      neck.position.y = bodyH + 4.5;
      worldGroup.add(neck);
    }
    for (const ry of [0.3, TANK_H * 0.33, TANK_H * 0.66, TANK_H]) {
      const rr = ry === TANK_H ? topR : TANK_R;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, ry === TANK_H ? 0.42 : 0.16, 8, segs), rimMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = ry;
      worldGroup.add(ring);
    }
  }

  // 3. Stratified 3D Platforms / Branches / Rocks / Vents (vertical climbing landmarks!)
  if (customItems) {
    for (const it of customItems) {
      addCustomStructureToWorld(it, lvl);
    }
  } else {
    const ledgeMat = new THREE.MeshStandardMaterial({ color: lvl.ledgeColor, roughness: 0.78 });
    const glowMat = new THREE.MeshStandardMaterial({ color: lvl.glassColor, emissive: lvl.glassColor, emissiveIntensity: 0.45 });
    const platformCount = 11;
    for (let i = 0; i < platformCount; i++) {
      const y = 5 + (i / (platformCount - 1)) * (TANK_H - 12);
      const ang = i * 1.45;
      const maxR = maxRadiusAtY(lvl.vessel, y) - 5.5;
      const dist = Math.min(maxR, 6 + (i % 3) * 4.5);
      const px = Math.cos(ang) * dist;
      const pz = Math.sin(ang) * dist;
      const pr = 3.2 + (i % 3) * 1.1;

      const plat = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr * 0.78, 1.35, 10), ledgeMat);
      plat.position.set(px, y, pz);
      worldGroup.add(plat);
      game.platforms.push({ x: px, y, z: pz, r: pr });

      // Decorative moss/crystal/mushroom on top of ledge
      const dec = new THREE.Mesh(sharedConeGeo, glowMat);
      dec.scale.set(1.1, 1.8, 1.1);
      dec.position.set(px + (i % 2 ? 1.1 : -1.1), y + 1.3, pz);
      worldGroup.add(dec);
    }

    // Add vertical bubble/thermal updraft vents on the floor!
    const ventCount = lvl.isAbyss ? 4 : 2;
    for (let v = 0; v < ventCount; v++) {
      const a = (v / ventCount) * Math.PI * 2 + 0.6;
      const vx = Math.cos(a) * 10;
      const vz = Math.sin(a) * 10;
      addVentMesh(vx, 0.4, vz);
    }
  }

  // 4. Translucent 3D Water Surface Plane (when waterY > 2)
  game.waterY = lvl.waterY;
  if (lvl.waterY > 1) {
    const wGeo = lvl.vessel === 'vivarium'
      ? new THREE.PlaneGeometry(TANK_R * 1.98, TANK_R * 1.98, 12, 12)
      : new THREE.CircleGeometry(maxRadiusAtY(lvl.vessel, lvl.waterY) - 0.3, lvl.vessel === 'hex' ? 6 : 32);
    wGeo.rotateX(-Math.PI / 2);
    const wMat = new THREE.MeshPhysicalMaterial({
      color: lvl.waterColor,
      emissive: lvl.waterColor,
      emissiveIntensity: 0.22,
      roughness: 0.12,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const waterMesh = new THREE.Mesh(wGeo, wMat);
    waterMesh.position.y = lvl.waterY;
    worldGroup.add(waterMesh);
    game.waterMesh = waterMesh;
  }

  // 5. Volumetric Sunbeam Shafts descending from top glass
  const beamMat = new THREE.MeshBasicMaterial({
    color: lvl.sunColor || 0xfef9c3,
    transparent: true,
    opacity: 0.045,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  for (let b = 0; b < 3; b++) {
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 8.5, TANK_H, 12, 1, true), beamMat);
    beam.position.set((b - 1) * 7.5, TANK_H * 0.5, (b % 2 === 0 ? -4 : 5));
    beam.rotation.z = 0.12;
    worldGroup.add(beam);
  }

  // 6. Top Ceiling Escape Seal (Cork / Brass Vent / Skylight / Valve)
  const sealGroup = new THREE.Group();
  const capMat = new THREE.MeshStandardMaterial({
    color: 0xd97706, emissive: 0xf59e0b, emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.25,
  });
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.4, 2.2, 16), capMat);
  sealGroup.add(cap);
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.4, side: THREE.DoubleSide });
  const beacon = new THREE.Mesh(new THREE.RingGeometry(5.5, 6.8, 28), beaconMat);
  beacon.rotation.x = Math.PI / 2;
  beacon.position.y = -1.2;
  sealGroup.add(beacon);

  sealGroup.position.set(0, TANK_H - 0.8, 0);
  worldGroup.add(sealGroup);
  game.seal = { x: 0, y: TANK_H - 1.2, z: 0, hp: 100, maxHp: 100, mesh: sealGroup, capMat, beaconMat, hitFlash: 0 };
}

function addVentMesh(x, y, z) {
  const vMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 2.3, 1.4, 10),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x38bdf8, emissiveIntensity: 0.55, roughness: 0.4 })
  );
  vMesh.position.set(x, y, z);
  worldGroup.add(vMesh);
  game.vents.push({ x, y, z, r: 3.4 });
}

function addCustomStructureToWorld(it, lvl) {
  if (it.id === 's_ledge') {
    const plat = new THREE.Mesh(
      new THREE.CylinderGeometry(3.8, 3.0, 1.3, 10),
      new THREE.MeshStandardMaterial({ color: 0x2f6d4a, roughness: 0.8 })
    );
    plat.position.set(it.x, it.y, it.z);
    worldGroup.add(plat);
    game.platforms.push({ x: it.x, y: it.y, z: it.z, r: 3.8 });
  } else if (it.id === 's_shroom') {
    const grp = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 2.2, 8), new THREE.MeshStandardMaterial({ color: 0xd1fae5 }));
    const cap = new THREE.Mesh(new THREE.SphereGeometry(2.1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x22c55e, emissiveIntensity: 0.55 }));
    cap.position.y = 1.0;
    grp.add(stem, cap);
    grp.position.set(it.x, it.y, it.z);
    worldGroup.add(grp);
    game.platforms.push({ x: it.x, y: it.y + 1, z: it.z, r: 2.3 });
  } else if (it.id === 's_crystal') {
    const cr = new THREE.Mesh(
      new THREE.ConeGeometry(1.5, 4.8, 6),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.45, metalness: 0.4, roughness: 0.18 })
    );
    cr.position.set(it.x, it.y + 1.5, it.z);
    worldGroup.add(cr);
  } else if (it.id === 's_vent') {
    addVentMesh(it.x, Math.max(0.5, it.y * 0.15), it.z);
  } else if (it.id === 's_bloom') {
    const bl = new THREE.Mesh(
      sharedSphereGeo,
      new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 0.6 })
    );
    bl.scale.setScalar(1.35);
    bl.position.set(it.x, it.y, it.z);
    worldGroup.add(bl);
  }
}

/* ============================================================================
   TOASTS & 3D PARTICLE BURSTS
============================================================================ */
function showToast(msg, kind = 'info') {
  const box = document.getElementById('toastBox');
  const el = document.createElement('div');
  el.className = `toast toast-${kind}`;
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    el.style.opacity = '0';
    el.style.transform = 'translateY(-6px)';
    setTimeout(() => el.remove(), 320);
  }, 2600);
}

function burstParticles3D(x, y, z, hex, count = 10, speed = 8) {
  const mat = new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.9 });
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(sharedSphereGeo, mat);
    mesh.scale.setScalar(0.18 + Math.random() * 0.22);
    mesh.position.set(x, y, z);
    worldGroup.add(mesh);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const sp = (0.35 + Math.random() * 0.85) * speed;
    game.particles.push({
      mesh,
      vx: Math.sin(phi) * Math.cos(theta) * sp,
      vy: Math.cos(phi) * sp,
      vz: Math.sin(phi) * Math.sin(theta) * sp,
      life: 0.55 + Math.random() * 0.4,
      maxLife: 0.95,
    });
  }
}

/* ============================================================================
   INPUT CONTROLS (MOBILE MULTI-TOUCH JOYSTICK + UP/DOWN + DESKTOP 3D)
============================================================================ */
const keys = new Set();
const input = {
  joyId: null,
  joyOX: 0, joyOY: 0,
  joyX: 0, joyY: 0,
  joyDx: 0, joyDy: 0,
  orbitId: null,
  orbitLastX: 0, orbitLastY: 0,
  orbitStartX: 0, orbitStartY: 0,
  orbitDragged: false,
  upPressed: false,
  downPressed: false,
};

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'e', 'q', 'c', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'shift'].includes(k)) {
    keys.add(k);
    if (k === ' ' && game.mode === 'play') e.preventDefault();
  }
  if (k === 'f' || k === 'enter') {
    if (game.mode === 'play') triggerAbility();
  }
  if (k === 'p' || k === 'escape') {
    if (game.mode === 'play') togglePause(true);
    else if (game.mode === 'pause') togglePause(false);
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

renderer.domElement.addEventListener('wheel', (e) => {
  if (game.mode === 'play') {
    game.camDist = Math.max(8, Math.min(28, game.camDist + e.deltaY * 0.01));
  } else if (game.mode === 'builder') {
    game.builderDist = Math.max(30, Math.min(82, game.builderDist + e.deltaY * 0.025));
  }
}, { passive: true });

renderer.domElement.addEventListener('pointerdown', (e) => {
  sfx.init();
  if (game.mode === 'builder') {
    input.orbitId = e.pointerId;
    input.orbitLastX = e.clientX;
    input.orbitLastY = e.clientY;
    input.orbitStartX = e.clientX;
    input.orbitStartY = e.clientY;
    input.orbitDragged = false;
    return;
  }
  if (game.mode !== 'play') return;

  if (e.pointerType === 'touch') {
    // Left 58% of screen = Floating 3D horizontal movement joystick; Right side = 3D Camera Orbit!
    if (e.clientX < window.innerWidth * 0.58 && input.joyId === null) {
      input.joyId = e.pointerId;
      input.joyOX = e.clientX;
      input.joyOY = e.clientY;
      input.joyX = e.clientX;
      input.joyY = e.clientY;
      input.joyDx = 0;
      input.joyDy = 0;
    } else if (input.orbitId === null) {
      input.orbitId = e.pointerId;
      input.orbitLastX = e.clientX;
      input.orbitLastY = e.clientY;
      input.orbitDragged = false;
    }
  } else {
    // Desktop mouse: drag to orbit camera, quick click triggers Ability!
    input.orbitId = e.pointerId;
    input.orbitLastX = e.clientX;
    input.orbitLastY = e.clientY;
    input.orbitStartX = e.clientX;
    input.orbitStartY = e.clientY;
    input.orbitDragged = false;
  }
});

window.addEventListener('pointermove', (e) => {
  if (e.pointerId === input.joyId) {
    const dx = e.clientX - input.joyOX;
    const dy = e.clientY - input.joyOY;
    const maxR = 54;
    const dist = Math.hypot(dx, dy);
    if (dist > 4) {
      const cl = Math.min(dist, maxR);
      input.joyX = input.joyOX + (dx / dist) * cl;
      input.joyY = input.joyOY + (dy / dist) * cl;
      input.joyDx = (dx / dist) * (cl / maxR);
      input.joyDy = (dy / dist) * (cl / maxR);
    } else {
      input.joyDx = 0;
      input.joyDy = 0;
    }
  }
  if (e.pointerId === input.orbitId) {
    const dx = e.clientX - input.orbitLastX;
    const dy = e.clientY - input.orbitLastY;
    if (Math.hypot(e.clientX - input.orbitStartX, e.clientY - input.orbitStartY) > 7) {
      input.orbitDragged = true;
    }
    input.orbitLastX = e.clientX;
    input.orbitLastY = e.clientY;

    if (game.mode === 'play') {
      game.camYaw -= dx * 0.0068;
      game.camPitch = Math.max(-0.55, Math.min(0.85, game.camPitch + dy * 0.0055));
    } else if (game.mode === 'builder') {
      game.builderYaw -= dx * 0.0075;
      game.builderPitch = Math.max(0.05, Math.min(0.95, game.builderPitch + dy * 0.0055));
    }
  }
});

function releasePointer(e) {
  if (e.pointerId === input.joyId) {
    input.joyId = null;
    input.joyDx = 0;
    input.joyDy = 0;
  }
  if (e.pointerId === input.orbitId) {
    if (!input.orbitDragged) {
      if (game.mode === 'play' && e.pointerType !== 'touch') {
        triggerAbility();
      } else if (game.mode === 'builder' && !game.builder.watchMode) {
        placeSelectedBuilderItem();
      }
    }
    input.orbitId = null;
  }
}
window.addEventListener('pointerup', releasePointer);
window.addEventListener('pointercancel', releasePointer);

// Tactile UP / DOWN / ABILITY buttons (multi-touch friendly!)
function bindHoldBtn(id, prop) {
  const el = document.getElementById(id);
  el.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    sfx.init();
    input[prop] = true;
    el.classList.add('pressed');
  });
  const up = () => { input[prop] = false; el.classList.remove('pressed'); };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointerleave', up);
  el.addEventListener('pointercancel', up);
}
bindHoldBtn('upBtn', 'upPressed');
bindHoldBtn('downBtn', 'downPressed');

document.getElementById('abilityBtn').addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  sfx.init();
  if (game.mode === 'play') triggerAbility();
});

function drawJoystickOverlay() {
  jctx.clearRect(0, 0, joyCanvas.width, joyCanvas.height);
  if (input.joyId === null || game.mode !== 'play') return;
  jctx.save();
  jctx.strokeStyle = 'rgba(167, 243, 208, 0.45)';
  jctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
  jctx.lineWidth = 2;
  jctx.beginPath();
  jctx.arc(input.joyOX, input.joyOY, 52, 0, Math.PI * 2);
  jctx.fill();
  jctx.stroke();

  jctx.fillStyle = 'rgba(110, 231, 183, 0.78)';
  jctx.beginPath();
  jctx.arc(input.joyX, input.joyY, 21, 0, Math.PI * 2);
  jctx.fill();
  jctx.restore();
}

/* ============================================================================
   SPAWNING & STARTING A 3D TERRARIUM LEVEL
============================================================================ */
function startLevel(levelIndex, customLevelObj = null) {
  const lvl = customLevelObj || CAMPAIGN_LEVELS[levelIndex];
  game.level = lvl;
  game.isCustomRun = !!customLevelObj;
  game.mode = 'play';
  game.time = 0;
  game.runTime = 0;
  game.tidePhase = 0;
  game.eventTimer = 15;
  game.shake = 0;
  game.camYaw = 0;
  game.camPitch = 0.24;
  game.camDist = 11.5;
  game.creatures = [];
  game.foods = [];
  game.particles = [];
  game.hazards = [];
  game.announcedApex = false;
  game.lastZone = 'low';
  game.stats = { eaten: 0, predatorsEaten: 0, peakStage: 1, maxAlt: 0 };

  build3DTerrariumEnvironment(lvl, customLevelObj ? saveData.custom.items : null);

  // Spawn player at safe bottom substrate floor!
  game.player = {
    pos: new THREE.Vector3(0, 2.4, 6),
    vel: new THREE.Vector3(),
    yaw: Math.PI,
    pitch: 0,
    r: STAGE_RADII[1],
    stage: 1,
    xp: 0,
    hp: 100,
    maxHp: 100,
    speedBase: 10.5,
    vertSpeed: 8.6,
    bite: 1.0,
    armor: 0.0,
    regen: 1.0,
    stealth: 1.0,
    waterAff: 1.08,
    landAff: 1.0,
    heatResist: false,
    sealDmg: 1.0,
    name: lvl.starterName,
    hex: lvl.starterColor,
    lineage: [lvl.starterName],
    diet: { chloro: 0, swift: 0, toxin: 0, chitin: 0 },
    morph: { tail: 'cilia' },
    ability: { name: 'Burst', icon: '💨', type: 'dash', cd: 2.2, power: 1.25 },
    abCooldown: 0,
    dashTimer: 0,
    shieldTimer: 0,
    invulnTimer: 2.0,
    chompTimer: 0,
    phase: 0,
    mesh: null,
  };
  rebuildPlayerMesh();

  // Populate Stratified 3D Ecosystem!
  for (let i = 0; i < 66; i++) spawnFood3D(lvl);

  const counts = { 1: 12, 2: 9, 3: 6, 4: 3, 5: 1 };
  for (let tier = 1; tier <= 5; tier++) {
    const specs = lvl.species[tier];
    if (!specs || !specs.length) continue;
    for (let i = 0; i < counts[tier]; i++) {
      spawnCreature3D(lvl, tier, specs[i % specs.length]);
    }
  }

  hideAllOverlays();
  document.getElementById('hud').classList.remove('hidden');
  updateHud();
  showToast(`Entered ${lvl.name} — Grow low, ascend higher, break the top lid!`, 'info');
}

function rebuildPlayerMesh() {
  if (game.player.mesh) worldGroup.remove(game.player.mesh);
  game.player.mesh = buildOrganismMesh(game.player, true);
  game.player.mesh.position.copy(game.player.pos);
  worldGroup.add(game.player.mesh);
}

function spawnFood3D(lvl, nearPos = null, forcedEss = null) {
  const list = lvl.species[0];
  let spec = list[Math.floor(Math.random() * list.length)];
  if (forcedEss) {
    spec = list.find(s => s.ess === forcedEss) || { name: 'Essence', ess: forcedEss, hex: ESSENCES[forcedEss].hex, r: 0.44 };
  }
  let x, y, z;
  if (nearPos) {
    x = nearPos.x + (Math.random() - 0.5) * 5;
    y = nearPos.y + (Math.random() - 0.5) * 4;
    z = nearPos.z + (Math.random() - 0.5) * 5;
  } else {
    // Rich food distribution across low (safe), mid (2x XP), and high (3x XP)!
    const roll = Math.random();
    y = roll < 0.5 ? (1.8 + Math.random() * 13) : (roll < 0.82 ? (15 + Math.random() * 16) : (31 + Math.random() * 12));
    const lim = maxRadiusAtY(lvl.vessel, y) - 2.4;
    const ang = Math.random() * Math.PI * 2;
    const rad = Math.sqrt(Math.random()) * lim;
    x = Math.cos(ang) * rad;
    z = Math.sin(ang) * rad;
  }
  const pos = new THREE.Vector3(x, y, z);
  clamp3DToVessel(lvl.vessel, pos, 0.8);

  const zoneMult = pos.y > 31 ? 2.2 : (pos.y > 15 ? 1.5 : 1.0);
  const r = (spec.r || 0.44) * (zoneMult > 1.8 ? 1.25 : 1.0);
  const mesh = new THREE.Mesh(
    sharedSphereGeo,
    new THREE.MeshStandardMaterial({ color: spec.hex, emissive: spec.hex, emissiveIntensity: 0.65, roughness: 0.2 })
  );
  mesh.scale.setScalar(r);
  mesh.position.copy(pos);
  worldGroup.add(mesh);

  game.foods.push({
    pos,
    vel: new THREE.Vector3((Math.random() - 0.5) * 1.1, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 1.1),
    r,
    ess: spec.ess,
    hex: spec.hex,
    xp: Math.round((9 + Math.random() * 4) * zoneMult),
    phase: Math.random() * Math.PI * 2,
    mesh,
  });
}

function spawnCreature3D(lvl, tier, spec) {
  const yMin = spec.yMin !== undefined ? spec.yMin : Math.max(2, (tier - 1) * 8);
  const yMax = spec.yMax !== undefined ? spec.yMax : Math.min(TANK_H - 3, tier * 9 + 6);
  let pos = new THREE.Vector3();
  for (let attempt = 0; attempt < 24; attempt++) {
    const y = yMin + Math.random() * Math.max(2, yMax - yMin);
    const lim = maxRadiusAtY(lvl.vessel, y) - spec.r - 2;
    const ang = Math.random() * Math.PI * 2;
    const rad = (tier === 5 ? 0.35 : Math.sqrt(Math.random())) * lim;
    pos.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
    if (!game.player || pos.distanceTo(game.player.pos) > (tier >= 2 ? 12 : 6)) break;
  }
  clamp3DToVessel(lvl.vessel, pos, spec.r);

  const cr = {
    pos,
    vel: new THREE.Vector3(),
    yaw: Math.random() * Math.PI * 2,
    tier,
    name: spec.name,
    ess: spec.ess,
    hex: spec.hex,
    r: spec.r,
    baseSpeed: spec.speed || (5.5 + tier * 1.1),
    yMin,
    yMax,
    habitat: spec.habitat || 'both',
    hp: tier * 36,
    maxHp: tier * 36,
    morph: {
      tail: spec.tail || null,
      fins: !!spec.fins,
      legs: spec.legs || 0,
      shell: !!spec.shell,
      plates: spec.plates || (spec.shell ? 4 : 0),
      mandibles: !!spec.mandibles,
      spikes: !!spec.spikes,
      fronds: !!spec.fronds,
      horn: !!spec.horn,
      wings: !!spec.wings,
      crown: !!spec.crown,
      segments: spec.segments || 0,
      glow: spec.glow || null,
    },
    aiTimer: Math.random() * 2,
    wanderDir: new THREE.Vector3(Math.random() - 0.5, (Math.random() - 0.5) * 0.4, Math.random() - 0.5).normalize(),
    poisonTimer: 0,
    stunTimer: 0,
    chompTimer: 0,
    phase: Math.random() * Math.PI * 2,
    mesh: null,
  };
  cr.mesh = buildOrganismMesh(cr, false);
  cr.mesh.position.copy(cr.pos);
  worldGroup.add(cr.mesh);
  game.creatures.push(cr);
}

/* ============================================================================
   PLAYER ABILITY & DIET-DRIVEN EVOLUTION
============================================================================ */
function triggerAbility() {
  const p = game.player;
  if (!p || p.abCooldown > 0) return;

  const ab = p.ability;
  p.abCooldown = ab.cd;
  sfx.dash();

  const fwd = new THREE.Vector3(Math.sin(p.yaw), Math.sin(p.pitch) * 0.7, Math.cos(p.yaw)).normalize();

  if (ab.type === 'dash' || ab.type === 'ram') {
    p.dashTimer = ab.type === 'ram' ? 0.44 : 0.32;
    const boost = (ab.type === 'ram' ? 24 : 19) * ab.power * 0.75;
    p.vel.copy(fwd).multiplyScalar(boost);
    if (input.upPressed || keys.has(' ') || keys.has('e')) p.vel.y = Math.max(p.vel.y, boost * 0.75);
    burstParticles3D(p.pos.x, p.pos.y, p.pos.z, ab.type === 'ram' ? 0xfbbf24 : 0x38bdf8, 14, 10);
  } else if (ab.type === 'heal') {
    p.hp = Math.min(p.maxHp, p.hp + ab.power);
    burstParticles3D(p.pos.x, p.pos.y, p.pos.z, 0x4ade80, 16, 8);
    showToast(`🌿 +${Math.round(ab.power)} Vitality restored!`, 'prey');
    for (const c of game.creatures) {
      if (c.pos.distanceTo(p.pos) < p.r + 9) {
        const push = c.pos.clone().sub(p.pos).normalize();
        c.vel.addScaledVector(push, 14);
        c.stunTimer = Math.max(c.stunTimer, 0.8);
      }
    }
  } else if (ab.type === 'venom') {
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.34, depthWrite: false });
    const cloud = new THREE.Mesh(sharedSphereGeo, cloudMat);
    const rad = p.r * 2.3 + 2.0;
    cloud.scale.setScalar(rad);
    cloud.position.copy(p.pos);
    worldGroup.add(cloud);
    game.hazards.push({ pos: p.pos.clone(), r: rad, life: 3.6, maxLife: 3.6, power: ab.power, mesh: cloud });
    p.dashTimer = 0.22;
    p.vel.addScaledVector(fwd, 14);
    burstParticles3D(p.pos.x, p.pos.y, p.pos.z, 0xfb7185, 14, 9);
  } else if (ab.type === 'shield') {
    p.shieldTimer = ab.power;
    p.dashTimer = 0.22;
    p.vel.addScaledVector(fwd, 13);
    burstParticles3D(p.pos.x, p.pos.y, p.pos.z, 0xfbbf24, 14, 9);
    showToast('🛡 Armored Shell active!', 'gold');
  }
}

function getSortedDiet(diet) {
  return ESSENCE_KEYS.slice().sort((a, b) => (diet[b] || 0) - (diet[a] || 0));
}

function openEvolutionModal(nextStage) {
  game.mode = 'evo';
  sfx.evolve();
  const p = game.player;
  const pool = EVOLUTIONS[nextStage];
  const ranked = getSortedDiet(p.diet);
  const dominant = ranked[0];
  const secondary = ranked[1];

  const picks = [];
  const domEvo = pool.find(e => e.essence === dominant);
  if (domEvo) picks.push({ evo: domEvo, tag: '★ DIET MATCH', isMatch: true });
  const secEvo = pool.find(e => e.essence === secondary && !picks.some(k => k.evo.id === e.id));
  if (secEvo) picks.push({ evo: secEvo, tag: 'SECONDARY DNA', isMatch: false });
  const rest = pool.filter(e => !picks.some(k => k.evo.id === e.id));
  if (rest.length) picks.push({ evo: rest[Math.floor(Math.random() * rest.length)], tag: 'WILD MUTATION', isMatch: false });

  document.getElementById('evoTitle').textContent = nextStage === 5
    ? 'FINAL APEX EVOLUTION (Stage 5)'
    : `Evolve to Stage ${nextStage}`;
  document.getElementById('evoSubtitle').textContent = nextStage === 5
    ? 'Ascend to the crown and shatter the Escape Lid!'
    : 'Your diet unlocked specialized 3D body & vertical adaptations.';

  const essInfo = ESSENCES[dominant];
  const domBadge = document.getElementById('evoDominantBadge');
  domBadge.textContent = `Dominant Diet: ${essInfo.icon} ${essInfo.name}`;
  domBadge.style.color = essInfo.color;
  domBadge.style.borderColor = essInfo.color + '88';

  const container = document.getElementById('evoChoices');
  container.innerHTML = '';

  picks.forEach(({ evo, tag, isMatch }) => {
    const eMeta = ESSENCES[evo.essence];
    const card = document.createElement('button');
    card.className = 'evo-choice' + (isMatch ? ' diet-match' : '');
    card.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
        <span class="badge" style="background:${eMeta.color}22; color:${eMeta.color}; border:1px solid ${eMeta.color}55;">
          ${eMeta.icon} ${eMeta.name}
        </span>
        <span style="font-size:11px; font-weight:800; color:${isMatch ? '#fde68a' : '#8cb8ab'};">${tag}</span>
      </div>
      <div style="font-size:17px; font-weight:800; color:#ecfdf5;">${evo.name}</div>
      <div style="font-size:12px; color:#b5dbd0; line-height:1.4; flex:1;">${evo.desc}</div>
      <div style="padding:7px 9px; border-radius:10px; background:rgba(0,0,0,0.28); border:1px solid rgba(255,255,255,0.08); font-size:12px;">
        <div style="color:#a7f3d0; font-weight:700;">Ability: ${evo.ability.icon} ${evo.ability.name}</div>
        ${isMatch ? '<div style="color:#fde68a; font-size:11px; margin-top:2px;">+15% Diet Synergy Bonus</div>' : ''}
      </div>
    `;
    card.addEventListener('click', () => applyEvolution(nextStage, evo, isMatch));
    container.appendChild(card);
  });

  document.getElementById('evoOverlay').classList.remove('hidden');
}

function applyEvolution(nextStage, evo, isMatch) {
  const p = game.player;
  const bonus = isMatch ? 1.15 : 1.0;

  p.stage = nextStage;
  p.r = STAGE_RADII[nextStage];
  p.name = evo.name;
  p.hex = ESSENCES[evo.essence].hex;
  p.lineage.push(evo.name);
  game.stats.peakStage = Math.max(game.stats.peakStage, nextStage);
  p.morph = Object.assign({}, p.morph, evo.morph);

  const st = evo.stats;
  if (st.hp) p.maxHp += Math.round(st.hp * bonus);
  p.hp = p.maxHp;
  if (st.speed) p.speedBase *= (1 + (st.speed - 1) * 0.55);
  if (st.vertSpeed) p.vertSpeed *= (1 + (st.vertSpeed - 1) * 0.55);
  if (st.bite) p.bite *= (1 + (st.bite - 1) * 0.6 * bonus);
  if (st.armor) p.armor = Math.min(0.68, Math.max(p.armor, st.armor));
  if (st.regen) p.regen += st.regen * 0.55;
  if (st.stealth) p.stealth = Math.min(p.stealth, st.stealth);
  if (st.waterAff) p.waterAff = Math.max(p.waterAff, st.waterAff);
  if (st.landAff) p.landAff = Math.max(p.landAff, st.landAff);
  if (st.heatResist) p.heatResist = true;
  if (st.sealDmg) p.sealDmg = Math.max(p.sealDmg, st.sealDmg * bonus);

  p.ability = Object.assign({}, evo.ability);
  p.abCooldown = 0;
  p.invulnTimer = 2.0;

  rebuildPlayerMesh();
  game.camDist = 10.5 + nextStage * 2.2;

  document.getElementById('evoOverlay').classList.add('hidden');
  game.mode = 'play';
  burstParticles3D(p.pos.x, p.pos.y, p.pos.z, p.hex, 24, 12);
  updateHud();

  if (nextStage === 2) {
    showToast('▲ GROWTH SHIFT: Bottom micro-fauna are now PREY! Push into Mid-Layer!', 'prey');
  } else if (nextStage === 3) {
    showToast('▲ GROWTH SHIFT: Mid-layer hunters flee from you now!', 'prey');
    if (!game.announcedApex) {
      game.announcedApex = true;
      const apex = game.creatures.find(c => c.tier === 5);
      if (apex) {
        sfx.apexAlert();
        setTimeout(() => showToast(`⚠ CROWN ALERT: ${apex.name} above now hunts you!`, 'danger'), 1200);
      }
    }
  } else if (nextStage === 4) {
    showToast('▲ GROWTH SHIFT: Upper predators are now PREY! Climb toward the lid!', 'prey');
  } else if (nextStage === 5) {
    showToast(`💥 APEX BREAKOUT! Ascend to the top & smash the ${game.level.escapeName}!`, 'gold');
  }
}

/* ============================================================================
   FOOD CHAIN RULES & 3D SIMULATION LOOP
============================================================================ */
function isPlayerPreyOf(c, p) {
  if (p.stage === 1 && c.tier >= 4) return false;
  if (p.stage <= 2 && c.tier >= 5) return false;
  if (c.poisonTimer > 0 && c.tier <= p.stage + 1) return false;
  return c.tier > p.stage;
}

function canPlayerEat(p, c) {
  if (c.tier < p.stage) return true;
  if (c.tier === p.stage && (p.bite >= 1.25 || p.dashTimer > 0 || c.poisonTimer > 0 || c.hp <= c.maxHp * 0.5)) return true;
  if (c.tier === p.stage + 1 && c.poisonTimer > 0 && p.bite >= 1.35) return true;
  if (p.stage === 5 && c.tier === 5 && (p.bite >= 1.45 || c.hp < c.maxHp * 0.6)) return true;
  return false;
}

function updatePlay3D(dt) {
  const p = game.player;
  const lvl = game.level;
  game.time += dt;
  game.runTime += dt;
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 2.5);

  // Live 3D Tide on Hybrid Paludarium
  if (lvl.hasTide && game.waterMesh) {
    game.tidePhase += dt * 0.35;
    game.waterY = lvl.waterY + Math.sin(game.tidePhase) * 4.5;
    game.waterMesh.position.y = game.waterY;
  }

  // Periodic Keeper Pellet Drop from top lid
  game.eventTimer -= dt;
  if (game.eventTimer <= 0) {
    game.eventTimer = 17 + Math.random() * 9;
    const dropPos = new THREE.Vector3((Math.random() - 0.5) * 14, TANK_H - 6, (Math.random() - 0.5) * 14);
    for (let i = 0; i < 8; i++) spawnFood3D(lvl, dropPos);
    showToast('🫧 Nutrients drifting down from the top lid!', 'gold');
  }

  if (p.abCooldown > 0) p.abCooldown = Math.max(0, p.abCooldown - dt);
  if (p.dashTimer > 0) p.dashTimer = Math.max(0, p.dashTimer - dt);
  if (p.shieldTimer > 0) p.shieldTimer = Math.max(0, p.shieldTimer - dt);
  if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  if (p.chompTimer > 0) p.chompTimer = Math.max(0, p.chompTimer - dt);

  // Compute Horizontal Input (relative to camera yaw!) + Vertical Input (UP / DOWN)
  let inX = 0, inZ = 0, inY = 0;
  if (keys.has('w') || keys.has('arrowup')) inZ -= 1;
  if (keys.has('s') || keys.has('arrowdown')) inZ += 1;
  if (keys.has('a') || keys.has('arrowleft')) inX -= 1;
  if (keys.has('d') || keys.has('arrowright')) inX += 1;

  if (inX === 0 && inZ === 0 && (Math.abs(input.joyDx) > 0.04 || Math.abs(input.joyDy) > 0.04)) {
    inX = input.joyDx;
    inZ = input.joyDy;
  }

  if (keys.has(' ') || keys.has('e') || input.upPressed) inY += 1;
  if (keys.has('shift') || keys.has('q') || keys.has('c') || input.downPressed) inY -= 1;

  const sinY = Math.sin(game.camYaw);
  const cosY = Math.cos(game.camYaw);
  // Forward in camera view is (-sinY, -cosY), Right is (cosY, -sinY)
  const moveX = inX * cosY + inZ * sinY;
  const moveZ = -inX * sinY + inZ * cosY;

  const inWater = p.pos.y <= game.waterY;
  const habMult = inWater ? p.waterAff : p.landAff;
  const hSpeed = p.speedBase * habMult * (p.dashTimer > 0 ? 1.6 : 1.0);
  const vSpeed = p.vertSpeed * habMult * (p.dashTimer > 0 ? 1.45 : 1.0);

  const accel = p.dashTimer > 0 ? 4.2 : 8.5;
  p.vel.x += (moveX * hSpeed - p.vel.x) * Math.min(1, accel * dt);
  p.vel.z += (moveZ * hSpeed - p.vel.z) * Math.min(1, accel * dt);
  p.vel.y += (inY * vSpeed - p.vel.y) * Math.min(1, accel * dt);

  // Hydrothermal / Bubble Vent Updrafts!
  for (const v of game.vents) {
    const hd = Math.hypot(p.pos.x - v.x, p.pos.z - v.z);
    if (hd < v.r && p.pos.y < TANK_H - 4) {
      p.vel.y += 18 * dt;
      if (Math.random() < 0.3) burstParticles3D(v.x + (Math.random() - 0.5) * 2, p.pos.y, v.z + (Math.random() - 0.5) * 2, 0xbae6fd, 1, 5);
    }
  }

  // Desert upper dome sun-heat challenge!
  if (lvl.hasHeat && p.pos.y > 27 && !p.heatResist && p.shieldTimer <= 0) {
    p.hp -= 5.2 * dt;
  } else {
    let regenRate = p.regen;
    if (p.pos.y > 24 && p.morph.fronds) regenRate *= 2.0; // Sunlight boosts Flora!
    p.hp = Math.min(p.maxHp, p.hp + regenRate * dt);
  }

  p.pos.addScaledVector(p.vel, dt);
  clamp3DToVessel(lvl.vessel, p.pos, p.r);
  game.stats.maxAlt = Math.max(game.stats.maxAlt, Math.round((p.pos.y / TANK_H) * 100));

  // Altitude zone shift alerts!
  const curZone = p.pos.y > 31 ? 'high' : (p.pos.y > 15 ? 'mid' : 'low');
  if (curZone !== game.lastZone) {
    game.lastZone = curZone;
    if (curZone === 'mid' && p.stage <= 2) showToast('🟡 Entered Mid-Canopy Strata (2× XP · Tougher Hunters!)', 'gold');
    if (curZone === 'high' && p.stage <= 3) showToast('🔴 Entered Upper Crown (3× XP · Apex Predator Territory!)', 'danger');
  }

  // Smooth 3D organism orientation toward velocity
  const horizSp = Math.hypot(p.vel.x, p.vel.z);
  if (horizSp > 0.6) {
    const targetYaw = Math.atan2(p.vel.x, p.vel.z);
    let diff = targetYaw - p.yaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    p.yaw += diff * Math.min(1, 10 * dt);
  }
  const targetPitch = Math.max(-0.55, Math.min(0.55, -p.vel.y * 0.045));
  p.pitch += (targetPitch - p.pitch) * Math.min(1, 8 * dt);

  p.mesh.position.copy(p.pos);
  p.mesh.rotation.set(p.pitch, p.yaw, 0, 'YXZ');
  p.mesh.visible = !(p.invulnTimer > 0 && Math.floor(game.time * 16) % 2 === 0);
  animateOrganismMesh(p, dt);

  // Escape Seal Interaction at Top Ceiling!
  const distSeal = Math.hypot(p.pos.x - game.seal.x, p.pos.y - game.seal.y, p.pos.z - game.seal.z);
  if (game.seal.hitFlash > 0) game.seal.hitFlash = Math.max(0, game.seal.hitFlash - dt * 5);
  const canBreach = p.stage >= 5 || (p.stage === 4 && (p.sealDmg >= 1.5 || p.dashTimer > 0));
  if (game.seal.capMat) {
    game.seal.capMat.color.setHex(game.seal.hitFlash > 0 ? 0xffffff : (canBreach ? 0x10b981 : 0xd97706));
    game.seal.beaconMat.color.setHex(canBreach ? 0x34d399 : 0xfde047);
    game.seal.mesh.rotation.y += dt * (canBreach ? 1.4 : 0.4);
  }

  if (distSeal < p.r + 5.8) {
    if (canBreach) {
      const rate = p.dashTimer > 0 ? 58 : 24;
      game.seal.hp = Math.max(0, game.seal.hp - rate * p.sealDmg * dt);
      game.seal.hitFlash = 1;
      if (Math.random() < 0.3) {
        sfx.crack();
        game.shake = Math.max(game.shake, 0.55);
        burstParticles3D(game.seal.x, game.seal.y - 1, game.seal.z, 0xfef08a, 5, 11);
      }
      if (game.seal.hp <= 0) {
        handleVictory();
        return;
      }
    } else if (Math.random() < 0.03) {
      showToast('🔒 Too small to break the lid! Evolve to Stage 5 (or Stage 4 Horn/Acid)', 'gold');
    }
  }

  // Eat 3D Foods
  for (let i = game.foods.length - 1; i >= 0; i--) {
    const f = game.foods[i];
    f.phase += dt * 3;
    f.pos.addScaledVector(f.vel, dt);
    f.pos.y += Math.sin(f.phase) * 0.28 * dt;
    clamp3DToVessel(lvl.vessel, f.pos, f.r);
    f.mesh.position.copy(f.pos);

    const d = p.pos.distanceTo(f.pos);
    if (d < p.r + f.r + 2.2) {
      f.pos.lerp(p.pos, Math.min(1, 8 * dt));
      f.mesh.position.copy(f.pos);
    }
    if (d < p.r + f.r + 0.35) {
      p.diet[f.ess] = (p.diet[f.ess] || 0) + 1;
      p.xp += f.xp;
      p.hp = Math.min(p.maxHp, p.hp + 4);
      p.chompTimer = 0.18;
      game.stats.eaten++;
      sfx.eat(0);
      burstParticles3D(f.pos.x, f.pos.y, f.pos.z, f.hex, 5, 6);
      worldGroup.remove(f.mesh);
      game.foods.splice(i, 1);
    }
  }
  while (game.foods.length < 56) spawnFood3D(lvl);

  // Update 3D Venom Hazards
  for (let i = game.hazards.length - 1; i >= 0; i--) {
    const h = game.hazards[i];
    h.life -= dt;
    h.mesh.material.opacity = Math.max(0, (h.life / h.maxLife) * 0.34);
    if (h.life <= 0) {
      worldGroup.remove(h.mesh);
      game.hazards.splice(i, 1);
      continue;
    }
    for (const c of game.creatures) {
      if (c.pos.distanceTo(h.pos) < h.r + c.r) {
        c.poisonTimer = 3.2;
        c.hp -= 16 * h.power * dt;
      }
    }
  }

  // Update 3D Stratified AI Creatures!
  for (let i = game.creatures.length - 1; i >= 0; i--) {
    const c = game.creatures[i];
    if (c.poisonTimer > 0) c.poisonTimer = Math.max(0, c.poisonTimer - dt);
    if (c.stunTimer > 0) c.stunTimer = Math.max(0, c.stunTimer - dt);
    if (c.chompTimer > 0) c.chompTimer = Math.max(0, c.chompTimer - dt);

    const dPlayer = p.pos.distanceTo(c.pos);
    const aggroRange = (13.5 + c.tier * 2.8) * p.stealth;
    const fleeRange = 13 + p.r * 2;

    const edible = canPlayerEat(p, c) && !isPlayerPreyOf(c, p);
    const huntsPlayer = isPlayerPreyOf(c, p);

    // Update Risk Ring Color Live!
    const ring = c.mesh.userData.anim?.ring;
    if (ring) {
      ring.material.color.setHex(edible ? 0x4ade80 : (huntsPlayer ? 0xfb7185 : 0xfbbf24));
      ring.material.opacity = (edible || huntsPlayer) ? 0.78 : 0.35;
    }

    const desired = new THREE.Vector3();
    let urgency = 0.6;

    if (c.stunTimer > 0) {
      urgency = 0.1;
    } else if (edible && dPlayer < fleeRange) {
      desired.copy(c.pos).sub(p.pos).normalize();
      urgency = 1.1;
    } else if (huntsPlayer && dPlayer < aggroRange) {
      desired.copy(p.pos).sub(c.pos).normalize();
      urgency = c.tier === 5 ? 1.15 : 1.02;
    } else {
      c.aiTimer -= dt;
      if (c.aiTimer <= 0) {
        c.aiTimer = 1.0 + Math.random() * 1.5;
        c.wanderDir.set(Math.random() - 0.5, (Math.random() - 0.5) * 0.45, Math.random() - 0.5).normalize();
      }
      desired.copy(c.wanderDir);
      // Keep creatures gently biased toward their natural vertical stratum (low/mid/high)!
      if (c.pos.y < c.yMin) desired.y = Math.abs(desired.y) + 0.55;
      if (c.pos.y > c.yMax) desired.y = -Math.abs(desired.y) - 0.55;
      desired.normalize();
    }

    const poisonSlow = c.poisonTimer > 0 ? 0.55 : 1.0;
    const sp = c.baseSpeed * urgency * poisonSlow;
    c.vel.lerp(desired.multiplyScalar(sp), Math.min(1, 4.5 * dt));
    c.pos.addScaledVector(c.vel, dt);
    clamp3DToVessel(lvl.vessel, c.pos, c.r);

    // Bounce wander inward near walls
    if (Math.hypot(c.pos.x, c.pos.z) > maxRadiusAtY(lvl.vessel, c.pos.y) - c.r - 2.2) {
      c.wanderDir.x = -c.pos.x;
      c.wanderDir.z = -c.pos.z;
      c.wanderDir.normalize();
    }

    if (Math.hypot(c.vel.x, c.vel.z) > 0.35) {
      const targetYaw = Math.atan2(c.vel.x, c.vel.z);
      let diff = targetYaw - c.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      c.yaw += diff * Math.min(1, 6 * dt);
    }

    c.mesh.position.copy(c.pos);
    c.mesh.rotation.set(Math.max(-0.4, Math.min(0.4, -c.vel.y * 0.04)), c.yaw, 0, 'YXZ');
    animateOrganismMesh(c, dt);

    // Player vs Creature 3D Collision
    if (p.pos.distanceTo(c.pos) < p.r + c.r - 0.25) {
      if (canPlayerEat(p, c)) {
        const xpGain = 22 + c.tier * 24;
        p.diet[c.ess] = (p.diet[c.ess] || 0) + (1 + c.tier);
        p.xp += xpGain;
        p.hp = Math.min(p.maxHp, p.hp + 12 + c.tier * 5);
        p.chompTimer = 0.22;
        game.stats.eaten++;
        if (c.tier >= 2) game.stats.predatorsEaten++;
        sfx.eat(c.tier);
        burstParticles3D(c.pos.x, c.pos.y, c.pos.z, c.hex, 14, 10);
        if (c.tier === 5) showToast(`👑 YOU DEVOURED THE CROWN ${c.name.toUpperCase()}!`, 'gold');
        worldGroup.remove(c.mesh);
        game.creatures.splice(i, 1);
        continue;
      } else if (isPlayerPreyOf(c, p)) {
        if (p.invulnTimer <= 0) {
          const rawDmg = 18 + c.tier * 9;
          const mult = p.shieldTimer > 0 ? 0.2 : (1 - p.armor);
          const dmg = Math.max(4, Math.round(rawDmg * mult));
          p.hp -= dmg;
          p.invulnTimer = 0.9;
          c.chompTimer = 0.22;
          game.shake = 0.8;
          sfx.hit();
          const knock = p.pos.clone().sub(c.pos).normalize();
          p.vel.copy(knock).multiplyScalar(16);
          if (p.shieldTimer > 0) {
            c.stunTimer = 1.2;
            c.vel.copy(knock).multiplyScalar(-12);
          }
          burstParticles3D(p.pos.x, p.pos.y, p.pos.z, 0xfb7185, 10, 9);
        }
      } else {
        // Equal rival skirmish
        const push = c.pos.clone().sub(p.pos).normalize();
        c.vel.addScaledVector(push, 10);
        c.hp -= 22 * p.bite;
        if (c.hp <= 0) {
          p.xp += 36;
          p.diet[c.ess] = (p.diet[c.ess] || 0) + 2;
          sfx.eat(c.tier);
          burstParticles3D(c.pos.x, c.pos.y, c.pos.z, c.hex, 12, 9);
          worldGroup.remove(c.mesh);
          game.creatures.splice(i, 1);
          continue;
        }
      }
    }
  }

  // Keep ecosystem populated across strata
  if (game.creatures.length < 23 && Math.random() < dt * 0.9) {
    const tPool = [1, 1, 1, 2, 2, 3, 4];
    const t = tPool[Math.floor(Math.random() * tPool.length)];
    const specs = lvl.species[t];
    if (specs && specs.length) spawnCreature3D(lvl, t, specs[Math.floor(Math.random() * specs.length)]);
  }

  updateParticles3D(dt);

  // Evolution Check
  if (p.stage < 5 && p.xp >= STAGE_XP[p.stage]) {
    openEvolutionModal(p.stage + 1);
    return;
  }

  if (p.hp <= 0) {
    handleDefeat();
    return;
  }

  // Smooth Third-Person Orbital 3D Camera
  const dist = game.camDist;
  const cx = p.pos.x + Math.sin(game.camYaw) * Math.cos(game.camPitch) * dist;
  const cy = p.pos.y + Math.sin(game.camPitch) * dist + 1.4;
  const cz = p.pos.z + Math.cos(game.camYaw) * Math.cos(game.camPitch) * dist;
  const sh = game.shake > 0 ? (Math.random() - 0.5) * game.shake : 0;

  camera.position.lerp(new THREE.Vector3(cx + sh, Math.max(1.2, cy + sh), cz), Math.min(1, 7 * dt));
  camera.lookAt(p.pos.x, p.pos.y + 0.5, p.pos.z);

  updateHud();
}

function updateParticles3D(dt) {
  for (let i = game.particles.length - 1; i >= 0; i--) {
    const pt = game.particles[i];
    pt.mesh.position.x += pt.vx * dt;
    pt.mesh.position.y += pt.vy * dt;
    pt.mesh.position.z += pt.vz * dt;
    pt.vx *= 0.94; pt.vy *= 0.94; pt.vz *= 0.94;
    pt.life -= dt;
    pt.mesh.scale.setScalar(Math.max(0.01, (pt.life / pt.maxLife) * 0.32));
    if (pt.life <= 0) {
      worldGroup.remove(pt.mesh);
      game.particles.splice(i, 1);
    }
  }
}

/* ============================================================================
   VICTORY & DEFEAT
============================================================================ */
function handleVictory() {
  game.mode = 'result';
  sfx.escape();
  burstParticles3D(game.seal.x, game.seal.y, game.seal.z, 0xa7f3d0, 34, 18);
  burstParticles3D(game.seal.x, game.seal.y, game.seal.z, 0xfde68a, 24, 15);

  const lvl = game.level;
  const totalEP = (lvl.rewardEP || 150) + Math.max(0, Math.round(60 - game.runTime * 0.22)) + game.stats.predatorsEaten * 8;
  saveData.ep += totalEP;
  if (!game.isCustomRun && !saveData.cleared.includes(lvl.id)) saveData.cleared.push(lvl.id);
  persistSave();

  showResultModal({
    won: true,
    epEarned: totalEP,
    title: `Escaped ${lvl.name}!`,
    sub: `You ascended the terrarium, shattered the ${lvl.escapeName}, and earned +${totalEP} EP!`,
  });
}

function handleDefeat() {
  game.mode = 'result';
  sfx.hit();
  const ep = 15 + game.stats.peakStage * 12 + Math.min(40, game.stats.eaten);
  saveData.ep += ep;
  persistSave();

  showResultModal({
    won: false,
    epEarned: ep,
    title: 'Consumed in the Glass',
    sub: `Reached Stage ${game.player.stage} (${game.player.name}) & ${game.stats.maxAlt}% height. Earned +${ep} EP.`,
  });
}

function showResultModal({ won, epEarned, title, sub }) {
  document.getElementById('hud').classList.add('hidden');
  const tag = document.getElementById('resultTag');
  tag.textContent = won ? '✦ TERRARIUM ESCAPED' : '☠ PREDATOR VICTORY';
  tag.style.color = won ? '#6ee7b7' : '#fda4af';
  tag.style.borderColor = won ? 'rgba(52,211,153,0.45)' : 'rgba(251,113,133,0.45)';
  tag.style.background = won ? 'rgba(16,185,129,0.2)' : 'rgba(190,18,60,0.25)';

  document.getElementById('resultTitle').textContent = title;
  document.getElementById('resultSub').textContent = sub;
  document.getElementById('resultLineage').textContent = 'Lineage: ' + game.player.lineage.join(' → ');

  document.getElementById('resultStatsGrid').innerHTML = `
    <div class="glass" style="padding:10px; border-radius:12px;">
      <div style="font-size:11px; color:#86d9be;">Eco-Points</div>
      <div style="font-size:18px; font-weight:800; color:#fde68a;">+${epEarned} EP</div>
    </div>
    <div class="glass" style="padding:10px; border-radius:12px;">
      <div style="font-size:11px; color:#86d9be;">Peak Height</div>
      <div style="font-size:18px; font-weight:800; color:#ecfdf5;">${game.stats.maxAlt}%</div>
    </div>
    <div class="glass" style="padding:10px; border-radius:12px;">
      <div style="font-size:11px; color:#86d9be;">Time</div>
      <div style="font-size:18px; font-weight:800; color:#7dd3fc;">${Math.floor(game.runTime)}s</div>
    </div>
  `;

  const nextBtn = document.getElementById('resultNextBtn');
  const hasNext = won && !game.isCustomRun && game.level.id + 1 < CAMPAIGN_LEVELS.length;
  nextBtn.classList.toggle('hidden', !hasNext);
  if (hasNext) {
    nextBtn.textContent = `Next: ${CAMPAIGN_LEVELS[game.level.id + 1].name} →`;
    nextBtn.onclick = () => startLevel(game.level.id + 1);
  }
  document.getElementById('resultOverlay').classList.remove('hidden');
}

/* ============================================================================
   HUD UPDATES
============================================================================ */
function updateHud() {
  const p = game.player;
  if (!p) return;

  document.getElementById('hudSpecies').textContent = p.name;
  document.getElementById('hudStage').textContent = `Stage ${p.stage} / 5 · ${game.level.name}`;

  const hpPct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
  document.getElementById('hudHpBar').style.width = hpPct + '%';
  document.getElementById('hudHpText').textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;

  let xpPct = 100;
  if (p.stage < 5) {
    xpPct = Math.max(0, Math.min(100, ((p.xp - STAGE_XP[p.stage - 1]) / (STAGE_XP[p.stage] - STAGE_XP[p.stage - 1])) * 100));
  }
  document.getElementById('hudXpBar').style.width = xpPct + '%';
  document.getElementById('hudXpText').textContent = p.stage === 5 ? 'APEX!' : `${Math.floor(xpPct)}%`;

  const sealBadge = document.getElementById('hudSealBadge');
  sealBadge.textContent = `${p.stage >= 5 ? '💥' : '🔒'} Lid ${Math.ceil(game.seal.hp)}%`;

  const tot = Math.max(1, p.diet.chloro + p.diet.swift + p.diet.toxin + p.diet.chitin);
  document.getElementById('dnaChloro').style.width = (p.diet.chloro / tot * 100) + '%';
  document.getElementById('dnaSwift').style.width = (p.diet.swift / tot * 100) + '%';
  document.getElementById('dnaToxin').style.width = (p.diet.toxin / tot * 100) + '%';
  document.getElementById('dnaChitin').style.width = (p.diet.chitin / tot * 100) + '%';
  document.getElementById('hudDietLabels').innerHTML = `
    <span style="color:#4ade80;">🌿${p.diet.chloro}</span>
    <span style="color:#38bdf8;">💧${p.diet.swift}</span>
    <span style="color:#fb7185;">🧪${p.diet.toxin}</span>
    <span style="color:#fbbf24;">🛡${p.diet.chitin}</span>
  `;

  // Vertical Altitude & Strata Gauge
  const altPct = Math.max(0, Math.min(100, (p.pos.y / TANK_H) * 100));
  const waterPct = Math.max(0, Math.min(100, (game.waterY / TANK_H) * 100));
  document.getElementById('altMarker').style.bottom = altPct + '%';
  document.getElementById('altWaterLine').style.bottom = waterPct + '%';
  const zLbl = document.getElementById('altZoneLabel');
  const zPill = document.getElementById('zonePill');
  const inWater = p.pos.y <= game.waterY;
  const medium = inWater ? '💧 Water' : (game.level.hasHeat && p.pos.y > 27 ? '🔥 Sun Heat' : '🌿 Canopy Air');

  if (altPct > 67) {
    zLbl.textContent = 'HIGH'; zLbl.style.color = '#fda4af';
    zPill.textContent = `🔴 Crown Apex Zone · ${medium}`; zPill.style.color = '#fda4af';
  } else if (altPct > 33) {
    zLbl.textContent = 'MID'; zLbl.style.color = '#fcd34d';
    zPill.textContent = `🟡 Mid Hunting Zone (2× XP) · ${medium}`; zPill.style.color = '#fcd34d';
  } else {
    zLbl.textContent = 'LOW'; zLbl.style.color = '#6ee7b7';
    zPill.textContent = `🟢 Nursery Floor · ${medium}`; zPill.style.color = '#6ee7b7';
  }

  // Ability Button
  const abBtn = document.getElementById('abilityBtn');
  document.getElementById('abIcon').textContent = p.ability.icon;
  document.getElementById('abLabel').textContent = p.abCooldown > 0 ? p.abCooldown.toFixed(1) + 's' : p.ability.name.split(' ')[0];
  abBtn.classList.toggle('cooling', p.abCooldown > 0);
}

/* ============================================================================
   3D TERRARIUM STUDIO (INTERACTIVE BUILDER MINIGAME)
============================================================================ */
function buildCustomLevelObject() {
  const wPct = saveData.custom.waterPct;
  const base = wPct >= 65 ? CAMPAIGN_LEVELS[0] : (wPct <= 25 ? CAMPAIGN_LEVELS[3] : CAMPAIGN_LEVELS[2]);
  const species = {
    0: [
      { name: 'Algae Speck', ess: 'chloro', hex: 0x4ade80, r: 0.44 },
      { name: 'Micro Plankton', ess: 'swift', hex: 0x38bdf8, r: 0.42 },
      { name: 'Venom Spore', ess: 'toxin', hex: 0xfb7185, r: 0.44 },
      { name: 'Mineral Bit', ess: 'chitin', hex: 0xfbbf24, r: 0.45 },
    ],
    1: [{ name: 'Springtail', ess: 'swift', hex: 0x7dd3fc, r: 0.9, speed: 6.2, yMin: 2, yMax: 18, habitat: 'both', legs: 4 }],
    2: [{ name: 'Armor Snail', ess: 'chitin', hex: 0xfbbf24, r: 1.38, speed: 5.5, yMin: 12, yMax: 30, habitat: 'both', shell: true }],
    3: [{ name: 'Dart Frog', ess: 'toxin', hex: 0x34d399, r: 1.9, speed: 8.6, yMin: 22, yMax: 38, habitat: 'both', legs: 4 }],
    4: [{ name: 'Horn Beetle', ess: 'chitin', hex: 0xf59e0b, r: 2.5, speed: 9.2, yMin: 30, yMax: 42, habitat: 'both', shell: true, horn: true }],
    5: [{ name: 'Apex Axolotl', ess: 'swift', hex: 0xf472b6, r: 3.4, speed: 10.2, yMin: 34, yMax: 43, habitat: 'both', fronds: true, tail: 'long', crown: true }],
  };

  for (const it of saveData.custom.items) {
    const f = BUILDER_ITEMS.fauna.find(k => k.id === it.id);
    if (f) {
      species[f.tier].push(Object.assign({}, f, { name: f.label, yMin: Math.max(2, it.y - 7), yMax: Math.min(TANK_H - 3, it.y + 7) }));
    }
  }

  return Object.assign({}, base, {
    id: 99,
    name: 'My 3D Terrarium',
    biomeLabel: `${wPct}% Water · Custom 3D`,
    waterPct: wPct,
    waterY: Math.round((wPct / 100) * (TANK_H - 2)),
    vessel: saveData.custom.vessel,
    starterName: 'Genesis Cell',
    starterColor: 0x6ee7b7,
    escapeName: 'Custom Glass Lid',
    rewardEP: 150,
    species,
  });
}

function openBuilder() {
  game.mode = 'builder';
  game.builder.watchMode = false;
  game.level = buildCustomLevelObject();
  rebuildBuilder3DScene();
  hideAllOverlays();
  document.getElementById('builderUI').classList.remove('hidden');
  document.getElementById('waterSlider').value = saveData.custom.waterPct;
  document.getElementById('waterSliderVal').textContent = saveData.custom.waterPct + '%';
  updateBuilderUI();
}

function rebuildBuilder3DScene() {
  game.level = buildCustomLevelObject();
  build3DTerrariumEnvironment(game.level, saveData.custom.items);
  game.builder.simEntities = [];
  for (const it of saveData.custom.items) {
    const fauna = BUILDER_ITEMS.fauna.find(f => f.id === it.id);
    if (!fauna) continue;
    const ent = {
      pos: new THREE.Vector3(it.x, it.y, it.z),
      vel: new THREE.Vector3(),
      yaw: Math.random() * Math.PI * 2,
      r: fauna.r,
      hex: fauna.hex,
      speed: fauna.speed * 0.55,
      morph: fauna,
      wander: new THREE.Vector3(Math.random() - 0.5, (Math.random() - 0.5) * 0.3, Math.random() - 0.5).normalize(),
      phase: Math.random() * Math.PI * 2,
      mesh: null,
    };
    ent.mesh = buildOrganismMesh(ent, true);
    ent.mesh.position.copy(ent.pos);
    worldGroup.add(ent.mesh);
    game.builder.simEntities.push(ent);
  }
}

function placeSelectedBuilderItem() {
  const tab = game.builder.tab;
  if (tab !== 'flora' && tab !== 'fauna') return;
  const item = BUILDER_ITEMS[tab].find(i => i.id === game.builder.selectedTool);
  if (!item) return;
  if (saveData.ep < item.cost) {
    showToast(`Need ${item.cost} EP! Escape terrariums to earn more.`, 'danger');
    return;
  }
  saveData.ep -= item.cost;
  const yBand = game.builder.layer === 'high' ? [30, 41] : (game.builder.layer === 'mid' ? [15, 29] : [3, 14]);
  const y = yBand[0] + Math.random() * (yBand[1] - yBand[0]);
  const lim = maxRadiusAtY(saveData.custom.vessel, y) - 4;
  const a = Math.random() * Math.PI * 2;
  const rad = Math.sqrt(Math.random()) * lim;
  const pos = { id: item.id, x: +(Math.cos(a) * rad).toFixed(1), y: +y.toFixed(1), z: +(Math.sin(a) * rad).toFixed(1) };
  saveData.custom.items.push(pos);
  persistSave();
  rebuildBuilder3DScene();
  burstParticles3D(pos.x, pos.y, pos.z, item.hex || 0x4ade80, 12, 8);
  sfx.place();
  showToast(`Placed ${item.label} in ${game.builder.layer.toUpperCase()} layer!`, 'prey');
  updateBuilderUI();
}

function updateBuilderUI() {
  const wPct = saveData.custom.waterPct;
  const count = saveData.custom.items.length;
  const stars = Math.min(5, Math.max(1, Math.floor(count / 3)));
  document.getElementById('builderStats').textContent = `Water ${wPct}% · Items ${count} · Harmony ${'★'.repeat(stars)}${'☆'.repeat(5 - stars)} · Tap glass to place`;
  document.getElementById('builderEpBadge').textContent = `✦ ${saveData.ep} EP`;
  document.getElementById('builderModeBtn').textContent = game.builder.watchMode ? '✏️ Edit' : '👁 Watch';
  document.getElementById('builderPalette').classList.toggle('hidden', game.builder.watchMode);

  document.querySelectorAll('[data-btab]').forEach(b => b.classList.toggle('active', b.dataset.btab === game.builder.tab));
  document.querySelectorAll('.layer-btn').forEach(b => {
    const active = b.dataset.layer === game.builder.layer;
    b.style.borderColor = active ? '#34d399' : '';
    b.style.color = active ? '#6ee7b7' : '';
  });

  const strip = document.getElementById('builderTools');
  strip.innerHTML = '';
  (BUILDER_ITEMS[game.builder.tab] || []).forEach(item => {
    const btn = document.createElement('button');
    const selected = game.builder.selectedTool === item.id ||
      (game.builder.tab === 'vessel' && saveData.custom.vessel === item.vessel);
    btn.className = 'tool-pill' + (selected ? ' active' : '');
    let costTxt = item.cost > 0 ? ` · ${item.cost} EP` : '';
    if (game.builder.tab === 'vessel') {
      costTxt = saveData.unlockedVessels.includes(item.vessel) ? ' ✓' : ` (${item.cost} EP)`;
    }
    btn.textContent = `${item.icon} ${item.label}${costTxt}`;
    btn.addEventListener('click', () => {
      sfx.init();
      if (game.builder.tab === 'vessel') {
        if (!saveData.unlockedVessels.includes(item.vessel)) {
          if (saveData.ep < item.cost) { showToast(`Need ${item.cost} EP!`, 'danger'); return; }
          saveData.ep -= item.cost;
          saveData.unlockedVessels.push(item.vessel);
          showToast(`Unlocked ${item.label}!`, 'gold');
        }
        saveData.custom.vessel = item.vessel;
        persistSave();
        rebuildBuilder3DScene();
        sfx.place();
      } else {
        game.builder.selectedTool = item.id;
      }
      updateBuilderUI();
    });
    strip.appendChild(btn);
  });
}

function updateBuilder3D(dt) {
  game.time += dt;
  updateParticles3D(dt);
  if (game.builder.watchMode) game.builderYaw += dt * 0.25;

  for (const ent of game.builder.simEntities) {
    if (Math.random() < dt * 0.8) {
      ent.wander.set(Math.random() - 0.5, (Math.random() - 0.5) * 0.35, Math.random() - 0.5).normalize();
    }
    ent.vel.lerp(ent.wander.clone().multiplyScalar(ent.speed), Math.min(1, 3 * dt));
    ent.pos.addScaledVector(ent.vel, dt);
    clamp3DToVessel(saveData.custom.vessel, ent.pos, ent.r + 1);
    ent.yaw = Math.atan2(ent.vel.x, ent.vel.z);
    ent.mesh.position.copy(ent.pos);
    ent.mesh.rotation.set(0, ent.yaw, 0);
    animateOrganismMesh(ent, dt);
  }

  const d = game.builderDist;
  camera.position.set(
    Math.sin(game.builderYaw) * Math.cos(game.builderPitch) * d,
    TANK_H * 0.48 + Math.sin(game.builderPitch) * d,
    Math.cos(game.builderYaw) * Math.cos(game.builderPitch) * d
  );
  camera.lookAt(0, TANK_H * 0.45, 0);
}

/* ============================================================================
   HOME SCREEN & MAIN RENDER LOOP
============================================================================ */
function renderHomeScreen() {
  document.getElementById('homeEpBadge').textContent = `✦ ${saveData.ep} Eco-Points`;
  document.getElementById('homeProgressText').textContent = `${saveData.cleared.length} / ${CAMPAIGN_LEVELS.length} Escaped`;

  const gridEl = document.getElementById('levelGrid');
  gridEl.innerHTML = '';

  CAMPAIGN_LEVELS.forEach((lvl, idx) => {
    const unlocked = idx === 0 || saveData.cleared.includes(idx - 1) || saveData.cleared.includes(idx);
    const cleared = saveData.cleared.includes(idx);
    const card = document.createElement('button');
    card.className = 'level-card' + (unlocked ? '' : ' locked') + (cleared ? ' cleared' : '');
    card.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
        <span style="font-size:11px; font-weight:800; color:#86d9be;">LEVEL ${idx + 1}</span>
        <span class="badge" style="background:${cleared ? 'rgba(251,191,36,0.2)' : 'rgba(255,255,255,0.07)'}; color:${cleared ? '#fde68a' : (unlocked ? '#a7f3d0' : '#94a3b8')};">
          ${cleared ? '★ Escaped' : (unlocked ? `+${lvl.rewardEP} EP` : '🔒 Locked')}
        </span>
      </div>
      <div style="font-size:15px; font-weight:800; color:#ecfdf5;">${lvl.name}</div>
      <div style="font-size:12px; color:#9ecfc0;">${lvl.biomeLabel}</div>
      <div class="biome-bar">
        <div style="width:${lvl.waterPct}%; background:#38bdf8;"></div>
        <div style="width:${100 - lvl.waterPct}%; background:#4ade80;"></div>
      </div>
      <div style="font-size:11px; color:#7eb3a3;">Start: ${lvl.starterName} · Top Exit: ${lvl.escapeName}</div>
    `;
    card.addEventListener('click', () => {
      sfx.init();
      if (!unlocked) { showToast('Escape the previous 3D terrarium to unlock!', 'info'); return; }
      startLevel(idx);
    });
    gridEl.appendChild(card);
  });

  // Render live rotating 3D preview terrarium behind Home screen!
  if (!game.level) {
    game.level = CAMPAIGN_LEVELS[0];
    build3DTerrariumEnvironment(CAMPAIGN_LEVELS[0]);
  }
}

function hideAllOverlays() {
  ['homeOverlay', 'evoOverlay', 'pauseOverlay', 'resultOverlay', 'hud', 'builderUI']
    .forEach(id => document.getElementById(id).classList.add('hidden'));
}

function returnToHub() {
  game.mode = 'home';
  hideAllOverlays();
  renderHomeScreen();
  document.getElementById('homeOverlay').classList.remove('hidden');
}

function togglePause(paused) {
  game.mode = paused ? 'pause' : 'play';
  document.getElementById('pauseOverlay').classList.toggle('hidden', !paused);
}

function toggleMute() {
  sfx.muted = !sfx.muted;
  document.getElementById('muteBtn').textContent = sfx.muted ? '🔇' : '🔊';
  document.getElementById('homeMuteBtn').textContent = sfx.muted ? '🔇 Muted' : '🔊 Sound';
}

document.getElementById('muteBtn').addEventListener('click', toggleMute);
document.getElementById('homeMuteBtn').addEventListener('click', toggleMute);
document.getElementById('pauseBtn').addEventListener('click', () => togglePause(true));
document.getElementById('resumeBtn').addEventListener('click', () => togglePause(false));
document.getElementById('restartBtn').addEventListener('click', () => {
  if (game.isCustomRun) startLevel(99, buildCustomLevelObject());
  else startLevel(game.level.id);
});
document.getElementById('quitToHubBtn').addEventListener('click', returnToHub);

document.getElementById('openBuilderBtn').addEventListener('click', () => { sfx.init(); openBuilder(); });
document.getElementById('builderBackBtn').addEventListener('click', returnToHub);
document.getElementById('builderModeBtn').addEventListener('click', () => {
  game.builder.watchMode = !game.builder.watchMode;
  updateBuilderUI();
});
document.getElementById('builderPlayBtn').addEventListener('click', () => {
  sfx.init();
  startLevel(99, buildCustomLevelObject());
});
document.getElementById('waterSlider').addEventListener('input', (e) => {
  saveData.custom.waterPct = Number(e.target.value);
  document.getElementById('waterSliderVal').textContent = saveData.custom.waterPct + '%';
  persistSave();
  rebuildBuilder3DScene();
  updateBuilderUI();
});
document.querySelectorAll('.layer-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    game.builder.layer = btn.dataset.layer;
    updateBuilderUI();
  });
});
document.querySelectorAll('[data-btab]').forEach(btn => {
  btn.addEventListener('click', () => {
    game.builder.tab = btn.dataset.btab;
    const list = BUILDER_ITEMS[game.builder.tab];
    if (list && list.length) game.builder.selectedTool = list[0].id;
    updateBuilderUI();
  });
});
document.getElementById('builderRandBtn').addEventListener('click', () => {
  sfx.init();
  saveData.custom.waterPct = [15, 35, 50, 75, 85][Math.floor(Math.random() * 5)];
  document.getElementById('waterSlider').value = saveData.custom.waterPct;
  document.getElementById('waterSliderVal').textContent = saveData.custom.waterPct + '%';
  persistSave();
  rebuildBuilder3DScene();
  sfx.place();
  updateBuilderUI();
});

document.getElementById('resultBuilderBtn').addEventListener('click', openBuilder);
document.getElementById('resultRetryBtn').addEventListener('click', () => {
  if (game.isCustomRun) startLevel(99, buildCustomLevelObject());
  else startLevel(game.level.id);
});
document.getElementById('resultHubBtn').addEventListener('click', returnToHub);

let lastTime = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (game.mode === 'play') {
    updatePlay3D(dt);
  } else if (game.mode === 'builder') {
    updateBuilder3D(dt);
  } else {
    game.time += dt;
    // Gentle cinematic orbit around the 3D terrarium on Home / Pause / Result screens
    const ang = game.time * 0.22;
    camera.position.set(Math.sin(ang) * 52, TANK_H * 0.52, Math.cos(ang) * 52);
    camera.lookAt(0, TANK_H * 0.46, 0);
  }

  renderer.render(scene, camera);
  drawJoystickOverlay();
}

renderHomeScreen();
requestAnimationFrame(animate);
