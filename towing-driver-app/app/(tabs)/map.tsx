// Cleaned: removed earlier simple MapTab placeholder.
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Palette } from '@/constants/theme';
import { useDriverData } from '@/hooks/use-driver-data';
import type { FleetTruck } from '@/types/api';

function useFleetPositions(trucks: FleetTruck[]) {
  return useMemo(() => {
    if (!trucks.length) return { markers: [], bounds: null } as const;

    const lats = trucks.map(truck => truck.location.lat);
    const lngs = trucks.map(truck => truck.location.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const latRange = Math.max(maxLat - minLat, 0.002);
    const lngRange = Math.max(maxLng - minLng, 0.002);

    const markers = trucks.map(truck => ({
      truck,
      top: 100 - ((truck.location.lat - minLat) / latRange) * 100,
      left: ((truck.location.lng - minLng) / lngRange) * 100,
    }));

    return { markers, bounds: { minLat, maxLat, minLng, maxLng } } as const;
  }, [trucks]);
}

function statusColor(status: FleetTruck['status']) {
  switch (status) {
    case 'on_mission':
      return Palette.accent;
    case 'ready':
      return '#34d399';
    case 'maintenance':
      return '#facc15';
    case 'delayed':
    default:
      return '#f87171';
  }
}

export default function MapScreen() {
  const { trucks, refresh, loading } = useDriverData();
  const { markers } = useFleetPositions(trucks);

  return (
    <LinearGradient colors={[Palette.night, Palette.slate]} style={styles.flex}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl tintColor={Palette.accent} refreshing={loading} onRefresh={refresh} />}>
        <Text style={styles.heading}>Fleet map</Text>
        <Text style={styles.copy}>
          Quick snapshot of the fleet. Tap refresh to pull the latest tracker ping from dispatch.
        </Text>

        <View style={styles.mapCard}>
          <LinearGradient colors={[Palette.slate, Palette.night]} style={styles.mapSurface}>
            <View style={styles.grid}>
              {Array.from({ length: 4 }).map((_, index) => (
                <View key={index} style={[styles.gridLine, { top: `${(index + 1) * 20}%` }]} />
              ))}
              {Array.from({ length: 5 }).map((_, index) => (
                <View key={`v-${index}`} style={[styles.gridLineVertical, { left: `${(index + 1) * 20}%` }]} />
              ))}
            </View>
            {markers.map(marker => (
              <View
                key={marker.truck.id}
                style={[
                  styles.marker,
                  {
                    top: `${marker.top}%`,
                    left: `${marker.left}%`,
                    backgroundColor: statusColor(marker.truck.status),
                  },
                ]}
              >
                <Text style={styles.markerLabel}>{marker.truck.callsign}</Text>
              </View>
            ))}
            {!markers.length ? (
              <View style={styles.mapEmpty}>
                <Text style={styles.mapEmptyText}>No telemetry yet. Bring the API online to plot trucks.</Text>
              </View>
            ) : null}
          </LinearGradient>
        </View>

        <View style={styles.listSection}>
          {trucks.map(truck => (
            <View key={truck.id} style={styles.truckRow}>
              <View style={[styles.statusDot, { backgroundColor: statusColor(truck.status) }]} />
              <View style={styles.truckInfo}>
                <Text style={styles.truckTitle}>{truck.callsign}</Text>
                <Text style={styles.truckMeta}>{`${truck.type.toUpperCase()} • ${truck.status}`}</Text>
                <Text style={styles.truckMeta}>{`Last ping ${new Date(truck.lastReportedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}</Text>
              </View>
              <Text style={styles.coords}>{`${truck.location.lat.toFixed(3)}, ${truck.location.lng.toFixed(3)}`}</Text>
            </View>
          ))}
          {!trucks.length ? <Text style={styles.truckMeta}>No trucks tracked yet.</Text> : null}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 40,
    gap: 24,
  },
  heading: {
    color: Palette.textPrimary,
    fontSize: 28,
    fontWeight: '700',
  },
  copy: {
    color: Palette.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  mapCard: {
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Palette.border,
  },
  mapSurface: {
    height: 260,
    borderRadius: 28,
    overflow: 'hidden',
  },
  grid: {
    ...StyleSheet.absoluteFillObject,
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(148, 163, 184, 0.15)',
  },
  gridLineVertical: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(148, 163, 184, 0.15)',
  },
  marker: {
    position: 'absolute',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    transform: [{ translateX: -20 }, { translateY: -20 }],
  },
  markerLabel: {
    color: '#010203',
    fontWeight: '700',
    fontSize: 12,
  },
  mapEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapEmptyText: {
    color: Palette.textMuted,
    fontSize: 14,
  },
  listSection: {
    gap: 16,
  },
  truckRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148, 163, 184, 0.1)',
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  truckInfo: {
    flex: 1,
    gap: 2,
  },
  truckTitle: {
    color: Palette.textPrimary,
    fontWeight: '600',
  },
  truckMeta: {
    color: Palette.textMuted,
    fontSize: 12,
  },
  coords: {
    color: 'rgba(148, 163, 184, 0.8)',
    fontSize: 12,
  },
});
