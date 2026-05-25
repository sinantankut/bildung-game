import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, fontFamilies } from '../theme/gildedAge';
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
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.brassEngraved,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  letter: {
    fontFamily: fontFamilies.display,
    fontWeight: '700',
    fontSize: 18,
    color: colors.brass,
    marginRight: spacing.sm,
    minWidth: 24,
  },
  text: {
    fontFamily: fontFamilies.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.cream,
    flex: 1,
  },
});
