import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, fontFamilies } from '../theme/gildedAge';
import AttributeBar from './AttributeBar';

interface Props {
  visible: boolean;
  attributes: Record<string, number>;
  traits: string[];
  reputation: number;
  legalExposure: number;
  chapterPhase: string;
  playerAge: number;
  currentDate: string;
  leverageGauge: number;
  scandalCounter: number;
  onClose: () => void;
}

const STAT_COLORS: Record<string, string> = {
  ACUMEN: colors.brass,
  CUNNING: colors.copper,
  CHARISMA: '#263f5c',
  STEEL: '#8f2b1e',
  ERUDITION: '#2d5a27',
};

const STAT_LABELS: Record<string, string> = {
  ACUMEN: 'Financial intelligence — spotting opportunities, calculating risk.',
  CUNNING: 'Strategic mind — manipulation, seeing through deception.',
  CHARISMA: 'Personal magnetism — persuasion, alliance-building.',
  STEEL: 'Inner fortitude — composure under pressure.',
  ERUDITION: 'Learned wisdom — finance, law, philosophy, history.',
};

export default function CharacterSheet({
  visible, attributes, traits, reputation, legalExposure,
  chapterPhase, playerAge, currentDate, leverageGauge, scandalCounter, onClose,
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.name}>Frank Algernon Cowperwood</Text>
              <Text style={styles.subtitle}>
                Age {playerAge} · {currentDate} · {chapterPhase.toUpperCase()}
              </Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.6}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
            {/* Attributes */}
            <Text style={styles.sectionTitle}>ATTRIBUTES</Text>
            {Object.entries(attributes).map(([key, val]) => (
              <View key={key} style={styles.statBlock}>
                <AttributeBar name={key} value={val} color={STAT_COLORS[key] || colors.brass} />
                <Text style={styles.statLabel}>{STAT_LABELS[key] || ''}</Text>
              </View>
            ))}

            {/* Traits */}
            <Text style={styles.sectionTitle}>TRAITS</Text>
            <View style={styles.traitRow}>
              {traits.length === 0 && (
                <Text style={styles.emptyText}>
                  No traits yet — your choices will define Frank's character.
                </Text>
              )}
              {traits.map((t) => (
                <View key={t} style={styles.traitTag}>
                  <Text style={styles.traitText}>{t}</Text>
                </View>
              ))}
            </View>

            {/* Status */}
            <Text style={styles.sectionTitle}>STATUS</Text>
            <View style={styles.statusGrid}>
              <View style={styles.statusItem}>
                <Text style={styles.statusLabel}>Reputation</Text>
                <Text style={[styles.statusValue, reputation < 30 && { color: colors.copper }]}>
                  {reputation}
                </Text>
              </View>
              <View style={styles.statusItem}>
                <Text style={styles.statusLabel}>Legal Exposure</Text>
                <Text style={[styles.statusValue, legalExposure > 50 && { color: colors.negative }]}>
                  {legalExposure}
                </Text>
              </View>
              <View style={styles.statusItem}>
                <Text style={styles.statusLabel}>Leverage</Text>
                <Text style={[styles.statusValue, leverageGauge > 70 && { color: colors.copper }]}>
                  {leverageGauge}
                </Text>
              </View>
              <View style={styles.statusItem}>
                <Text style={styles.statusLabel}>Scandal</Text>
                <Text style={[styles.statusValue, scandalCounter > 50 && { color: colors.negative }]}>
                  {scandalCounter}
                </Text>
              </View>
            </View>
          </ScrollView>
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
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.brassEngraved,
  },
  name: {
    fontFamily: fontFamilies.display,
    fontWeight: '600',
    fontSize: 18,
    color: colors.brass,
  },
  subtitle: {
    fontFamily: fontFamilies.body,
    fontStyle: 'italic',
    fontSize: 12,
    color: colors.sepia,
    marginTop: 2,
  },
  closeBtn: {
    padding: spacing.sm,
  },
  closeText: {
    color: colors.sepia,
    fontSize: 20,
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },
  sectionTitle: {
    fontFamily: fontFamilies.label,
    fontWeight: '600',
    fontSize: 11,
    color: colors.brass,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.brassEngraved,
    paddingBottom: 4,
    letterSpacing: 2,
  },
  statBlock: {
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontFamily: fontFamilies.body,
    fontStyle: 'italic',
    fontSize: 10,
    color: colors.sepia,
    marginBottom: 8,
    marginLeft: 70,
    lineHeight: 16,
  },
  traitRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  traitTag: {
    backgroundColor: colors.newsprint,
    borderWidth: 1,
    borderColor: colors.brassEngraved,
    borderRadius: borderRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  traitText: {
    fontFamily: fontFamilies.body,
    fontWeight: '500',
    fontSize: 12,
    color: colors.ink,
  },
  emptyText: {
    fontFamily: fontFamilies.body,
    fontStyle: 'italic',
    fontSize: 13,
    color: colors.sepia,
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statusItem: {
    flex: 1,
    minWidth: 80,
    backgroundColor: colors.screenBg,
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
  },
  statusLabel: {
    fontFamily: fontFamilies.label,
    fontWeight: '500',
    fontSize: 9,
    color: colors.brassEngraved,
    letterSpacing: 1,
  },
  statusValue: {
    fontFamily: fontFamilies.mono,
    fontSize: 18,
    fontWeight: '700',
    color: colors.cream,
    marginTop: 2,
  },
});
