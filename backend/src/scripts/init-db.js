import dotenv from 'dotenv';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { seedSystemData } from '../services/bootstrap.js';
import { runMigrations } from '../services/migrations.js';
dotenv.config();

const schemaPath = fileURLToPath(new URL('../config/schema.sql', import.meta.url));
const connection = await mysql.createConnection({
  host:process.env.MYSQL_HOST || '127.0.0.1',
  port:Number(process.env.MYSQL_PORT || 3306),
  user:process.env.MYSQL_USER || 'fithub_app',
  password:process.env.MYSQL_PASSWORD || '',
  database:process.env.MYSQL_DATABASE || 'fithub',
  multipleStatements:true,
  timezone:'Z',
  ssl: { minVersion: 'TLSv1.2' } // required by TiDB (remote mysql host)
});

try {
  await connection.query(await readFile(schemaPath, 'utf8'));
  await runMigrations(connection);
  await seedSystemData(connection);
  console.log('FITHUB schema and system roles initialized.');
} finally {
  await connection.end();
}
