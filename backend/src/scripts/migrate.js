import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import { runMigrations } from '../services/migrations.js';

dotenv.config();

const connection = await mysql.createConnection({
  host:process.env.MYSQL_HOST || '127.0.0.1',
  port:Number(process.env.MYSQL_PORT || 3306),
  user:process.env.MYSQL_USER || 'fithub_app',
  password:process.env.MYSQL_PASSWORD || '',
  database:process.env.MYSQL_DATABASE || 'fithub',
  multipleStatements:true,
  timezone:'Z',
  ssl:{ minVersion:'TLSv1.2' },
});

try {
  await runMigrations(connection);
  console.log('Database migrations are up to date.');
} finally {
  await connection.end();
}
