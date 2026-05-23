import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing } from '../theme/gildedAge';
import type { Position } from '../types/simulation';

interface Props {
  netWorth: number;
  cash: number;
  loanBalance: number;
  positions: Position[];
  effectiveCredit?: number;
  steelProtection?: boolean;
  marketInsight?: string;
}

export default function PortfolioSummary({ netWorth, cash, loanBalance, positions, effectiveCredit, steelProtection, marketInsight }: Props) {
  const totalPnl = positions.reduce((sum, p) => sum + p.unrealized_pnl, 0);
  const pnlColor = totalPnl >= 0 ? colors.positive : colors.negative;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.label}>NET WORTH</Text>
        <Text style={styles.value}>${netWorth.toLocaleString('en-US', { maximumFractionDigits: 0 })}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>CASH</Text>
        <Text style={styles.value}>${cash.toLocaleString('en-US', { maximumFractionDigits: 0 })}</Text>
      </View>
      {loanBalance > 0 && (
        <View style={styles.row}>
          <Text style={styles.label}>LOANS</Text>
          <Text style={[styles.value, { color: colors.negative }]}>
            -${loanBalance.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </Text>
        </View>
      )}
      <View style={styles.row}>
        <Text style={styles.label}>UNREALIZED P&L</Text>
        <Text style={[styles.value, { color: pnlColor }]}>
          {totalPnl >= 0 ? '+' : '-'}${Math.abs(totalPnl).toLocaleString('en-US', { maximumFractionDigits: 0 })}
        </Text>
      </View>
      {effectiveCredit !== undefined && (
        <View style={styles.row}>
          <Text style={styles.label}>CREDIT LINE</Text>
          <Text style={styles.value}>${effectiveCredit.toLocaleString('en-US', { maximumFractionDigits: 0 })}</Text>
        </View>
      )}
      {steelProtection && (
        <Text style={styles.bonus}>STEEL — Protected from forced liquidation</Text>
      )}
      {marketInsight ? (
        <Text style={styles.insight}>"{marketInsight}"</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 1,
  },
  label: {
    ...typography.label,
    fontSize: 9,
    color: colors.textMuted,
  },
  value: {
    ...typography.figure,
    fontSize: 12,
  },
  bonus: {
    fontFamily: 'Georgia, serif',
    fontSize: 8,
    color: colors.positive,
    fontStyle: 'italic',
    marginTop: 2,
  },
  insight: {
    fontFamily: 'Georgia, serif',
    fontSize: 9,
    color: colors.gold,
    fontStyle: 'italic',
    marginTop: 3,
    paddingTop: 3,
    borderTopWidth: 0.5,
    borderTopColor: colors.border,
  },
});
