import { JobRecord, JobStatus, JobAuditEvent, NotificationChannel } from '../domain/types';
import { randomId } from '../util/randomId';
import { notificationService } from './notificationService';
import { getJobsCollection, addJob } from '../store/db';

const allowedTransitions: Record<JobStatus, JobStatus[]> = {
  draft: ['assigned', 'cancelled'],
  assigned: ['enroute', 'cancelled'],
  enroute: ['on_scene', 'cancelled'],
  on_scene: ['towing', 'cancelled'],
  towing: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

function now() { return new Date().toISOString(); }

function audit(job: JobRecord, event: Omit<JobAuditEvent, 'id' | 'jobId' | 'timestamp'>) {
  job.auditTrail = job.auditTrail || [];
  job.auditTrail.push({ id: randomId('audit'), jobId: job.id, timestamp: now(), ...event });
}

export const jobsService = {
  list(filter: { status?: string; driverId?: string }) {
    const jobs = getJobsCollection();
    return jobs.filter(j => {
      if (filter.status && j.status !== filter.status) return false;
      if (filter.driverId && j.assignedDriverId !== filter.driverId) return false;
      return true;
    });
  },
  get(id: string) { return getJobsCollection().find(j => j.id === id); },
  create(payload: any): JobRecord {
    if (!payload.customerId || !payload.pickupLocation || !payload.dropoffLocation || !payload.vehicle?.registration) {
      throw new Error('Missing required fields');
    }
    const id = randomId('job');
    const base: JobRecord = {
      id,
      status: 'draft',
      createdAt: now(),
      updatedAt: now(),
      customerId: payload.customerId,
      pickupLocation: payload.pickupLocation,
      dropoffLocation: payload.dropoffLocation,
      vehicle: payload.vehicle,
      instructions: payload.instructions,
      billableIfCancelled: payload.billableIfCancelled ?? false,
      notifyStrategy: payload.notifyStrategy || 'auto',
      notifyCustomerOn: payload.notifyCustomerOn || ['assigned','enroute','on_scene','towing','completed','cancelled'],
      auditTrail: [],
    };
    addJob(base);
    audit(base, { action: 'create', actorRole: 'dispatcher' });
    return base;
  },
  assign(id: string, driverId: string, truckId: string, actorId: string) {
    const job = this.get(id);
    if (!job) throw new Error('Job not found');
    if (job.status !== 'draft') throw new Error('Job not in draft');
    job.assignedDriverId = driverId;
    job.assignedTruckId = truckId;
    job.status = 'assigned';
    job.assignedAt = now();
    job.updatedAt = now();
    audit(job, { action: 'assign', actorRole: 'dispatcher', actorId, toStatus: 'assigned' });
    return job;
  },
  transition(id: string, toStatus: JobStatus, actorId: string) {
    const job = this.get(id);
    if (!job) throw new Error('Job not found');
    if (job.status === toStatus) return job;
    if (!allowedTransitions[job.status].includes(toStatus)) {
      const err: any = new Error(`Invalid transition ${job.status} -> ${toStatus}`);
      err.code = 'INVALID_TRANSITION';
      throw err;
    }
    job.status = toStatus;
    job.updatedAt = now();
    const stampField =
      toStatus === 'enroute' ? 'enrouteAt' :
      toStatus === 'on_scene' ? 'onSceneAt' :
      toStatus === 'towing' ? 'towingAt' :
      toStatus === 'completed' ? 'completedAt' : undefined;
    if (stampField) (job as any)[stampField] = now();
    audit(job, { action: 'status_change', actorRole: actorId === 'dispatcher' ? 'dispatcher' : 'driver', actorId, toStatus });
    return job;
  },
  cancel(id: string, reason: string, billable: boolean, actorId: string) {
    const job = this.get(id);
    if (!job) throw new Error('Job not found');
    if (job.status === 'completed') throw new Error('Cannot cancel completed job');
    if (job.status === 'cancelled') return job;
    job.status = 'cancelled';
    job.cancellationReason = reason as any;
    job.billableIfCancelled = billable ?? false;
    job.cancelledAt = now();
    job.updatedAt = now();
    audit(job, { action: 'cancel', actorRole: 'dispatcher', actorId, toStatus: 'cancelled' });
    return job;
  },
  addNote(id: string, note: string, actorId: string) {
    const job = this.get(id);
    if (!job) throw new Error('Job not found');
    job.notes = (job.notes ? job.notes + '\n' : '') + note;
    job.updatedAt = now();
    audit(job, { action: 'note_add', actorRole: 'dispatcher', actorId, note });
    return job;
  },
  shouldNotifyOnCreate(job: JobRecord) {
    return job.notifyStrategy && job.notifyStrategy !== 'none';
  },
  resolveChannel(job: JobRecord): NotificationChannel {
    if (job.notifyStrategy && job.notifyStrategy !== 'auto') return job.notifyStrategy as NotificationChannel;
    // fallback (no customer lookup yet) default to email
    return 'email';
  },
  maybeNotify(job: JobRecord, event: string) {
    if (!job.notifyCustomerOn?.includes(event as any)) return;
    const channel = this.resolveChannel(job);
    if (channel === 'none') return;
    notificationService.enqueueLifecycle(job, event as any, channel);
  }
};
