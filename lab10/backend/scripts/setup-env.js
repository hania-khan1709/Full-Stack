const fs = require('fs');
const path = require('path');

const envPath = path.resolve(process.cwd(), '.env');
const examplePath = path.resolve(process.cwd(), '.env.example');

if (fs.existsSync(envPath)) {
  console.log('ℹ️  .env already exists at', envPath);
  console.log('   Make sure DB_PASSWORD matches your PostgreSQL password.');
} else if (fs.existsSync(examplePath)) {
  fs.copyFileSync(examplePath, envPath);
  console.log('✅ Created .env from .env.example at', envPath);
  console.log('   Update DB_PASSWORD in .env with your PostgreSQL password.');
} else {
  console.error('❌ .env.example not found.');
  process.exit(1);
}
