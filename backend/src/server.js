import app from './app.js';
import env from './config/env.js';
import { initDatabase, closeDatabase } from './shared/database/pool.js';

async function start() {
  await initDatabase();

  const server = app.listen(env.port, () => {
    console.log(`[tecnianova-api] escuchando en http://localhost:${env.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`[tecnianova-api] recibida señal ${signal}, cerrando...`);
    server.close(async () => {
      await closeDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((err) => {
  console.error('[tecnianova-api] error fatal al iniciar:', err);
  process.exit(1);
});
