import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { useSim } from '../state/SimContext';
import GameClock from '../components/GameClock';
import PortfolioSummary from '../components/PortfolioSummary';
import MarketOverview from '../components/MarketOverview';
import EventLog from '../components/EventLog';
import TradeModal from '../components/TradeModal';
import PriceChartModal from '../components/PriceChartModal';
import NarrativeModal from '../components/NarrativeModal';
import CharacterSheet from '../components/CharacterSheet';
import PhiladelphiaMap from '../components/PhiladelphiaMap';
import { colors, spacing, fontFamilies } from '../theme/gildedAge';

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

      {/* Top bar: GameClock (nameplate style) */}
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
      </View>

      {/* Portfolio chip */}
      <PortfolioSummary
        netWorth={netWorth}
        cash={cash}
        loanBalance={loanBalance}
        positions={positions}
        effectiveCredit={effectiveCredit}
        steelProtection={steelProtection}
        marketInsight={marketInsight}
      />

      {/* Main: Market Overview */}
      <MarketOverview
        stocks={stocks}
        bonds={bonds}
        selectedTicker={selectedTicker}
        onSelectTicker={selectTicker}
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
              <Text style={styles.positionText}>{position.quantity} sh.</Text>
            )}
          </View>
        ) : (
          <Text style={styles.hintText}>Tap a ticker to trade</Text>
        )}

        {selectedTicker && (
          <TouchableOpacity style={styles.toolBtn} onPress={() => setShowChart(true)}>
            <Text style={styles.toolBtnText}>CHT</Text>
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
    backgroundColor: colors.screenBg,
  },
  connectBanner: {
    backgroundColor: colors.negative,
    paddingVertical: spacing.xs,
    alignItems: 'center',
  },
  connectText: {
    fontFamily: fontFamilies.label,
    fontSize: 12,
    color: colors.cream,
  },

  /* Top bar */
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.brass,
  },

  /* Bottom toolbar */
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.darkerBar,
    borderTopWidth: 1,
    borderTopColor: colors.brass,
    gap: 6,
  },
  tradeInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  hintText: {
    flex: 1,
    fontFamily: fontFamilies.body,
    fontStyle: 'italic',
    fontSize: 11,
    color: colors.sepia,
  },
  tradeTicker: {
    fontFamily: fontFamilies.display,
    fontWeight: '600',
    fontSize: 14,
    color: colors.brass,
  },
  tradePrice: {
    fontFamily: fontFamilies.mono,
    fontSize: 13,
    color: colors.cream,
  },
  positionText: {
    fontFamily: fontFamilies.label,
    fontSize: 11,
    color: colors.brassEngraved,
  },
  actionBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 4,
    minWidth: 48,
    alignItems: 'center',
  },
  disabled: {
    opacity: 0.3,
  },
  buyBtn: {
    backgroundColor: colors.positive,
  },
  sellBtn: {
    backgroundColor: colors.copper,
  },
  actionBtnText: {
    fontFamily: fontFamilies.body,
    fontWeight: '500',
    fontSize: 11,
    color: colors.cream,
    letterSpacing: 1,
  },
  toolBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.brassEngraved,
  },
  toolBtnText: {
    fontFamily: fontFamilies.label,
    fontWeight: '500',
    fontSize: 10,
    color: colors.sepia,
    letterSpacing: 1,
  },
  toolbarSep: {
    width: 1,
    height: 18,
    backgroundColor: colors.brassEngraved,
  },
  charBtn: {
    borderColor: colors.brass,
  },
  charBtnText: {
    fontFamily: fontFamilies.label,
    fontSize: 10,
    color: colors.brass,
    letterSpacing: 1,
    fontWeight: '600',
  },

  /* Map modal */
  mapModalBackdrop: {
    flex: 1,
    backgroundColor: colors.glassBackdrop,
    justifyContent: 'flex-end',
  },
  mapModalSheet: {
    backgroundColor: colors.cardBg,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderTopWidth: 2,
    borderColor: colors.brass,
    maxHeight: '85%',
  },
  mapModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.brassEngraved,
  },
  mapModalTitle: {
    fontFamily: fontFamilies.display,
    fontWeight: '600',
    fontSize: 16,
    color: colors.brass,
  },
  mapModalClose: {
    color: colors.sepia,
    fontSize: 18,
    padding: spacing.xs,
  },
});
