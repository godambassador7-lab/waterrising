// src/hooks/useGameLoop.js
import { useState, useEffect, useRef, useCallback } from 'react';
import {
  buildInitialState,
  rotatePipeCell,
  breakRandomPipe,
  repairFirstBroken,
  calcRiseRate,
  computePressureActive,
  jamRandomPipe,
  introduceAdvancedTiles,
} from '../game/engine';
import { EVENT_TEMPLATES, FLOOR_COUNT } from '../game/constants';

export default function useGameLoop(onGameOver) {
  const [state, setState] = useState(null);
  const stateRef = useRef(null);
  const rafRef = useRef(null);
  const lastTickRef = useRef(0);
  const eventTimerRef = useRef(null);
  const breakTimerRef = useRef(null);
  const droneTimerRef = useRef(null);

  const setAndSync = useCallback((updater) => {
    setState((prev) => {
      const candidate = typeof updater === 'function' ? updater(prev) : updater;
      if (!candidate) {
        stateRef.current = candidate;
        return candidate;
      }
      const next = candidate.waterLevel >= 100 ? { ...candidate, waterLevel: 100, running: false } : candidate;
      stateRef.current = next;
      return next;
    });
  }, []);

  const startGame = useCallback((upgrades = {}) => {
    const initial = buildInitialState(upgrades);
    initial.running = true;
    stateRef.current = initial;
    setState(initial);
    lastTickRef.current = performance.now();
    scheduleEvents();
    schedulePipeBreaks();
    if (initial.droneUpgrade) scheduleDrone();
  }, []);

  useEffect(() => {
    const tick = (now) => {
      const s = stateRef.current;
      if (!s || !s.running) return;

      const dt = Math.min((now - lastTickRef.current) / 1000, 0.1);
      lastTickRef.current = now;

      setAndSync((prev) => {
        if (!prev || !prev.running) return prev;

        let next = { ...prev };
        next.elapsed += dt;
        next.depth = Math.floor(next.elapsed * 2);

        const prevPhase = next.phase;
        if (next.elapsed > 90) next.phase = 3;
        else if (next.elapsed > 40) next.phase = 2;

        if (next.phase !== prevPhase) {
          next = escalateDifficulty(next);
        }

        if (!next.freezeActive) {
          const rise = calcRiseRate(next) * dt;
          next.waterLevel = Math.min(100, next.waterLevel + rise);
        }

        if (next.freezeActive) {
          next.freezeTimer -= dt;
          if (next.freezeTimer <= 0) {
            next.freezeActive = false;
            next.freezeTimer = 0;
            next = addNotif(next, 'FREEZE EXPIRED', 'warn');
          }
        }

        if (next.pumpCooldown > 0) next.pumpCooldown = Math.max(0, next.pumpCooldown - dt);

        next.score = Math.floor(next.elapsed * 10) + next.floors.filter((f) => f.solved).length * 200;

        if (next.comboTimer > 0) {
          next.comboTimer = Math.max(0, next.comboTimer - dt);
          if (next.comboTimer === 0) {
            next.combo = 0;
            next.comboMult = 1;
          }
        }

        next.floors = next.floors.map((f) => ({
          ...f,
          elapsedFloor: next.elapsed,
          pressureActive: computePressureActive(f.grid, f.pressureZoneIdx),
        }));

        if (next.waterLevel >= 100) {
          next.running = false;
          return next;
        }

        return next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [setAndSync]);

  useEffect(() => {
    if (state && !state.running && state.elapsed > 0) {
      clearAllTimers();
      onGameOver && onGameOver(state);
    }
  }, [state?.running]);

  const rotateCell = useCallback((floorIdx, cellIdx) => {
    setAndSync((prev) => {
      if (!prev || !prev.running) return prev;

      const floors = [...prev.floors];
      const floor = { ...floors[floorIdx] };
      const { grid, solved, movedFlowForward, blocked } = rotatePipeCell(floor.grid, cellIdx);
      if (blocked) return addNotif(prev, 'PIPE LOCKED OR BROKEN', 'warn');

      floor.grid = grid;
      floor.pressureActive = computePressureActive(grid, floor.pressureZoneIdx);

      let next = { ...prev, floors };
      const baseScore = 15;
      if (movedFlowForward) {
        const combo = next.comboTimer > 0 ? next.combo + 1 : 1;
        next.combo = combo;
        next.comboTimer = 2.5;
        next.comboMult = 1 + Math.min(2, combo * 0.2);
        next.score += Math.floor(baseScore * next.comboMult);
      } else {
        next.combo = 0;
        next.comboTimer = 0;
        next.comboMult = 1;
        next.score += baseScore;
      }

      if (solved && !floor.solved) {
        floor.solved = true;
        floor.solvedAt = prev.elapsed;
        next.score += 300;

        if (!floor.objectiveDone && prev.elapsed <= floor.objectiveDeadline) {
          floor.objectiveDone = true;
          if (floor.objectiveReward === 'pump') next.pumpsActive += 1;
          if (floor.objectiveReward === 'repair') next.repairCharges += 1;
          if (floor.objectiveReward === 'seal') next.sealCharges += 1;
          next = addNotif(next, `OBJECTIVE COMPLETE: ${floor.objectiveLabel}`, 'good');
        }

        next = addNotif(next, 'DECK DRAINED +300', 'good');

        setTimeout(() => {
          setAndSync((p) => {
            if (!p || !p.running) return p;
            const fs = [...p.floors];
            const f = { ...fs[floorIdx], grid: breakRandomPipe(fs[floorIdx].grid), solved: false };
            f.pressureActive = computePressureActive(f.grid, f.pressureZoneIdx);
            fs[floorIdx] = f;
            const np = { ...p, floors: fs, brokenPipes: p.brokenPipes + 1 };
            return addNotif(np, 'PIPE FRACTURE!', 'warn');
          });
        }, 8000 + Math.random() * 5000);
      } else if (!solved) {
        floor.solved = false;
      }

      floors[floorIdx] = floor;
      next.floors = floors;
      return next;
    });
  }, [setAndSync]);

  const useRepair = useCallback(() => {
    setAndSync((prev) => {
      if (!prev || prev.repairCharges <= 0) return addNotif(prev, 'NO REPAIR KITS', 'bad');
      const floors = [...prev.floors];
      let fixed = false;
      let brokenPipes = prev.brokenPipes;

      for (let fi = 0; fi < floors.length; fi++) {
        const { grid, fixed: f, unjammed } = repairFirstBroken(floors[fi].grid);
        if (f) {
          floors[fi] = { ...floors[fi], grid, pressureActive: computePressureActive(grid, floors[fi].pressureZoneIdx) };
          fixed = true;
          if (!unjammed) brokenPipes = Math.max(0, brokenPipes - 1);
          break;
        }
      }

      if (!fixed) return addNotif(prev, 'NOTHING TO REPAIR', 'warn');
      const next = { ...prev, floors, repairCharges: prev.repairCharges - 1, brokenPipes, score: prev.score + 50 };
      return addNotif(next, 'REPAIRED +50', 'good');
    });
  }, [setAndSync]);

  const useFreeze = useCallback(() => {
    setAndSync((prev) => {
      if (prev.freezeActive) return addNotif(prev, 'FREEZE ACTIVE', 'warn');
      const duration = 6 + (prev.freezeExtUpgrade ? 4 : 0);
      const next = { ...prev, freezeActive: true, freezeTimer: duration };
      return addNotif(next, `FREEZE ${duration}s`, 'good');
    });
  }, [setAndSync]);

  const activatePump = useCallback(() => {
    setAndSync((prev) => {
      if (prev.pumpCooldown > 0) return addNotif(prev, 'PUMP ON COOLDOWN', 'warn');
      const next = { ...prev, waterLevel: Math.max(0, prev.waterLevel - 15), pumpCooldown: 12, score: prev.score + 30 };
      return addNotif(next, 'PUMP -15% WATER', 'good');
    });
  }, [setAndSync]);

  const useSeal = useCallback(() => {
    setAndSync((prev) => {
      if (prev.sealCharges <= 0) return addNotif(prev, 'NO SEALS LEFT', 'bad');
      const next = {
        ...prev,
        sealCharges: prev.sealCharges - 1,
        waterLevel: Math.max(0, prev.waterLevel - 10),
        brokenPipes: Math.max(0, prev.brokenPipes - 1),
        score: prev.score + 75,
      };
      return addNotif(next, 'HULL SEALED +75', 'good');
    });
  }, [setAndSync]);

  const respondToEvent = useCallback((good) => {
    setAndSync((prev) => {
      if (!prev.activeEvent) return prev;
      const ev = prev.activeEvent;
      const next = { ...prev, activeEvent: null, floors: [...prev.floors] };

      if (good) {
        next.waterLevel = Math.max(0, next.waterLevel + (ev.waterGood || 0));
        next.score += ev.scoreGood || 0;
        if (ev.pumpGood) next.pumpsActive = Math.min(next.maxPumps + 1, next.pumpsActive + ev.pumpGood);
        if (ev.repairGood) next.repairCharges += ev.repairGood;
        if (ev.jamGood) {
          for (let j = 0; j < Math.abs(ev.jamGood); j++) {
            const fi = Math.floor(Math.random() * next.floors.length);
            const floor = next.floors[fi];
            const res = repairFirstBroken(floor.grid);
            next.floors[fi] = { ...floor, grid: res.grid, pressureActive: computePressureActive(res.grid, floor.pressureZoneIdx) };
          }
        }
        return addNotif(next, `${ev.title} RESOLVED +${ev.scoreGood || 0}`, 'good');
      }

      next.waterLevel = Math.min(100, next.waterLevel + (ev.waterBad || 0));
      if (ev.pumpBad) next.pumpsActive = Math.max(0, next.pumpsActive + ev.pumpBad);
      if (ev.brokenBad) next.brokenPipes += ev.brokenBad;
      if (ev.jamBad) {
        for (let j = 0; j < ev.jamBad; j++) {
          const fi = Math.floor(Math.random() * next.floors.length);
          const floor = next.floors[fi];
          const jammed = jamRandomPipe(floor.grid);
          next.floors[fi] = { ...floor, grid: jammed.grid, pressureActive: computePressureActive(jammed.grid, floor.pressureZoneIdx) };
        }
      }
      return addNotif(next, `${ev.title} WORSENED`, 'bad');
    });
  }, [setAndSync]);

  function scheduleEvents() {
    const delay = 10000 + Math.random() * 8000;
    eventTimerRef.current = setTimeout(() => {
      if (!stateRef.current?.running) return;
      const ev = EVENT_TEMPLATES[Math.floor(Math.random() * EVENT_TEMPLATES.length)];
      setAndSync((p) => ({ ...p, activeEvent: ev }));

      setTimeout(() => {
        setAndSync((p) => {
          if (!p || !p.activeEvent || p.activeEvent.id !== ev.id) return p;
          const next = { ...p, activeEvent: null, waterLevel: Math.min(100, p.waterLevel + (ev.waterBad || 0)) };
          return addNotif(next, `${ev.title} TIMEOUT`, 'warn');
        });
      }, 8000);

      scheduleEvents();
    }, delay);
  }

  function schedulePipeBreaks() {
    const delay = 12000 + Math.random() * 6000;
    breakTimerRef.current = setTimeout(() => {
      if (!stateRef.current?.running) return;
      const fi = Math.floor(Math.random() * FLOOR_COUNT);
      setAndSync((p) => {
        if (!p || !p.running) return p;
        const floors = [...p.floors];
        floors[fi] = { ...floors[fi], grid: breakRandomPipe(floors[fi].grid), solved: false };
        floors[fi].pressureActive = computePressureActive(floors[fi].grid, floors[fi].pressureZoneIdx);
        const next = { ...p, floors, brokenPipes: p.brokenPipes + 1 };
        return addNotif(next, 'PIPE FRACTURE!', 'warn');
      });
      schedulePipeBreaks();
    }, delay);
  }

  function scheduleDrone() {
    droneTimerRef.current = setTimeout(() => {
      if (!stateRef.current?.running) return;
      setAndSync((p) => {
        if (!p) return p;
        const floors = [...p.floors];
        let fixed = false;
        let brokenPipes = p.brokenPipes;

        for (let fi = 0; fi < floors.length; fi++) {
          const { grid, fixed: f } = repairFirstBroken(floors[fi].grid);
          if (f) {
            floors[fi] = { ...floors[fi], grid, pressureActive: computePressureActive(grid, floors[fi].pressureZoneIdx) };
            fixed = true;
            brokenPipes = Math.max(0, brokenPipes - 1);
            break;
          }
        }

        if (!fixed) return p;
        const next = { ...p, floors, brokenPipes };
        return addNotif(next, 'DRONE REPAIRED PIPE', 'good');
      });
      scheduleDrone();
    }, 30000);
  }

  function clearAllTimers() {
    clearTimeout(eventTimerRef.current);
    clearTimeout(breakTimerRef.current);
    clearTimeout(droneTimerRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }

  return {
    state,
    startGame,
    rotateCell,
    useRepair,
    useFreeze,
    activatePump,
    useSeal,
    respondToEvent,
  };
}

function escalateDifficulty(state) {
  const floors = state.floors.map((f) => {
    const upgradedGrid = introduceAdvancedTiles(f.grid, 1);
    return {
      ...f,
      grid: upgradedGrid,
      pressureActive: computePressureActive(upgradedGrid, f.pressureZoneIdx),
    };
  });
  return addNotif({ ...state, floors }, 'NEW PIPE TYPES DETECTED', 'warn');
}

function addNotif(state, msg, type) {
  if (!state) return state;
  const id = (state.notifId || 0) + 1;
  const notifs = [...(state.notifications || []), { id, msg, type }].slice(-4);
  return { ...state, notifications: notifs, notifId: id };
}
