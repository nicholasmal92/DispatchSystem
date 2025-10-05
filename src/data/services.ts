// Backend API integration layer replacing previous in-memory mock store.
import type {
  CustomerRecord,
  DriverRecord,
  InvoiceRecord,
  JobRecord,
  SettingsLink,
  TruckRecord,
} from "./types";

export type DataSnapshot = {
  jobs: JobRecord[];
  customers: CustomerRecord[];
  drivers: DriverRecord[];
  trucks: TruckRecord[];
  invoices: InvoiceRecord[];
  settingsLinks: SettingsLink[];
};

// Status mapping bridging old UI expectations and new backend lifecycle.
// TODO: remove once UI fully migrated.
const legacyToNew: Record<string, string> = {
  queued: "draft",
  active: "assigned",
  delayed: "enroute", // approximation; real delay flag may be separate later
  completed: "completed",
};
const newToLegacy: Record<string, string> = {
  draft: "queued",
  assigned: "active",
  enroute: "active", // show as active until UI splits states
  on_scene: "active",
  towing: "active",
  completed: "completed",
  cancelled: "completed", // hide cancelled separately later
};

type UpdateJobPayload = { toStatus?: string; note?: string; driverId?: string; truckId?: string; } & Partial<Pick<JobRecord, "etaMinutes" | "notes" >>;

// Use relative path so Vite dev proxy or production reverse proxy can handle routing.
const API_BASE = import.meta.env.VITE_API_BASE?.replace(/\/$/, '') || '/api';

async function api<T>(path: string, options?: RequestInit): Promise<T> {
  // pull token from stored auth session (AuthContext persists it)
  let token: string | undefined;
  try {
    const saved = localStorage.getItem('auth.session');
    if (saved) token = JSON.parse(saved).token;
  } catch { /* ignore */ }
  const url = API_BASE.startsWith('http') ? `${API_BASE}${path}` : `${API_BASE}${path}`;
  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers || {})
    },
    credentials: "include",
    ...options,
  });
  if (!res.ok) {
    let errText: any = undefined;
    try { errText = await res.json(); } catch { /* ignore */ }
    throw new Error(errText?.error || `Request failed ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchSnapshot(): Promise<DataSnapshot> {
  const [jobs, drivers, trucks] = await Promise.all([
    api<JobRecord[]>("/jobs"),
    api<DriverRecord[]>("/drivers"),
    api<TruckRecord[]>("/trucks"),
  ]);
  return {
    jobs: jobs.map(j => ({ ...j, status: (newToLegacy[j.status] || j.status) as any })),
    customers: [],
    drivers: drivers as any,
    trucks: trucks as any,
    invoices: [],
    settingsLinks: [],
  };
}

export async function updateJob(jobId: string, payload: UpdateJobPayload): Promise<JobRecord> {
  // Handle status transitions separately
  if (payload.toStatus) {
    const backendStatus = legacyToNew[payload.toStatus] || payload.toStatus;
    const updated = await api<JobRecord>(`/jobs/${jobId}/status`, {
      method: "POST",
      body: JSON.stringify({ toStatus: backendStatus }),
    });
    return { ...updated, status: (newToLegacy[updated.status] || updated.status) as any };
  }
  if (payload.note) {
    const updated = await api<JobRecord>(`/jobs/${jobId}/note`, { method: "POST", body: JSON.stringify({ note: payload.note }) });
    return { ...updated, status: (newToLegacy[updated.status] || updated.status) as any };
  }
  // Generic patch (instructions/eta etc) not yet implemented server-side
  return api<JobRecord>(`/jobs/${jobId}`).then(j => ({ ...j, status: (newToLegacy[j.status] || j.status) as any }));
}

export async function createJob(record: JobRecord): Promise<JobRecord> {
  const backendPayload: any = {
    customerId: record.customerId,
    pickupLocation: record.pickupLocation,
    dropoffLocation: record.dropoffLocation,
    vehicle: record.vehicle || { registration: 'UNKNOWN' },
    instructions: record.instructions || record.notes,
    notifyStrategy: 'auto',
  };
  const created = await api<JobRecord>(`/jobs`, { method: "POST", body: JSON.stringify(backendPayload) });
  return { ...created, status: (newToLegacy[created.status] || created.status) as any };
}

export async function assignJob(jobId: string, driverId: string, truckId: string): Promise<JobRecord> {
  const updated = await api<JobRecord>(`/jobs/${jobId}/assign`, {
    method: 'POST',
    body: JSON.stringify({ driverId, truckId, actorId: 'dispatcher' }),
  });
  return { ...updated, status: (newToLegacy[updated.status] || updated.status) as any };
}

export async function recordInvoice(_: InvoiceRecord): Promise<InvoiceRecord> {
  throw new Error("Invoices API not wired yet");
}

export function generateJobId(): string {
  return `job-temp-${Math.random().toString(36).slice(2,8)}`;
}

export function resetStore() {
  // No-op with real backend
}
