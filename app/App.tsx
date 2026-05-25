import React, { useState } from 'react';
import { SafeAreaView, StatusBar, View, StyleSheet } from 'react-native';
import { SimProvider, useSim } from './src/state/SimContext';
import TitleScreen from './src/screens/TitleScreen';
import SimulationScreen from './src/screens/SimulationScreen';
import { useAppFonts } from './src/hooks/useAppFonts';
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
  const { fontsLoaded, fontError } = useAppFonts();

  if (!fontsLoaded && !fontError) {
    return (
      <SafeAreaView style={styles.loadingRoot}>
        <StatusBar barStyle="light-content" backgroundColor={colors.screenBg} />
      </SafeAreaView>
    );
  }

  return (
    <SimProvider>
      <SafeAreaView style={styles.root}>
        <StatusBar barStyle="light-content" backgroundColor={colors.screenBg} />
        <AppInner />
      </SafeAreaView>
    </SimProvider>
  );
}

const styles = StyleSheet.create({
  loadingRoot: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },
  root: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },
});
