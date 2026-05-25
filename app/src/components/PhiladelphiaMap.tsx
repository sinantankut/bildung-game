import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, Image, Dimensions, StyleSheet,
} from 'react-native';
import { colors, spacing, borderRadius, fontFamilies } from '../theme/gildedAge';

const MAP_W = 1448;
const MAP_H = 1086;
const SCREEN_W = Dimensions.get('window').width;

/* ── Pin types ── */
type PinVariant = 'financial' | 'residential' | 'political' | 'prison' | 'social';
type PinSize = 'small' | 'active';

interface MapLocation {
  id: string;
  name: string;
  district: string;
  type: PinVariant;
  size: PinSize;
  description: string;
  relatedTickers: string[];
  x: number;  // pixel coords on the 1448×1086 map
  y: number;
}

const LOCATIONS: MapLocation[] = [
  {
    id: 'third_street', name: 'Third Street Exchange', district: 'Financial District',
    type: 'financial', size: 'active',
    description: 'The heart of Philadelphia finance. The Stock Exchange, Jay Cooke & Co., and Drexel & Co. line this narrow, chaotic street where fortunes are made and lost daily.',
    relatedTickers: ['PRR', 'RDG', 'GNB', 'JCC', 'PTC'], x: 742, y: 706,
  },
  {
    id: 'city_treasury', name: 'City Treasury', district: 'Center City',
    type: 'political', size: 'small',
    description: 'Where George Stener oversees city funds—the source of corrupt city loan certificates, and Cowperwood\'s gateway to wealth.',
    relatedTickers: ['PHL6', 'PHL5'], x: 790, y: 672,
  },
  {
    id: 'jay_cooke', name: 'Jay Cooke & Co.', district: '114 South Third Street',
    type: 'financial', size: 'small',
    description: 'The nation\'s premier banking house. Cooke\'s Northern Pacific bonds are the most speculative—and fragile—paper on the market.',
    relatedTickers: ['JCC', 'NPR'], x: 840, y: 642,
  },
  {
    id: 'girard_bank', name: 'Girard National Bank', district: 'Financial District',
    type: 'financial', size: 'small',
    description: 'A pillar of Philadelphia banking, and a source of credit for those with the right connections.',
    relatedTickers: ['GNB'], x: 704, y: 740,
  },
  {
    id: 'greens_hotel', name: "Green's Hotel", district: 'Center City',
    type: 'social', size: 'small',
    description: 'Where Philadelphia\'s powerful men dine, drink, and make deals. Political bosses and financiers blur lines over brandy.',
    relatedTickers: [], x: 650, y: 682,
  },
  {
    id: 'cowperwood_mansion', name: 'Cowperwood Mansion', district: '1937 Girard Avenue',
    type: 'residential', size: 'active',
    description: 'Grand, opulent, a declaration of arrival. Filled with art, staff, and ambition. Later stripped bare at auction.',
    relatedTickers: [], x: 526, y: 548,
  },
  {
    id: 'butler_residence', name: 'Butler Residence', district: 'South Philadelphia',
    type: 'residential', size: 'small',
    description: 'Edward Butler\'s seat of power—contracts, patronage, and the fates of men who cross him are decided here.',
    relatedTickers: [], x: 492, y: 782,
  },
  {
    id: 'tenth_street', name: 'Tenth Street House', district: 'Tenth Street',
    type: 'residential', size: 'small',
    description: 'The unremarkable row house where Frank and Aileen meet in secret. Butler\'s detectives are watching.',
    relatedTickers: [], x: 610, y: 744,
  },
  {
    id: 'court_house', name: 'Court House', district: 'Chestnut Street',
    type: 'prison', size: 'small',
    description: 'The Court of Quarter Sessions. Judge Payderson presides—a political appointee who enforces the machine\'s will.',
    relatedTickers: [], x: 706, y: 624,
  },
  {
    id: 'moyamensing', name: 'Moyamensing', district: 'South Philadelphia',
    type: 'prison', size: 'active',
    description: 'The county prison. Debtors, petty criminals, and those awaiting trial share cramped, filthy cells.',
    relatedTickers: [], x: 576, y: 842,
  },
  {
    id: 'eastern_pen', name: 'Eastern Penitentiary', district: 'Fairmount & 21st',
    type: 'prison', size: 'small',
    description: 'The "Pennsylvania System"—complete solitary confinement. Thirteen months here breaks most men, or forges them into something harder.',
    relatedTickers: [], x: 394, y: 496,
  },
  {
    id: 'camden_hotel', name: 'Camden Hotel', district: 'Camden, NJ',
    type: 'social', size: 'small',
    description: 'Across the Delaware, a discreet refuge for those who need distance from Philadelphia\'s gaze.',
    relatedTickers: [], x: 1048, y: 944,
  },
  {
    id: 'west_chester', name: 'West Chester', district: 'West Chester Pike',
    type: 'social', size: 'small',
    description: 'A quiet town west of the city—useful for meetings that require privacy and discretion.',
    relatedTickers: [], x: 128, y: 520,
  },
];

