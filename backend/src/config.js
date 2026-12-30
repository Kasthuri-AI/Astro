import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export const config = {
  port: Number(process.env.PORT) || 3000,
  // Set SERVE_FRONTEND=false to run the API alone (for example when the frontend is hosted elsewhere).
  serveFrontend: process.env.SERVE_FRONTEND !== 'false',
  frontendDir: path.resolve(here, '../../frontend'),
  corsOrigin: process.env.CORS_ORIGIN || '*',
  maxBodyBytes: 100 * 1024,
};
