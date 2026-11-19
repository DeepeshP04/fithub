import dotenv from 'dotenv';
import app from './src/app.js';
import { pool } from './src/config/db.js';

dotenv.config();
const port = Number(process.env.PORT || 4000);
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET must be set to a random value of at least 32 characters.');
  process.exit(1);
}

try {
  await pool.query('SELECT 1');
  app.listen(port, () => console.info(`FITHUB API listening on port ${port}`));
} catch (error) {
  console.error(`Unable to connect to MySQL: ${error.message}`);
  process.exit(1);
}
