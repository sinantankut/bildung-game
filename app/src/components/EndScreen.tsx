import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, typography, spacing, borderWidths, borderRadius } from '../theme/gildedAge';

interface Props {
  endingType: string;
  narrative: string;
  onRestart: () => void;
}

const endingLabels: Record<string, string> = {
  ruin: 'Financial Ruin',
  triumph: 'Triumph',
  death: 'Death',
  timeline_end: 'End of an Era',
};

export default function EndScreen({ endingType, narrative, onRestart }: Props) {
  const label = endingLabels[endingType] || 'The End';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{label}</Text>
      <Text style={styles.body}>{narrative}</Text>
      <TouchableOpacity style={styles.button} onPress={onRestart}>
        <Text style={styles.buttonText}>Begin a New Story</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  title: {
    ...typography.heading,
    fontSize: 28,
    marginBottom: spacing.lg,
    color: colors.gold,
  },
  body: {
    ...typography.body,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  button: {
    backgroundColor: colors.surface,
    borderWidth: borderWidths.thick,
    borderColor: colors.gold,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  buttonText: {
    ...typography.heading,
    fontSize: 14,
    color: colors.gold,
  },
});
