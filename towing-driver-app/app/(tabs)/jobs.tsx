// Jobs tab screen (single implementation after cleanup)
import React, { useMemo, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { JOB_STATUS_BADGES, getStatusLabel } from '@/constants/jobStatus';
import { Palette } from '@/constants/theme';
import { useDriverData } from '@/hooks/use-driver-data';
import type { JobRecord } from '@/types/api';

function formatTimestamp(value?: string) {
  if (!value) return null;
  try {
    const date = new Date(value);
    return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  } catch {
    return value;
  }
}

function JobCard({ job, title }: { job: JobRecord; title?: string }) {
  const createdAt = formatTimestamp(job.createdAt);
  const updatedAt = formatTimestamp(job.updatedAt);
  return (
    <View style={styles.card}>
      {title ? <Text style={styles.cardLabel}>{title}</Text> : null}
      <View style={styles.cardHeader}>
        <Text style={styles.cardId}>{job.id}</Text>
        <View style={[styles.badge, JOB_STATUS_BADGES[job.status]]}>
          <Text style={styles.badgeText}>{getStatusLabel(job.status)}</Text>
        </View>
      </View>
      <Text style={styles.routeText}>{`${job.pickupLocation} → ${job.dropoffLocation}`}</Text>
      <View style={styles.metaRow}>
        <Text style={styles.metaText}>{`Vehicle ${job.vehicle.registration}`}</Text>
        {job.etaMinutes ? <Text style={styles.metaText}>{`${job.etaMinutes} min ETA`}</Text> : null}
      </View>
      <View style={styles.metaRow}>
        {createdAt ? <Text style={styles.metaSubtle}>{`Created ${createdAt}`}</Text> : null}
        {updatedAt ? <Text style={styles.metaSubtle}>{`Updated ${updatedAt}`}</Text> : null}
      </View>
      {job.instructions ? <Text style={styles.instructions}>{job.instructions}</Text> : null}
    </View>
  );
}

export default function JobsTabScreen() {
  const { activeJob, upcomingJobs, recentJobs, refresh } = useDriverData();
  const [refreshing, setRefreshing] = useState(false);
  const hasUpcoming = upcomingJobs.length > 0;
  const recentDisplay = useMemo(() => recentJobs.slice(0, 6), [recentJobs]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  return (
    <LinearGradient colors={[Palette.night, Palette.slate]} style={styles.gradient}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl tintColor={Palette.accent} refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        <Text style={styles.heading}>Jobs</Text>
        <Text style={styles.subheading}>Active, queued and recent jobs at a glance.</Text>
        {activeJob ? <JobCard job={activeJob} title="Active job" /> : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No active job</Text>
            <Text style={styles.emptyCopy}>Waiting for dispatch to assign your next recovery.</Text>
          </View>
        )}
        {hasUpcoming ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Upcoming queue</Text>
            {upcomingJobs.map(job => <JobCard key={job.id} job={job} />)}
          </View>
        ) : (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Upcoming queue</Text>
            <Text style={styles.emptyCopy}>No queued jobs right now.</Text>
          </View>
        )}
        {recentDisplay.length ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Recently completed</Text>
            {recentDisplay.map(job => <JobCard key={job.id} job={job} />)}
          </View>
        ) : null}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingVertical: 40, gap: 24 },
  heading: { color: Palette.textPrimary, fontSize: 28, fontWeight: '700' },
  subheading: { color: Palette.textMuted, fontSize: 14, lineHeight: 20 },
  section: { gap: 12 },
  sectionHeading: { color: Palette.textPrimary, fontSize: 18, fontWeight: '600' },
  card: { backgroundColor: Palette.panel, borderRadius: 24, borderWidth: 1, borderColor: Palette.border, padding: 20, gap: 10 },
  cardLabel: { color: Palette.textMuted, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1.2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardId: { color: Palette.textPrimary, fontWeight: '700' },
  badge: { paddingVertical: 4, paddingHorizontal: 12, borderWidth: 1, borderRadius: 999, borderColor: Palette.border, backgroundColor: 'rgba(15, 23, 42, 0.6)' },
  badgeText: { color: Palette.textPrimary, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8 },
  routeText: { color: Palette.textPrimary, fontSize: 16, fontWeight: '600' },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  metaText: { color: Palette.textMuted, fontSize: 13 },
  metaSubtle: { color: 'rgba(148, 163, 184, 0.6)', fontSize: 11 },
  instructions: { color: Palette.textMuted, fontSize: 13, lineHeight: 18 },
  emptyCard: { backgroundColor: Palette.panel, borderRadius: 24, borderWidth: 1, borderColor: Palette.border, padding: 24, gap: 8 },
  emptyTitle: { color: Palette.textPrimary, fontSize: 16, fontWeight: '600' },
  emptyCopy: { color: Palette.textMuted, fontSize: 14, lineHeight: 20 },
});
