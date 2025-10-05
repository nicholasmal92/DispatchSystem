import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { fetchSnapshot, updateJob, createJob, recordInvoice, assignJob as backendAssignJob } from "../data/services";
import type { DataSnapshot } from "../data/services";
import type { InvoiceRecord, JobRecord } from "../data/types";

interface DataContextValue extends DataSnapshot {
  refresh: () => Promise<void>;
  updateJobStatus: (id: string, payload: { status?: any; notes?: string }) => Promise<JobRecord>;
  createJobDraft: (payload: Omit<JobRecord, "id" | "createdAt" | "updatedAt">) => Promise<JobRecord>;
  addInvoice: (payload: Omit<InvoiceRecord, "id">) => Promise<InvoiceRecord>;
  assignJob: (id: string, driverId: string, truckId: string) => Promise<JobRecord>;
  loading: boolean;
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<DataSnapshot | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    setLoading(true);
    try {
      const next = await fetchSnapshot();
      setSnapshot(next);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh().catch(() => {
      // TODO: replace with toast/notification once available
    });
  }, []);

  const updateJobStatus = async (
    id: string,
    payload: { status?: any; notes?: string },
  ) => {
    const result = await updateJob(id, payload.status ? { toStatus: payload.status } : { note: payload.notes });
    setSnapshot(prev =>
      prev
        ? {
            ...prev,
            jobs: prev.jobs.map(job => (job.id === id ? result : job)),
          }
        : prev,
    );
    return result;
  };

  const createJobDraft = async (
    payload: Omit<JobRecord, "id" | "createdAt" | "updatedAt">,
  ) => {
    // Send minimal payload; backend assigns id/timestamps
    const created = await createJob({ ...(payload as any), id: '', createdAt: '', updatedAt: '' } as JobRecord);
    // Refresh snapshot to reflect authoritative record (status mapping may apply)
    await refresh();
    return created;
  };

  const addInvoice = async (payload: Omit<InvoiceRecord, "id">) => {
    const record: InvoiceRecord = {
      ...payload,
      id: `INV-${Math.floor(Math.random() * 9000) + 2000}`,
    };
    await recordInvoice(record);
    setSnapshot(prev =>
      prev
        ? {
            ...prev,
            invoices: [record, ...prev.invoices],
          }
        : prev,
    );
    return record;
  };

  const assignJob = async (id: string, driverId: string, truckId: string) => {
    const updated = await backendAssignJob(id, driverId, truckId);
    setSnapshot(prev => prev ? { ...prev, jobs: prev.jobs.map(j => j.id === id ? updated : j) } : prev);
    return updated;
  };

  const value = useMemo<DataContextValue | undefined>(() => {
    if (!snapshot) return undefined;
    return {
      ...snapshot,
      refresh,
      updateJobStatus,
      createJobDraft,
      addInvoice,
      assignJob,
      loading,
    };
  }, [snapshot, loading]);

  return <DataContext.Provider value={value}>{snapshot ? children : null}</DataContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within DataProvider after data has loaded");
  }
  return context;
}
