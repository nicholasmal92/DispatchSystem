import { Router } from 'express';
import { requestLoginCode, verifyLoginCode } from '../services/driverOtpService';

export const driverAuthRouter = Router();

driverAuthRouter.post('/request-code', (req, res) => {
  try {
    const { phone } = req.body || {};
    const result = requestLoginCode(phone);
    res.json(result);
  } catch (e: any) {
    res.status(e.code === 'DRIVER_NOT_FOUND' ? 404 : 400).json({ error: e.message, code: e.code });
  }
});

driverAuthRouter.post('/verify-code', (req, res) => {
  try {
    const { phone, code } = req.body || {};
    const result = verifyLoginCode(phone, code);
    res.json(result);
  } catch (e: any) {
    let status = 400;
    if (e.code === 'NO_CODE') status = 404;
    else if (e.code === 'EXPIRED') status = 410;
    else if (e.code === 'LOCKED') status = 423;
    res.status(status).json({ error: e.message, code: e.code });
  }
});
