import { knex } from './db/knex.js';

(async () => {
  try {
    await knex.migrate.latest();
    console.log('[db] Migrations applied');
  } catch (e) {
    console.error('[db] Migration error:', e);
    process.exit(1);
  } finally {
    await knex.destroy();
  }
})();
