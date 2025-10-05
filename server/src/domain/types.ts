export type JobStatus =
  | 'draft'
  | 'assigned'
  | 'enroute'
  | 'on_scene'
  | 'towing'
  | 'completed'
  | 'cancelled';

export type NotificationChannel = 'sms' | 'email' | 'none';

export interface JobAuditEvent {
  id: string;
  jobId: string;
  timestamp: string;
  actorRole: 'dispatcher' | 'driver' | 'system';
  actorId?: string;
  action: 'create' | 'update' | 'assign' | 'status_change' | 'cancel' | 'note_add';
  fromStatus?: JobStatus;
  toStatus?: JobStatus;
  note?: string;
  meta?: Record<string, unknown>;
}

export interface VehicleDetails {
  registration: string;
  make?: string;
  model?: string;
  colour?: string;
  drivable?: boolean;
}

export interface JobRecord {
  id: string;
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
  customerId: string;
  assignedDriverId?: string;
  assignedTruckId?: string;
  pickupLocation: string;
  dropoffLocation: string;
  instructions?: string;
  vehicle: VehicleDetails;
  etaMinutes?: number | null;
  assignedAt?: string;
  enrouteAt?: string;
  onSceneAt?: string;
  towingAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  billableIfCancelled?: boolean;
  notes?: string;
  auditTrail?: JobAuditEvent[];
  notifyStrategy?: 'auto' | NotificationChannel;
  notifyCustomerOn?: string[];
}

export type DriverStatus = 'off_shift' | 'standby' | 'on_mission' | 'break';

export interface DriverProfile {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  avatarUrl?: string;
  status: DriverStatus;
  currentJobId?: string;
  primaryTruckId?: string;
  shiftStartedAt?: string;
  hoursDrivenToday: number;
  certifications: string[];
}

export type TruckType = 'standard' | 'heavy' | 'flatbed';

export type TruckStatus = 'ready' | 'on_mission' | 'maintenance' | 'delayed';

export interface FleetLocation {
  lat: number;
  lng: number;
}

export interface FleetTruck {
  id: string;
  callsign: string;
  type: TruckType;
  status: TruckStatus;
  driverId?: string;
  location: FleetLocation;
  heading: number;
  fuelPercent: number;
  diagnosticsOk: boolean;
  lastReportedAt: string;
}

export type DriverMessageDirection = 'driver' | 'dispatch';

export interface DriverMessageAttachment {
  id: string;
  type: 'photo';
  url: string;
  thumbnailUrl?: string;
}

export interface DriverMessage {
  id: string;
  driverId: string;
  jobId?: string;
  direction: DriverMessageDirection;
  body: string;
  createdAt: string;
  attachments?: DriverMessageAttachment[];
  read?: boolean;
}

export type MaintenanceSeverity = 'low' | 'medium' | 'high';

export type MaintenanceStatus = 'pending' | 'in_progress' | 'completed';

export interface MaintenanceTask {
  id: string;
  truckId: string;
  title: string;
  description?: string;
  category: 'safety' | 'mechanical' | 'admin';
  severity: MaintenanceSeverity;
  status: MaintenanceStatus;
  dueDate: string;
  completedAt?: string;
  completedBy?: string;
  notes?: string;
}

export interface CommissionBreakdownEntry {
  label: string;
  amount: number;
}

export interface CommissionHistoryEntry {
  weekOf: string;
  amount: number;
}

export interface DriverCommissionSummary {
  driverId: string;
  weekOf: string;
  totalEarned: number;
  pending: number;
  paidToDate: number;
  breakdown: CommissionBreakdownEntry[];
  history: CommissionHistoryEntry[];
  lastUpdated: string;
}

export interface DriverInsight {
  label: string;
  value: string;
  trend: 'up' | 'down' | 'flat';
}

export interface DriverAnalyticsSummary {
  driverId: string;
  rangeLabel: string;
  jobsCompleted: number;
  avgResponseMinutes: number;
  onTimeRate: number;
  customerSatisfaction: number;
  incidentCount: number;
  jobWinRate: number;
  insights: DriverInsight[];
}

export interface DriverSnapshot {
  driver: DriverProfile;
  activeJob: JobRecord | null;
  upcomingJobs: JobRecord[];
  recentJobs: JobRecord[];
  trucks: FleetTruck[];
  messages: DriverMessage[];
  maintenance: MaintenanceTask[];
  commissions: DriverCommissionSummary;
  analytics: DriverAnalyticsSummary;
}
