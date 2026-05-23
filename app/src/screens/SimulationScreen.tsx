import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, StyleSheet } from 'react-native';
import { useSim } from '../state/SimContext';
import GameClock from '../components/GameClock';
import MarketOverview from '../components/MarketOverview';
import EventLog from '../components/EventLog';
import TradeModal from '../components/TradeModal';
import PriceChartModal from '../components/PriceChartModal';
import NarrativeModal from '../components/NarrativeModal';
import CharacterSheet from '../components/CharacterSheet';
import PhiladelphiaMap from '../components/PhiladelphiaMap';
import { colors, typography, spacing } from '../theme/gildedAge';

export default function SimulationScreen() {
  const {
    simState, startSim, pauseSim, resumeSim, setSpeed,
    placeOrder, selectTicker, setTradeSide, dismissNarrative,
    resolveEvent, toggleCharacterSheet, saveGame, loadGame,
  } = useSim();
  const [showTrade, setShowTrade] = useState(false);
  const [showChart, setShowChart] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const {
    connected, currentDate, gameSpeed, paused, stocks, bonds,
    netWorth, cash, loanBalance, positions, eventLog, selectedTicker,
    tradeSide, error, showNarrative, narrative, narrativeEvent,
    attributes, traits, reputation, legalExposure, chapterPhase,
    playerAge, leverageGauge, scandalCounter, showCharacterSheet,
    effectiveCredit, historyWeeks, trendVisible, marketInsight, steelProtection,
  } = simState;

  const selectedAsset =
    stocks.find((s) => s.ticker === selectedTicker) ||
    bonds.find((b) => b.bond_id === selectedTicker) ||
    null;

  const position = positions.find((p) => p.ticker === selectedTicker);
  const maxSellQty = position?.quantity || 0;

  const totalPnl = positions.reduce((sum, p) => sum + p.unrealized_pnl, 0);
  const pnlColor = totalPnl >= 0 ? colors.positive : colors.negative;

  const handleTickerSelect = (ticker: string) => {
    selectTicker(ticker);
  };

  const handleTradePress = (side: 'buy' | 'sell') => {
    if (!selectedTicker) return;
    if (side === 'sell' && maxSellQty <= 0) return;
    setTradeSide(side);
    setShowTrade(true);
  };

  const handleTradeConfirm = (quantity: number) => {
    if (!selectedTicker) return;
    const assetType = stocks.some((s) => s.ticker === selectedTicker) ? 'stock' : 'bond';
    placeOrder(selectedTicker, assetType, tradeSide, quantity);
    setShowTrade(false);
  };

  const formatCurrency = (n: number) =>
    '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 });

  return (
    <View style={styles.container}>
      {/* Connection banner */}
      {!connected && (
        <TouchableOpacity style={styles.connectBanner} onPress={() => startSim()}>
          <Text style={styles.connectText}>
            {error || 'Disconnected — tap to reconnect'}
          </Text>
        </TouchableOpacity>
      )}

      {/* Top bar: clock + net worth */}
      <View style={styles.topBar}>
        <GameClock
          date={currentDate}
          gameSpeed={gameSpeed}
          paused={paused}
          connected={connected}
          onPause={pauseSim}
          onResume={resumeSim}
          onSetSpeed={setSpeed}
        />
        <View style={styles.netWorthBadge}>
          <Text style={styles.nwLabel}>NET WORTH</Text>
          <Text style={styles.nwValue}>{formatCurrency(netWorth)}</Text>
        </View>
      </View>

      {/* Portfolio strip */}
      <View style={styles.portfolioStrip}>
        <View style={styles.portfolioItem}>
          <Text style={styles.portfolioLabel}>CASH</Text>
          <Text style={styles.portfolioValue}>{formatCurrency(cash)}</Text>
        </View>
        {loanBalance > 0 && (
          <View style={styles.portfolioItem}>
            <Text style={styles.portfolioLabel}>LOANS</Text>
            <Text style={[styles.portfolioValue, { color: colors.negative }]}>
              -{formatCurrency(loanBalance)}
            </Text>
          </View>
        )}
        <View style={styles.portfolioItem}>
          <Text style={styles.portfolioLabel}>P&L</Text>
          <Text style={[styles.portfolioValue, { color: pnlColor }]}>
            {totalPnl >= 0 ? '+' : '-'}{formatCurrency(Math.abs(totalPnl))}
          </Text>
        </View>
        <View style={styles.portfolioItem}>
          <Text style={styles.portfolioLabel}>CREDIT</Text>
          <Text style={styles.portfolioValue}>{formatCurrency(effectiveCredit)}</Text>
        </View>
        {marketInsight ? (
          <Text style={styles.insightText} numberOfLines={1}>"{marketInsight}"</Text>
        ) : null}
        {steelProtection ? (
          <Text style={styles.steelTag}>STEEL</Text>
        ) : null}
      </View>

      {/* Main: Market Overview */}
      <MarketOverview
        stocks={stocks}
        bonds={bonds}
        selectedTicker={selectedTicker}
        onSelectTicker={handleTickerSelect}
      />

      {/* Event log */}
      <EventLog events={eventLog} />

      {/* Bottom toolbar */}
      <View style={styles.toolbar}>
        {selectedTicker ? (
          <View style={styles.tradeInfo}>
            <Text style={styles.tradeTicker}>{selectedTicker}</Text>
            {selectedAsset && 'price' in selectedAsset && (
              <Text style={styles.tradePrice}>${selectedAsset.price.toFixed(2)}</Text>
            )}
            {position && (
              <Text style={styles.positionText}>Own: {position.quantity}</Text>
            )}
          </View>
        ) : (
          <Text style={styles.hintText}>Tap a ticker to trade</Text>
        )}

        {selectedTicker && (
          <TouchableOpacity style={styles.toolBtn} onPress={() => setShowChart(true)}>
            <Text style={styles.toolBtnText}>CHART</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.actionBtn, styles.buyBtn, !selectedTicker && styles.disabled]}
          onPress={() => handleTradePress('buy')}
          disabled={!selectedTicker}
        >
          <Text style={styles.actionBtnText}>BUY</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, styles.sellBtn, (!selectedTicker || maxSellQty <= 0) && styles.disabled]}
          onPress={() => handleTradePress('sell')}
          disabled={!selectedTicker || maxSellQty <= 0}
        >
          <Text style={styles.actionBtnText}>SELL</Text>
        </TouchableOpacity>

        <View style={styles.toolbarSep} />

        <TouchableOpacity style={styles.toolBtn} onPress={() => setShowMap(true)}>
          <Text style={styles.toolBtnText}>MAP</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.toolBtn} onPress={saveGame}>
          <Text style={styles.toolBtnText}>SAVE</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.toolBtn, styles.charBtn]} onPress={toggleCharacterSheet}>
          <Text style={styles.charBtnText}>FRANK</Text>
        </TouchableOpacity>
      </View>

      {/* Modals */}
      <TradeModal
        visible={showTrade}
        ticker={selectedTicker || ''}
        side={tradeSide}
        asset={selectedAsset as any}
        cash={cash}
        maxQuantity={maxSellQty}
        onConfirm={handleTradeConfirm}
        onCancel={() => setShowTrade(false)}
      />

      <PriceChartModal
        visible={showChart}
        ticker={selectedTicker || ''}
        name={selectedAsset?.name || ''}
        currentPrice={'price' in (selectedAsset || {}) ? (selectedAsset as any).price : 0}
        changePct={'change_pct' in (selectedAsset || {}) ? (selectedAsset as any).change_pct : 0}
        priceHistory={selectedTicker ? (simState.priceHistory[selectedTicker] || []) : []}
        historyWeeks={historyWeeks}
        showTrend={trendVisible}
        onClose={() => setShowChart(false)}
      />

      <NarrativeModal
        visible={showNarrative}
        narrative={narrativeEvent || narrative}
        onDismiss={dismissNarrative}
        onChoose={resolveEvent}
      />

      <CharacterSheet
        visible={showCharacterSheet}
        attributes={attributes}
        traits={traits}
        reputation={reputation}
        legalExposure={legalExposure}
        chapterPhase={chapterPhase}
        playerAge={playerAge}
        currentDate={currentDate}
        leverageGauge={leverageGauge}
        scandalCounter={scandalCounter}
        onClose={toggleCharacterSheet}
      />

      {/* Map modal */}
      <Modal visible={showMap} transparent animationType="slide">
        <View style={styles.mapModalBackdrop}>
          <View style={styles.mapModalSheet}>
            <View style={styles.mapModalHeader}>
              <Text style={styles.mapModalTitle}>PHILADELPHIA</Text>
              <TouchableOpacity onPress={() => setShowMap(false)}>
                <Text style={styles.mapModalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <PhiladelphiaMap />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  connectBanner: {
    backgroundColor: colors.danger,
    paddingVertical: spacing.xs,
    alignItems: 'center',
  },
  connectText: {
    fontFamily: 'Georgia, serif',
    fontSize: 12,
    color: colors.text,
  },

  /* Top bar */
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  netWorthBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    paddingRight: spacing.sm,
    borderLeftWidth: 0.5,
    borderLeftColor: colors.border,
    paddingLeft: spacing.sm,
  },
  nwLabel: {
    fontFamily: 'Georgia, serif',
    fontSize: 8,
    color: colors.textMuted,
    letterSpacing: 2,
  },
  nwValue: {
    fontFamily: 'Georgia, serif',
    fontSize: 15,
    fontWeight: '700',
    color: colors.gold,
  },

  /* Portfolio strip */
  portfolioStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    backgroundColor: colors.surface,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  portfolioItem: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  portfolioLabel: {
    fontFamily: 'Georgia, serif',
    fontSize: 9,
    color: colors.textMuted,
    letterSpacing: 1,
  },
  portfolioValue: {
    fontFamily: 'Georgia, serif',
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
  },
  insightText: {
    fontFamily: 'Georgia, serif',
    fontSize: 10,
    color: colors.gold,
    fontStyle: 'italic',
    flex: 1,
    textAlign: 'right',
  },
  steelTag: {
    fontFamily: 'Georgia, serif',
    fontSize: 8,
    color: colors.positive,
    fontWeight: '700',
    letterSpacing: 1,
    borderWidth: 0.5,
    borderColor: colors.positive,
    borderRadius: 2,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },

  /* Toolbar */
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surface,
    borderTopWidth: 0.5,
    borderTopColor: colors.border,
    gap: spacing.xs,
  },
  tradeInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  hintText: {
    flex: 1,
    fontFamily: 'Georgia, serif',
    fontSize: 11,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  tradeTicker: {
    fontFamily: 'Georgia, serif',
    fontSize: 14,
    fontWeight: '700',
    color: colors.gold,
  },
  tradePrice: {
    fontFamily: 'Georgia, serif',
    fontSize: 13,
    color: colors.text,
  },
  positionText: {
    fontFamily: 'Georgia, serif',
    fontSize: 11,
    color: colors.textMuted,
  },
  actionBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 2,
    minWidth: 52,
    alignItems: 'center',
  },
  disabled: {
    opacity: 0.3,
  },
  buyBtn: {
    backgroundColor: colors.positive,
  },
  sellBtn: {
    backgroundColor: colors.negative,
  },
  actionBtnText: {
    fontFamily: 'Georgia, serif',
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
  },
  toolBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: 2,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  toolBtnText: {
    fontFamily: 'Georgia, serif',
    fontSize: 10,
    color: colors.textMuted,
    letterSpacing: 1,
  },
  toolbarSep: {
    width: 0.5,
    height: 18,
    backgroundColor: colors.border,
  },
  charBtn: {
    borderColor: colors.goldDark,
  },
  charBtnText: {
    fontFamily: 'Georgia, serif',
    fontSize: 10,
    color: colors.goldDark,
    letterSpacing: 1,
    fontWeight: '700',
  },

  /* Map modal */
  mapModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  mapModalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    borderTopWidth: 2,
    borderColor: colors.goldDark,
    maxHeight: '70%',
  },
  mapModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  mapModalTitle: {
    ...typography.heading,
    fontSize: 14,
  },
  mapModalClose: {
    color: colors.textMuted,
    fontSize: 16,
    padding: spacing.xs,
  },
});
