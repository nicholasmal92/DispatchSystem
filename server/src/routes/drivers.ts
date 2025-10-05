import { Router } from 'express';
import { driverService } from '../services/driverService';
import { listDrivers } from '../store/db';

export const driversRouter = Router();
// List all drivers (basic profile list)
driversRouter.get('/', (_req, res) => {
  res.json(listDrivers());
});


function mapErrorStatus(error: any) {
  if (error?.code === 'DRIVER_NOT_FOUND') return 404;
  if (error?.code === 'MAINTENANCE_NOT_FOUND') return 404;
  return 400;
}

driversRouter.get('/:driverId/snapshot', (req, res) => {
  try {
    const snapshot = driverService.getSnapshot(req.params.driverId);
    res.json(snapshot);
  } catch (error: any) {
    res.status(mapErrorStatus(error)).json({ error: error.message });
  }
});

driversRouter.get('/:driverId/messages', (req, res) => {
  try {
    const snapshot = driverService.getSnapshot(req.params.driverId);
    res.json(snapshot.messages);
  } catch (error: any) {
    res.status(mapErrorStatus(error)).json({ error: error.message });
  }
});

driversRouter.post('/:driverId/messages', (req, res) => {
  try {
    const attachments = Array.isArray(req.body.attachments)
      ? req.body.attachments.map((entry: any) =>
          typeof entry === 'string' ? { url: entry } : { url: entry.url },
        )
      : undefined;
    const message = driverService.sendMessage(req.params.driverId, req.body.body, attachments, req.body.jobId);
    res.status(201).json(message);
  } catch (error: any) {
    res.status(mapErrorStatus(error)).json({ error: error.message });
  }
});

driversRouter.post('/:driverId/maintenance/:taskId/complete', (req, res) => {
  try {
    const task = driverService.completeMaintenance(req.params.driverId, req.params.taskId);
    res.json(task);
  } catch (error: any) {
    res.status(mapErrorStatus(error)).json({ error: error.message });
  }
});

driversRouter.post('/:driverId/jobs', async (req, res) => {
  try {
    const job = await driverService.createJob(req.params.driverId, req.body || {});
    res.status(201).json(job);
  } catch (error: any) {
    res.status(mapErrorStatus(error)).json({ error: error.message });
  }
});
