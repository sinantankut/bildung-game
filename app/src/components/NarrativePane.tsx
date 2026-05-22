import React from 'react';
import { ScrollView, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing } from '../theme/gildedAge';

interface Props {
  narrative: string;
  scene: string;
}

export default function NarrativePane({ narrative, scene }: Props) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sceneHeader}>{scene}</Text>
      <Text style={styles.body}>{narrative}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 2,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  sceneHeader: {
    ...typography.label,
    marginBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: spacing.sm,
  },
  body: {
    ...typography.body,
  },
});
