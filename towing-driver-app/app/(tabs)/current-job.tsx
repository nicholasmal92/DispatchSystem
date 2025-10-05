import React, { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Palette } from '@/constants/theme';
import { useDriverData } from '@/hooks/use-driver-data';
import { JOB_STATUS_BADGES, getStatusLabel } from '@/constants/jobStatus';
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { useDriverAuth } from '@/context/DriverAuthContext';

const NEXT_STATUS: Record<string, string[]> = {
  draft: ['assigned'],
  assigned: ['enroute', 'cancelled'],
  enroute: ['on_scene', 'cancelled'],
  on_scene: ['towing', 'cancelled'],
  towing: ['completed', 'cancelled'],
};

async function transitionJob(apiBase: string, jobId: string, toStatus: string) {
  const res = await fetch(`${apiBase}/jobs/${jobId}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + btoa('admin:admin') },
    body: JSON.stringify({ toStatus, actorId: 'driver' }),
  });
  if (!res.ok) throw new Error('Failed status change');
  return res.json();
}

export default function CurrentJobScreen() {
  const { activeJob, refresh } = useDriverData();
  const { apiBase } = useDriverAuth();
  const [changing, setChanging] = useState<string | null>(null);

  return (
    <LinearGradient colors={[Palette.night, Palette.slate]} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Current Job</Text>
        {activeJob ? (
          <View style={styles.panel}>
            <Text style={styles.jobId}>{activeJob.id}</Text>
            <Text style={styles.route}>{activeJob.pickupLocation} → {activeJob.dropoffLocation}</Text>
            <View style={styles.badgeRow}>
              <View style={[styles.badge, JOB_STATUS_BADGES[activeJob.status]]}>
                <Text style={styles.badgeText}>{getStatusLabel(activeJob.status)}</Text>
              </View>
            </View>
            <View style={styles.actionsRow}>
              {NEXT_STATUS[activeJob.status]?.map(next => (
                <TouchableOpacity key={next} style={[styles.actionBtn, changing && { opacity: 0.6 }]} disabled={!!changing}
                  onPress={async () => {
                    try {
                      setChanging(next);
                      await transitionJob(apiBase, activeJob.id, next);
                      await refresh();
                    } finally { setChanging(null); }
                  }}>
                  {changing === next ? <ActivityIndicator color={Palette.slate} /> : <Text style={styles.actionText}>{next.replace('_',' ')}</Text>}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : (
          <Text style={styles.noJob}>No active job assigned.</Text>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  content: { padding: 28, gap: 24 },
  heading: { color: Palette.textPrimary, fontSize: 30, fontWeight: '700' },
  panel: { backgroundColor: Palette.panel, borderRadius: 28, borderWidth: 1, borderColor: Palette.border, padding: 24, gap: 14 },
  jobId: { color: Palette.textPrimary, fontWeight: '700', fontSize: 16 },
  route: { color: Palette.textMuted },
  badgeRow: { flexDirection: 'row', gap: 10 },
  badge: { paddingVertical: 4, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: Palette.border, backgroundColor: 'rgba(15,23,42,0.6)' },
  badgeText: { color: Palette.textPrimary, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
  actionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actionBtn: { backgroundColor: Palette.accent, borderRadius: 18, paddingVertical: 12, paddingHorizontal: 20 },
  actionText: { color: Palette.slate, fontWeight: '700' },
  noJob: { color: Palette.textMuted, fontSize: 16 },
});