import { fileTypeFromFile } from 'file-type';
import path from 'node:path';
import { rename } from 'node:fs/promises';
import { AppError } from '../errors/app.error.js';
import {
  allowedDoctorNoteExtensions,
  allowedDoctorNoteMimeTypes,
} from '../config/doctor-note-file-types.js';
import { validatePdfStructure } from './validate-pdf-structure.js';
import { validateImageStructure } from './validate-image-structure.js';

export async function validateUploadedDoctorNoteFiles(
  files: Express.Multer.File[],
) {
  for (const file of files) {
    // oxlint-disable-next-line no-await-in-loop
    const allowed = await fileTypeFromFile(file.path);

    if (
      allowed === undefined ||
      !allowedDoctorNoteMimeTypes.has(allowed.mime) ||
      allowed.mime !== file.mimetype
    ) {
      throw new AppError('File type not allowed.', 400, 'INVALID_FILE_TYPE');
    }

    const allowedExtensions = allowedDoctorNoteExtensions[allowed.mime];

    if (allowedExtensions === undefined) {
      throw new AppError('File type not allowed.', 400, 'INVALID_FILE_TYPE');
    }

    if (allowed.mime === 'application/pdf') {
      // oxlint-disable-next-line no-await-in-loop
      await validatePdfStructure(file.path);
    } else {
      // oxlint-disable-next-line no-await-in-loop
      await validateImageStructure(file.path);
    }

    const canonicalExtension = allowedExtensions[0];
    const normalizedFilename = `${file.filename}${canonicalExtension}`;
    const normalizedPath = path.join(
      path.dirname(file.path),
      normalizedFilename,
    );
    // oxlint-disable-next-line no-await-in-loop
    await rename(file.path, normalizedPath);
    file.filename = normalizedFilename;
    file.path = normalizedPath;
  }
}