/* ── Cluster rail data ── */
const CLUSTERS = [
  {
    kicker: 'FINANCIAL DISTRICT', title: 'Third Street',
    body: 'Exchange, Treasury, banks, city loans, hotel intelligence.',
    status: 'MARKET', color: colors.brass, bgColor: 'rgba(200,162,76,0.92)',
  },
  {
    kicker: 'PRIVATE LIFE', title: 'Residences',
    body: 'Mansion, Butler house, Tenth Street, Calligan refuge.',
    status: 'SOCIAL', color: '#263f5c', bgColor: 'rgba(38,63,92,0.92)',
  },
  {
    kicker: 'RISK TRACK', title: 'Courts and Prisons',
    body: 'Court House, Moyamensing, Eastern Penitentiary.',
    status: 'LEGAL', color: '#8f2b1e', bgColor: 'rgba(143,43,30,0.92)',
  },
];

const PIN_COLORS: Record<PinVariant, string> = {
  financial: colors.brass,
  residential: '#263f5c',
  political: '#b8860b',
  prison: colors.negative,
  social: '#2d5a27',
};

const LEGEND_ITEMS: { label: string; color: string }[] = [
  { label: 'ACTIVE EVENT', color: colors.copper },
  { label: 'MARKET', color: colors.brass },
  { label: 'SOCIAL', color: '#263f5c' },
  { label: 'LEGAL', color: '#8f2b1e' },
];

const mapBg = require('../../assets/map/philadelphia_1868_map.png');

