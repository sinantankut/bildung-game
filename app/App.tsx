import React, { useState } from 'react';
import { SafeAreaView, StatusBar, StyleSheet } from 'react-native';
import { SimProvider, useSim } from './src/state/SimContext';
import TitleScreen from './src/screens/TitleScreen';
import SimulationScreen from './src/screens/SimulationScreen';
import { colors } from './src/theme/gildedAge';

function AppInner() {
  const { simState, startSim } = useSim();
  const [started, setStarted] = useState(false);

  if (!started) {
    return (
      <TitleScreen
        onStart={() => {
          setStarted(true);
          startSim('default');
        }}
        loading={simState.loading}
      />
    );
  }

  return <SimulationScreen />;
}

export default function App() {
  return (
    <SimProvider>
      <SafeAreaView style={styles.root}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background} />
        <AppInner />
      </SafeAreaView>
    </SimProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
