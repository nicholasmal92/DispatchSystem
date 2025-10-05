// -----------------------------
// Core Job Lifecycle & Domain
// -----------------------------

// Full lifecycle based on business input
// draft -> assigned -> enroute -> on_scene -> towing -> completed
// cancelled can occur from any non-terminal state
export type JobStatus =
  | "draft"
  | "assigned"
  | "enroute"
  | "on_scene"
  | "towing"
  | "completed"
  | "cancelled";

// Reason codes for cancellation (extensible)
export type CancellationReason =
  | "customer_no_show"
  | "duplicate"
  | "invalid_details"
  | "mechanically_resolved"
  | "other";

// Simple driver availability states (expand later with shift management)
export type DriverAvailability =
  | "off_duty"
  | "available"
  | "assigned"
  | "busy"
  | "break";

export interface VehicleDetails {
  registration: string; // Rego
  make?: string;
  model?: string;
  colour?: string;
  drivable?: boolean; // condition flag
  vin?: string; // optional future use
}

export interface JobAuditEvent {
  id: string;
  jobId: string;
  timestamp: string; // ISO
  actorRole: "dispatcher" | "driver" | "system";
  actorId?: string; // driver or dispatcher id
  action:
    | "create"
    | "update"
    | "assign"
    | "status_change"
    | "cancel"
    | "note_add";
  fromStatus?: JobStatus;
  toStatus?: JobStatus;
  note?: string;
  meta?: Record<string, unknown>;
}

export interface JobCustomerSnapshot {
  customerId: string;
  name: string;
  contactEmail?: string;
  contactPhone?: string;
}

export interface JobRecord {
  id: string;
  status: JobStatus;
  createdAt: string;
  updatedAt: string;

  // Core relational references
  customerId: string;
  assignedDriverId?: string; // present once assigned
  assignedTruckId?: string;

  // Location / logistics
  pickupLocation: string;
  dropoffLocation: string;
  instructions?: string; // free-form dispatch notes / instructions

  // Vehicle specifics
  vehicle: VehicleDetails;

  // Customer snapshot at creation (denormalized for history)
  customerSnapshot?: JobCustomerSnapshot;

  // Timing + progression
  etaMinutes?: number | null;
  assignedAt?: string;
  enrouteAt?: string;
  onSceneAt?: string;
  towingAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  cancellationReason?: CancellationReason;
  billableIfCancelled?: boolean; // whether still invoiced when cancelled

  // Misc
  notes?: string;
  auditTrail?: JobAuditEvent[]; // appended chronologically
  
  // Notification strategy for this job:
  // If notifyStrategy === 'auto', use customer's preferredNotification.
  // If 'sms' | 'email' | 'none', override customer preference.
  notifyStrategy?: "auto" | NotificationChannel;
  // Explicit override for backward compatibility (deprecated in favor of notifyStrategy)
  notifyChannelOverride?: NotificationChannel; // kept for migration ease
  // Which job lifecycle events should trigger notifications to customer
  notifyCustomerOn?: Array<
    | "assigned"
    | "enroute"
    | "on_scene"
    | "towing"
    | "completed"
    | "cancelled"
  >;
}

export interface CustomerRecord {
  id: string;
  name: string;
  contactEmail: string;
  contactPhone?: string;
  outstandingBalance: number;
  lastJobId?: string;
  lastJobDate?: string;
  // default notification preference: 'email', 'sms', or 'none'
  preferredNotification?: NotificationChannel;
}

export interface DriverRecord {
  id: string;
  name: string;
  availability: DriverAvailability;
  currentJobId?: string;
  activeTruckId?: string; // daily chosen truck assignment
  hoursToday: number;
  certifications: string[];
  contactPhone?: string;
}

export interface TruckRecord {
  id: string;
  type: "standard" | "heavy" | "flatbed";
  status: "ready" | "on_mission" | "maintenance" | "delayed";
  location: string; // could be "lat,lng" string initially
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

export type NotificationChannel = "sms" | "email" | "none";
