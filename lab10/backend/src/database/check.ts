import { AppDataSource } from './data-source';

async function check() {
  try {
    await AppDataSource.initialize();
    const [{ version }] = await AppDataSource.query('SELECT version()');
    const tables = await AppDataSource.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `);

    console.log('✅ PostgreSQL connection successful!');
    console.log(`   Database : ${process.env.DB_NAME || 'carthub'}`);
    console.log(`   Host     : ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 5432}`);
    console.log(`   Version  : ${version.split(',')[0]}`);
    console.log(
      `   Tables   : ${tables.length ? tables.map((t: { table_name: string }) => t.table_name).join(', ') : '(none yet — run npm run db:migrate)'}`,
    );
  } catch (err) {
    console.error('❌ PostgreSQL connection failed:', (err as Error).message);
    console.error('   Check DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, and DB_NAME in backend/.env');
    process.exitCode = 1;
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

check();
