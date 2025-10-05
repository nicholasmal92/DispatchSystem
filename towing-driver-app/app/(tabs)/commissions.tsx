// Cleaned: removed earlier simple CommissionsTab placeholder.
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

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(value);
}

export default function CommissionsScreen() {
  const { commissions, refresh, loading } = useDriverData();

  const totalHistory = useMemo(() => commissions?.history ?? [], [commissions]);

  return (
    <LinearGradient colors={[Palette.night, Palette.slate]} style={styles.flex}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl tintColor={Palette.accent} refreshing={loading} onRefresh={refresh} />}>
        <Text style={styles.heading}>Driver commissions</Text>
        <Text style={styles.copy}>
          Track what has cleared, what is pending approval, and how this week stacks against your recent run.
        </Text>

        {commissions ? (
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>This week ({commissions.weekOf})</Text>
              <Text style={styles.summaryValue}>{formatCurrency(commissions.totalEarned)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Pending</Text>
              <Text style={styles.summaryValuePending}>{formatCurrency(commissions.pending)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Paid to date</Text>
              <Text style={styles.summaryValueSecondary}>{formatCurrency(commissions.paidToDate)}</Text>
            </View>
          </View>
        ) : (
          <Text style={styles.copy}>No commission data yet. Connect to the API to populate this view.</Text>
        )}

        {commissions?.breakdown?.length ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Breakdown</Text>
            {commissions.breakdown.map(entry => (
              <View key={entry.label} style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>{entry.label}</Text>
                <Text style={styles.breakdownValue}>{formatCurrency(entry.amount)}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {totalHistory.length ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Recent weeks</Text>
            <View style={styles.historyChart}>
              {totalHistory.map(week => (
                <View key={week.weekOf} style={styles.historyColumn}>
                  <View style={styles.historyBarWrapper}>
                    <View
                      style={[
                        styles.historyBar,
                        {
                          height: Math.min(100, Math.max(10, week.amount / (commissions?.totalEarned || 1) * 100)),
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.historyLabel}>{week.weekOf.slice(5)}</Text>
                  <Text style={styles.historyAmount}>{formatCurrency(week.amount)}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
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
  summaryCard: {
    backgroundColor: Palette.panel,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 24,
    gap: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    color: Palette.textMuted,
    fontSize: 14,
  },
  summaryValue: {
    color: Palette.textPrimary,
    fontSize: 24,
    fontWeight: '700',
  },
  summaryValuePending: {
    color: '#facc15',
    fontSize: 18,
    fontWeight: '600',
  },
  summaryValueSecondary: {
    color: Palette.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
  section: {
    gap: 12,
  },
  sectionHeading: {
    color: Palette.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148, 163, 184, 0.1)',
  },
  breakdownLabel: {
    color: Palette.textMuted,
    fontSize: 14,
  },
  breakdownValue: {
    color: Palette.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  historyChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 16,
    paddingVertical: 12,
  },
  historyColumn: {
    alignItems: 'center',
    gap: 6,
  },
  historyBarWrapper: {
    width: 28,
    height: 110,
    borderRadius: 14,
    backgroundColor: 'rgba(148, 163, 184, 0.15)',
    justifyContent: 'flex-end',
  },
  historyBar: {
    width: '100%',
    borderRadius: 14,
    backgroundColor: Palette.accent,
  },
  historyLabel: {
    color: Palette.textMuted,
    fontSize: 11,
  },
  historyAmount: {
    color: Palette.textPrimary,
    fontSize: 12,
  },
});
