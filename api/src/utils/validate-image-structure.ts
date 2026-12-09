import sharp from 'sharp';
import { readFile } from 'node:fs/promises';
import { AppError } from '../errors/app.error.js';

export async function validateImageStructure(filePath: string) {
  const buffer = await readFile(filePath);
  try {
    const image = sharp(buffer, {
      failOn: 'warning',
      limitInputPixels: 50_000_000,
      animated: false,
    });

    const metadata = await image.metadata();

    if (metadata.width === undefined || metadata.width < 1) {
      throw new AppError(
        'Invalid image dimensions.',
        400,
        'INVALID_IMAGE_DIMENSIONS',
      );
    }

    if (metadata.height === undefined || metadata.height < 1) {
      throw new AppError(
        'Invalid image dimensions.',
        400,
        'INVALID_IMAGE_DIMENSIONS',
      );
    }

    if (metadata.pages !== undefined && metadata.pages > 1) {
      throw new AppError(
        'Animated images are not allowed.',
        400,
        'ANIMATED_IMAGE_NOT_ALLOWED',
      );
    }

    await image.stats();
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError(
      'Invalid image structure.',
      400,
      'INVALID_IMAGE_STRUCTURE',
    );
  }
}
