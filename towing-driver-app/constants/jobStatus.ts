import type { ViewStyle } from 'react-native';

import type { JobStatus } from '@/types/api';

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  draft: 'Draft',
  assigned: 'Assigned',
  enroute: 'En route',
  on_scene: 'On scene',
  towing: 'Towing',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const JOB_STATUS_BADGES: Record<JobStatus, ViewStyle> = {
  draft: {
    backgroundColor: 'rgba(250, 204, 21, 0.18)',
    borderColor: 'rgba(250, 204, 21, 0.42)',
  },
  assigned: {
    backgroundColor: 'rgba(96, 165, 250, 0.28)',
    borderColor: 'rgba(96, 165, 250, 0.45)',
  },
  enroute: {
    backgroundColor: 'rgba(59, 130, 246, 0.28)',
    borderColor: 'rgba(59, 130, 246, 0.45)',
  },
  on_scene: {
    backgroundColor: 'rgba(34, 197, 94, 0.25)',
    borderColor: 'rgba(34, 197, 94, 0.45)',
  },
  towing: {
    backgroundColor: 'rgba(14, 165, 233, 0.25)',
    borderColor: 'rgba(14, 165, 233, 0.45)',
  },
  completed: {
    backgroundColor: 'rgba(96, 165, 250, 0.18)',
    borderColor: 'rgba(96, 165, 250, 0.32)',
  },
  cancelled: {
    backgroundColor: 'rgba(248, 113, 113, 0.25)',
    borderColor: 'rgba(248, 113, 113, 0.5)',
  },
};

export function getStatusLabel(status: JobStatus) {
  return JOB_STATUS_LABELS[status] ?? status;
}
