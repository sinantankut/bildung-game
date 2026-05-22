import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { GameState } from '../types/game';
import { colors, typography, spacing, borderWidths } from '../theme/gildedAge';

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
        <Text style={styles.label}>HOLDINGS</Text>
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
        <Text style={styles.label}>PENDING OPPORTUNITIES</Text>
        {state.pending_events.length === 0 && (
          <Text style={styles.emptyText}>No pending opportunities</Text>
        )}
        {state.pending_events.map((event, i) => (
          <Text key={i} style={styles.opportunity}>→ {event.replace(/_/g, ' ')}</Text>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>STATUS</Text>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{state.reputation}</Text>
            <Text style={styles.statLabel}>REPUTATION</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.danger }]}>{state.legal_exposure}</Text>
            <Text style={styles.statLabel}>LEGAL</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{Object.keys(state.relationships).length}</Text>
            <Text style={styles.statLabel}>ALLIES</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>RELATIONSHIPS</Text>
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
        <Text style={styles.label}>ACTIVE THREADS</Text>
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
    backgroundColor: colors.background,
    borderTopWidth: borderWidths.thick,
    borderTopColor: colors.goldDark,
  },
  content: {
    padding: spacing.lg,
  },
  header: {
    alignItems: 'center',
    borderBottomWidth: borderWidths.normal,
    borderBottomColor: colors.goldDark,
    paddingBottom: spacing.md,
    marginBottom: spacing.md,
  },
  title: {
    ...typography.heading,
    fontSize: 14,
  },
  subtitle: {
    ...typography.label,
    fontSize: 9,
    marginTop: 4,
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  summaryItem: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: spacing.sm,
    borderLeftWidth: 2,
    borderLeftColor: colors.gold,
  },
  label: {
    ...typography.label,
    marginBottom: spacing.xs,
  },
  figure: {
    ...typography.figure,
  },
  section: {
    borderTopWidth: borderWidths.thin,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 3,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  itemName: {
    ...typography.ledgerItem,
    flex: 1,
  },
  itemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  itemValue: {
    ...typography.ledgerItem,
    color: colors.gold,
  },
  positive: {
    fontSize: 11,
    color: colors.positive,
  },
  negative: {
    fontSize: 11,
    color: colors.negative,
  },
  emptyText: {
    ...typography.ledgerItem,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  opportunity: {
    ...typography.ledgerItem,
    color: colors.goldLight,
    paddingVertical: 2,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  stat: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.sm,
    flex: 1,
    marginHorizontal: 4,
  },
  statValue: {
    ...typography.figure,
    fontSize: 18,
  },
  statLabel: {
    ...typography.label,
    fontSize: 7,
  },
  relStatus: {
    fontSize: 10,
    color: colors.goldLight,
    fontStyle: 'italic',
  },
  relScore: {
    fontSize: 10,
    color: colors.textMuted,
    marginLeft: spacing.sm,
  },
  thread: {
    ...typography.ledgerItem,
    color: colors.goldLight,
    paddingVertical: 2,
  },
});
