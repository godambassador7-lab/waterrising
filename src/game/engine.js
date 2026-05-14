// src/game/engine.js
import { GRID_COLS, GRID_ROWS, PIPE_TYPES, FLOOR_COUNT } from './constants';

const SOURCE_IDX = 1;
const DRAIN_IDX = GRID_COLS * (GRID_ROWS - 1) + 2;
const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };
const DIR_DELTA = {
  up: [-1, 0],
  right: [0, 1],
  down: [1, 0],
  left: [0, -1],
};

/** Generate a fresh pipe cell */
function makeCell(forceType = null) {
  const type = forceType || PIPE_TYPES[Math.floor(Math.random() * PIPE_TYPES.length)];
  const targetRotation = [0, 90, 180, 270][Math.floor(Math.random() * 4)];
  // Start scrambled: not matching target
  let startRotation;
  do {
    startRotation = [0, 90, 180, 270][Math.floor(Math.random() * 4)];
  } while (startRotation === targetRotation);

  return {
    type,
    rotation: startRotation,
    targetRotation,
    state: 'normal', // normal | flowing | broken
    jammed: false,
  };
}

/** Build a 4x4 pipe grid for one floor */
export function makeFloorGrid() {
  const grid = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const isCorner = (r === 0 || r === GRID_ROWS - 1) && (c === 0 || c === GRID_COLS - 1);
      const type = isCorner ? 'elbow' : null;
      grid.push(makeCell(type));
    }
  }
  // Source (top-middle) and drain (bottom-middle) are fixed
  grid[SOURCE_IDX] = { type: 'source', rotation: 0, targetRotation: 0, state: 'source' };
  grid[DRAIN_IDX] = { type: 'drain', rotation: 0, targetRotation: 0, state: 'drain' };
  return evaluateGrid(grid).grid;
}

/** Build initial game state */
export function buildInitialState(upgrades = {}) {
  const floors = Array.from({ length: FLOOR_COUNT }, (_, i) => ({
    id: i,
    label: `DECK ${String.fromCharCode(65 + i)}`,
    flooded: false,
    solved: false,
    solvedAt: null,
    objectiveDone: false,
    objectiveDeadline: 35 + i * 10,
    objectiveLabel: i === 0 ? 'EARLY FLOW' : i === 1 ? 'FAST DRAIN' : 'DEEP STABILITY',
    objectiveReward: i === 0 ? 'pump' : i === 1 ? 'repair' : 'seal',
    pressureZoneIdx: 5 + i,
    pressureActive: false,
    grid: makeFloorGrid(),
  }));

  return {
    running: false,
    waterLevel: 0,
    score: 0,
    depth: 0,
    elapsed: 0,
    phase: 1,
    pumpsActive: 3 + (upgrades.better_pumps ? 1 : 0),
    maxPumps: 3 + (upgrades.better_pumps ? 1 : 0),
    repairCharges: 2 + (upgrades.repair_charge ? 1 : 0),
    sealCharges: 1 + (upgrades.auto_seal ? 1 : 0),
    freezeActive: false,
    freezeTimer: 0,
    pumpCooldown: 0,
    brokenPipes: 0,
    floors,
    combo: 0,
    comboTimer: 0,
    comboMult: 1,
    activeEvent: null,
    notifications: [],
    notifId: 0,
    slowRiseUpgrade: !!upgrades.slow_rise,
    freezeExtUpgrade: !!upgrades.freeze_ext,
    droneUpgrade: !!upgrades.drone,
    droneTimer: 0,
    highScore: 0,
  };
}

/** Rotate a pipe cell; returns new grid and whether floor is newly solved */
export function rotatePipeCell(grid, idx) {
  const cell = grid[idx];
  if (!cell || cell.type === 'source' || cell.type === 'drain') return { grid, solved: false, movedFlowForward: false, blocked: false };
  if (cell.jammed || cell.state === 'broken') return { grid, solved: false, movedFlowForward: false, blocked: true };

  const before = evaluateGrid(grid).grid;
  const wasFlowing = before[idx]?.state === 'flowing';

  const rotatedGrid = grid.map((c, i) => {
    if (i !== idx) return c;
    const newRot = (c.rotation + 90) % 360;
    return { ...c, rotation: newRot };
  });
  const evaluated = evaluateGrid(rotatedGrid);
  const nowFlowing = evaluated.grid[idx]?.state === 'flowing';
  return { ...evaluated, movedFlowForward: !wasFlowing && nowFlowing, blocked: false };
}

/** Break a random pipe in a floor */
export function breakRandomPipe(grid) {
  const eligible = grid
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => c.type !== 'source' && c.type !== 'drain' && c.state !== 'broken');

  if (!eligible.length) return grid;

  const { i } = eligible[Math.floor(Math.random() * eligible.length)];
  const brokenGrid = grid.map((c, idx) => {
    if (idx !== i) return c;
    const newRot = (c.rotation + 90) % 360;
    return { ...c, rotation: newRot, state: 'broken' };
  });
  return evaluateGrid(brokenGrid).grid;
}

/** Repair first broken pipe */
export function repairFirstBroken(grid) {
  const brokenIdx = grid.findIndex(c => c.state === 'broken');
  if (brokenIdx === -1) {
    const jamIdx = grid.findIndex(c => c.jammed);
    if (jamIdx === -1) return { grid, fixed: false, unjammed: false };
    const unjammedGrid = grid.map((c, i) => (i === jamIdx ? { ...c, jammed: false } : c));
    const { grid: next } = evaluateGrid(unjammedGrid);
    return { grid: next, fixed: true, unjammed: true };
  }
  const repairedGrid = grid.map((c, i) => {
    if (i !== brokenIdx) return c;
    return { ...c, rotation: c.targetRotation };
  });
  const { grid: newGrid } = evaluateGrid(repairedGrid);
  return { grid: newGrid, fixed: true, unjammed: false };
}

