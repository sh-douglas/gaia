import { unlink } from 'node:fs/promises';

interface CleanupFailure {
  path: string;
  code: string;
}

interface CleanupResult {
  deleted: number;
  failed: CleanupFailure[];
}

export async function cleanupUploadedFiles(files: Express.Multer.File[]) {
  const result: CleanupResult = {
    deleted: 0,
    failed: [],
  };
  const filesToCleanUp = files.map(async (file) => {
    try {
      await unlink(file.path);
      result.deleted++;
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        typeof error.code === 'string'
      ) {
        if (error.code === 'ENOENT') {
          return;
        }
        result.failed.push({
          path: file.path,
          code: error.code,
        });

        return;
      }

      result.failed.push({
        path: file.path,
        code: 'UNKNOWN_ERROR',
      });

      console.error(error);
    }
  });
  await Promise.all(filesToCleanUp);
  return result;
}
