import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import readline from 'node:readline';
import { pool } from '../config/db.js';
import { seedSystemData } from '../services/bootstrap.js';
dotenv.config();

function ask(prompt) {
  const terminal = readline.createInterface({ input:process.stdin, output:process.stdout });
  return new Promise((resolve) => terminal.question(prompt, (answer) => { terminal.close(); resolve(answer.trim()); }));
}

function askSecret(prompt) {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
      reject(new Error('Founder password setup requires an interactive terminal so the password is not echoed.'));
      return;
    }
    process.stdout.write(prompt);
    let value = '';
    const onData = (chunk) => {
      const key = chunk.toString('utf8');
      if (key === '\u0003') {
        process.stdin.setRawMode(false);
        process.stdin.pause();
        reject(new Error('Setup cancelled.'));
      } else if (key === '\r' || key === '\n') {
        process.stdout.write('\n');
        process.stdin.setRawMode(false);
        process.stdin.pause();
        process.stdin.removeListener('data', onData);
        resolve(value);
      } else if (key === '\u007f' || key === '\b') {
        value = value.slice(0, -1);
      } else if (key >= ' ') {
        value += key;
      }
    };
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on('data', onData);
  });
}

try {
  await seedSystemData();
  const fullName = await ask('Founder name: ');
  const email = (await ask('Founder email: ')).toLowerCase();
  const password = await askSecret('Founder password (minimum 12 characters): ');
  if (!fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12) {
    throw new Error('Provide a name, valid email, and password with at least 12 characters.');
  }
  const [existing] = await pool.execute('SELECT id FROM admin_users WHERE email = ?', [email]);
  if (existing.length) throw new Error('An account with that email already exists.');
  const [roleRows] = await pool.execute("SELECT id FROM roles WHERE name = 'Founder' LIMIT 1");
  const hash = await bcrypt.hash(password, 12);
  await pool.execute(
    'INSERT INTO admin_users (id, role_id, full_name, email, password_hash) VALUES (?, ?, ?, ?, ?)',
    [randomUUID(), roleRows[0].id, fullName, email, hash]
  );
  console.log('Founder account created. Sign in at /admin/login.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
