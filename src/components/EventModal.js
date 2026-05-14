// src/components/EventModal.js
import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS } from '../game/constants';

export default function EventModal({ event, onRespond }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Animated.spring(anim, { toValue: 1, useNativeDriver: true, tension: 100 }).start();
  }, []);

  const containerStyle = {
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-40, 0] }) }],
  };

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <View style={styles.modal}>
        <View style={styles.header}>
          <Text style={styles.icon}>{event.icon}</Text>
          <Text style={styles.title}>{event.title}</Text>
        </View>
        <Text style={styles.desc}>{event.desc}</Text>
        <View style={styles.btns}>
          <TouchableOpacity
            style={[styles.btn, styles.btnGood]}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); onRespond(true); }}
            activeOpacity={0.8}
          >
            <Text style={styles.btnGoodText}>{event.good}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.btn, styles.btnBad]}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onRespond(false); }}
            activeOpacity={0.8}
          >
            <Text style={styles.btnBadText}>{event.bad}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 12, left: 12, right: 12,
    zIndex: 50,
  },
  modal: {
    backgroundColor: 'rgba(5,13,26,0.97)',
    borderWidth: 2,
    borderColor: COLORS.warn,
    borderRadius: 6,
    padding: 14,
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  icon: { fontSize: 28 },
  title: {
    color: COLORS.warn,
    fontFamily: 'monospace',
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 2,
  },
  desc: {
    color: COLORS.text,
    fontSize: 12,
    fontFamily: 'monospace',
    lineHeight: 18,
  },
  btns: { flexDirection: 'row', gap: 10 },
  btn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 4,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  btnGood: { borderColor: COLORS.safe, backgroundColor: 'rgba(0,255,136,0.1)' },
  btnBad: { borderColor: COLORS.danger, backgroundColor: 'rgba(255,50,50,0.1)' },
  btnGoodText: { color: COLORS.safe, fontFamily: 'monospace', fontWeight: '700', fontSize: 12, letterSpacing: 1 },
  btnBadText: { color: COLORS.danger, fontFamily: 'monospace', fontWeight: '700', fontSize: 12, letterSpacing: 1 },
});
