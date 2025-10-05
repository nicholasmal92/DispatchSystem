import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { fetchSnapshot, updateJob, createJob, recordInvoice, generateJobId } from "../data/services";
import type { DataSnapshot } from "../data/services";
import type { InvoiceRecord, JobRecord } from "../data/types";

interface DataContextValue extends DataSnapshot {
  refresh: () => Promise<void>;
  updateJobStatus: (id: string, payload: Partial<Pick<JobRecord, "status" | "etaMinutes" | "driverId" | "truckId" | "notes">>) => Promise<JobRecord>;
  createJobDraft: (payload: Omit<JobRecord, "id" | "createdAt" | "updatedAt">) => Promise<JobRecord>;
  addInvoice: (payload: Omit<InvoiceRecord, "id">) => Promise<InvoiceRecord>;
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
    payload: Partial<Pick<JobRecord, "status" | "etaMinutes" | "driverId" | "truckId" | "notes">>,
  ) => {
    const result = await updateJob(id, payload);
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
    const now = new Date().toISOString();
    const record: JobRecord = {
      ...payload,
      id: generateJobId(),
      createdAt: now,
      updatedAt: now,
    };
    await createJob(record);
    setSnapshot(prev =>
      prev
        ? {
            ...prev,
            jobs: [record, ...prev.jobs],
          }
        : prev,
    );
    return record;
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

  const value = useMemo<DataContextValue | undefined>(() => {
    if (!snapshot) return undefined;
    return {
      ...snapshot,
      refresh,
      updateJobStatus,
      createJobDraft,
      addInvoice,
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
