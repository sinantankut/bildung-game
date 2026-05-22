import React, { useState } from 'react';
import { SafeAreaView, StatusBar, StyleSheet } from 'react-native';
import { GameProvider, useGame } from './src/state/GameContext';
import TitleScreen from './src/screens/TitleScreen';
import GameScreen from './src/screens/GameScreen';
import { colors } from './src/theme/gildedAge';

function AppContent() {
  const { uiState, startGame } = useGame();
  const [gameStarted, setGameStarted] = useState(false);

  if (!gameStarted) {
    return (
      <TitleScreen
        onStart={() => {
          setGameStarted(true);
          startGame();
        }}
        loading={uiState.loading}
      />
    );
  }

  return <GameScreen />;
}

export default function App() {
  return (
    <GameProvider>
      <SafeAreaView style={styles.root}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background} />
        <AppContent />
      </SafeAreaView>
    </GameProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
