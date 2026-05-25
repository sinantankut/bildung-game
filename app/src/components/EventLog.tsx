import React, { useRef } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { colors, spacing, fontFamilies } from '../theme/gildedAge';
import type { EventLogEntry } from '../types/simulation';

interface Props {
  events: EventLogEntry[];
}

export default function EventLog({ events }: Props) {
  const scrollRef = useRef<ScrollView>(null);

  const recentEvents = events.slice(-15);

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
      >
        {recentEvents.map((e, i) => (
          <Text
            key={`${e.date}-${i}`}
            style={[
              styles.line,
              e.intensity === 'major' && styles.major,
              e.intensity === 'cataclysmic' && styles.cataclysmic,
            ]}
          >
            <Text style={styles.date}>[{e.date}]</Text> {e.text}
          </Text>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    maxHeight: 72,
    backgroundColor: colors.screenBg,
    borderTopWidth: 1,
    borderTopColor: colors.brassEngraved,
  },
  scroll: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  line: {
    fontFamily: fontFamilies.body,
    fontSize: 11,
    color: colors.sepia,
    lineHeight: 16,
  },
  major: {
    color: colors.brass,
    fontWeight: '700',
  },
  cataclysmic: {
    color: colors.copper,
    fontWeight: '700',
  },
  date: {
    fontFamily: fontFamilies.label,
    fontWeight: '500',
    fontSize: 10,
    color: colors.brassEngraved,
  },
});
