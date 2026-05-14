// src/components/NotifToast.js
import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { COLORS } from '../game/constants';

function Toast({ notif, onExpire }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.timing(anim, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(1600),
      Animated.timing(anim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => onExpire(notif.id));
  }, []);

  const borderColor = notif.type === 'bad' ? COLORS.danger : notif.type === 'warn' ? COLORS.warn : COLORS.safe;
  const textColor = borderColor;

  return (
    <Animated.View style={[
      styles.toast,
      { borderLeftColor: borderColor, opacity: anim, transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }] }
    ]}>
      <Text style={[styles.msg, { color: textColor }]}>{notif.msg}</Text>
    </Animated.View>
  );
}

export default function NotifToast({ notifications, onExpire }) {
  return (
    <View style={styles.container} pointerEvents="none">
      {notifications.map(n => (
        <Toast key={n.id} notif={n} onExpire={onExpire} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 8, right: 8,
    gap: 4,
    zIndex: 40,
    alignItems: 'flex-end',
  },
  toast: {
    backgroundColor: 'rgba(5,13,26,0.95)',
    borderLeftWidth: 3,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 2,
    maxWidth: 200,
  },
  msg: {
    fontFamily: 'monospace',
    fontSize: 10,
    letterSpacing: 1,
  },
});
