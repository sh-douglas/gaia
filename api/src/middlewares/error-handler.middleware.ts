import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { MulterError } from 'multer';
import { AppError } from '../errors/app.error.js';
import { cleanupUploadedFiles } from '../utils/cleanup-uploaded-files.js';

export async function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const files = Array.isArray(req.files) ? req.files : [];
  if (files.length > 0) {
    const cleanupResult = await cleanupUploadedFiles(files);
    if (cleanupResult.failed.length > 0) {
      console.error(cleanupResult);
    }
  }

  if (res.destroyed === true) {
    console.error(error);
    return;
  }

  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      error: error.message,
      code: error.code,
    });
  }

  if (error instanceof ZodError) {
    const issues = error.issues.map((issue) => ({
      path: issue.path,
      message: issue.message,
    }));

    return res.status(400).json({
      error: 'invalid request data',
      code: 'VALIDATION_ERROR',
      issues,
    });
  }

  if (error instanceof MulterError) {
    switch (error.code) {
      case 'LIMIT_FILE_SIZE':
        return res.status(413).json({
          error: 'The file size must be 10 megabytes or less.',
          code: 'FILE_TOO_LARGE',
        });
      case 'LIMIT_UNEXPECTED_FILE':
        return res.status(400).json({
          error: 'The file you uploaded is invalid.',
          code: 'INVALID_FILE_UPLOAD',
        });
      case 'LIMIT_FILE_COUNT':
        return res.status(400).json({
          error: 'The limit of 5 files per upload has been exceeded.',
          code: 'TOO_MANY_FILES',
        });
      case 'LIMIT_FIELD_COUNT':
        return res.status(400).json({
          error: 'The limit of 8 fields per request has been exceeded.',
          code: 'TOO_MANY_FIELDS',
        });
      case 'LIMIT_PART_COUNT':
        return res.status(400).json({
          error: 'The limit of 13 parts per request has been exceeded.',
          code: 'TOO_MANY_PARTS',
        });
      case 'LIMIT_FIELD_VALUE':
        return res.status(413).json({
          error: 'The field value exceeds the allowed size of 16 KiB.',
          code: 'FIELD_TOO_LARGE',
        });
      default:
        return res.status(400).json({
          error:
            'An error occurred while uploading your file. Please try again later.',
          code: 'FILE_UPLOAD_ERROR',
        });
    }
  }

  console.error(error);
  return res.status(500).json({
    error: 'An error occurred with your request. Please try again later.',
  });
}
