// src/components/TutorialOverlay.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../game/constants';

const STEPS = [
  'Rotate pipes to connect source to drain. Moving droplets show real flow.',
  'Amber edge ticks show each tile target orientation.',
  'Pressure nodes require 2 live inputs. Activate them to slow flood.',
  'Build combo: chain flow-improving rotations quickly for score multiplier.',
  'Locked pipes cannot rotate until repaired. Broken pipes stop flow entirely.',
];

export default function TutorialOverlay({ step, onNext, onDone }) {
  const isLast = step >= STEPS.length - 1;
  return (
    <View style={styles.wrap}>
      <View style={styles.card}>
        <Text style={styles.title}>TUTORIAL {step + 1}/{STEPS.length}</Text>
        <Text style={styles.body}>{STEPS[step]}</Text>
        <TouchableOpacity style={styles.btn} onPress={isLast ? onDone : onNext}>
          <Text style={styles.btnText}>{isLast ? 'START RUN' : 'NEXT'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  card: {
    width: '88%',
    backgroundColor: 'rgba(5,13,26,0.96)',
    borderWidth: 2,
    borderColor: COLORS.water,
    borderRadius: 8,
    padding: 14,
    gap: 10,
  },
  title: {
    color: COLORS.water,
    fontFamily: 'monospace',
    letterSpacing: 1,
    fontSize: 12,
  },
  body: {
    color: COLORS.text,
    fontFamily: 'monospace',
    fontSize: 12,
    lineHeight: 18,
  },
  btn: {
    alignSelf: 'flex-end',
    borderWidth: 1,
    borderColor: COLORS.safe,
    backgroundColor: 'rgba(0,255,136,0.12)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  btnText: {
    color: COLORS.safe,
    fontFamily: 'monospace',
    fontSize: 11,
  },
});
