export type JobStatus = "queued" | "active" | "delayed" | "completed";

export interface JobRecord {
  id: string;
  customerId: string;
  status: JobStatus;
  pickupLocation: string;
  dropoffLocation: string;
  etaMinutes: number | null;
  driverId: string | null;
  truckId: string | null;
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  contactEmail: string;
  contactPhone?: string;
  outstandingBalance: number;
  lastJobId?: string;
  lastJobDate?: string;
}

export interface DriverRecord {
  id: string;
  name: string;
  status: "available" | "on-duty" | "break";
  currentJobId?: string;
  hoursToday: number;
  certifications: string[];
  contactPhone?: string;
}

export interface TruckRecord {
  id: string;
  type: "standard" | "heavy" | "flatbed";
  status: "ready" | "on-mission" | "maintenance" | "delayed";
  location: string;
  fuelPercent: number;
  diagnosticsOk: boolean;
  currentJobId?: string;
}

export interface InvoiceRecord {
  id: string;
  customerId: string;
  amount: number;
  issuedOn: string;
  dueOn: string;
  status: "paid" | "pending" | "overdue";
  jobIds: string[];
}

export interface SettingsLink {
  key: string;
  label: string;
  description: string;
  actionLabel: string;
}
