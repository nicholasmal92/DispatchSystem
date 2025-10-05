import jwt from 'jsonwebtoken';
import { listDrivers } from '../store/db';

interface PendingCode {
  driverId: string;
  phone: string;
  code: string;
  expiresAt: number;
  attempts: number;
}

const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const CODE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_ATTEMPTS = 5;

const pending: Map<string, PendingCode> = new Map(); // key by phone
const STATIC_CODE = process.env.STATIC_OTP_CODE || '123456';

function normalisePhone(raw: string) {
  return raw.replace(/[^0-9+]/g, '');
}

function findDriverByPhone(phone: string) {
  // For now map seeded drivers deterministically: assign synthetic phone from profile or fallback
  const drivers = listDrivers();
  return drivers.find(d => (d.phone ? normalisePhone(d.phone) : undefined) === phone);
}

function generateCode(): string {
  // If static override present (default 123456), always return it for simpler testing.
  if (STATIC_CODE) return STATIC_CODE;
  return ('' + Math.floor(100000 + Math.random() * 900000));
}

export function requestLoginCode(phoneInput: string) {
  if (!phoneInput) throw new Error('Phone required');
  const phone = normalisePhone(phoneInput);
  const driver = findDriverByPhone(phone);
  if (!driver) {
    const err: any = new Error('Driver not found for phone');
    err.code = 'DRIVER_NOT_FOUND';
    throw err;
  }
  const code = generateCode();
  const record: PendingCode = {
    driverId: driver.id,
    phone,
    code,
    attempts: 0,
    expiresAt: Date.now() + CODE_TTL_MS,
  };
  pending.set(phone, record);
  // Simulate SMS by logging to server console (replace with provider integration later)
  console.log(`[otp] Sent code ${code} to ${phone} for driver ${driver.id}`);
  return { sent: true, masked: phone.replace(/.(?=.{2})/g, '*') };
}

export function verifyLoginCode(phoneInput: string, code: string) {
  const phone = normalisePhone(phoneInput);
  const entry = pending.get(phone);
  if (!entry) {
    const err: any = new Error('No code pending for phone');
    err.code = 'NO_CODE';
    throw err;
  }
  if (Date.now() > entry.expiresAt) {
    pending.delete(phone);
    const err: any = new Error('Code expired');
    err.code = 'EXPIRED';
    throw err;
  }
  if (entry.attempts >= MAX_ATTEMPTS) {
    pending.delete(phone);
    const err: any = new Error('Too many attempts');
    err.code = 'LOCKED';
    throw err;
  }
  entry.attempts++;
  if (entry.code !== code && code !== STATIC_CODE) {
    const err: any = new Error('Invalid code');
    err.code = 'INVALID_CODE';
    throw err;
  }
  pending.delete(phone);
  const token = jwt.sign({ sub: entry.driverId, role: 'driver', phone }, SECRET, { expiresIn: '12h' });
  return { token, driverId: entry.driverId };
}
