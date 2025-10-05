export type JobStatus =
  | 'draft'
  | 'assigned'
  | 'enroute'
  | 'on_scene'
  | 'towing'
  | 'completed'
  | 'cancelled';

export interface JobRecord {
  id: string;
  customerId: string;
  status: JobStatus;
  pickupLocation: string;
  dropoffLocation: string;
  etaMinutes?: number | null;
  assignedDriverId?: string;
  assignedTruckId?: string;
  createdAt: string;
  updatedAt: string;
  instructions?: string;
  notes?: string;
  vehicle: {
    registration: string;
    make?: string;
    model?: string;
    colour?: string;
  };
  assignedAt?: string;
  enrouteAt?: string;
  onSceneAt?: string;
  towingAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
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

export interface FleetTruck {
  id: string;
  callsign: string;
  type: TruckType;
  status: TruckStatus;
  driverId?: string;
  location: { lat: number; lng: number };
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

export interface DriverSnapshotResponse {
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
