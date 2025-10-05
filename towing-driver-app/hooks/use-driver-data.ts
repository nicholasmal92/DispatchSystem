import { useMemo } from 'react';

import { useDriverDashboard } from '@/context/DriverDashboardContext';
import type { DriverSnapshotResponse, JobRecord } from '@/types/api';

function buildJobList(data: DriverSnapshotResponse | null): JobRecord[] {
  if (!data) return [];
  const seen = new Set<string>();
  const ordered: JobRecord[] = [];
  if (data.activeJob) {
    ordered.push(data.activeJob);
    seen.add(data.activeJob.id);
  }
  for (const job of data.upcomingJobs) {
    if (!seen.has(job.id)) {
      ordered.push(job);
      seen.add(job.id);
    }
  }
  for (const job of data.recentJobs) {
    if (!seen.has(job.id)) {
      ordered.push(job);
      seen.add(job.id);
    }
  }
  return ordered;
}

export function useDriverData() {
  const { data, loading, error, refresh, sendMessage, createJob, completeMaintenance, driverId } = useDriverDashboard();

  const jobs = useMemo(() => buildJobList(data), [data]);
  const driver = data?.driver ?? null;
  const activeJob = data?.activeJob ?? null;

  const assignedTruck = useMemo(() => {
    if (!activeJob?.assignedTruckId || !data?.trucks?.length) return null;
    return data.trucks.find(truck => truck.id === activeJob.assignedTruckId) ?? null;
  }, [data?.trucks, activeJob?.assignedTruckId]);

  return {
    driverId,
    loading,
    error,
    refresh,
    driver,
    activeJob,
    assignedTruck,
    jobs,
    upcomingJobs: data?.upcomingJobs ?? [],
    recentJobs: data?.recentJobs ?? [],
    trucks: data?.trucks ?? [],
    messages: data?.messages ?? [],
    maintenance: data?.maintenance ?? [],
    commissions: data?.commissions ?? null,
    analytics: data?.analytics ?? null,
    sendMessage,
    createJob,
    completeMaintenance,
  };
}
