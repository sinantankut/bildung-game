import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, typography, spacing, fontFamilies } from '../theme/gildedAge';

interface Props {
  date: string;
  gameSpeed: number;
  paused: boolean;
  connected: boolean;
  onPause: () => void;
  onResume: () => void;
  onSetSpeed: (speed: number) => void;
}

const SPEEDS = [1, 2, 4, 8];

export default function GameClock({ date, gameSpeed, paused, connected, onPause, onResume, onSetSpeed }: Props) {
  return (
    <View style={styles.row}>
      {/* Live indicator + date */}
      <View style={styles.leftGroup}>
        <View style={[styles.liveDot, { backgroundColor: connected ? colors.positive : colors.negative }]} />
        <Text style={styles.date}>{date}</Text>
      </View>

      {/* Speed controls */}
      <View style={styles.speedGroup}>
        {SPEEDS.map((s) => {
          const active = gameSpeed === s && !paused;
          return (
            <TouchableOpacity
              key={s}
              style={[styles.speedChip, active && styles.speedChipActive]}
              onPress={() => { onSetSpeed(s); if (paused) onResume(); }}
            >
              <Text style={[styles.speedText, active && styles.speedTextActive]}>
                {s}x
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Pause/Play */}
      <TouchableOpacity
        style={[styles.pauseBtn, paused && styles.pauseBtnActive]}
        onPress={paused ? onResume : onPause}
      >
        <Text style={styles.pauseText}>{paused ? '▶' : '⏸'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.darkerBar,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginRight: spacing.sm,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  date: {
    fontFamily: fontFamilies.display,
    fontWeight: '600',
    fontSize: 14,
    color: colors.cream,
  },
  speedGroup: {
    flexDirection: 'row',
    gap: 4,
  },
  speedChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.brassEngraved,
    backgroundColor: colors.cardBg,
  },
  speedChipActive: {
    borderColor: colors.brass,
    backgroundColor: colors.brass,
  },
  speedText: {
    fontFamily: fontFamilies.label,
    fontWeight: '500',
    fontSize: 11,
    color: colors.sepia,
  },
  speedTextActive: {
    color: colors.screenBg,
  },
  pauseBtn: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginLeft: spacing.sm,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.brassEngraved,
  },
  pauseBtnActive: {
    borderColor: colors.copper,
    backgroundColor: colors.copper,
  },
  pauseText: {
    fontFamily: fontFamilies.label,
    fontSize: 14,
    color: colors.brass,
  },
});
