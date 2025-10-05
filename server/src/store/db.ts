import {
  DriverAnalyticsSummary,
  DriverCommissionSummary,
  DriverMessage,
  DriverProfile,
  FleetTruck,
  JobRecord,
  MaintenanceTask,
} from '../domain/types';
import {
  seedAnalytics,
  seedCommissionSummaries,
  seedDrivers,
  seedJobs,
  seedMaintenance,
  seedMessages,
  seedTrucks,
} from './seed';

interface Collections {
  jobs: JobRecord[];
  drivers: DriverProfile[];
  trucks: FleetTruck[];
  messages: DriverMessage[];
  maintenance: MaintenanceTask[];
  commissions: DriverCommissionSummary[];
  analytics: DriverAnalyticsSummary[];
}

const collections: Collections = {
  jobs: seedJobs(),
  drivers: seedDrivers(),
  trucks: seedTrucks(),
  messages: seedMessages(),
  maintenance: seedMaintenance(),
  commissions: seedCommissionSummaries(),
  analytics: seedAnalytics(),
};

export function getJobsCollection() {
  return collections.jobs;
}

export function replaceJobs(jobs: JobRecord[]) {
  collections.jobs = jobs;
}

export function addJob(job: JobRecord) {
  collections.jobs.push(job);
}

export function findJob(id: string) {
  return collections.jobs.find(j => j.id === id);
}

export function updateJob(id: string, mutate: (j: JobRecord) => void) {
  const job = findJob(id);
  if (job) {
    mutate(job);
  }
  return job;
}

export function listDrivers() {
  return collections.drivers;
}

export function findDriver(id: string) {
  return collections.drivers.find(driver => driver.id === id);
}

export function updateDriver(id: string, mutate: (driver: DriverProfile) => void) {
  const driver = findDriver(id);
  if (driver) {
    mutate(driver);
  }
  return driver;
}

export function listTrucks() {
  return collections.trucks;
}

export function findTruck(id: string) {
  return collections.trucks.find(truck => truck.id === id);
}

export function listMessagesForDriver(driverId: string) {
  return collections.messages
    .filter(message => message.driverId === driverId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export function addDriverMessage(message: DriverMessage) {
  collections.messages.push(message);
}

export function listMaintenanceForTruck(truckId: string) {
  return collections.maintenance
    .filter(task => task.truckId === truckId)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
}

export function updateMaintenanceTask(id: string, mutate: (task: MaintenanceTask) => void) {
  const task = collections.maintenance.find(entry => entry.id === id);
  if (task) {
    mutate(task);
  }
  return task;
}

export function getCommissionSummary(driverId: string) {
  return collections.commissions.find(entry => entry.driverId === driverId) || null;
}

export function upsertCommissionSummary(summary: DriverCommissionSummary) {
  const idx = collections.commissions.findIndex(entry => entry.driverId === summary.driverId);
  if (idx >= 0) {
    collections.commissions[idx] = summary;
  } else {
    collections.commissions.push(summary);
  }
}

export function getAnalyticsSummary(driverId: string) {
  return collections.analytics.find(entry => entry.driverId === driverId) || null;
}

export function upsertAnalyticsSummary(summary: DriverAnalyticsSummary) {
  const idx = collections.analytics.findIndex(entry => entry.driverId === summary.driverId);
  if (idx >= 0) {
    collections.analytics[idx] = summary;
  } else {
    collections.analytics.push(summary);
  }
}

export function resetAndSeed() {
  collections.jobs = seedJobs();
  collections.drivers = seedDrivers();
  collections.trucks = seedTrucks();
  collections.messages = seedMessages();
  collections.maintenance = seedMaintenance();
  collections.commissions = seedCommissionSummaries();
  collections.analytics = seedAnalytics();
  return collections.jobs;
}

export const __inMemory = true;
