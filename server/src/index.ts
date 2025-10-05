import { createApp } from './app';
import 'dotenv/config';

// Default server port updated from 4004 -> 4000 -> 7000 (current test model requirement)
const basePort = Number(process.env.SERVER_PORT || process.env.PORT || 7000);
const isDev = process.env.NODE_ENV !== 'production';
// For the test model we want to always use port 7000 and fail fast if unavailable.
const enforceFixedPort = basePort === 7000;

function start(port: number, attempt = 0) {
  const app = createApp();
  const server = app.listen(port, () => {
    console.log('==========================================');
    console.log(` API server listening on http://localhost:${port}`);
    console.log(' NODE_ENV:', process.env.NODE_ENV);
    if (process.env.BASIC_AUTH_USER) console.log(' BASIC AUTH enabled for staging');
    console.log('==========================================');
  });
  server.on('error', (err: any) => {
    if (err.code === 'EADDRINUSE' && isDev && !enforceFixedPort && attempt < 5) {
      const next = port + 1;
      console.warn(`Port ${port} in use, retrying on ${next}`);
      setTimeout(() => start(next, attempt + 1), 300);
    } else {
      console.error('Server failed to start:', err.message);
      process.exit(1);
    }
  });
}

start(basePort);
