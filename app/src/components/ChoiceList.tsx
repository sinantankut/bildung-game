import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Choice } from '../types/game';
import { colors, spacing } from '../theme/gildedAge';
import ChoiceButton from './ChoiceButton';

interface Props {
  choices: Choice[];
  onChoose: (letter: string) => void;
  disabled: boolean;
}

export default function ChoiceList({ choices, onChoose, disabled }: Props) {
  return (
    <View style={styles.container}>
      {choices.map((choice) => (
        <ChoiceButton
          key={choice.letter}
          choice={choice}
          onPress={() => onChoose(choice.letter)}
          disabled={disabled}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    backgroundColor: colors.background,
  },
});
