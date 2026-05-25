import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, typography, spacing, fontFamilies } from '../theme/gildedAge';
import type { StockSnapshot, BondSnapshot } from '../types/simulation';

interface Props {
  stocks: StockSnapshot[];
  bonds: BondSnapshot[];
  selectedTicker: string | null;
  onSelectTicker: (ticker: string) => void;
}

function StockRow({ item, isSelected, onPress }: { item: StockSnapshot; isSelected: boolean; onPress: () => void }) {
  const isUp = item.change_pct >= 0;
  const arrow = isUp ? '▲' : '▼';
  const sign = isUp ? '+' : '';

  return (
    <TouchableOpacity
      style={[styles.row, isSelected && styles.rowSelected]}
      onPress={onPress}
      activeOpacity={0.5}
    >
      <View style={styles.tickerCol}>
        <Text style={styles.ticker}>{item.ticker}</Text>
        <Text style={styles.name}>{item.name}</Text>
      </View>
      <View style={styles.priceCol}>
        <Text style={styles.price}>${item.price.toFixed(2)}</Text>
        <Text style={[styles.change, { color: isUp ? colors.positive : colors.copper }]}>
          {arrow} {sign}{item.change_pct.toFixed(1)}%
        </Text>
      </View>
    </TouchableOpacity>
  );
}

function BondRow({ item, isSelected, onPress }: { item: BondSnapshot; isSelected: boolean; onPress: () => void }) {
  const isUp = item.change_pct >= 0;
  const arrow = isUp ? '▲' : '▼';
  const sign = isUp ? '+' : '';

  return (
    <TouchableOpacity
      style={[styles.row, isSelected && styles.rowSelected]}
      onPress={onPress}
      activeOpacity={0.5}
    >
      <View style={styles.tickerCol}>
        <Text style={styles.ticker}>{item.bond_id}</Text>
        <Text style={styles.name}>{item.name}</Text>
      </View>
      <View style={styles.priceCol}>
        <Text style={styles.price}>${item.price.toFixed(2)}</Text>
        <Text style={styles.yieldLabel}>Y: {(item.yield * 100).toFixed(1)}%</Text>
        <Text style={[styles.change, { color: isUp ? colors.positive : colors.copper }]}>
          {arrow} {sign}{item.change_pct.toFixed(1)}%
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export default function MarketOverview({ stocks, bonds, selectedTicker, onSelectTicker }: Props) {
  return (
    <View style={styles.container}>
      {/* STOCKS */}
      <View style={styles.section}>
        <Text style={styles.sectionHeader}>STOCKS</Text>
        <FlatList
          data={stocks}
          keyExtractor={(item) => item.ticker}
          renderItem={({ item }) => (
            <StockRow
              item={item}
              isSelected={selectedTicker === item.ticker}
              onPress={() => onSelectTicker(item.ticker)}
            />
          )}
          style={styles.list}
        />
      </View>

      {/* BONDS */}
      <View style={styles.section}>
        <Text style={styles.sectionHeader}>BONDS</Text>
        <FlatList
          data={bonds}
          keyExtractor={(item) => item.bond_id}
          renderItem={({ item }) => (
            <BondRow
              item={item}
              isSelected={selectedTicker === item.bond_id}
              onPress={() => onSelectTicker(item.bond_id)}
            />
          )}
          style={styles.list}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },
  section: {
    marginBottom: 0,
  },
  sectionHeader: {
    fontFamily: fontFamilies.label,
    fontWeight: '600',
    fontSize: 10,
    color: colors.brassEngraved,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    backgroundColor: colors.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.brassEngraved,
    letterSpacing: 2,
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
    borderBottomColor: colors.brassEngraved,
    backgroundColor: colors.screenBg,
  },
  rowSelected: {
    backgroundColor: colors.glassFrosted,
    borderLeftWidth: 3,
    borderLeftColor: colors.copper,
  },
  tickerCol: {
    flex: 1,
  },
  ticker: {
    fontFamily: fontFamilies.display,
    fontWeight: '700',
    fontSize: 14,
    color: colors.brass,
  },
  name: {
    fontFamily: fontFamilies.body,
    fontWeight: '400',
    fontSize: 11,
    color: colors.sepia,
    marginTop: 1,
  },
  priceCol: {
    alignItems: 'flex-end',
  },
  price: {
    fontFamily: fontFamilies.mono,
    fontWeight: '400',
    fontSize: 14,
    color: colors.cream,
  },
  yieldLabel: {
    fontFamily: fontFamilies.mono,
    fontSize: 10,
    color: colors.sepia,
    marginTop: 1,
  },
  change: {
    fontFamily: fontFamilies.mono,
    fontWeight: '400',
    fontSize: 12,
    marginTop: 2,
  },
});
