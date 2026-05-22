import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, typography, spacing, borderWidths, borderRadius } from '../theme/gildedAge';

interface Props {
  onStart: () => void;
  loading: boolean;
}

export default function TitleScreen({ onStart, loading }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>THE FINANCIER</Text>
      <View style={styles.ornament} />
      <Text style={styles.subtitle}>A Novel of Gilded Age Philadelphia</Text>
      <Text style={styles.author}>Based on the novel by Theodore Dreiser</Text>
      <View style={styles.spacer} />
      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={onStart}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Loading...' : 'BEGIN'}
        </Text>
      </TouchableOpacity>
      <Text style={styles.footer}>You are Frank Algernon Cowperwood.</Text>
      <Text style={styles.footerSub}>Your choices shape the story.</Text>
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
    fontSize: 36,
    color: colors.gold,
    letterSpacing: 6,
  },
  ornament: {
    width: 60,
    height: 2,
    backgroundColor: colors.gold,
    marginVertical: spacing.lg,
  },
  subtitle: {
    ...typography.body,
    fontSize: 14,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  author: {
    ...typography.label,
    marginTop: spacing.xs,
  },
  spacer: {
    height: 60,
  },
  button: {
    borderWidth: borderWidths.thick,
    borderColor: colors.gold,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl * 2,
    backgroundColor: colors.surface,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonText: {
    ...typography.heading,
    fontSize: 16,
    letterSpacing: 4,
  },
  footer: {
    ...typography.body,
    fontSize: 13,
    color: colors.textMuted,
    marginTop: spacing.xl * 2,
  },
  footerSub: {
    ...typography.body,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: spacing.xs,
    fontStyle: 'italic',
  },
});
