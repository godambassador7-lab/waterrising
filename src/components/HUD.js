// src/components/HUD.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../game/constants';

export default function HUD({ state }) {
  const { waterLevel, score, pumpsActive, depth, phase, combo, comboMult } = state;

  const waterColor =
    waterLevel > 75 ? COLORS.danger :
    waterLevel > 50 ? COLORS.warn :
    COLORS.water;

  const phaseLabels = { 1: 'STABLE', 2: 'WARNING', 3: 'CRITICAL' };
  const phaseColors = { 1: COLORS.safe, 2: COLORS.warn, 3: COLORS.danger };

  return (
    <View style={styles.hud}>
      <View style={styles.stat}>
        <Text style={styles.label}>DEPTH</Text>
        <Text style={[styles.val, { color: COLORS.water }]}>{depth}m</Text>
      </View>

      <View style={styles.barWrapper}>
        <View style={styles.barBg}>
          <View style={[styles.barFill, { width: `${waterLevel}%`, backgroundColor: waterColor }]} />
        </View>
        <Text style={[styles.barLabel, { color: waterColor }]}>
          FLOOD {Math.round(waterLevel)}%
        </Text>
      </View>

      <View style={styles.stat}>
        <Text style={styles.label}>STATUS</Text>
        <Text style={[styles.val, { color: phaseColors[phase] }]}>{phaseLabels[phase]}</Text>
      </View>

      <View style={styles.stat}>
        <Text style={styles.label}>PUMPS</Text>
        <Text style={[styles.val, { color: pumpsActive === 0 ? COLORS.danger : COLORS.water }]}>
          {pumpsActive}
        </Text>
      </View>
      <View style={styles.stat}>
        <Text style={styles.label}>COMBO</Text>
        <Text style={[styles.val, { color: combo > 1 ? COLORS.safe : COLORS.dim }]}>
          x{comboMult.toFixed(1)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hud: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: COLORS.panel,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  stat: { alignItems: 'center' },
  label: { color: COLORS.dim, fontSize: 8, letterSpacing: 1.5, fontFamily: 'monospace' },
  val: { fontFamily: 'monospace', fontSize: 14, fontWeight: '700' },
  barWrapper: { flex: 1, gap: 2 },
  barBg: {
    height: 10,
    backgroundColor: COLORS.bg,
    borderRadius: 2,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  barFill: { height: '100%', borderRadius: 2 },
  barLabel: { fontSize: 8, letterSpacing: 1, textAlign: 'center', fontFamily: 'monospace' },
});
