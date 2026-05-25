import React from 'react';
import { ScrollView, Text, Image, View, StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, fontFamilies } from '../theme/gildedAge';
import { getPortrait } from '../state/assetRegistry';

interface Props {
  narrative: string;
  scene: string;
  characterPortrait?: string | null;
}

export default function NarrativePane({ narrative, scene, characterPortrait }: Props) {
  const portraitSource = characterPortrait ? getPortrait(characterPortrait) : null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sceneHeader}>{scene}</Text>
      {portraitSource && (
        <View style={styles.portraitWrapper}>
          <Image source={portraitSource} style={styles.portrait} resizeMode="cover" />
        </View>
      )}
      <Text style={styles.body}>{narrative}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 2,
    backgroundColor: colors.screenBg,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  sceneHeader: {
    fontFamily: fontFamilies.label,
    fontWeight: '600',
    fontSize: 11,
    color: colors.brassEngraved,
    letterSpacing: 2,
    marginBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.brassEngraved,
    paddingBottom: spacing.sm,
  },
  portraitWrapper: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  portrait: {
    width: 80,
    height: 106,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.brassEngraved,
  },
  body: {
    fontFamily: fontFamilies.body,
    fontSize: 16,
    lineHeight: 26,
    color: colors.cream,
  },
});
