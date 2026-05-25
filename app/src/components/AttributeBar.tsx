import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, fontFamilies } from '../theme/gildedAge';

interface Props {
  name: string;
  value: number;
  color: string;
}

export default function AttributeBar({ name, value, color }: Props) {
  const barWidth = Math.max(0, Math.min(100, value));

  return (
    <View style={styles.container}>
      <Text style={styles.name}>{name}</Text>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${barWidth}%`, backgroundColor: color }]} />
      </View>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  name: {
    fontFamily: fontFamilies.label,
    fontWeight: '600',
    fontSize: 11,
    color: colors.brassEngraved,
    letterSpacing: 1,
    width: 70,
  },
  barBg: {
    flex: 1,
    height: 10,
    backgroundColor: colors.screenBg,
    borderRadius: 2,
    marginHorizontal: 8,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 2,
  },
  value: {
    fontFamily: fontFamilies.mono,
    fontWeight: '700',
    fontSize: 13,
    color: colors.cream,
    width: 28,
    textAlign: 'right',
  },
});
