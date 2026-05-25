import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, TextInput, StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, fontFamilies } from '../theme/gildedAge';
import type { StockSnapshot, BondSnapshot } from '../types/simulation';

interface Props {
  visible: boolean;
  ticker: string;
  side: 'buy' | 'sell';
  asset: StockSnapshot | BondSnapshot | null;
  cash: number;
  maxQuantity: number;
  onConfirm: (quantity: number) => void;
  onCancel: () => void;
}

export default function TradeModal({ visible, ticker, side, asset, cash, maxQuantity, onConfirm, onCancel }: Props) {
  const [quantity, setQuantity] = useState('10');

  if (!asset) return null;

  const price = asset.price;
  const name = asset.name;
  const qty = parseInt(quantity) || 0;
  const total = price * qty;
  const canAfford = side === 'sell' || total <= cash;
  const canSell = side === 'buy' || qty <= maxQuantity;

  const handleConfirm = () => {
    if (qty > 0 && canAfford && canSell) {
      onConfirm(qty);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.modal}>
          <Text style={styles.sideLabel}>{side === 'buy' ? 'BUY ORDER' : 'SELL ORDER'}</Text>
          <Text style={styles.ticker}>{ticker}</Text>
          <Text style={styles.name}>{name}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.label}>Price</Text>
            <Text style={styles.priceValue}>${price.toFixed(2)}</Text>
          </View>

          <View style={styles.inputRow}>
            <Text style={styles.label}>Quantity</Text>
            <TextInput
              style={styles.input}
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
              selectTextOnFocus
              placeholderTextColor={colors.sepia}
            />
          </View>

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={[styles.totalValue, !canAfford && { color: colors.copper }]}>
              ${total.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </Text>
          </View>

          <Text style={styles.cashLine}>
            Available: ${cash.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </Text>

          {!canAfford && (
            <Text style={styles.error}>Insufficient cash</Text>
          )}
          {!canSell && (
            <Text style={styles.error}>You only own {maxQuantity} shares</Text>
          )}

          <View style={styles.buttons}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onCancel} activeOpacity={0.6}>
              <Text style={styles.cancelText}>CANCEL</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.confirmBtn, {
                backgroundColor: side === 'buy' ? colors.positive : colors.copper,
                opacity: (canAfford && canSell && qty > 0) ? 1 : 0.4,
              }]}
              onPress={handleConfirm}
              activeOpacity={0.6}
            >
              <Text style={styles.confirmText}>
                {side === 'buy' ? 'BUY' : 'SELL'} {qty > 0 ? qty : ''}
              </Text>
            </TouchableOpacity>
          </View>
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
    width: '100%',
    maxWidth: 340,
  },
  sideLabel: {
    fontFamily: fontFamilies.label,
    fontWeight: '600',
    fontSize: 10,
    color: colors.brassEngraved,
    letterSpacing: 3,
    textAlign: 'center',
  },
  ticker: {
    fontFamily: fontFamilies.display,
    fontWeight: '700',
    fontSize: 22,
    color: colors.brass,
    textAlign: 'center',
    marginTop: 2,
  },
  name: {
    fontFamily: fontFamilies.body,
    fontSize: 13,
    color: colors.sepia,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  label: {
    fontFamily: fontFamilies.label,
    fontWeight: '500',
    fontSize: 11,
    color: colors.brassEngraved,
    letterSpacing: 1,
  },
  priceValue: {
    fontFamily: fontFamilies.mono,
    fontSize: 16,
    color: colors.cream,
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  input: {
    fontFamily: fontFamilies.mono,
    fontSize: 20,
    fontWeight: '700',
    color: colors.cream,
    backgroundColor: colors.screenBg,
    borderWidth: 1,
    borderColor: colors.brassEngraved,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    width: 120,
    textAlign: 'center',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: colors.brassEngraved,
    marginTop: spacing.sm,
  },
  totalLabel: {
    fontFamily: fontFamilies.body,
    fontWeight: '500',
    fontSize: 14,
    color: colors.cream,
  },
  totalValue: {
    fontFamily: fontFamilies.mono,
    fontSize: 20,
    fontWeight: '700',
    color: colors.brass,
  },
  cashLine: {
    fontFamily: fontFamilies.label,
    fontSize: 11,
    color: colors.sepia,
    marginTop: 2,
  },
  error: {
    fontFamily: fontFamilies.label,
    fontSize: 11,
    color: colors.copper,
    marginTop: 6,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  cancelBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
  },
  cancelText: {
    fontFamily: fontFamilies.body,
    fontWeight: '500',
    fontSize: 12,
    color: colors.brassEngraved,
    letterSpacing: 2,
  },
  confirmBtn: {
    paddingHorizontal: spacing.xl,
    paddingVertical: 12,
    borderRadius: borderRadius.sm,
    minWidth: 100,
    alignItems: 'center',
  },
  confirmText: {
    fontFamily: fontFamilies.body,
    fontWeight: '500',
    fontSize: 13,
    color: colors.cream,
    letterSpacing: 1,
  },
});
