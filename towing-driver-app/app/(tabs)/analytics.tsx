// Cleaned: removed earlier simple AnalyticsTab placeholder.
import { LinearGradient } from 'expo-linear-gradient';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Palette } from '@/constants/theme';
import { useDriverData } from '@/hooks/use-driver-data';

function formatPercent(value: number) {
  return `${Math.round(value * 100)}%`;
}

export default function AnalyticsScreen() {
  const { analytics, refresh, loading } = useDriverData();

  return (
    <LinearGradient colors={[Palette.night, Palette.slate]} style={styles.flex}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl tintColor={Palette.accent} refreshing={loading} onRefresh={refresh} />}>
        <Text style={styles.heading}>Performance analytics</Text>
        <Text style={styles.copy}>
          Snapshot of the last reporting period so you can see how you are trending against KPIs.
        </Text>

        {analytics ? (
          <>
            <View style={styles.metricsGrid}>
              <MetricCard label="Jobs completed" value={`${analytics.jobsCompleted}`} />
              <MetricCard label="Avg response" value={`${analytics.avgResponseMinutes} min`} />
              <MetricCard label="On-time" value={formatPercent(analytics.onTimeRate)} />
              <MetricCard label="Customer rating" value={`${analytics.customerSatisfaction.toFixed(1)}/5`} />
              <MetricCard label="Incidents" value={`${analytics.incidentCount}`} />
              <MetricCard label="Job win rate" value={formatPercent(analytics.jobWinRate)} />
            </View>

            {analytics.insights.length ? (
              <View style={styles.section}>
                <Text style={styles.sectionHeading}>Insights</Text>
                {analytics.insights.map(item => {
                  const trendStyle =
                    item.trend === 'up' ? styles.trend_up : item.trend === 'down' ? styles.trend_down : styles.trend_flat;
                  return (
                    <View key={item.label} style={styles.insightRow}>
                      <Text style={styles.insightLabel}>{item.label}</Text>
                      <Text style={styles.insightValue}>{item.value}</Text>
                      <Text style={[styles.insightTrend, trendStyle]}>{item.trend}</Text>
                    </View>
                  );
                })}
              </View>
            ) : null}
          </>
        ) : (
          <Text style={styles.copy}>No analytics yet. Connect to the API to fetch stats.</Text>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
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
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  metricCard: {
    width: '47%',
    backgroundColor: Palette.panel,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 20,
    gap: 6,
  },
  metricValue: {
    color: Palette.textPrimary,
    fontSize: 24,
    fontWeight: '700',
  },
  metricLabel: {
    color: Palette.textMuted,
    fontSize: 13,
  },
  section: {
    gap: 12,
  },
  sectionHeading: {
    color: Palette.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148, 163, 184, 0.1)',
  },
  insightLabel: {
    flex: 1,
    color: Palette.textPrimary,
    fontSize: 14,
  },
  insightValue: {
    color: Palette.textMuted,
    fontSize: 13,
  },
  insightTrend: {
    textTransform: 'uppercase',
    fontWeight: '700',
    fontSize: 12,
  },
  trend_up: {
    color: '#34d399',
  },
  trend_down: {
    color: '#f87171',
  },
  trend_flat: {
    color: '#facc15',
  },
});
