import { Router } from 'express';
import { authService } from '../services/authService';

export const authRouter = Router();

authRouter.post('/login', (req, res) => {
  const { email, username, password } = req.body as {
    email?: string;
    username?: string;
    password?: string;
  };
  if (!password) {
    return res.status(400).json({ error: 'Missing credentials' });
  }
  const login = email || username;
  if (!login) {
    return res.status(400).json({ error: 'Missing credentials' });
  }

  const user = authService.validateUser(login, password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = authService.signToken(user);
  res.json({ token, user: authService.toSafeUser(user) });
});

authRouter.get('/me', authService.requireAuth, (req, res) => {
  const { user } = req as any;
  res.json({ user });
});
