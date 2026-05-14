// src/components/ActionBar.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS } from '../game/constants';

function ActionBtn({ icon, label, sub, onPress, active, disabled }) {
  return (
    <TouchableOpacity
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onPress();
      }}
      style={[
        styles.btn,
        active && styles.btnActive,
        disabled && styles.btnDisabled,
      ]}
      activeOpacity={0.7}
    >
      <Text style={styles.icon}>{icon}</Text>
      <Text style={[styles.label, active && styles.labelActive]}>{label}</Text>
      {sub ? <Text style={styles.sub}>{sub}</Text> : null}
    </TouchableOpacity>
  );
}

export default function ActionBar({ state, onRepair, onFreeze, onPump, onSeal }) {
  const { repairCharges, freezeActive, freezeTimer, pumpCooldown, sealCharges } = state;

  return (
    <View style={styles.bar}>
      <ActionBtn
        icon="🔧"
        label="REPAIR"
        sub={`×${repairCharges}`}
        onPress={onRepair}
        active={repairCharges > 0}
        disabled={repairCharges === 0}
      />
      <ActionBtn
        icon="❄️"
        label="FREEZE"
        sub={freezeActive ? `${Math.ceil(freezeTimer)}s` : null}
        onPress={onFreeze}
        active={freezeActive}
      />
      <ActionBtn
        icon="💧"
        label="PUMP"
        sub={pumpCooldown > 0 ? `${Math.ceil(pumpCooldown)}s` : null}
        onPress={onPump}
        active={pumpCooldown === 0}
        disabled={pumpCooldown > 0}
      />
      <ActionBtn
        icon="🛡️"
        label="SEAL"
        sub={`×${sealCharges}`}
        onPress={onSeal}
        active={sealCharges > 0}
        disabled={sealCharges === 0}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: COLORS.panel,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 6,
  },
  btn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bg,
    gap: 2,
  },
  btnActive: {
    borderColor: COLORS.water,
    backgroundColor: 'rgba(0,100,180,0.15)',
  },
  btnDisabled: { opacity: 0.4 },
  icon: { fontSize: 18 },
  label: {
    color: COLORS.dim,
    fontSize: 9,
    letterSpacing: 1,
    fontFamily: 'monospace',
  },
  labelActive: { color: COLORS.water },
  sub: {
    color: COLORS.safe,
    fontSize: 9,
    fontFamily: 'monospace',
  },
});
