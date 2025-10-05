import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import Constants from 'expo-constants';

import type {
  DriverMessage,
  DriverSnapshotResponse,
  JobRecord,
  MaintenanceTask,
} from '@/types/api';

const DEFAULT_BASE_URL = 'http://localhost:7000/api';
const DEFAULT_DRIVER_ID = 'driver-alex';

function resolveBaseUrl() {
  const extraUrl = Constants.expoConfig?.extra?.apiUrl;
  if (typeof extraUrl === 'string' && extraUrl.length > 0) {
    return extraUrl;
  }
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  return DEFAULT_BASE_URL;
}

function resolveDriverId(provided?: string) {
  if (provided) return provided;
  const extraId = Constants.expoConfig?.extra?.driverId;
  if (typeof extraId === 'string' && extraId.length > 0) {
    return extraId;
  }
  if (process.env.EXPO_PUBLIC_DRIVER_ID) {
    return process.env.EXPO_PUBLIC_DRIVER_ID;
  }
  return DEFAULT_DRIVER_ID;
}

async function apiRequest<T>(baseUrl: string, path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });
  if (!response.ok) {
    let errorMessage = `Request failed ${response.status}`;
    try {
      const body = await response.json();
      if (body?.error) {
        errorMessage = body.error;
      }
    } catch {
      // ignore JSON parse issues
    }
    throw new Error(errorMessage);
  }
  return response.json() as Promise<T>;
}

export interface SendMessageInput {
  body: string;
  attachments?: string[];
  jobId?: string;
}

export interface CreateJobInput {
  pickupLocation: string;
  dropoffLocation: string;
  customerName?: string;
  customerId?: string;
  contactPhone?: string;
  vehicleRegistration?: string;
  vehicleMake?: string;
  vehicleModel?: string;
  vehicleColour?: string;
  notes?: string;
  truckId?: string;
}

interface DriverDashboardContextValue {
  driverId: string;
  loading: boolean;
  error: string | null;
  data: DriverSnapshotResponse | null;
  refresh: () => Promise<void>;
  sendMessage: (input: SendMessageInput) => Promise<DriverMessage>;
  createJob: (input: CreateJobInput) => Promise<JobRecord>;
  completeMaintenance: (taskId: string) => Promise<MaintenanceTask>;
}

const DriverDashboardContext = createContext<DriverDashboardContextValue | undefined>(undefined);

export interface DriverDashboardProviderProps {
  children: React.ReactNode;
  driverId?: string;
}

export function DriverDashboardProvider({ children, driverId: provided }: DriverDashboardProviderProps) {
  const [baseUrl] = useState(resolveBaseUrl);
  const [driverId] = useState(() => resolveDriverId(provided));
  const [data, setData] = useState<DriverSnapshotResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const snapshot = await apiRequest<DriverSnapshotResponse>(baseUrl, `/drivers/${driverId}/snapshot`);
      setData(snapshot);
    } catch (err: any) {
      setError(err.message || 'Failed to load driver snapshot');
    } finally {
      setLoading(false);
    }
  }, [baseUrl, driverId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const sendMessage = useCallback(
    async (input: SendMessageInput) => {
      const payload = {
        body: input.body,
        attachments: input.attachments ?? [],
        jobId: input.jobId,
      };
      const message = await apiRequest<DriverMessage>(baseUrl, `/drivers/${driverId}/messages`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setData(current =>
        current
          ? {
              ...current,
              messages: [...current.messages, message],
            }
          : current,
      );
      return message;
    },
    [baseUrl, driverId],
  );

  const createJob = useCallback(
    async (input: CreateJobInput) => {
      const job = await apiRequest<JobRecord>(baseUrl, `/drivers/${driverId}/jobs`, {
        method: 'POST',
        body: JSON.stringify(input),
      });
      setData(current => {
        if (!current) return current;
        const upcoming = [job, ...current.upcomingJobs.filter(existing => existing.id !== job.id)];
        const recent = current.recentJobs.filter(existing => existing.id !== job.id);
        const activeJob = current.activeJob ?? (job.status === 'assigned' ? job : current.activeJob);
        return {
          ...current,
          activeJob,
          upcomingJobs: upcoming,
          recentJobs: recent,
        };
      });
      return job;
    },
    [baseUrl, driverId],
  );

  const completeMaintenance = useCallback(
    async (taskId: string) => {
      const task = await apiRequest<MaintenanceTask>(
        baseUrl,
        `/drivers/${driverId}/maintenance/${taskId}/complete`,
        {
          method: 'POST',
        },
      );
      setData(current =>
        current
          ? {
              ...current,
              maintenance: current.maintenance.map(entry => (entry.id === task.id ? task : entry)),
            }
          : current,
      );
      return task;
    },
    [baseUrl, driverId],
  );

  const value = useMemo<DriverDashboardContextValue>(
    () => ({
      driverId,
      loading,
      error,
      data,
      refresh,
      sendMessage,
      createJob,
      completeMaintenance,
    }),
    [driverId, loading, error, data, refresh, sendMessage, createJob, completeMaintenance],
  );

  return <DriverDashboardContext.Provider value={value}>{children}</DriverDashboardContext.Provider>;
}

export function useDriverDashboard() {
  const context = useContext(DriverDashboardContext);
  if (!context) {
    throw new Error('useDriverDashboard must be used within a DriverDashboardProvider');
  }
  return context;
}
