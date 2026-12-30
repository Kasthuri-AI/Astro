import http from 'node:http';
import { handler } from './app.js';
import { config } from './config.js';

const server = http.createServer(handler);
server.listen(config.port, () => {
  console.log(`Jothidam is running at http://localhost:${config.port}`);
  console.log(config.serveFrontend ? 'Serving the frontend and the API.' : 'Serving the API only.');
});
