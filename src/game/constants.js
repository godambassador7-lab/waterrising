// src/game/constants.js

export const COLORS = {
  bg: '#050d1a',
  panel: '#0a1628',
  border: '#1a3a5c',
  water: '#00c8ff',
  waterDark: '#0066aa',
  waterGlow: 'rgba(0,200,255,0.4)',
  danger: '#ff3333',
  warn: '#ffaa00',
  safe: '#00ff88',
  text: '#c8e8ff',
  dim: '#4a7a9b',
};

export const PIPE_TYPES = ['straight', 'elbow', 'tee', 'cross', 'straight', 'elbow'];

export const FLOOR_COUNT = 3;
export const GRID_COLS = 4;
export const GRID_ROWS = 4;

export const PHASES = {
  1: { name: 'STABLE',   riseBase: 0.8,  eventDelay: 14000 },
  2: { name: 'WARNING',  riseBase: 1.4,  eventDelay: 9000  },
  3: { name: 'CRITICAL', riseBase: 2.2,  eventDelay: 5000  },
};

export const EVENT_TEMPLATES = [
  {
    id: 'hull_breach',
    icon: '💥',
    title: 'HULL BREACH',
    desc: 'Structural failure detected. Seal immediately.',
    good: 'SEAL IT',
    bad: 'IGNORE',
    waterGood: -8,
    waterBad: 15,
    scoreBad: 0,
    scoreGood: 100,
    brokenBad: 2,
  },
  {
    id: 'power_surge',
    icon: '⚡',
    title: 'POWER SURGE',
    desc: 'Overload on main grid. Reroute power now.',
    good: 'REROUTE',
    bad: 'SKIP',
    waterGood: 0,
    waterBad: 0,
    scoreGood: 80,
    scoreBad: 0,
    pumpGood: 1,
    pumpBad: -1,
  },
  {
    id: 'tsunami',
    icon: '🌊',
    title: 'TSUNAMI SURGE',
    desc: 'External pressure spike inbound. Brace!',
    good: 'BRACE',
    bad: 'IGNORE',
    waterGood: 0,
    waterBad: 22,
    scoreGood: 50,
    scoreBad: 0,
    shake: true,
  },
  {
    id: 'pump_failure',
    icon: '🔩',
    title: 'PUMP FAILURE',
    desc: 'Emergency pump offline. Redirect coolant.',
    good: 'RESTORE',
    bad: 'BYPASS',
    waterGood: -5,
    waterBad: 0,
    scoreGood: 120,
    scoreBad: 0,
    pumpGood: 1,
    pumpBad: -1,
    repairGood: 1,
  },
  {
    id: 'creature',
    icon: '🐙',
    title: 'CREATURE ATTACK',
    desc: 'Unknown entity breaching outer hull.',
    good: 'REPEL',
    bad: 'WAIT',
    waterGood: 0,
    waterBad: 18,
    scoreGood: 200,
    scoreBad: 0,
    brokenBad: 2,
    shake: true,
  },
  {
    id: 'oxygen_leak',
    icon: '💨',
    title: 'O2 LEAK',
    desc: 'Oxygen reserves venting. Seal the valve.',
    good: 'SEAL',
    bad: 'WAIT',
    waterGood: -5,
    waterBad: 8,
    scoreGood: 90,
    scoreBad: 0,
  },
  {
    id: 'grid_jam',
    icon: '🧲',
    title: 'GRID JAM',
    desc: 'Mag-lock interference is freezing valve controls.',
    good: 'PURGE',
    bad: 'DELAY',
    waterGood: 0,
    waterBad: 10,
    scoreGood: 110,
    scoreBad: 0,
    jamBad: 1,
    jamGood: -1,
  },
];

export const UPGRADE_DEFS = [
  { id: 'better_pumps',  name: 'PUMP MK2',      cost: 500, desc: '+1 Pump capacity',        icon: '💧' },
  { id: 'slow_rise',     name: 'SLOW VALVE',     cost: 400, desc: '-20% water rise rate',    icon: '🔽' },
  { id: 'auto_seal',     name: 'AUTO-SEAL',      cost: 600, desc: 'Auto-seal once per run',  icon: '🛡️' },
  { id: 'freeze_ext',    name: 'CRYO EXT.',      cost: 350, desc: '+4s freeze duration',     icon: '❄️' },
  { id: 'repair_charge', name: 'EXTRA KIT',      cost: 250, desc: '+1 repair charge/run',    icon: '🔧' },
  { id: 'drone',         name: 'REPAIR DRONE',   cost: 800, desc: 'Auto-repairs 1 pipe/30s', icon: '🤖' },
];
