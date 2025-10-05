// Cleaned: removed earlier simple MaintenanceTab placeholder.
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Palette } from '@/constants/theme';
import { useDriverData } from '@/hooks/use-driver-data';
import type { MaintenanceTask } from '@/types/api';

function useGroupedTasks(tasks: MaintenanceTask[]) {
  return useMemo(
    () => ({
      open: tasks.filter(task => task.status !== 'completed'),
      done: tasks.filter(task => task.status === 'completed'),
    }),
    [tasks],
  );
}

function severityColor(severity: MaintenanceTask['severity']) {
  switch (severity) {
    case 'high':
      return '#f87171';
    case 'medium':
      return '#facc15';
    case 'low':
    default:
      return '#34d399';
  }
}

export default function MaintenanceScreen() {
  const { maintenance, completeMaintenance, refresh, loading } = useDriverData();
  const { open, done } = useGroupedTasks(maintenance);
  const [completing, setCompleting] = useState<string | null>(null);

  const handleComplete = async (taskId: string) => {
    setCompleting(taskId);
    try {
      await completeMaintenance(taskId);
      await refresh();
    } catch (error: any) {
      Alert.alert('Unable to complete', error.message ?? 'Unknown error');
    } finally {
      setCompleting(null);
    }
  };

  return (
    <LinearGradient colors={[Palette.night, Palette.slate]} style={styles.flex}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl tintColor={Palette.accent} refreshing={loading} onRefresh={refresh} />}>
        <Text style={styles.heading}>Maintenance & checks</Text>
        <Text style={styles.copy}>
          Sweep through your daily checklist, log defects, and mark items complete once they are resolved.
        </Text>

        <View style={styles.section}>
          <Text style={styles.sectionHeading}>Open items</Text>
          {open.length ? (
            open.map(task => (
              <View key={task.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>{task.title}</Text>
                  <View style={[styles.severityBadge, { borderColor: severityColor(task.severity) }]}>
                    <Text style={[styles.severityText, { color: severityColor(task.severity) }]}>
                      {task.severity.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <Text style={styles.cardMeta}>{`${task.category.toUpperCase()} • Due ${new Date(task.dueDate).toLocaleDateString()}`}</Text>
                {task.notes ? <Text style={styles.cardNotes}>{task.notes}</Text> : null}
                <TouchableOpacity
                  style={[styles.completeButton, completing === task.id && styles.completeButtonDisabled]}
                  onPress={() => handleComplete(task.id)}
                  disabled={completing === task.id}
                  activeOpacity={0.85}
                >
                  <Text style={styles.completeLabel}>
                    {completing === task.id ? 'Updating…' : 'Mark as completed'}
                  </Text>
                </TouchableOpacity>
              </View>
            ))
          ) : (
            <Text style={styles.emptyCopy}>Nothing outstanding. Nice work.</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeading}>Recently completed</Text>
          {done.length ? (
            done.slice(0, 5).map(task => (
              <View key={task.id} style={[styles.card, styles.cardCompleted]}>
                <Text style={styles.cardTitle}>{task.title}</Text>
                <Text style={styles.cardMeta}>
                  Completed {task.completedAt ? new Date(task.completedAt).toLocaleString() : 'recently'} by {task.completedBy ?? 'driver'}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyCopy}>No completed items yet.</Text>
          )}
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
  section: {
    gap: 12,
  },
  sectionHeading: {
    color: Palette.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
  card: {
    backgroundColor: Palette.panel,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: 20,
    gap: 10,
  },
  cardCompleted: {
    opacity: 0.75,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    color: Palette.textPrimary,
    fontWeight: '600',
    fontSize: 16,
  },
  cardMeta: {
    color: Palette.textMuted,
    fontSize: 13,
  },
  cardNotes: {
    color: Palette.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  severityBadge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  severityText: {
    fontSize: 11,
    fontWeight: '700',
  },
  completeButton: {
    marginTop: 6,
    alignSelf: 'flex-start',
    backgroundColor: Palette.accent,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  completeButtonDisabled: {
    opacity: 0.6,
  },
  completeLabel: {
    color: Palette.slate,
    fontWeight: '600',
    fontSize: 13,
  },
  emptyCopy: {
    color: Palette.textMuted,
    fontSize: 14,
  },
});
