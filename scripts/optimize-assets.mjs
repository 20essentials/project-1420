import { spawnSync } from 'node:child_process';

const CRF = 32;

export const convertToAvif = (source, target) => {
  const result = spawnSync(
    'ffmpeg',
    [
      '-y',
      '-v',
      'error',
      '-i',
      source,
      '-frames:v',
      '1',
      '-c:v',
      'libsvtav1',
      '-preset',
      '6',
      '-crf',
      String(CRF),
      '-still-picture',
      '1',
      '-pix_fmt',
      'yuv420p',
      target
    ],
    { stdio: 'pipe' }
  );

  if (result.status !== 0) {
    const detail = result.stderr?.toString().trim() || 'ffmpeg failed';
    throw new Error(`convertToAvif ${source}: ${detail}`);
  }
};
