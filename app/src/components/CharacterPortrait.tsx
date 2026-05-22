import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing, borderRadius } from '../theme/gildedAge';

interface Props {
  portraitFile?: string;
  name?: string;
}

export default function CharacterPortrait({ portraitFile, name }: Props) {
  if (!portraitFile) return null;

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: `asset://portraits/${portraitFile}` }}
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
    marginVertical: spacing.md,
  },
  image: {
    width: 120,
    height: 160,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.goldDark,
  },
  name: {
    ...typography.label,
    marginTop: spacing.xs,
  },
});
