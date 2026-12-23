import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const migrationsDirectory = fileURLToPath(new URL('../migrations/', import.meta.url));
const migrationFilename = /^\d+_[a-z0-9_-]+\.sql$/i;

export async function runMigrations(connection) {
  await connection.query(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
       version VARCHAR(255) NOT NULL PRIMARY KEY,
       applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
     ) ENGINE=InnoDB`
  );

  const [appliedRows] = await connection.execute('SELECT version FROM schema_migrations');
  const appliedVersions = new Set(appliedRows.map((row) => row.version));
  const files = (await readdir(migrationsDirectory))
    .filter((filename) => migrationFilename.test(filename))
    .sort();

  for (const filename of files) {
    if (appliedVersions.has(filename)) continue;
    const sql = await readFile(path.join(migrationsDirectory, filename), 'utf8');
    await connection.query(sql);
    await connection.execute('INSERT INTO schema_migrations (version) VALUES (?)', [filename]);
    console.info(`Applied database migration ${filename}.`);
  }
}
