import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { GameState } from '../types/game';
import { colors, spacing, borderRadius, fontFamilies } from '../theme/gildedAge';

interface Props {
  state: GameState;
}

function formatCurrency(amount: number): string {
  const prefix = amount < 0 ? '-$' : '$';
  return `${prefix}${Math.abs(amount).toLocaleString()}`;
}

function formatPct(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value}%`;
}

export default function Ledger({ state }: Props) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Cowperwood & Co.</Text>
        <Text style={styles.subtitle}>Private Ledger — {state.date}</Text>
      </View>

      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={styles.label}>NET WORTH</Text>
          <Text style={styles.figure}>{formatCurrency(state.wealth)}</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.label}>CASH</Text>
          <Text style={styles.figure}>{formatCurrency(state.cash)}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>HOLDINGS</Text>
        {state.holdings.length === 0 && (
          <Text style={styles.emptyText}>No active holdings</Text>
        )}
        {state.holdings.map((h, i) => (
          <View key={i} style={styles.row}>
            <Text style={styles.itemName}>{h.name}</Text>
            <View style={styles.itemRight}>
              <Text style={styles.itemValue}>{formatCurrency(h.value)}</Text>
              <Text style={h.change_pct >= 0 ? styles.positive : styles.negative}>
                {formatPct(h.change_pct)}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>PENDING OPPORTUNITIES</Text>
        {state.pending_events.length === 0 && (
          <Text style={styles.emptyText}>No pending opportunities</Text>
        )}
        {state.pending_events.map((event, i) => (
          <Text key={i} style={styles.opportunity}>→ {event.replace(/_/g, ' ')}</Text>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>STATUS</Text>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{state.reputation}</Text>
            <Text style={styles.statLabel}>REPUTATION</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.negative }]}>{state.legal_exposure}</Text>
            <Text style={styles.statLabel}>LEGAL</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{Object.keys(state.relationships).length}</Text>
            <Text style={styles.statLabel}>ALLIES</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>RELATIONSHIPS</Text>
        {Object.entries(state.relationships).map(([key, rel]) => (
          <View key={key} style={styles.row}>
            <Text style={styles.itemName}>{key.replace(/_/g, ' ')}</Text>
            <View style={styles.itemRight}>
              <Text style={styles.relStatus}>{rel.status}</Text>
              <Text style={styles.relScore}>T:{rel.trust} A:{rel.affection}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>ACTIVE THREADS</Text>
        {state.active_threads.length === 0 && (
          <Text style={styles.emptyText}>No active threads</Text>
        )}
        {state.active_threads.map((thread, i) => (
          <Text key={i} style={styles.thread}>• {thread.replace(/_/g, ' ')}</Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.screenBg,
    borderTopWidth: 2,
    borderTopColor: colors.brass,
  },
  content: {
    padding: spacing.lg,
  },
  header: {
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.brass,
    paddingBottom: spacing.md,
    marginBottom: spacing.md,
  },
  title: {
    fontFamily: fontFamilies.display,
    fontWeight: '600',
    fontSize: 16,
    color: colors.brass,
  },
  subtitle: {
    fontFamily: fontFamilies.label,
    fontWeight: '500',
    fontSize: 9,
    color: colors.sepia,
    marginTop: 4,
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  summaryItem: {
    flex: 1,
    backgroundColor: colors.cardBg,
    padding: spacing.sm,
    borderLeftWidth: 2,
    borderLeftColor: colors.brass,
    marginHorizontal: 2,
  },
  label: {
    fontFamily: fontFamilies.label,
    fontWeight: '500',
    fontSize: 9,
    color: colors.brassEngraved,
    letterSpacing: 1,
  },
  figure: {
    fontFamily: fontFamilies.mono,
    fontWeight: '700',
    fontSize: 16,
    color: colors.brass,
    marginTop: 2,
  },
  section: {
    borderTopWidth: 0.5,
    borderTopColor: colors.brassEngraved,
    paddingTop: spacing.md,
    marginBottom: spacing.md,
  },
  sectionLabel: {
    fontFamily: fontFamilies.label,
    fontWeight: '600',
    fontSize: 10,
    color: colors.brassEngraved,
    letterSpacing: 2,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 3,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.brassEngraved,
  },
  itemName: {
    fontFamily: fontFamilies.body,
    fontSize: 13,
    color: colors.cream,
    flex: 1,
  },
  itemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  itemValue: {
    fontFamily: fontFamilies.mono,
    fontSize: 13,
    color: colors.brass,
  },
  positive: {
    fontFamily: fontFamilies.mono,
    fontSize: 11,
    color: colors.positive,
  },
  negative: {
    fontFamily: fontFamilies.mono,
    fontSize: 11,
    color: colors.copper,
  },
  emptyText: {
    fontFamily: fontFamilies.body,
    fontStyle: 'italic',
    fontSize: 13,
    color: colors.sepia,
  },
  opportunity: {
    fontFamily: fontFamilies.body,
    fontSize: 13,
    color: colors.brass,
    paddingVertical: 2,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  stat: {
    alignItems: 'center',
    backgroundColor: colors.cardBg,
    padding: spacing.sm,
    flex: 1,
    marginHorizontal: 4,
    borderRadius: borderRadius.sm,
  },
  statValue: {
    fontFamily: fontFamilies.mono,
    fontWeight: '700',
    fontSize: 18,
    color: colors.cream,
  },
  statLabel: {
    fontFamily: fontFamilies.label,
    fontWeight: '500',
    fontSize: 7,
    color: colors.brassEngraved,
    letterSpacing: 1,
  },
  relStatus: {
    fontFamily: fontFamilies.body,
    fontStyle: 'italic',
    fontSize: 10,
    color: colors.brass,
  },
  relScore: {
    fontFamily: fontFamilies.label,
    fontSize: 10,
    color: colors.sepia,
    marginLeft: spacing.sm,
  },
  thread: {
    fontFamily: fontFamilies.body,
    fontSize: 13,
    color: colors.brass,
    paddingVertical: 2,
  },
});
