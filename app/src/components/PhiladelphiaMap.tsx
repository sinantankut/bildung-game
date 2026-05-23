import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { colors, typography, spacing, borderRadius } from '../theme/gildedAge';

interface Location {
  id: string;
  name: string;
  district: string;
  type: 'financial' | 'residential' | 'political' | 'prison' | 'social';
  description: string;
  relatedTickers: string[];
}

const LOCATIONS: Location[] = [
  {
    id: 'third_street',
    name: 'Third Street Exchange',
    district: 'Financial District',
    type: 'financial',
    description: 'The heart of Philadelphia finance. The Stock Exchange, Jay Cooke & Co., and Drexel & Co. line this narrow, chaotic street where fortunes are made and lost daily.',
    relatedTickers: ['PRR', 'RDG', 'GNB', 'JCC', 'PTC'],
  },
  {
    id: 'city_treasury',
    name: 'City Treasury',
    district: 'Center City',
    type: 'political',
    description: 'Where George Stener oversees city funds. The source of the corrupt city loan certificates — and Cowperwood\'s gateway to wealth.',
    relatedTickers: ['PHL6', 'PHL5'],
  },
  {
    id: 'cowperwood_home',
    name: 'Cowperwood Residence',
    district: '937 Buttonwood Street',
    type: 'residential',
    description: 'The modest home of Frank\'s early years. Later, the mansion at 1937 Girard Avenue becomes the symbol of his ascendance.',
    relatedTickers: [],
  },
  {
    id: 'girard_mansion',
    name: '1937 Girard Avenue',
    district: 'Girard Avenue (Elite)',
    type: 'residential',
    description: 'The Cowperwood mansion — grand, opulent, a declaration of arrival. Filled with art, staff, and ambition. Later stripped bare at auction.',
    relatedTickers: [],
  },
  {
    id: 'butler_residence',
    name: 'Butler Residence',
    district: 'South Philadelphia',
    type: 'residential',
    description: 'The seat of Edward Butler\'s power. From here, the Irish political boss controls contracts, patronage, and the fates of men who cross him.',
    relatedTickers: [],
  },
  {
    id: 'jay_cooke_hq',
    name: 'Jay Cooke & Co.',
    district: '114 South Third Street',
    type: 'financial',
    description: 'The nation\'s premier banking house. Cooke financed the Union war effort. His Northern Pacific bonds are the most speculative paper on the market — and the most fragile.',
    relatedTickers: ['JCC', 'NPR', 'NPR8'],
  },
  {
    id: 'eastern_pen',
    name: 'Eastern State Penitentiary',
    district: 'Fairmount & 21st Street',
    type: 'prison',
    description: 'The "Pennsylvania System" of solitary confinement. Thirteen months here will break most men — or forge them into something harder.',
    relatedTickers: [],
  },
  {
    id: 'tenth_street',
    name: 'Tenth Street House',
    district: 'Tenth Street',
    type: 'residential',
    description: 'The unremarkable row house where Frank and Aileen meet in secret. A place of passion and peril — Edward Butler\'s detectives are watching.',
    relatedTickers: [],
  },
  {
    id: 'greens_hotel',
    name: "Green's Hotel",
    district: 'Center City',
    type: 'social',
    description: 'Where Philadelphia\'s powerful men dine, drink, and make deals. Political bosses, financiers, and judges — the lines between them blur over brandy.',
    relatedTickers: [],
  },
];

const TYPE_COLORS: Record<string, string> = {
  financial: colors.gold,
  residential: colors.text,
  political: '#b8860b',
  prison: colors.negative,
  social: '#8b6914',
};

export default function PhiladelphiaMap() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <ScrollView style={styles.scroll}>
      {selectedId ? (
        <LocationDetail
          location={LOCATIONS.find((l) => l.id === selectedId)!}
          onBack={() => setSelectedId(null)}
        />
      ) : (
        <>
          <Text style={styles.listHeader}>PHILADELPHIA, 1854</Text>
          {LOCATIONS.map((loc) => (
            <TouchableOpacity
              key={loc.id}
              style={styles.locationRow}
              onPress={() => setSelectedId(loc.id)}
            >
              <View style={[styles.dot, { backgroundColor: TYPE_COLORS[loc.type] || colors.textMuted }]} />
              <View style={styles.locationInfo}>
                <Text style={styles.locationName}>{loc.name}</Text>
                <Text style={styles.locationDistrict}>{loc.district}</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          ))}
        </>
      )}
    </ScrollView>
  );
}

function LocationDetail({ location, onBack }: { location: Location; onBack: () => void }) {
  return (
    <View style={styles.detail}>
      <TouchableOpacity style={styles.backBtn} onPress={onBack}>
        <Text style={styles.backText}>‹ Back to Map</Text>
      </TouchableOpacity>
      <View style={styles.detailHeader}>
        <Text style={styles.detailName}>{location.name}</Text>
        <Text style={styles.detailDistrict}>{location.district}</Text>
      </View>
      <View style={styles.badgeRow}>
        <View style={[styles.badge, { backgroundColor: TYPE_COLORS[location.type] + '33', borderColor: TYPE_COLORS[location.type] }]}>
          <Text style={[styles.badgeText, { color: TYPE_COLORS[location.type] }]}>{location.type.toUpperCase()}</Text>
        </View>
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
  scroll: {
    maxHeight: 360,
  },
  listHeader: {
    ...typography.label,
    fontSize: 9,
    color: colors.goldDark,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    backgroundColor: colors.surfaceLight,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: spacing.sm,
  },
  locationInfo: {
    flex: 1,
  },
  locationName: {
    fontFamily: 'Georgia, serif',
    fontSize: 11,
    color: colors.text,
  },
  locationDistrict: {
    fontFamily: 'Georgia, serif',
    fontSize: 8,
    color: colors.textMuted,
  },
  chevron: {
    fontFamily: 'Georgia, serif',
    fontSize: 16,
    color: colors.textMuted,
  },
  detail: {
    padding: spacing.sm,
  },
  backBtn: {
    marginBottom: spacing.sm,
  },
  backText: {
    ...typography.label,
    fontSize: 9,
    color: colors.goldDark,
  },
  detailHeader: {
    marginBottom: spacing.sm,
  },
  detailName: {
    fontFamily: 'Georgia, serif',
    fontSize: 16,
    fontWeight: '700',
    color: colors.gold,
  },
  detailDistrict: {
    fontFamily: 'Georgia, serif',
    fontSize: 10,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
    borderWidth: 0.5,
  },
  badgeText: {
    fontFamily: 'Georgia, serif',
    fontSize: 7,
    letterSpacing: 2,
  },
  detailDesc: {
    ...typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  relatedSection: {
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 0.5,
    borderTopColor: colors.border,
  },
  relatedLabel: {
    ...typography.label,
    fontSize: 8,
    marginBottom: spacing.xs,
  },
  tickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  tickerTag: {
    backgroundColor: colors.surfaceLight,
    borderWidth: 0.5,
    borderColor: colors.goldDark,
    borderRadius: 2,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  tickerTagText: {
    fontFamily: 'Georgia, serif',
    fontSize: 9,
    color: colors.gold,
  },
});
