// src/screens/GameOverScreen.js
import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { COLORS } from '../game/constants';

const MESSAGES = [
  'Station Alpha-7 is lost. The ocean claims another.',
  'All hands accounted for. All hands lost.',
  'Emergency protocols failed. Hull integrity: 0%.',
  'The flood wins this round. Redeploy and try again.',
];

export default function GameOverScreen({ state, onRestart, onTitle }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    Animated.spring(anim, { toValue: 1, useNativeDriver: true, delay: 200 }).start();
  }, []);

  const msg = MESSAGES[Math.floor(state.score % MESSAGES.length)];

  return (
    <LinearGradient colors={['rgba(5,13,26,0.98)', '#050d1a']} style={styles.screen}>
      <Animated.View style={[styles.content, {
        opacity: anim,
        transform: [{ scale: anim.interpolate({ inputRange: [0,1], outputRange: [0.85, 1] }) }]
      }]}>
        <Text style={styles.title}>FLOODED</Text>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statVal}>{state.score}</Text>
            <Text style={styles.statLabel}>SCORE</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statVal}>{state.depth}m</Text>
            <Text style={styles.statLabel}>DEPTH</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statVal}>{Math.floor(state.elapsed)}s</Text>
            <Text style={styles.statLabel}>SURVIVED</Text>
          </View>
        </View>

        <Text style={styles.msg}>{msg}</Text>

        <TouchableOpacity style={styles.primaryBtn} onPress={onRestart} activeOpacity={0.8}>
          <Text style={styles.primaryBtnText}>REDEPLOY</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryBtn} onPress={onTitle} activeOpacity={0.8}>
          <Text style={styles.secondaryBtnText}>MAIN SCREEN</Text>
        </TouchableOpacity>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { alignItems: 'center', gap: 24, paddingHorizontal: 32 },
  title: {
    color: COLORS.danger,
    fontSize: 52,
    fontWeight: '900',
    letterSpacing: 8,
    textShadowColor: 'rgba(255,50,50,0.4)',
    textShadowRadius: 20,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    backgroundColor: COLORS.panel,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    padding: 20,
    width: '100%',
    justifyContent: 'center',
  },
  stat: { alignItems: 'center', minWidth: 60 },
  statVal: { color: COLORS.water, fontSize: 24, fontWeight: '700', fontFamily: 'monospace' },
  statLabel: { color: COLORS.dim, fontSize: 9, letterSpacing: 2, marginTop: 4, fontFamily: 'monospace' },
  statDivider: { width: 1, height: 30, backgroundColor: COLORS.border },
  msg: {
    color: COLORS.dim,
    fontSize: 12,
    textAlign: 'center',
    fontFamily: 'monospace',
    lineHeight: 20,
  },
  primaryBtn: {
    borderWidth: 2,
    borderColor: COLORS.water,
    paddingHorizontal: 48,
    paddingVertical: 14,
    borderRadius: 2,
    width: '100%',
    alignItems: 'center',
  },
  primaryBtnText: {
    color: COLORS.water,
    fontWeight: '700',
    fontSize: 15,
    letterSpacing: 5,
    fontFamily: 'monospace',
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: COLORS.dim,
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 2,
    width: '100%',
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: COLORS.dim,
    fontSize: 12,
    letterSpacing: 3,
    fontFamily: 'monospace',
  },
});
