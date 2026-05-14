// src/components/PipeCell.js
import React, { useCallback } from 'react';
import { TouchableOpacity, StyleSheet, View, Text } from 'react-native';
import Svg, { G, Line, Path, Circle, Text as SvgText } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { COLORS } from '../game/constants';

const SIZE = 52;
const GUIDE_COLOR = 'rgba(255,200,80,0.9)';

function getOpenDirs(type, rotation) {
  const norm = ((rotation % 360) + 360) % 360;
  const base = {
    straight: ['left', 'right'],
    elbow: ['left', 'up'],
    tee: ['left', 'right', 'up'],
    cross: ['left', 'right', 'up', 'down'],
    valve: ['up'],
    deadend: ['up'],
  }[type] || [];

  const rotateDir = (dir) => {
    if (norm === 0) return dir;
    const order = ['up', 'right', 'down', 'left'];
    const idx = order.indexOf(dir);
    if (idx === -1) return dir;
    return order[(idx + norm / 90) % 4];
  };

  return base.map(rotateDir);
}

function PipeSvg({ type, rotation, state, flowPhase = 0 }) {
  const isFlowing = state === 'flowing';
  const isBroken = state === 'broken';
  const flowColor = isBroken ? COLORS.danger : isFlowing ? COLORS.safe : COLORS.water;
  const baseColor = '#224968';
  const sw = 12;
  const innerSw = 7;
  const half = SIZE / 2;
  const arm = half * 0.82;
  const flowT = (flowPhase * 1.8) % 1;
  const dirs = getOpenDirs(type, rotation);

  const renderPath = (stroke, strokeWidth) => {
    switch (type) {
      case 'straight':
        return <Line x1={half - arm} y1={half} x2={half + arm} y2={half} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" />;
      case 'elbow':
        return (
          <Path
            d={`M ${half - arm} ${half} L ${half} ${half} L ${half} ${half - arm}`}
            stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" fill="none"
          />
        );
      case 'tee':
        return (
          <>
            <Line x1={half - arm} y1={half} x2={half + arm} y2={half} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" />
            <Line x1={half} y1={half} x2={half} y2={half - arm} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" />
          </>
        );
      case 'cross':
        return (
          <>
            <Line x1={half - arm} y1={half} x2={half + arm} y2={half} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" />
            <Line x1={half} y1={half - arm} x2={half} y2={half + arm} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" />
          </>
        );
      case 'valve':
        return (
          <>
            <Line x1={half} y1={half + arm * 0.1} x2={half} y2={half - arm} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" />
            <Circle cx={half} cy={half + arm * 0.25} r={strokeWidth * 0.35} fill={stroke} />
          </>
        );
      case 'deadend':
        return (
          <>
            <Line x1={half} y1={half} x2={half} y2={half - arm} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" />
            <Circle cx={half} cy={half - arm} r={strokeWidth * 0.3} fill={stroke} />
          </>
        );
      case 'drain':
        return (
          <>
            <Circle cx={half} cy={half} r={14} stroke={COLORS.safe} strokeWidth={2} fill="rgba(0,255,136,0.1)" />
            <SvgText x={half} y={half + 6} textAnchor="middle" fontSize={14} fill={COLORS.safe}>▼</SvgText>
          </>
        );
      case 'source':
        return (
          <>
            <Circle cx={half} cy={half} r={14} stroke={COLORS.danger} strokeWidth={2} fill="rgba(255,50,50,0.1)" />
            <SvgText x={half} y={half + 6} textAnchor="middle" fontSize={14} fill={COLORS.danger}>▲</SvgText>
          </>
        );
      default: return null;
    }
  };

  return (
    <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
      <G rotation={rotation} origin={`${half}, ${half}`}>
        {(type === 'source' || type === 'drain') ? (
          renderPath(flowColor, innerSw)
        ) : (
          <>
            {renderPath(baseColor, sw)}
            {renderPath(flowColor, innerSw)}
            <Circle cx={half} cy={half} r={3} fill={flowColor} />
          </>
        )}
      </G>
      {isFlowing && (
        <G>
          {dirs.map((dir) => {
            let x = half;
            let y = half;
            const p = 0.15 + flowT * 0.75;
            if (dir === 'up') y = half - arm * p;
            if (dir === 'down') y = half + arm * p;
            if (dir === 'left') x = half - arm * p;
            if (dir === 'right') x = half + arm * p;
            return <Circle key={dir} cx={x} cy={y} r={2.2} fill="#d8fbff" opacity={0.9} />;
          })}
        </G>
      )}
    </Svg>
  );
}

export default function PipeCell({ cell, floorIdx, cellIdx, onRotate, disabled, flowPhase }) {
  const handlePress = useCallback(() => {
    if (disabled || cell.jammed || cell.state === 'broken' || cell.type === 'drain' || cell.type === 'source') return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onRotate(floorIdx, cellIdx);
  }, [disabled, cell.type, onRotate, floorIdx, cellIdx]);

  const isInteractive = cell.type !== 'drain' && cell.type !== 'source';
  const guideDirs = isInteractive ? getOpenDirs(cell.type, cell.targetRotation) : [];
  const borderColor =
    cell.state === 'flowing' ? COLORS.safe :
    cell.state === 'broken' ? COLORS.danger :
    cell.jammed ? COLORS.warn :
    COLORS.border;

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={isInteractive ? 0.7 : 1}
      style={[styles.cell, { borderColor }]}
    >
      {isInteractive && (
        <View pointerEvents="none" style={styles.guideLayer}>
          {guideDirs.includes('up') && <View style={[styles.guideTick, styles.guideUp]} />}
          {guideDirs.includes('right') && <View style={[styles.guideTick, styles.guideRight]} />}
          {guideDirs.includes('down') && <View style={[styles.guideTick, styles.guideDown]} />}
          {guideDirs.includes('left') && <View style={[styles.guideTick, styles.guideLeft]} />}
        </View>
      )}
      <PipeSvg type={cell.type} rotation={cell.rotation} state={cell.state} flowPhase={flowPhase} />
      {cell.state === 'broken' && (
        <View style={styles.brokenOverlay} pointerEvents="none" />
      )}
      {cell.jammed && (
        <View style={styles.jamOverlay} pointerEvents="none">
          <Text style={styles.jamText}>LOCK</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cell: {
    width: SIZE, height: SIZE,
    borderWidth: 1.5,
    borderRadius: 4,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 2,
  },
  brokenOverlay: {
    position: 'absolute',
    top: 2, right: 2,
    width: 8, height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.danger,
    opacity: 0.8,
  },
  jamOverlay: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    paddingHorizontal: 3,
    paddingVertical: 1,
    backgroundColor: 'rgba(255,170,0,0.15)',
    borderRadius: 3,
    borderWidth: 1,
    borderColor: COLORS.warn,
  },
  jamText: {
    color: COLORS.warn,
    fontSize: 8,
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
  guideLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  guideTick: {
    position: 'absolute',
    width: 12,
    height: 4,
    borderRadius: 3,
    backgroundColor: GUIDE_COLOR,
    shadowColor: GUIDE_COLOR,
    shadowOpacity: 0.45,
    shadowRadius: 3,
  },
  guideUp: {
    top: 3,
    left: (SIZE - 12) / 2,
  },
  guideRight: {
    right: 3,
    top: (SIZE - 4) / 2,
    transform: [{ rotate: '90deg' }],
  },
  guideDown: {
    bottom: 3,
    left: (SIZE - 12) / 2,
  },
  guideLeft: {
    left: 3,
    top: (SIZE - 4) / 2,
    transform: [{ rotate: '90deg' }],
  },
});
