import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

export type UserRole = 'dispatcher' | 'driver' | 'admin';

interface UserRecord {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  password: string;
  driverId?: string;
  aliases?: string[];
}

const users: UserRecord[] = [
  {
    id: 'user-dispatch',
    email: 'ops@boxhilltowing.com',
    name: 'Dispatch Console',
    role: 'dispatcher',
    password: 'dispatch123',
    aliases: ['dispatch', 'dispatcher'],
  },
  {
    id: 'user-admin',
    email: 'owner@boxhilltowing.com',
    name: 'Owner Admin',
    role: 'admin',
    // Updated to simple dev credential per request (username/email/alias 'admin' + password 'admin')
    password: 'admin',
    aliases: ['admin'],
  },
  {
    id: 'user-driver-alex',
    email: 'driver@boxhilltowing.com',
    name: 'Alex Carter',
    role: 'driver',
    password: 'driver123',
    driverId: 'driver-alex',
    aliases: ['driver', 'driver1'],
  },
];

function normaliseLogin(login: string) {
  return login.trim().toLowerCase();
}

function signToken(user: UserRecord) {
  return jwt.sign({
    sub: user.id,
    role: user.role,
    email: user.email,
    name: user.name,
    driverId: user.driverId,
  }, SECRET, { expiresIn: '12h' });
}

function validateUser(login: string, password: string) {
  const normalised = normaliseLogin(login);
  return users.find(user => {
    if (user.password !== password) return false;
    if (normaliseLogin(user.email) === normalised) return true;
    return user.aliases?.some(alias => normaliseLogin(alias) === normalised);
  });
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'Missing token' });
  const token = auth.slice(7);
  try {
    const payload = jwt.verify(token, SECRET) as any;
    (req as any).user = {
      id: payload.sub,
      role: payload.role as UserRole,
      email: payload.email as string,
      name: payload.name as string,
      driverId: payload.driverId as string | undefined,
    };
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function toSafeUser(user: UserRecord) {
  return { id: user.id, email: user.email, name: user.name, role: user.role as UserRole, driverId: user.driverId };
}

export const authService = { signToken, validateUser, requireAuth, toSafeUser };
