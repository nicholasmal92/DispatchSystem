import {
  DriverAnalyticsSummary,
  DriverCommissionSummary,
  DriverMessage,
  DriverSnapshot,
  JobRecord,
  JobStatus,
  MaintenanceTask,
} from '../domain/types';
import {
  addDriverMessage,
  findDriver,
  getAnalyticsSummary,
  getCommissionSummary,
  getJobsCollection,
  listMaintenanceForTruck,
  listMessagesForDriver,
  listTrucks,
  updateDriver,
  updateMaintenanceTask,
} from '../store/db';
import { randomId } from '../util/randomId';
import { jobsService } from './jobsService';

const ACTIVE_STATUS_ORDER: JobStatus[] = ['enroute', 'on_scene', 'towing', 'assigned'];
const UPCOMING_STATUSES: JobStatus[] = ['assigned', 'draft'];

function resolveActiveJob(jobs: JobRecord[]): JobRecord | null {
  for (const status of ACTIVE_STATUS_ORDER) {
    const match = jobs.find(job => job.status === status);
    if (match) {
      return match;
    }
  }
  return null;
}

function resolveUpcomingJobs(jobs: JobRecord[], activeId?: string): JobRecord[] {
  return jobs
    .filter(job => UPCOMING_STATUSES.includes(job.status) && job.id !== activeId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

function resolveRecentJobs(jobs: JobRecord[]): JobRecord[] {
  return jobs
    .filter(job => job.status === 'completed' || job.status === 'cancelled')
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 6);
}

function defaultCommission(driverId: string): DriverCommissionSummary {
  const today = new Date();
  const weekOf = new Date(today.setDate(today.getDate() - today.getDay() + 1)).toISOString().split('T')[0];
  return {
    driverId,
    weekOf,
    totalEarned: 0,
    pending: 0,
    paidToDate: 0,
    breakdown: [],
    history: [],
    lastUpdated: new Date().toISOString(),
  };
}

function defaultAnalytics(driverId: string): DriverAnalyticsSummary {
  return {
    driverId,
    rangeLabel: 'Last 30 days',
    jobsCompleted: 0,
    avgResponseMinutes: 0,
    onTimeRate: 0,
    customerSatisfaction: 0,
    incidentCount: 0,
    jobWinRate: 0,
    insights: [],
  };
}

function mergeMaintenance(tasksArrays: MaintenanceTask[][]): MaintenanceTask[] {
  const merged = tasksArrays.flat();
  return merged.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
}

export const driverService = {
  getSnapshot(driverId: string): DriverSnapshot {
    const driver = findDriver(driverId);
    if (!driver) {
      const error: any = new Error('Driver not found');
      error.code = 'DRIVER_NOT_FOUND';
      throw error;
    }

    const jobs = getJobsCollection().filter(job => job.assignedDriverId === driverId);
    const activeJob = resolveActiveJob(jobs);
    if (activeJob && driver.currentJobId !== activeJob.id) {
      updateDriver(driverId, draft => {
        draft.currentJobId = activeJob.id;
        draft.status = 'on_mission';
      });
    }

    const upcomingJobs = resolveUpcomingJobs(jobs, activeJob?.id);
    const recentJobs = resolveRecentJobs(jobs);
    const fleet = listTrucks();
    const primaryTruckIds = new Set(
      fleet.filter(truck => truck.driverId === driverId || truck.id === driver.primaryTruckId).map(truck => truck.id),
    );

    const maintenance = primaryTruckIds.size
      ? mergeMaintenance(Array.from(primaryTruckIds).map(id => listMaintenanceForTruck(id)))
      : [];

    const commission = getCommissionSummary(driverId) ?? defaultCommission(driverId);
    const analytics = getAnalyticsSummary(driverId) ?? defaultAnalytics(driverId);
    const messages = listMessagesForDriver(driverId);

    return {
      driver,
      activeJob: activeJob ?? null,
      upcomingJobs,
      recentJobs,
      trucks: fleet,
      messages,
      maintenance,
      commissions: commission,
      analytics,
    };
  },

  sendMessage(driverId: string, body: string, attachments?: { url: string }[], jobId?: string): DriverMessage {
    const driver = findDriver(driverId);
    if (!driver) {
      const error: any = new Error('Driver not found');
      error.code = 'DRIVER_NOT_FOUND';
      throw error;
    }
    if (!body || !body.trim()) {
      throw new Error('Message body required');
    }
    const message: DriverMessage = {
      id: randomId('msg'),
      driverId,
      direction: 'driver',
      body: body.trim(),
      createdAt: new Date().toISOString(),
      jobId,
      attachments: attachments?.map(att => ({ id: randomId('img'), type: 'photo', url: att.url })) ?? [],
      read: true,
    };
    addDriverMessage(message);
    return message;
  },

  completeMaintenance(driverId: string, taskId: string): MaintenanceTask {
    const task = updateMaintenanceTask(taskId, entry => {
      entry.status = 'completed';
      entry.completedAt = new Date().toISOString();
      entry.completedBy = driverId;
    });
    if (!task) {
      const error: any = new Error('Maintenance task not found');
      error.code = 'MAINTENANCE_NOT_FOUND';
      throw error;
    }
    return task;
  },

  async createJob(driverId: string, payload: {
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
  }): Promise<JobRecord> {
    const driver = findDriver(driverId);
    if (!driver) {
      const error: any = new Error('Driver not found');
      error.code = 'DRIVER_NOT_FOUND';
      throw error;
    }
    if (!payload.pickupLocation || !payload.dropoffLocation) {
      throw new Error('Pickup and dropoff locations are required');
    }

    const customerId =
      payload.customerId ||
      `direct-${(payload.customerName || 'customer')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')}`;
    const vehicleRegistration = payload.vehicleRegistration || 'UNKNOWN';

    const job = jobsService.create({
      customerId,
      pickupLocation: payload.pickupLocation,
      dropoffLocation: payload.dropoffLocation,
      vehicle: {
        registration: vehicleRegistration,
        make: payload.vehicleMake,
        model: payload.vehicleModel,
        colour: payload.vehicleColour,
      },
      instructions: payload.notes,
      notifyStrategy: 'auto',
      notifyCustomerOn: ['assigned', 'enroute', 'completed'],
    });

    const truckId = payload.truckId || driver.primaryTruckId;
    if (truckId) {
      jobsService.assign(job.id, driverId, truckId, driverId);
    }

    return jobsService.get(job.id)!;
  },
};


