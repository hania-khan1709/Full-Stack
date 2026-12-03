import { AppDataSource } from './data-source';

async function migrate() {
  try {
    await AppDataSource.initialize();
    const executed = await AppDataSource.runMigrations();
    if (executed.length === 0) {
      console.log('✅ Database is already up to date (no pending migrations).');
    } else {
      console.log(`✅ Ran ${executed.length} migration(s):`);
      for (const m of executed) {
        console.log(`   - ${m.name}`);
      }
    }
  } catch (err) {
    console.error('❌ Migration failed:', (err as Error).message);
    process.exitCode = 1;
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

migrate();
