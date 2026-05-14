// src/screens/TitleScreen.js
import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../game/constants';

export default function TitleScreen({ onStart }) {
  const titleAnim = useRef(new Animated.Value(0)).current;
  const waterAnim = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    Animated.timing(titleAnim, { toValue: 1, duration: 800, useNativeDriver: true }).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(waterAnim, { toValue: 0.65, duration: 2000, useNativeDriver: false }),
        Animated.timing(waterAnim, { toValue: 0.4, duration: 2000, useNativeDriver: false }),
      ])
    ).start();
  }, []);

  return (
    <LinearGradient
      colors={['#050d1a', '#061428', '#050d1a']}
      style={styles.screen}
    >
      <Animated.View style={[styles.content, { opacity: titleAnim, transform: [{ translateY: titleAnim.interpolate({ inputRange: [0,1], outputRange: [30, 0] }) }] }]}>
        <Text style={styles.preTitle}>EMERGENCY PROTOCOL</Text>
        <Text style={styles.title}>WATER{'\n'}RISING</Text>
        <Text style={styles.subtitle}>SUBSEA STATION ALPHA-7</Text>

        {/* Mini water preview */}
        <View style={styles.preview}>
          <Animated.View style={[styles.previewWater, { height: waterAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}>
            <LinearGradient colors={['rgba(0,150,220,0.6)', 'rgba(0,60,140,0.9)']} style={StyleSheet.absoluteFill} />
          </Animated.View>
          <Text style={styles.previewLabel}>RISING</Text>
        </View>

        <TouchableOpacity style={styles.btn} onPress={onStart} activeOpacity={0.8}>
          <Text style={styles.btnText}>DEPLOY</Text>
        </TouchableOpacity>

        <Text style={styles.tip}>
          Rotate pipes to redirect water into drains.{'\n'}
          Respond to emergencies. Survive.
        </Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20 },
  content: { alignItems: 'center', gap: 20 },
  preTitle: {
    color: COLORS.dim,
    fontSize: 11,
    letterSpacing: 6,
    fontFamily: 'monospace',
    textTransform: 'uppercase',
  },
  title: {
    color: COLORS.water,
    fontSize: 60,
    fontWeight: '900',
    letterSpacing: 6,
    textAlign: 'center',
    lineHeight: 64,
    textShadowColor: COLORS.waterGlow,
    textShadowRadius: 20,
  },
  subtitle: {
    color: COLORS.dim,
    fontSize: 10,
    letterSpacing: 4,
    fontFamily: 'monospace',
  },
  preview: {
    width: 240, height: 120,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: COLORS.panel,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewWater: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
  },
  previewLabel: {
    color: COLORS.water,
    fontSize: 10,
    letterSpacing: 4,
    fontFamily: 'monospace',
    textShadowColor: COLORS.water,
    textShadowRadius: 8,
  },
  btn: {
    borderWidth: 2,
    borderColor: COLORS.water,
    paddingHorizontal: 48,
    paddingVertical: 14,
    borderRadius: 2,
    backgroundColor: 'transparent',
  },
  btnText: {
    color: COLORS.water,
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 5,
    fontFamily: 'monospace',
  },
  tip: {
    color: COLORS.dim,
    fontSize: 11,
    textAlign: 'center',
    fontFamily: 'monospace',
    lineHeight: 18,
  },
});
