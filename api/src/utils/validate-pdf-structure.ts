import { readFile } from 'node:fs/promises';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { AppError } from '../errors/app.error.js';

const MAX_PDF_PAGES = 20;

export async function validatePdfStructure(filePath: string) {
  const buffer = await readFile(filePath);
  const data = new Uint8Array(buffer);

  const loadingTask = getDocument({
    data,
    stopAtErrors: true,
  });

  try {
    const pdfDocument = await loadingTask.promise;

    if (pdfDocument.numPages < 1) {
      throw new AppError(
        'Invalid PDF structure.',
        400,
        'INVALID_PDF_STRUCTURE',
      );
    }

    if (pdfDocument.numPages > MAX_PDF_PAGES) {
      throw new AppError(
        'PDF exceeds page limit.',
        400,
        'PDF_PAGE_LIMIT_EXCEEDED',
      );
    }

    for (let i = 1; i <= pdfDocument.numPages; i++) {
      // oxlint-disable-next-line no-await-in-loop
      const actualPage = await pdfDocument.getPage(i);
      // oxlint-disable-next-line no-await-in-loop
      await actualPage.getOperatorList();
    }
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'PasswordException') {
        throw new AppError(
          'This PDF has password.',
          400,
          'PDF_PASSWORD_PROTECTED',
        );
      }

      if (
        error.name === 'InvalidPDFException' ||
        error.name === 'FormatError'
      ) {
        throw new AppError(
          'Invalid PDF structure.',
          400,
          'INVALID_PDF_STRUCTURE',
        );
      }
    }
    throw error;
  } finally {
    await loadingTask.destroy();
  }
}
