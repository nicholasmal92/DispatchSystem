import { Router } from 'express';
import { listTrucks } from '../store/db';

export const trucksRouter = Router();

// List all trucks
trucksRouter.get('/', (_req, res) => {
  res.json(listTrucks());
});
