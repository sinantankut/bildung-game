import React, { useState } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, Modal } from 'react-native';
import { useGame } from '../state/GameContext';
import NarrativePane from '../components/NarrativePane';
import SceneIllustration from '../components/SceneIllustration';
import ChoiceList from '../components/ChoiceList';
import Ledger from '../components/Ledger';
import EndScreen from '../components/EndScreen';
import { colors, fontFamilies } from '../theme/gildedAge';

export default function GameScreen() {
  const { uiState, chooseOption, startGame } = useGame();
  const [showLedger, setShowLedger] = useState(false);

  if (uiState.error) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: colors.copper, fontFamily: fontFamilies.body, fontSize: 16 }}>
          {uiState.error}
        </Text>
        <Text
          style={{ color: colors.cream, fontFamily: fontFamilies.body, marginTop: 16 }}
          onPress={startGame}
        >
          Tap to retry
        </Text>
      </View>
    );
  }

  if (uiState.narrative === '' && !uiState.loading) {
    return <View style={styles.container} />;
  }

  return (
    <View style={styles.container}>
      <SceneIllustration illustrationFile={uiState.sceneIllustration} />

      <NarrativePane
        narrative={uiState.narrative}
        scene={uiState.state.scene}
        characterPortrait={uiState.characterPortrait}
      />

      {uiState.loading && (
        <ActivityIndicator
          size="small"
          color={colors.brass}
          style={styles.loader}
        />
      )}

      {!uiState.loading && uiState.choices.length > 0 && (
        <ChoiceList
          choices={uiState.choices}
          onChoose={chooseOption}
          disabled={uiState.loading}
        />
      )}

      <Text style={styles.swipeHint} onPress={() => setShowLedger(true)}>
        ↑ Ledger
      </Text>

      <Modal visible={showLedger} animationType="slide" transparent={false}>
        <View style={styles.modalContainer}>
          <Ledger state={uiState.state} />
          <Text style={styles.closeLedger} onPress={() => setShowLedger(false)}>
            ↓ Close Ledger
          </Text>
        </View>
      </Modal>

      <Modal visible={uiState.choices.length === 0 && uiState.narrative !== '' && !uiState.loading}>
        <EndScreen
          endingType={uiState.state.chapter_phase}
          narrative={uiState.narrative}
          onRestart={startGame}
        />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },
  centered: {
    flex: 1,
    backgroundColor: colors.screenBg,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loader: {
    paddingVertical: 16,
  },
  swipeHint: {
    textAlign: 'center',
    color: colors.sepia,
    fontFamily: fontFamilies.body,
    fontSize: 11,
    letterSpacing: 2,
    paddingVertical: 8,
    backgroundColor: colors.screenBg,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },
  closeLedger: {
    textAlign: 'center',
    color: colors.brassEngraved,
    fontFamily: fontFamilies.body,
    fontSize: 11,
    letterSpacing: 2,
    paddingVertical: 12,
  },
});
