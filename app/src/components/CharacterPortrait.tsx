import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing, borderRadius } from '../theme/gildedAge';
import { getPortrait } from '../state/assetRegistry';

interface Props {
  portraitFile?: string | null;
  name?: string;
}

export default function CharacterPortrait({ portraitFile, name }: Props) {
  if (!portraitFile) return null;

  const source = getPortrait(portraitFile);
  if (!source) return null;

  return (
    <View style={styles.container}>
      <Image
        source={source}
        style={styles.image}
        resizeMode="cover"
      />
      {name && <Text style={styles.name}>{name}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  image: {
    width: 72,
    height: 96,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.goldDark,
  },
  name: {
    ...typography.label,
    marginTop: spacing.xs,
    fontSize: 8,
  },
});
