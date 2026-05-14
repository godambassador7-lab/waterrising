// src/screens/GameScreen.js
import React, { useState, useCallback } from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import HUD from '../components/HUD';
import FloorPanel from '../components/FloorPanel';
import ActionBar from '../components/ActionBar';
import EventModal from '../components/EventModal';
import NotifToast from '../components/NotifToast';
import WaterVisual from '../components/WaterVisual';
import TutorialOverlay from '../components/TutorialOverlay';
import { COLORS } from '../game/constants';

export default function GameScreen({ state, onRotate, onRepair, onFreeze, onPump, onSeal, onEvent, showTutorial, onTutorialDone }) {
  const [expiredNotifs, setExpiredNotifs] = useState([]);
  const [tutorialStep, setTutorialStep] = useState(0);

  const handleExpire = useCallback((id) => {
    setExpiredNotifs(prev => [...prev, id]);
  }, []);

  const visibleNotifs = (state.notifications || []).filter(n => !expiredNotifs.includes(n.id));

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.panel} />

      <HUD state={state} />

      <View style={styles.gameArea}>
        <WaterVisual waterLevel={state.waterLevel} />

        <View style={styles.floors}>
          {state.floors.map((floor, fi) => (
            <FloorPanel
              key={floor.id}
              floor={floor}
              floorIdx={fi}
              onRotate={onRotate}
              isActive={fi === state.activeFloorIdx}
              flowPhase={state.elapsed}
            />
          ))}
        </View>

        {state.activeEvent && (
          <EventModal event={state.activeEvent} onRespond={onEvent} />
        )}

        <NotifToast notifications={visibleNotifs} onExpire={handleExpire} />
        {showTutorial && (
          <TutorialOverlay
            step={tutorialStep}
            onNext={() => setTutorialStep((s) => s + 1)}
            onDone={onTutorialDone}
          />
        )}
      </View>

      <ActionBar
        state={state}
        onRepair={onRepair}
        onFreeze={onFreeze}
        onPump={onPump}
        onSeal={onSeal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  gameArea: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  floors: {
    flex: 1,
    flexDirection: 'column-reverse',
    zIndex: 2,
  },
});
