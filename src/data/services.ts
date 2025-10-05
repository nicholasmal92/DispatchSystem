import { mockData } from "./mockData";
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

const latency = (ms = 400) => new Promise(resolve => setTimeout(resolve, ms));

type UpdateJobPayload = Partial<Pick<JobRecord, "status" | "etaMinutes" | "driverId" | "truckId" | "notes">>;

type InternalStore = {
  jobs: JobRecord[];
  customers: CustomerRecord[];
  drivers: DriverRecord[];
  trucks: TruckRecord[];
  invoices: InvoiceRecord[];
  settingsLinks: SettingsLink[];
};

const store: InternalStore = {
  jobs: [...mockData.jobs],
  customers: [...mockData.customers],
  drivers: [...mockData.drivers],
  trucks: [...mockData.trucks],
  invoices: [...mockData.invoices],
  settingsLinks: [...mockData.settingsLinks],
};

export async function fetchSnapshot(): Promise<DataSnapshot> {
  await latency();
  return {
    jobs: [...store.jobs],
    customers: [...store.customers],
    drivers: [...store.drivers],
    trucks: [...store.trucks],
    invoices: [...store.invoices],
    settingsLinks: [...store.settingsLinks],
  };
}

export async function updateJob(jobId: string, payload: UpdateJobPayload): Promise<JobRecord> {
  await latency(250);
  const index = store.jobs.findIndex(job => job.id === jobId);
  if (index === -1) {
    throw new Error(`Job ${jobId} not found`);
  }
  const existing = store.jobs[index];
  const updated: JobRecord = {
    ...existing,
    ...payload,
    updatedAt: new Date().toISOString(),
  };
  store.jobs[index] = updated;
  return updated;
}

export async function createJob(record: JobRecord): Promise<JobRecord> {
  await latency(250);
  store.jobs.unshift(record);
  return record;
}

export async function recordInvoice(newInvoice: InvoiceRecord): Promise<InvoiceRecord> {
  await latency(250);
  store.invoices.unshift(newInvoice);
  return newInvoice;
}

export function generateJobId(): string {
  const max = store.jobs.reduce((acc, job) => {
    const numeric = parseInt(job.id.replace(/\D+/g, ""), 10);
    return Number.isNaN(numeric) ? acc : Math.max(acc, numeric);
  }, 0);
  return `job-${max + 1}`;
}

export function resetStore() {
  store.jobs = [...mockData.jobs];
  store.customers = [...mockData.customers];
  store.drivers = [...mockData.drivers];
  store.trucks = [...mockData.trucks];
  store.invoices = [...mockData.invoices];
  store.settingsLinks = [...mockData.settingsLinks];
}
