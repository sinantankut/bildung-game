import React from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, Dimensions } from 'react-native';
import Svg, { Polyline, Line, Text as SvgText } from 'react-native-svg';
import { colors, spacing, borderRadius, fontFamilies } from '../theme/gildedAge';

const SCREEN_W = Dimensions.get('window').width;

interface Props {
  visible: boolean;
  ticker: string;
  name: string;
  currentPrice: number;
  changePct: number;
  priceHistory: number[];
  historyWeeks: number;
  showTrend: boolean;
  onClose: () => void;
}

const MODAL_PADDING = 24;
const CHART_W = Math.min(SCREEN_W - MODAL_PADDING * 2 - 2, 360);
const CHART_H = 180;
const PAD_L = 40;
const PAD_R = 8;
const PAD_T = 10;
const PAD_B = 24;

function linearRegression(points: { x: number; y: number }[]): { slope: number; intercept: number } | null {
  if (points.length < 2) return null;
  const n = points.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  for (const p of points) {
    sumX += p.x; sumY += p.y;
    sumXY += p.x * p.y; sumX2 += p.x * p.x;
  }
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

export default function PriceChartModal({
  visible, ticker, name, currentPrice, changePct,
  priceHistory, historyWeeks, showTrend, onClose,
}: Props) {
  const maxPoints = Math.min(historyWeeks, 200);
  const points = priceHistory.slice(-maxPoints);
  if (points.length < 2) return null;

  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const plotW = CHART_W - PAD_L - PAD_R;
  const plotH = CHART_H - PAD_T - PAD_B;

  const toX = (i: number) => PAD_L + (i / (points.length - 1)) * plotW;
  const toY = (v: number) => PAD_T + plotH - ((v - min) / range) * plotH;

  const polylinePoints = points.map((v, i) => `${toX(i)},${toY(v)}`).join(' ');

  const isUp = changePct >= 0;
  const lineColor = isUp ? colors.positive : colors.copper;

  const yTicks = 4;
  const gridLines = [];
  const yLabels = [];
  for (let i = 0; i <= yTicks; i++) {
    const val = min + (range * i) / yTicks;
    const y = toY(val);
    gridLines.push(
      <Line key={`gl-${i}`} x1={PAD_L} y1={y} x2={CHART_W - PAD_R} y2={y}
        stroke={colors.brassEngraved} strokeWidth={0.3} />
    );
    yLabels.push(
      <SvgText key={`yl-${i}`} x={PAD_L - 6} y={y + 4} fontSize={9} fill={colors.sepia} textAnchor="end">
        ${val.toFixed(1)}
      </SvgText>
    );
  }

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <View>
              <Text style={styles.ticker}>{ticker}</Text>
              <Text style={styles.name}>{name}</Text>
            </View>
            <View style={styles.priceCol}>
              <Text style={styles.price}>${currentPrice.toFixed(2)}</Text>
              <Text style={[styles.change, { color: lineColor }]}>
                {isUp ? '+' : ''}{changePct.toFixed(1)}%
              </Text>
            </View>
          </View>

          <Svg width={CHART_W} height={CHART_H}>
            {gridLines}
            {yLabels}
            <Polyline points={polylinePoints} fill="none" stroke={lineColor} strokeWidth={1.5} />
            {showTrend && (() => {
              const regData = points.map((v, i) => ({ x: i, y: v }));
              const reg = linearRegression(regData);
              if (!reg) return null;
              const trendY0 = reg.intercept;
              const trendY1 = reg.intercept + reg.slope * (points.length - 1);
              const trendLine = `${toX(0)},${toY(trendY0)} ${toX(points.length - 1)},${toY(trendY1)}`;
              const trendColor = reg.slope >= 0 ? colors.positive : colors.copper;
              return (
                <>
                  <Polyline points={trendLine} fill="none" stroke={trendColor}
                    strokeWidth={2} strokeDasharray="6,3" />
                  <SvgText x={CHART_W - PAD_R - 24} y={PAD_T + 12} fontSize={9}
                    fill={trendColor} textAnchor="end">
                    {reg.slope >= 0 ? '↗' : '↘'} trend
                  </SvgText>
                </>
              );
            })()}
          </Svg>

          <Text style={styles.info}>
            History: {points.length} weeks · ACUMEN {historyWeeks >= 200 ? '80+' : historyWeeks >= 100 ? '60+' : historyWeeks >= 50 ? '30+' : 'base'}
          </Text>

          {!showTrend && points.length >= 10 && (
            <Text style={styles.notice}>Increase ACUMEN to 60+ for trend indicators.</Text>
          )}

          <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.6}>
            <Text style={styles.closeText}>CLOSE</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.glassBackdrop,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modal: {
    backgroundColor: colors.cardBg,
    borderWidth: 2,
    borderColor: colors.brass,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    width: '100%',
    maxWidth: 380,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    width: '100%',
    marginBottom: spacing.md,
  },
  ticker: {
    fontFamily: fontFamilies.display,
    fontWeight: '600',
    fontSize: 18,
    color: colors.brass,
  },
  name: {
    fontFamily: fontFamilies.body,
    fontSize: 11,
    color: colors.sepia,
    marginTop: 1,
  },
  priceCol: {
    alignItems: 'flex-end',
  },
  price: {
    fontFamily: fontFamilies.mono,
    fontSize: 16,
    color: colors.cream,
  },
  change: {
    fontFamily: fontFamilies.mono,
    fontSize: 12,
    marginTop: 1,
  },
  notice: {
    fontFamily: fontFamilies.body,
    fontStyle: 'italic',
    fontSize: 11,
    color: colors.sepia,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  info: {
    fontFamily: fontFamilies.label,
    fontSize: 10,
    color: colors.brassEngraved,
    marginTop: 6,
  },
  closeBtn: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingVertical: 12,
  },
  closeText: {
    fontFamily: fontFamilies.body,
    fontWeight: '500',
    fontSize: 13,
    color: colors.brassEngraved,
    letterSpacing: 2,
  },
});
