// App.js
import React, { useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import TitleScreen from './src/screens/TitleScreen';
import GameScreen from './src/screens/GameScreen';
import GameOverScreen from './src/screens/GameOverScreen';
import useGameLoop from './src/hooks/useGameLoop';
import { COLORS } from './src/game/constants';

export default function App() {
  const [screen, setScreen] = useState('title');
  const [finalState, setFinalState] = useState(null);
  const [tutorialSeen, setTutorialSeen] = useState(false);

  const handleGameOver = useCallback((state) => {
    setFinalState(state);
    setScreen('gameover');
  }, []);

  const { state, startGame, rotateCell, useRepair, useFreeze, activatePump, useSeal, respondToEvent } =
    useGameLoop(handleGameOver);

  const handleStart = useCallback(() => {
    startGame({});
    setScreen('game');
  }, [startGame]);

  const handleRestart = useCallback(() => {
    startGame({});
    setScreen('game');
  }, [startGame]);

  const handleTitle = useCallback(() => {
    setScreen('title');
  }, []);

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {screen === 'title' && (
        <TitleScreen onStart={handleStart} />
      )}
      {screen === 'game' && state && (
        <GameScreen
          state={state}
          onRotate={rotateCell}
          onRepair={useRepair}
          onFreeze={useFreeze}
          onPump={activatePump}
          onSeal={useSeal}
          onEvent={respondToEvent}
          showTutorial={!tutorialSeen}
          onTutorialDone={() => setTutorialSeen(true)}
        />
      )}
      {screen === 'gameover' && finalState && (
        <GameOverScreen
          state={finalState}
          onRestart={handleRestart}
          onTitle={handleTitle}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
});
