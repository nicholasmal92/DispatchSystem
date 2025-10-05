import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Palette } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';

interface TileDef { key: string; label: string; icon?: string; route: string; }

const tiles: TileDef[] = [
  { key: 'jobs', label: 'Jobs', route: '/jobs', icon: 'clipboard.fill' },
  { key: 'map', label: 'Map', route: '/map', icon: 'map.fill' },
  { key: 'maintenance', label: 'Maintenance', route: '/maintenance', icon: 'wrench.fill' },
  { key: 'commissions', label: 'Commissions', route: '/commissions', icon: 'dollarsign.circle.fill' },
  { key: 'analytics', label: 'Analytics', route: '/analytics', icon: 'chart.bar.fill' },
  { key: 'createJob', label: 'Create Job', route: '/create-job', icon: 'plus.circle.fill' },
  { key: 'settings', label: 'Settings', route: '/settings', icon: 'gearshape.fill' },
  { key: 'profile', label: 'Profile', route: '/profile', icon: 'person.fill' },
];

const span = 2; // 2 columns
const { width } = Dimensions.get('window');
const tileMargin = 0; // no gaps between tiles
const horizontalPadding = 0;
// Compute dynamic tile height to fit exactly 4 rows (approx) minus header space
const { height } = Dimensions.get('window');
const headerReserve = 180; // brand + headings
const tileHeight = Math.floor((height - headerReserve) / 4);
const tileWidth = Math.floor(width / 2);

export default function HomeTilesScreen() {
  const router = useRouter();
  return (
    <LinearGradient colors={[Palette.night, Palette.slate]} style={styles.gradient}>
      <View style={styles.brandBar}>
        <Text style={styles.brand}>DispatchFlow</Text>
      </View>
      <View style={styles.container}>
        <Text style={styles.heading}>Dashboard</Text>
        <Text style={styles.subheading}>Quick access modules</Text>
        <View style={styles.gridStatic}>
          {tiles.map(t => (
            <TouchableOpacity
              key={t.key}
              style={[styles.tileStatic]}
              activeOpacity={0.85}
              onPress={() => router.push(t.route as any)}
            >
              {t.icon ? <IconSymbol name={t.icon as any} size={46} color={Palette.accent} /> : null}
              <Text style={styles.tileLabel}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  brandBar: { paddingTop: 14, paddingBottom: 6, alignItems: 'center' },
  brand: { color: Palette.textPrimary, fontSize: 16, fontWeight: '600', letterSpacing: 1 },
  container: { flex: 1, paddingHorizontal: horizontalPadding, paddingTop: 12 },
  heading: { color: Palette.textPrimary, fontSize: 34, fontWeight: '800', letterSpacing: 0.5, textAlign: 'center', marginTop: 8 },
  subheading: { color: Palette.textMuted, marginTop: 4, marginBottom: 28, fontSize: 14, textAlign: 'center' },
  gridStatic: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tileStatic: {
    width: tileWidth,
    height: tileHeight,
    backgroundColor: Palette.panel,
    borderRadius: 0,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  tileLabel: { color: Palette.textPrimary, fontWeight: '600', fontSize: 16, letterSpacing: 0.3 },
});