export default function PhiladelphiaMap() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showRail, setShowRail] = useState(true);

  if (selectedId) {
    const loc = LOCATIONS.find((l) => l.id === selectedId)!;
    return <LocationDetail location={loc} onBack={() => setSelectedId(null)} />;
  }

  return (
    <View style={styles.container}>
      {/* Pannable map area */}
      <ScrollView
        style={styles.mapScroll}
        contentContainerStyle={styles.mapContent}
        horizontal={false}
        bounces={false}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
      >
        <ScrollView
          horizontal
          bounces={false}
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ width: MAP_W, height: MAP_H }}
        >
          <View style={styles.mapWrap}>
            <Image source={mapBg} style={styles.mapImage} resizeMode="cover" />

            {/* Pins */}
            {LOCATIONS.map((loc) => {
              const isActive = loc.size === 'active';
              return (
                <TouchableOpacity
                  key={loc.id}
                  style={[
                    styles.pin,
                    { left: loc.x - (isActive ? 16 : 12), top: loc.y - (isActive ? 16 : 12) },
                  ]}
                  onPress={() => setSelectedId(loc.id)}
                  activeOpacity={0.6}
                >
                  {/* Outer glow ring for active pins */}
                  {isActive && (
                    <View style={[styles.pinGlow, { borderColor: PIN_COLORS[loc.type] }]} />
                  )}
                  {/* Core circle */}
                  <View style={[styles.pinCore, {
                    width: isActive ? 20 : 16,
                    height: isActive ? 20 : 16,
                    borderRadius: isActive ? 10 : 8,
                    backgroundColor: PIN_COLORS[loc.type],
                  }]}>
                    <View style={[styles.pinCenter, {
                      width: isActive ? 8 : 6,
                      height: isActive ? 8 : 6,
                      borderRadius: isActive ? 4 : 3,
                    }]} />
                  </View>
                  {/* Label plate */}
                  <View style={styles.labelPlate}>
                    <Text style={styles.labelText} numberOfLines={1}>
                      {loc.name}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </ScrollView>

      {/* HUD Panel (top-left) */}
      <View style={styles.hudPanel}>
        <Text style={styles.hudTitle}>Philadelphia</Text>
        <Text style={styles.hudSubtitle}>
          Main gameplay map — finance, residence, law, and machine politics
        </Text>
        <View style={styles.legendRow}>
          {LEGEND_ITEMS.map((item) => (
            <View key={item.label} style={[styles.legendChip, { borderColor: item.color }]}>
              <Text style={[styles.legendChipText, { color: item.color }]}>{item.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Location Rail toggle */}
      <TouchableOpacity style={styles.railToggle} onPress={() => setShowRail(!showRail)}>
        <Text style={styles.railToggleText}>{showRail ? 'Hide' : 'Show'} Clusters</Text>
      </TouchableOpacity>

      {/* Location Rail (top-right) */}
      {showRail && (
        <View style={styles.railPanel}>
          <Text style={styles.railTitle}>Location Clusters</Text>
          <Text style={styles.railBody}>
            Tap a cluster to open a zoomed layer. Each carries actions, events, and risk signals.
          </Text>
          {CLUSTERS.map((c) => (
            <View key={c.title} style={[styles.clusterCard, { borderColor: c.color }]}>
              <View style={[styles.clusterRule, { backgroundColor: c.color }]} />
              <Text style={styles.clusterKicker}>{c.kicker}</Text>
              <Text style={styles.clusterTitle}>{c.title}</Text>
              <Text style={styles.clusterBody}>{c.body}</Text>
              <View style={[styles.clusterChip, { backgroundColor: c.bgColor }]}>
                <Text style={[styles.clusterChipText, { color: c.color === '#263f5c' ? '#eee8e0' : colors.screenBg }]}>
                  {c.status}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Placement note */}
      <Text style={styles.placementNote}>
        Approximate narrative placement. Pin positions tuned for readability and story cadence.
      </Text>
    </View>
  );
}

/* ── Location Detail (drill-down) ── */
function LocationDetail({ location, onBack }: { location: MapLocation; onBack: () => void }) {
  return (
    <View style={styles.detailContainer}>
      <TouchableOpacity style={styles.backBtn} onPress={onBack}>
        <Text style={styles.backText}>← Back to Map</Text>
      </TouchableOpacity>

      <View style={styles.detailHeader}>
        <Text style={styles.detailName}>{location.name}</Text>
        <Text style={styles.detailDistrict}>{location.district}</Text>
      </View>

      <View style={styles.detailBadgeRow}>
        <View style={[styles.detailBadge, { borderColor: PIN_COLORS[location.type] }]}>
          <Text style={[styles.detailBadgeText, { color: PIN_COLORS[location.type] }]}>
            {location.type.toUpperCase()}
          </Text>
        </View>
        {location.size === 'active' && (
          <View style={[styles.detailBadge, { borderColor: colors.copper }]}>
            <Text style={[styles.detailBadgeText, { color: colors.copper }]}>ACTIVE</Text>
          </View>
        )}
      </View>

      <Text style={styles.detailDesc}>{location.description}</Text>

      {location.relatedTickers.length > 0 && (
        <View style={styles.relatedSection}>
          <Text style={styles.relatedLabel}>Related Securities</Text>
          <View style={styles.tickerRow}>
            {location.relatedTickers.map((t) => (
              <View key={t} style={styles.tickerTag}>
                <Text style={styles.tickerTagText}>{t}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },
  mapScroll: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },
  mapContent: {
    width: MAP_W,
    height: MAP_H,
  },
  mapWrap: {
    width: MAP_W,
    height: MAP_H,
    position: 'relative',
  },
  mapImage: {
    width: MAP_W,
    height: MAP_H,
    position: 'absolute',
    top: 0,
    left: 0,
  },

  /* ── Pins ── */
  pin: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 10,
  },
  pinGlow: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    opacity: 0.6,
    top: -8,
    left: -8,
  },
  pinCore: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(27,23,29,0.4)',
  },
  pinCenter: {
    backgroundColor: colors.cream,
    opacity: 0.8,
  },
  labelPlate: {
    backgroundColor: 'rgba(27,23,29,0.88)',
    borderWidth: 1,
    borderColor: colors.brass,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 4,
    maxWidth: 140,
  },
  labelText: {
    fontFamily: fontFamilies.label,
    fontWeight: '600',
    fontSize: 9,
    color: colors.cream,
  },

  /* ── HUD Panel ── */
  hudPanel: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: 'rgba(27,23,29,0.9)',
    borderWidth: 1,
    borderColor: colors.brass,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    maxWidth: 300,
  },
  hudTitle: {
    fontFamily: fontFamilies.display,
    fontWeight: '700',
    fontSize: 24,
    color: colors.cream,
    marginBottom: 2,
  },
  hudSubtitle: {
    fontFamily: fontFamilies.body,
    fontSize: 10,
    color: colors.newsprint,
    opacity: 0.9,
    marginBottom: spacing.sm,
    lineHeight: 14,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  legendChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  legendChipText: {
    fontFamily: fontFamilies.label,
    fontWeight: '600',
    fontSize: 8,
    letterSpacing: 0.5,
  },

  /* ── Rail Toggle ── */
  railToggle: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: borderRadius.md,
    backgroundColor: 'rgba(27,23,29,0.9)',
    borderWidth: 1,
    borderColor: colors.brassEngraved,
  },
  railToggleText: {
    fontFamily: fontFamilies.label,
    fontWeight: '500',
    fontSize: 10,
    color: colors.brass,
  },

  /* ── Location Rail ── */
  railPanel: {
    position: 'absolute',
    top: 52,
    right: spacing.sm,
    backgroundColor: 'rgba(27,23,29,0.88)',
    borderWidth: 1,
    borderColor: colors.brass,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    width: 280,
  },
  railTitle: {
    fontFamily: fontFamilies.display,
    fontWeight: '600',
    fontSize: 14,
    color: colors.brass,
    marginBottom: 2,
  },
  railBody: {
    fontFamily: fontFamilies.body,
    fontSize: 9,
    color: colors.newsprint,
    marginBottom: spacing.sm,
    lineHeight: 14,
  },

  /* ── Cluster Cards ── */
  clusterCard: {
    backgroundColor: 'rgba(230,208,172,0.98)',
    borderWidth: 2,
    borderRadius: 7,
    paddingLeft: 26,
    paddingRight: spacing.sm,
    paddingVertical: spacing.sm,
    marginBottom: spacing.sm,
    height: 72,
    overflow: 'hidden',
  },
  clusterRule: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 8,
    height: '100%',
  },
  clusterKicker: {
    fontFamily: fontFamilies.label,
    fontWeight: '600',
    fontSize: 7,
    color: colors.copper,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  clusterTitle: {
    fontFamily: fontFamilies.display,
    fontWeight: '700',
    fontSize: 13,
    color: colors.screenBg,
    lineHeight: 16,
  },
  clusterBody: {
    fontFamily: fontFamilies.body,
    fontSize: 8,
    color: colors.ink,
    lineHeight: 12,
    marginTop: 2,
  },
  clusterChip: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  clusterChipText: {
    fontFamily: fontFamilies.label,
    fontWeight: '600',
    fontSize: 7,
  },

  /* ── Placement note ── */
  placementNote: {
    position: 'absolute',
    bottom: spacing.xs,
    left: spacing.sm,
    fontFamily: fontFamilies.body,
    fontStyle: 'italic',
    fontSize: 8,
    color: colors.sepia,
    opacity: 0.6,
  },

  /* ── Detail View ── */
  detailContainer: {
    flex: 1,
    backgroundColor: colors.screenBg,
    padding: spacing.lg,
  },
  backBtn: {
    marginBottom: spacing.md,
  },
  backText: {
    fontFamily: fontFamilies.label,
    fontWeight: '500',
    fontSize: 11,
    color: colors.brass,
  },
  detailHeader: {
    marginBottom: spacing.md,
  },
  detailName: {
    fontFamily: fontFamilies.display,
    fontWeight: '600',
    fontSize: 22,
    color: colors.brass,
  },
  detailDistrict: {
    fontFamily: fontFamilies.body,
    fontStyle: 'italic',
    fontSize: 13,
    color: colors.newsprint,
    marginTop: 2,
  },
  detailBadgeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  detailBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  detailBadgeText: {
    fontFamily: fontFamilies.label,
    fontWeight: '600',
    fontSize: 9,
    letterSpacing: 1,
  },
  detailDesc: {
    fontFamily: fontFamilies.body,
    fontSize: 15,
    lineHeight: 24,
    color: colors.cream,
    marginBottom: spacing.lg,
  },
  relatedSection: {
    borderTopWidth: 1,
    borderTopColor: colors.brassEngraved,
    paddingTop: spacing.md,
  },
  relatedLabel: {
    fontFamily: fontFamilies.label,
    fontWeight: '500',
    fontSize: 10,
    color: colors.brassEngraved,
    letterSpacing: 2,
    marginBottom: spacing.sm,
  },
  tickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tickerTag: {
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.brassEngraved,
    borderRadius: borderRadius.sm,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tickerTagText: {
    fontFamily: fontFamilies.mono,
    fontSize: 12,
    color: colors.brass,
  },
});
