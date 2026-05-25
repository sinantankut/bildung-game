import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, typography, spacing } from '../theme/gildedAge';
import { BrassRule, CornerBracket } from '../theme/ornaments';

interface Props {
  onStart: () => void;
  loading: boolean;
}

export default function TitleScreen({ onStart, loading }: Props) {
  return (
    <View style={styles.container}>
      {/* Top ornament */}
      <View style={styles.ornamentTop}>
        <BrassRule width={180} />
      </View>

      {/* Title block with corner brackets */}
      <View style={styles.titleBlock}>
        <View style={styles.cornerRow}>
          <CornerBracket variant="tl" size={16} />
          <View style={{ flex: 1 }} />
          <CornerBracket variant="tr" size={16} />
        </View>

        <Text style={styles.title}>THE FINANCIER</Text>

        <View style={styles.ruleWrap}>
          <BrassRule width={120} />
        </View>

        <Text style={styles.subtitle}>A Novel of Finance</Text>
        <Text style={styles.location}>PHILADELPHIA, 1850</Text>

        <View style={styles.cornerRow}>
          <CornerBracket variant="bl" size={16} />
          <View style={{ flex: 1 }} />
          <CornerBracket variant="br" size={16} />
        </View>
      </View>

      {/* BEGIN button — wax seal style */}
      <TouchableOpacity
        style={[styles.sealButton, loading && styles.sealDisabled]}
        onPress={onStart}
        disabled={loading}
        activeOpacity={0.7}
      >
        <View style={styles.sealOuter}>
          <View style={styles.sealInner}>
            <Text style={styles.sealText}>
              {loading ? '...' : 'BEGIN'}
            </Text>
          </View>
        </View>
      </TouchableOpacity>

      <Text style={styles.tapHint}>TAP TO BEGIN</Text>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>You are Frank Algernon Cowperwood.</Text>
        <Text style={styles.footerSub}>
          Age 13. Philadelphia, 1850.{'\n'}
          Your choices shape the man. Your trades shape a fortune.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.screenBg,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  ornamentTop: {
    marginBottom: spacing.lg,
    alignItems: 'center',
  },

  /* Title block */
  titleBlock: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  cornerRow: {
    flexDirection: 'row',
    width: '100%',
  },
  title: {
    ...typography.hero,
    fontSize: 30,
    color: colors.brass,
    letterSpacing: 6,
    textAlign: 'center',
  },
  ruleWrap: {
    marginVertical: spacing.md,
    alignItems: 'center',
  },
  subtitle: {
    ...typography.body,
    fontStyle: 'italic',
    fontSize: 14,
    color: colors.sepia,
    marginBottom: spacing.xs,
  },
  location: {
    fontFamily: 'Inter',
    fontSize: 9,
    color: colors.sepia,
    letterSpacing: 3,
    opacity: 0.5,
  },

  /* Wax seal BEGIN button */
  sealButton: {
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  sealDisabled: {
    opacity: 0.4,
  },
  sealOuter: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: colors.brass,
    backgroundColor: colors.cardBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sealInner: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 2,
    borderColor: colors.brassEngraved,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sealText: {
    ...typography.button,
    fontSize: 16,
    color: colors.brass,
    letterSpacing: 4,
  },
  tapHint: {
    fontFamily: 'Inter',
    fontSize: 10,
    color: colors.sepia,
    letterSpacing: 3,
    opacity: 0.6,
    marginBottom: spacing.xl,
  },

  /* Footer */
  footer: {
    position: 'absolute',
    bottom: spacing.xl * 2,
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  footerText: {
    ...typography.body,
    fontSize: 13,
    color: colors.sepia,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  footerSub: {
    ...typography.body,
    fontSize: 11,
    color: colors.sepia,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 18,
    opacity: 0.7,
  },
});
