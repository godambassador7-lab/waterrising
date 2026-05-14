// src/components/WaterVisual.js
import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../game/constants';

export default function WaterVisual({ waterLevel }) {
  const waveAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(waveAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
        Animated.timing(waveAnim, { toValue: 0, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const waveTranslate = waveAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['-5%', '5%'],
  });

  const dangerLevel = waterLevel > 75;
  const warnLevel = waterLevel > 50;

  return (
    <View style={[styles.container, { height: `${waterLevel}%` }]} pointerEvents="none">
      {/* Wave surface */}
      <Animated.View style={[styles.waveSurface, { transform: [{ translateX: waveTranslate }] }]} />

      {/* Water body */}
      <LinearGradient
        colors={
          dangerLevel
            ? ['rgba(180,0,0,0.5)', 'rgba(100,0,0,0.9)']
            : warnLevel
            ? ['rgba(150,80,0,0.5)', 'rgba(80,40,0,0.9)']
            : ['rgba(0,150,220,0.5)', 'rgba(0,60,140,0.95)']
        }
        style={StyleSheet.absoluteFill}
      />

      {/* Shimmer */}
      <View style={styles.shimmer} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    zIndex: 1,
  },
  waveSurface: {
    position: 'absolute',
    top: -10, left: '-10%', right: '-10%',
    height: 20,
    backgroundColor: 'rgba(0,200,255,0.3)',
    borderRadius: 10,
    zIndex: 2,
  },
  shimmer: {
    position: 'absolute',
    top: '20%', left: '10%',
    width: '30%', height: '40%',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 40,
    transform: [{ rotate: '-20deg' }],
  },
});
