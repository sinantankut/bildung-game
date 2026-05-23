import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, Modal, StyleSheet, Dimensions } from 'react-native';
import { colors, typography, spacing, borderRadius } from '../theme/gildedAge';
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

          {/* Scene image — small, atmospheric */}
          {sceneSource && (
            <Image source={sceneSource} style={styles.sceneImg} resizeMode="cover" />
          )}

          {/* Narrative body */}
          <ScrollView style={styles.bodyScroll} contentContainerStyle={styles.bodyContent}>
            {portraitSource && (
              <Image source={portraitSource} style={styles.portraitImg} resizeMode="cover" />
            )}
            <Text style={styles.narrativeText}>{narrative.narrative}</Text>
          </ScrollView>

          {/* Choices */}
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
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    borderTopWidth: 2,
    borderColor: colors.goldDark,
    maxHeight: SCREEN_HEIGHT * 0.88,
    minHeight: SCREEN_HEIGHT * 0.5,
  },

  /* Header */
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
    fontFamily: 'Georgia, serif',
    fontSize: 20,
    fontWeight: '700',
    color: colors.gold,
    letterSpacing: 1,
    marginBottom: 2,
  },
  location: {
    fontFamily: 'Georgia, serif',
    fontSize: 13,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  closeBtn: {
    padding: spacing.sm,
    marginLeft: spacing.sm,
  },
  closeText: {
    color: colors.textMuted,
    fontSize: 20,
  },

  /* Scene image */
  sceneImg: {
    width: '100%',
    height: 80,
    opacity: 0.7,
  },

  /* Narrative body */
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
    borderColor: colors.goldDark,
    marginBottom: spacing.md,
    alignSelf: 'center',
  },
  narrativeText: {
    fontFamily: 'Georgia, serif',
    fontSize: 17,
    lineHeight: 28,
    color: colors.text,
  },

  /* Choices */
  choicesContainer: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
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
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.goldDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    marginTop: 2,
  },
  choiceLetter: {
    fontFamily: 'Georgia, serif',
    fontSize: 16,
    fontWeight: '700',
    color: colors.gold,
  },
  choiceTextCol: {
    flex: 1,
  },
  choiceText: {
    fontFamily: 'Georgia, serif',
    fontSize: 15,
    color: colors.text,
    lineHeight: 22,
  },
  choiceHint: {
    fontFamily: 'Georgia, serif',
    fontSize: 11,
    color: colors.textMuted,
    fontStyle: 'italic',
    marginTop: 4,
    lineHeight: 16,
  },

  /* Dismiss */
  dismissBtn: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: 16,
    alignItems: 'center',
  },
  dismissText: {
    fontFamily: 'Georgia, serif',
    fontSize: 14,
    color: colors.gold,
    letterSpacing: 4,
    fontWeight: '700',
  },
});
