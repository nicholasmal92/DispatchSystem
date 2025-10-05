// eslint-disable-next-line import/no-unresolved
import { LinearGradient } from "expo-linear-gradient";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type ViewStyle,
} from "react-native";

import { Palette } from "@/constants/theme";
import { useDriverData } from "@/hooks/use-driver-data";
import type { JobStatus } from "@/types/api";

const statusCopy: Record<JobStatus, string> = {
  queued: "Queued",
  active: "En route",
  delayed: "Delayed",
  completed: "Completed",
};

const statusStyles: Record<JobStatus, ViewStyle> = {
  queued: {
    backgroundColor: "rgba(250, 204, 21, 0.2)",
    borderColor: "rgba(250, 204, 21, 0.4)",
  },
  active: {
    backgroundColor: "rgba(96, 165, 250, 0.28)",
    borderColor: "rgba(96, 165, 250, 0.45)",
  },
  delayed: {
    backgroundColor: "rgba(248, 113, 113, 0.25)",
    borderColor: "rgba(248, 113, 113, 0.5)",
  },
  completed: {
    backgroundColor: "rgba(96, 165, 250, 0.18)",
    borderColor: "rgba(96, 165, 250, 0.32)",
  },
};

export default function DriverConsoleScreen() {
  const { activeJob, driver, assignedTruck, loading, error, refresh, jobs } = useDriverData();
  const [refreshing, setRefreshing] = useState(false);

  const upcomingJobs = useMemo(() => jobs.filter(job => job.status === "queued").slice(0, 3), [jobs]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  return (
    <LinearGradient colors={[Palette.night, Palette.slate]} style={styles.gradient}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl tintColor={Palette.accent} refreshing={refreshing} onRefresh={handleRefresh} />}>
        <View style={styles.header}>
          <View>
            <Text style={styles.appLabel}>Driver Console</Text>
            <Text style={styles.driverName}>{driver?.name ?? "Driver"}</Text>
            <Text style={styles.metaText}>
              {assignedTruck ? `${assignedTruck.id} - ${assignedTruck.type}` : "Assign truck"}
            </Text>
          </View>
          <TouchableOpacity onPress={handleRefresh} style={styles.refreshButton} activeOpacity={0.85}>
            {loading ? <ActivityIndicator color={Palette.slate} /> : <Text style={styles.refreshLabel}>Refresh</Text>}
          </TouchableOpacity>
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {activeJob ? (
          <View style={styles.panel}>
            <Text style={styles.panelTitle}>Current job</Text>
            <Text style={styles.panelJobId}>{activeJob.id}</Text>
            <Text style={styles.panelRoute}>
              {`${activeJob.pickupLocation} -> ${activeJob.dropoffLocation}`}
            </Text>
            <View style={styles.chipsRow}>
              <View style={[styles.chip, statusStyles[activeJob.status]]}>
                <Text style={styles.chipText}>{statusCopy[activeJob.status]}</Text>
              </View>
              <View style={styles.chip}>
                <Text style={styles.chipText}>
                  ETA {activeJob.etaMinutes !== null ? `${activeJob.etaMinutes} min` : "TBC"}
                </Text>
              </View>
            </View>
            {activeJob.notes ? <Text style={styles.notes}>{activeJob.notes}</Text> : null}
            <View style={styles.actionsRow}>
              <TouchableOpacity style={[styles.primaryButton, styles.flexButton]} activeOpacity={0.9}>
                <Text style={styles.primaryButtonText}>Open navigation</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.secondaryButton, styles.flexButton]} activeOpacity={0.9}>
                <Text style={styles.secondaryButtonText}>Notify dispatcher</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.panel}>
            <Text style={styles.panelTitle}>No job assigned</Text>
            <Text style={styles.metaText}>Stay on standby. Dispatch will assign your next pickup soon.</Text>
          </View>
        )}

        {upcomingJobs.length ? (
          <View style={styles.panel}>
            <Text style={styles.panelTitle}>Queued jobs</Text>
            {upcomingJobs.map(job => (
              <View key={job.id} style={styles.queueRow}>
                <View>
                  <Text style={styles.queueId}>{job.id}</Text>
                  <Text style={styles.metaText}>{`${job.pickupLocation} -> ${job.dropoffLocation}`}</Text>
                </View>
                <Text style={styles.queueEta}>
                  {job.etaMinutes ? `${job.etaMinutes} min` : "ETA pending"}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 64,
    gap: 24,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  appLabel: {
    color: Palette.textMuted,
    textTransform: "uppercase",
    letterSpacing: 2,
    fontSize: 12,
  },
  driverName: {
    color: Palette.textPrimary,
    fontSize: 26,
    fontWeight: "700",
    marginTop: 4,
  },
  metaText: {
    color: Palette.textMuted,
    fontSize: 14,
    marginTop: 4,
  },
  refreshButton: {
    backgroundColor: Palette.accent,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 10,
    shadowColor: Palette.accent,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  refreshLabel: {
    color: Palette.slate,
    fontWeight: "600",
  },
  errorText: {
    backgroundColor: "rgba(248, 113, 113, 0.2)",
    borderRadius: 16,
    padding: 14,
    color: "#fecaca",
    fontSize: 14,
  },
  panel: {
    backgroundColor: Palette.panel,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 24,
    gap: 14,
  },
  panelTitle: {
    color: Palette.textPrimary,
    fontSize: 18,
    fontWeight: "600",
  },
  panelJobId: {
    color: Palette.textPrimary,
    fontSize: 16,
    fontWeight: "600",
  },
  panelRoute: {
    color: Palette.textMuted,
    fontSize: 14,
  },
  chipsRow: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
  },
  chipText: {
    color: Palette.textPrimary,
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  notes: {
    color: Palette.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
  },
  flexButton: {
    flex: 1,
  },
  primaryButton: {
    backgroundColor: Palette.accent,
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: "center",
  },
  primaryButtonText: {
    color: Palette.slate,
    fontWeight: "700",
  },
  secondaryButton: {
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
  },
  secondaryButtonText: {
    color: Palette.textPrimary,
    fontWeight: "600",
  },
  queueRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(148, 163, 184, 0.1)",
  },
  queueId: {
    color: Palette.textPrimary,
    fontWeight: "600",
  },
  queueEta: {
    color: Palette.textMuted,
    fontSize: 12,
  },
});

