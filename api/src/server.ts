import app from './app.js';
import { env } from './config/env.js';
import { mkdir, chmod } from 'node:fs/promises';
import path from 'node:path';
import { DOCTOR_NOTE_ORIGINALS_DIR } from './config/storage.js';

const PORT = env.PORT;

async function start() {
  try {
    process.umask(0o077);
    await mkdir(DOCTOR_NOTE_ORIGINALS_DIR, { recursive: true, mode: 0o700 });
    await chmod(DOCTOR_NOTE_ORIGINALS_DIR, 0o700);
    const doctorNotesDir = path.dirname(DOCTOR_NOTE_ORIGINALS_DIR);
    await chmod(doctorNotesDir, 0o700);
    app.listen(PORT, () => {
      console.log(`App is running on ${PORT} port`);
    });
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  }
}

start();
