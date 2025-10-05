import { JobRecord } from '../domain/types';

function log(msg: string, obj?: any) {
  // Placeholder - later push to queue or external provider
  console.log(`[notify] ${msg}`, obj ? JSON.stringify(obj) : '');
}

export const notificationService = {
  enqueueInitial(job: JobRecord) {
    log('initial notification queued', { jobId: job.id, strategy: job.notifyStrategy });
  },
  enqueueLifecycle(job: JobRecord, event: string, channel: string) {
    log('lifecycle notification', { jobId: job.id, event, channel });
  }
};