export function jamRandomPipe(grid) {
  const eligible = grid
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => c.type !== 'source' && c.type !== 'drain' && !c.jammed);
  if (!eligible.length) return { grid, jammed: false };
  const { i } = eligible[Math.floor(Math.random() * eligible.length)];
  const jammedGrid = grid.map((c, idx) => (idx === i ? { ...c, jammed: true } : c));
  return { grid: evaluateGrid(jammedGrid).grid, jammed: true };
}

export function introduceAdvancedTiles(grid, count = 1) {
  const harderTypes = ['valve', 'deadend'];
  const eligible = grid
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => c.type !== 'source' && c.type !== 'drain' && !harderTypes.includes(c.type));
  if (!eligible.length) return grid;
  let out = [...grid];
  for (let n = 0; n < count; n++) {
    if (!eligible.length) break;
    const pick = eligible.splice(Math.floor(Math.random() * eligible.length), 1)[0];
    out[pick.i] = {
      ...out[pick.i],
      type: harderTypes[Math.floor(Math.random() * harderTypes.length)],
      rotation: [0, 90, 180, 270][Math.floor(Math.random() * 4)],
      targetRotation: [0, 90, 180, 270][Math.floor(Math.random() * 4)],
    };
  }
  return evaluateGrid(out).grid;
}

export function computePressureActive(grid, pressureZoneIdx) {
  const cell = grid[pressureZoneIdx];
  if (!cell || cell.state !== 'flowing') return false;
  const [r, c] = idxToRc(pressureZoneIdx);
  const dirs = getOpenDirs(cell.type, cell.rotation, false);
  let connectedInputs = 0;
  dirs.forEach((dir) => {
    const [dr, dc] = DIR_DELTA[dir];
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nr >= GRID_ROWS || nc < 0 || nc >= GRID_COLS) return;
    const nIdx = rcToIdx(nr, nc);
    const n = grid[nIdx];
    if (!n || n.state !== 'flowing') return;
    const nDirs = getOpenDirs(n.type, n.rotation, false);
    if (nDirs.includes(OPPOSITE[dir])) connectedInputs += 1;
  });
  return connectedInputs >= 2;
}

/** Calculate water rise per second */
export function calcRiseRate(state) {
  const base = 0.8 + (state.phase - 1) * 0.6;
  const slow = state.slowRiseUpgrade ? 0.8 : 1;
  const pumpDrain = state.pumpsActive * 0.25;
  const brokenBonus = state.brokenPipes * 0.35;
  const floodedBonus = state.floors.filter(f => f.flooded).length * 0.5;
  const solvedDrain = state.floors.filter(f => f.solved).length * 0.3;
  const pressureDrain = state.floors.filter(f => f.pressureActive).length * 0.18;
  return Math.max(0, (base + brokenBonus + floodedBonus - pumpDrain - solvedDrain - pressureDrain) * slow);
}

function rcToIdx(r, c) {
  return r * GRID_COLS + c;
}

function idxToRc(idx) {
  return [Math.floor(idx / GRID_COLS), idx % GRID_COLS];
}

function rotateDir(dir, steps) {
  const order = ['up', 'right', 'down', 'left'];
  const idx = order.indexOf(dir);
  return order[(idx + steps) % 4];
}

function getOpenDirs(type, rotation, broken) {
  if (broken) return [];
  if (type === 'source') return ['down'];
  if (type === 'drain') return ['up'];
  const base = {
    straight: ['left', 'right'],
    elbow: ['left', 'up'],
    tee: ['left', 'right', 'up'],
    cross: ['left', 'right', 'up', 'down'],
    valve: ['up'],
    deadend: ['up'],
  }[type] || [];
  const steps = (((rotation % 360) + 360) % 360) / 90;
  return base.map((dir) => rotateDir(dir, steps));
}

function evaluateGrid(grid) {
  const visited = new Set();
  const q = [SOURCE_IDX];
  visited.add(SOURCE_IDX);

  while (q.length) {
    const idx = q.shift();
    const cell = grid[idx];
    const dirs = getOpenDirs(cell.type, cell.rotation, cell.state === 'broken');
    const [r, c] = idxToRc(idx);

    dirs.forEach((dir) => {
      const [dr, dc] = DIR_DELTA[dir];
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= GRID_ROWS || nc < 0 || nc >= GRID_COLS) return;
      const nIdx = rcToIdx(nr, nc);
      const neighbor = grid[nIdx];
      const nDirs = getOpenDirs(neighbor.type, neighbor.rotation, neighbor.state === 'broken');
      if (!nDirs.includes(OPPOSITE[dir])) return;
      if (visited.has(nIdx)) return;
      visited.add(nIdx);
      q.push(nIdx);
    });
  }

  const nextGrid = grid.map((cell, idx) => {
    if (cell.type === 'source') return { ...cell, state: 'source' };
    if (cell.type === 'drain') return { ...cell, state: 'drain' };
    if (cell.state === 'broken') return { ...cell, state: 'broken' };
    return { ...cell, state: visited.has(idx) ? 'flowing' : 'normal' };
  });

  return { grid: nextGrid, solved: visited.has(DRAIN_IDX) };
}
