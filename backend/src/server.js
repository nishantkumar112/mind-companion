import app from './app.js';
import { assertConfig, config } from './config.js';
import { initDb } from './db.js';

async function start() {
  assertConfig();
  await initDb();
  app.listen(config.port, () => {
    // eslint-disable-next-line no-console
    console.log(`Backend listening on port ${config.port}`);
  });
}

start().catch((e) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start backend:', e);
  process.exit(1);
});
