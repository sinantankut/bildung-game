import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { colors, borderRadius } from '../theme/gildedAge';
import { getScene } from '../state/assetRegistry';

interface Props {
  illustrationFile?: string | null;
}

export default function SceneIllustration({ illustrationFile }: Props) {
  if (!illustrationFile) return null;

  const source = getScene(illustrationFile);
  if (!source) return null;

  return (
    <View style={styles.container}>
      <Image source={source} style={styles.image} resizeMode="cover" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 8,
  },
  image: {
    width: '100%',
    height: 140,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
