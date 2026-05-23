import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, typography, spacing } from '../theme/gildedAge';
import type { StockSnapshot, BondSnapshot } from '../types/simulation';

interface Props {
  stocks: StockSnapshot[];
  bonds: BondSnapshot[];
  selectedTicker: string | null;
  onSelectTicker: (ticker: string) => void;
}

export default function MarketOverview({ stocks, bonds, selectedTicker, onSelectTicker }: Props) {
  const renderStockItem = ({ item }: { item: StockSnapshot }) => {
    const isSelected = selectedTicker === item.ticker;
    const isUp = item.change_pct >= 0;
    return (
      <TouchableOpacity
        style={[styles.row, isSelected && styles.rowSelected]}
        onPress={() => onSelectTicker(item.ticker)}
        activeOpacity={0.5}
      >
        <View style={styles.tickerCol}>
          <Text style={styles.ticker}>{item.ticker}</Text>
          <Text style={styles.name}>{item.name}</Text>
        </View>
        <View style={styles.priceCol}>
          <Text style={styles.price}>${item.price.toFixed(2)}</Text>
          <Text style={[styles.change, { color: isUp ? colors.positive : colors.negative }]}>
            {isUp ? '+' : ''}{item.change_pct.toFixed(1)}%
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderBondItem = ({ item }: { item: BondSnapshot }) => {
    const isSelected = selectedTicker === item.bond_id;
    const isUp = item.change_pct >= 0;
    return (
      <TouchableOpacity
        style={[styles.row, isSelected && styles.rowSelected]}
        onPress={() => onSelectTicker(item.bond_id)}
        activeOpacity={0.5}
      >
        <View style={styles.tickerCol}>
          <Text style={styles.ticker}>{item.bond_id}</Text>
          <Text style={styles.name}>{item.name}</Text>
        </View>
        <View style={styles.priceCol}>
          <Text style={styles.price}>${item.price.toFixed(2)}</Text>
          <Text style={styles.yield}>Y: {(item.yield * 100).toFixed(1)}%</Text>
          <Text style={[styles.change, { color: isUp ? colors.positive : colors.negative }]}>
            {isUp ? '+' : ''}{item.change_pct.toFixed(1)}%
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionHeader}>STOCKS</Text>
        <FlatList
          data={stocks}
          keyExtractor={(item) => item.ticker}
          renderItem={renderStockItem}
          style={styles.list}
        />
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionHeader}>BONDS</Text>
        <FlatList
          data={bonds}
          keyExtractor={(item) => item.bond_id}
          renderItem={renderBondItem}
          style={styles.list}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  section: {
    marginBottom: 0,
  },
  sectionHeader: {
    ...typography.label,
    fontSize: 10,
    color: colors.goldDark,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    backgroundColor: colors.surface,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  list: {
    maxHeight: 320,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  rowSelected: {
    backgroundColor: colors.surfaceLight,
    borderLeftWidth: 3,
    borderLeftColor: colors.gold,
  },
  tickerCol: {
    flex: 1,
  },
  ticker: {
    fontFamily: 'Georgia, serif',
    fontSize: 14,
    fontWeight: '700',
    color: colors.gold,
  },
  name: {
    fontFamily: 'Georgia, serif',
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
  },
  priceCol: {
    alignItems: 'flex-end',
  },
  price: {
    fontFamily: 'Georgia, serif',
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  yield: {
    fontFamily: 'Georgia, serif',
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 1,
  },
  change: {
    fontFamily: 'Georgia, serif',
    fontSize: 12,
    marginTop: 1,
  },
});
