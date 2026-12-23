import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { loadConfig } from './config.js';
import { createReadOnlyDatabase } from './database.js';
import { deriveAccessCode } from './accessCode.js';
import { createAttemptLimiter } from './attemptLimiter.js';
import { createTrackingRepository } from './trackingRepository.js';
import { createTrackingRoutes } from './trackingRoutes.js';
import { serveFrontend } from './frontend.js';

let config;
try {
  config = loadConfig();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

const database = createReadOnlyDatabase(config.database);
const aloraDatabase = createReadOnlyDatabase(config.aloraDatabase);
const app = express();
app.disable('x-powered-by');
if (config.trustProxyHops > 0) app.set('trust proxy', config.trustProxyHops);

const isProduction = process.env.NODE_ENV === 'production';
const IP_LIMIT_PER_MINUTE = 10;
const limiter = createAttemptLimiter();
const ipLimiter = createAttemptLimiter({ maxFailures: IP_LIMIT_PER_MINUTE, windowMs: 60 * 1000 });
app.use('/api', createTrackingRoutes({ config, repository: createTrackingRepository(database, aloraDatabase), limiter, ipLimiter }));

// produksi: satu aplikasi melayani halaman (dist/) dan /api; lokal halaman dilayani Vite
if (isProduction) serveFrontend(app, path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist'));

app.listen(config.port, () => {
  console.log(`cleanox-customer API (hanya-baca) di http://localhost:${config.port}`);
  console.log(`trust proxy: ${config.trustProxyHops} lapis`);
  if (isProduction && config.trustProxyHops === 0) {
    console.warn('TRUST_PROXY_HOPS=0: bila server berada di belakang proxy, semua pengunjung dianggap satu IP dan akan saling memblokir.');
  }
  if (!isProduction) {
    config.testNotas.forEach((nota) => console.log(`Kode uji ${nota} = ${deriveAccessCode(config.codeSecret, nota)}`));
  }
});
