import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, Modal, StyleSheet, Dimensions } from 'react-native';
import { colors, spacing, borderRadius, fontFamilies } from '../theme/gildedAge';
import { getPortrait, getScene } from '../state/assetRegistry';
import type { NarrativePayload, NarrativeEventPayload } from '../types/simulation';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface Props {
  visible: boolean;
  narrative: NarrativePayload | NarrativeEventPayload | null;
  onDismiss: () => void;
  onChoose?: (letter: string) => void;
}

export default function NarrativeModal({ visible, narrative, onDismiss, onChoose }: Props) {
  if (!narrative) return null;

  const isEvent = 'choices' in narrative && narrative.choices && narrative.choices.length > 0;
  const sceneIllustration = 'scene_illustration' in narrative ? narrative.scene_illustration : undefined;
  const characterPortrait = 'character_portrait' in narrative ? narrative.character_portrait : undefined;
  const sceneSource = sceneIllustration ? getScene(sceneIllustration) : null;
  const portraitSource = characterPortrait ? getPortrait(characterPortrait) : null;
  const choices = isEvent ? (narrative as NarrativeEventPayload).choices : [];
  const title = isEvent ? (narrative as NarrativeEventPayload).title : '';
  const location = isEvent ? (narrative as NarrativeEventPayload).location : '';

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTextCol}>
              {title ? <Text style={styles.title}>{title}</Text> : null}
              {location ? <Text style={styles.location}>{location}</Text> : null}
            </View>
            {!isEvent && (
              <TouchableOpacity style={styles.closeBtn} onPress={onDismiss}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          {sceneSource && (
            <Image source={sceneSource} style={styles.sceneImg} resizeMode="cover" />
          )}

          <ScrollView style={styles.bodyScroll} contentContainerStyle={styles.bodyContent}>
            {portraitSource && (
              <Image source={portraitSource} style={styles.portraitImg} resizeMode="cover" />
            )}
            <Text style={styles.narrativeText}>{narrative.narrative}</Text>
          </ScrollView>

          {isEvent ? (
            <View style={styles.choicesContainer}>
              {choices.map((c) => (
                <TouchableOpacity
                  key={c.letter}
                  style={styles.choiceBtn}
                  onPress={() => onChoose?.(c.letter)}
                  activeOpacity={0.6}
                >
                  <View style={styles.choiceLetterBadge}>
                    <Text style={styles.choiceLetter}>{c.letter}</Text>
                  </View>
                  <View style={styles.choiceTextCol}>
                    <Text style={styles.choiceText}>{c.text}</Text>
                    {c.hint ? <Text style={styles.choiceHint}>{c.hint}</Text> : null}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <TouchableOpacity style={styles.dismissBtn} onPress={onDismiss} activeOpacity={0.6}>
              <Text style={styles.dismissText}>CONTINUE</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.glassBackdrop,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.cardBg,
    borderTopLeftRadius: borderRadius.lg,
    borderTopRightRadius: borderRadius.lg,
    borderTopWidth: 2,
    borderColor: colors.brass,
    maxHeight: SCREEN_HEIGHT * 0.88,
    minHeight: SCREEN_HEIGHT * 0.5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  headerTextCol: {
    flex: 1,
  },
  title: {
    fontFamily: fontFamilies.display,
    fontWeight: '600',
    fontSize: 20,
    color: colors.brass,
    letterSpacing: 1,
    marginBottom: 2,
  },
  location: {
    fontFamily: fontFamilies.body,
    fontStyle: 'italic',
    fontSize: 13,
    color: colors.newsprint,
  },
  closeBtn: {
    padding: spacing.sm,
    marginLeft: spacing.sm,
  },
  closeText: {
    color: colors.sepia,
    fontSize: 20,
  },
  sceneImg: {
    width: '100%',
    height: 80,
    opacity: 0.7,
  },
  bodyScroll: {
    flex: 1,
  },
  bodyContent: {
    padding: spacing.lg,
    paddingTop: spacing.md,
  },
  portraitImg: {
    width: 56,
    height: 74,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.brassEngraved,
    marginBottom: spacing.md,
    alignSelf: 'center',
  },
  narrativeText: {
    fontFamily: fontFamilies.body,
    fontSize: 17,
    lineHeight: 28,
    color: colors.cream,
  },
  choicesContainer: {
    borderTopWidth: 1,
    borderTopColor: colors.brassEngraved,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  choiceBtn: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 14,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.sm,
    marginBottom: 2,
  },
  choiceLetterBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.darkerBar,
    borderWidth: 1.5,
    borderColor: colors.brass,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    marginTop: 2,
  },
  choiceLetter: {
    fontFamily: fontFamilies.display,
    fontWeight: '700',
    fontSize: 16,
    color: colors.brass,
  },
  choiceTextCol: {
    flex: 1,
  },
  choiceText: {
    fontFamily: fontFamilies.body,
    fontSize: 15,
    color: colors.cream,
    lineHeight: 22,
  },
  choiceHint: {
    fontFamily: fontFamilies.body,
    fontStyle: 'italic',
    fontSize: 11,
    color: colors.sepia,
    marginTop: 4,
    lineHeight: 16,
  },
  dismissBtn: {
    borderTopWidth: 1,
    borderTopColor: colors.brassEngraved,
    paddingVertical: 16,
    alignItems: 'center',
  },
  dismissText: {
    fontFamily: fontFamilies.body,
    fontWeight: '500',
    fontSize: 14,
    color: colors.brass,
    letterSpacing: 4,
  },
});
