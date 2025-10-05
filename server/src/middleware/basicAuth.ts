import { Request, Response, NextFunction } from 'express';

// Simple Basic Auth gate for staging deployments.
// Set BASIC_AUTH_USER and BASIC_AUTH_PASS environment variables.
// Whitelists health check endpoints.
export function basicAuth(req: Request, res: Response, next: NextFunction) {
  const user = process.env.BASIC_AUTH_USER;
  const pass = process.env.BASIC_AUTH_PASS;
  if (!user || !pass) return next(); // not configured

  // allow unauthenticated health
  if (req.path === '/api/health' || req.path === '/healthz') return next();

  const header = req.headers['authorization'];
  if (!header || !header.startsWith('Basic ')) {
    res.setHeader('WWW-Authenticate', 'Basic realm="staging"');
    return res.status(401).json({ error: 'Auth required' });
  }
  const encoded = header.slice(6);
  let decoded: string;
  try {
    decoded = Buffer.from(encoded, 'base64').toString('utf8');
  } catch {
    return res.status(400).json({ error: 'Bad auth header' });
  }
  const idx = decoded.indexOf(':');
  if (idx === -1) return res.status(401).json({ error: 'Invalid auth format' });
  const u = decoded.slice(0, idx);
  const p = decoded.slice(idx + 1);
  if (u !== user || p !== pass) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  // Optionally stamp user identity for auditing
  (req as any).basicAuthUser = u;
  next();
}
