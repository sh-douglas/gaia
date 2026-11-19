import { fileURLToPath } from 'node:url';
import path from 'node:path';

const API_ROOT_DIR = fileURLToPath(new URL('../../', import.meta.url));

export const DOCTOR_NOTE_ORIGINALS_DIR = path.resolve(
  API_ROOT_DIR,
  'storage',
  'doctor-notes',
  'originals',
);
