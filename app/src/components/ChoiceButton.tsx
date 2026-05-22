import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing, borderWidths, borderRadius } from '../theme/gildedAge';
import { Choice } from '../types/game';

interface Props {
  choice: Choice;
  onPress: () => void;
  disabled: boolean;
}

export default function ChoiceButton({ choice, onPress, disabled }: Props) {
  return (
    <TouchableOpacity
      style={[styles.button, disabled && styles.buttonDisabled]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Text style={styles.letter}>{choice.letter}.</Text>
      <Text style={styles.text}>{choice.text}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: borderWidths.normal,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  letter: {
    ...typography.figure,
    color: colors.goldDark,
    marginRight: spacing.sm,
    minWidth: 24,
  },
  text: {
    ...typography.choice,
    flex: 1,
  },
});
