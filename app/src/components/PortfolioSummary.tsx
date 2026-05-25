import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing, fontFamilies } from '../theme/gildedAge';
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

function fmt(n: number): string {
  return '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export default function PortfolioSummary({
  netWorth, cash, loanBalance, positions,
  effectiveCredit, steelProtection, marketInsight,
}: Props) {
  const totalPnl = positions.reduce((sum, p) => sum + p.unrealized_pnl, 0);
  const pnlColor = totalPnl >= 0 ? colors.positive : colors.copper;

  return (
    <View style={styles.container}>
      {/* Compact row: NW | CASH | P&L | CREDIT */}
      <View style={styles.chipRow}>
        <View style={styles.item}>
          <Text style={styles.label}>NET WORTH</Text>
          <Text style={styles.value}>{fmt(netWorth)}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.item}>
          <Text style={styles.label}>CASH</Text>
          <Text style={styles.value}>{fmt(cash)}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.item}>
          <Text style={styles.label}>P&amp;L</Text>
          <Text style={[styles.value, { color: pnlColor }]}>
            {totalPnl >= 0 ? '+' : '-'}{fmt(Math.abs(totalPnl))}
          </Text>
        </View>
        {effectiveCredit !== undefined && (
          <>
            <View style={styles.divider} />
            <View style={styles.item}>
              <Text style={styles.label}>CREDIT</Text>
              <Text style={styles.value}>{fmt(effectiveCredit)}</Text>
            </View>
          </>
        )}
      </View>

      {/* Bonus tags */}
      {(steelProtection || marketInsight) && (
        <View style={styles.tagRow}>
          {steelProtection && <Text style={styles.steelTag}>STEEL</Text>}
          {marketInsight ? (
            <Text style={styles.insight} numberOfLines={1}>"{marketInsight}"</Text>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.darkerBar,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.brassEngraved,
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  label: {
    fontFamily: fontFamilies.label,
    fontWeight: '500',
    fontSize: 9,
    color: colors.brassEngraved,
    letterSpacing: 1,
  },
  value: {
    fontFamily: fontFamilies.mono,
    fontWeight: '400',
    fontSize: 12,
    color: colors.cream,
  },
  divider: {
    width: 1,
    height: 14,
    backgroundColor: colors.brass,
    marginHorizontal: spacing.sm,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    gap: spacing.sm,
  },
  steelTag: {
    fontFamily: fontFamilies.label,
    fontWeight: '600',
    fontSize: 9,
    color: colors.positive,
    letterSpacing: 1,
    borderWidth: 1,
    borderColor: colors.positive,
    borderRadius: 2,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  insight: {
    fontFamily: fontFamilies.body,
    fontStyle: 'italic',
    fontSize: 10,
    color: colors.brass,
    flex: 1,
  },
});
