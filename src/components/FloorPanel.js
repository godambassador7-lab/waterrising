// src/components/FloorPanel.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import PipeCell from './PipeCell';
import { COLORS, GRID_COLS } from '../game/constants';

export default function FloorPanel({ floor, floorIdx, onRotate, isActive, flowPhase }) {
  const rows = [];
  for (let r = 0; r < floor.grid.length / GRID_COLS; r++) {
    rows.push(floor.grid.slice(r * GRID_COLS, (r + 1) * GRID_COLS));
  }

  return (
    <View style={[styles.floor, isActive && styles.active, floor.flooded && styles.flooded]}>
      <Text style={styles.label}>{floor.label}</Text>
      <Text style={styles.objective}>
        {floor.objectiveLabel}: {floor.objectiveDone ? 'DONE' : `${Math.max(0, Math.ceil(floor.objectiveDeadline - (floor.elapsedFloor || 0)))}s`}
      </Text>

      {floor.solved && (
        <View style={styles.solvedBadge}>
          <Text style={styles.solvedText}>DRAINED ?</Text>
        </View>
      )}

      <View style={[styles.pressureBadge, floor.pressureActive && styles.pressureActive]}>
        <Text style={[styles.pressureText, floor.pressureActive && styles.pressureTextActive]}>PRESSURE</Text>
      </View>

      <View style={styles.grid}>
        {rows.map((row, ri) => (
          <View key={ri} style={styles.row}>
            {row.map((cell, ci) => (
              <PipeCell
                key={ci}
                cell={cell}
                floorIdx={floorIdx}
                cellIdx={ri * GRID_COLS + ci}
                onRotate={onRotate}
                disabled={floor.flooded}
                flowPhase={flowPhase}
              />
            ))}
          </View>
        ))}
      </View>

      {floor.flooded && (
        <LinearGradient
          colors={['rgba(0,100,180,0.5)', 'rgba(0,50,120,0.7)']}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  floor: {
    flex: 1,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    position: 'relative',
  },
  active: {
    backgroundColor: 'rgba(0,40,80,0.4)',
  },
  flooded: {
    backgroundColor: 'rgba(0,80,160,0.2)',
  },
  label: {
    position: 'absolute',
    left: 8,
    top: 4,
    color: COLORS.dim,
    fontSize: 9,
    fontFamily: 'monospace',
    letterSpacing: 1,
  },
  solvedBadge: {
    position: 'absolute',
    right: 8,
    top: 4,
    backgroundColor: 'rgba(0,255,136,0.15)',
    borderRadius: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  solvedText: { color: COLORS.safe, fontSize: 8, letterSpacing: 1 },
  objective: {
    position: 'absolute',
    left: 8,
    bottom: 4,
    color: COLORS.warn,
    fontSize: 8,
    fontFamily: 'monospace',
  },
  pressureBadge: {
    position: 'absolute',
    right: 8,
    bottom: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
  },
  pressureActive: {
    borderColor: COLORS.safe,
    backgroundColor: 'rgba(0,255,136,0.12)',
  },
  pressureText: { color: COLORS.dim, fontSize: 8, fontFamily: 'monospace' },
  pressureTextActive: { color: COLORS.safe },
  grid: { gap: 0 },
  row: { flexDirection: 'row' },
});
