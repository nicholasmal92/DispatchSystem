import { useCallback, useEffect, useMemo, useState } from "react";
import Constants from "expo-constants";
import type { DriverRecord, JobRecord, SnapshotResponse, TruckRecord } from "@/types/api";

const DEFAULT_BASE_URL = "http://localhost:4000/api";

const resolveBaseUrl = () => {
  const extraUrl = Constants.expoConfig?.extra?.apiUrl;
  if (typeof extraUrl === "string" && extraUrl.length > 0) {
    return extraUrl;
  }
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  return DEFAULT_BASE_URL;
};

export function useDriverData(driverId = "driver@boxhilltowing.com") {
  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [drivers, setDrivers] = useState<DriverRecord[]>([]);
  const [trucks, setTrucks] = useState<TruckRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const baseUrl = useMemo(resolveBaseUrl, []);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${baseUrl}/snapshot`);
      if (!response.ok) {
        throw new Error(`API returned ${response.status}`);
      }
      const json = (await response.json()) as SnapshotResponse;
      setJobs(json.jobs);
      setDrivers(json.drivers);
      setTrucks(json.trucks);
    } catch (err) {
      console.warn("Failed to fetch snapshot", err);
      setError("Unable to reach dispatch API. Falling back to demo data.");
    } finally {
      setLoading(false);
    }
  }, [baseUrl]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const driver = useMemo(
    () => drivers.find(record => record.id === driverId) ?? drivers[0] ?? null,
    [drivers, driverId],
  );

  const activeJob = useMemo(() => {
    if (!driver) {
      return jobs.find(job => job.status === "active") ?? jobs[0] ?? null;
    }
    return jobs.find(job => job.id === driver.currentJobId) ?? null;
  }, [jobs, driver]);

  const assignedTruck = useMemo(() => {
    if (!activeJob?.truckId) return null;
    return trucks.find(truck => truck.id === activeJob.truckId) ?? null;
  }, [trucks, activeJob]);

  return {
    loading,
    error,
    refresh,
    driver,
    activeJob,
    assignedTruck,
    jobs,
  };
}
