import { Router } from 'express';
import { jobsService } from '../services/jobsService';
import { notificationService } from '../services/notificationService';
import { resetAndSeed } from '../store/db';

export const jobsRouter = Router();

jobsRouter.get('/', (req, res) => {
  const { status, driverId } = req.query as { status?: string; driverId?: string };
  const jobs = jobsService.list({ status, driverId });
  res.json(jobs);
});

// Dev-only: reset and reseed in-memory jobs
jobsRouter.post('/__seed', (req, res) => {
  const jobs = resetAndSeed();
  res.json({ ok: true, count: jobs.length });
});

jobsRouter.get('/:id', (req, res) => {
  const job = jobsService.get(req.params.id);
  if (!job) return res.status(404).json({ error: 'Not found' });
  res.json(job);
});

jobsRouter.post('/', (req, res) => {
  try {
    const job = jobsService.create(req.body);
    if (jobsService.shouldNotifyOnCreate(job)) {
      notificationService.enqueueInitial(job);
    }
    res.status(201).json(job);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

jobsRouter.post('/:id/assign', (req, res) => {
  try {
    const updated = jobsService.assign(req.params.id, req.body.driverId, req.body.truckId, req.body.actorId || 'dispatcher');
    jobsService.maybeNotify(updated, 'assigned');
    res.json(updated);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

jobsRouter.post('/:id/status', (req, res) => {
  try {
    const updated = jobsService.transition(req.params.id, req.body.toStatus, req.body.actorId || 'dispatcher');
    jobsService.maybeNotify(updated, req.body.toStatus);
    res.json(updated);
  } catch (e: any) {
    if (e.code === 'INVALID_TRANSITION') return res.status(409).json({ error: e.message, code: e.code });
    res.status(400).json({ error: e.message });
  }
});

jobsRouter.post('/:id/cancel', (req, res) => {
  try {
    const updated = jobsService.cancel(req.params.id, req.body.reason, req.body.billableIfCancelled, req.body.actorId || 'dispatcher');
    jobsService.maybeNotify(updated, 'cancelled');
    res.json(updated);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

jobsRouter.post('/:id/note', (req, res) => {
  try {
    const updated = jobsService.addNote(req.params.id, req.body.note, req.body.actorId || 'dispatcher');
    res.json(updated);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});
