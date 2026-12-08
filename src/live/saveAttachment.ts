// Copies an attachment's original file into a folder the owner can browse (save_attachment).

import { constants, copyFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

/** Photos, videos, audio and PDFs. A sender picks the file name, so nothing that could run when opened. */
const SAVABLE = /^\.(jpe?g|png|gif|heic|heif|webp|tiff?|bmp|mov|mp4|m4v|3gp|m4a|mp3|wav|aac|caf|amr|pdf)$/i;

/**
 * Copies source to <dir>/<id>-<name>, keeping the original format and never overwriting. null when the file type isn't
 * one that gets saved. The id prefix keeps two IMG_0001.jpg apart and makes a repeat save a no-op.
 */
export function saveCopy(
  dir: string,
  id: string,
  name: string,
  source: string,
): { path: string; bytes: number } | null {
  const safe = name.replace(/[/\\:\p{Cc}]/gu, '_').slice(-120);
  if (!SAVABLE.test(extname(safe))) return null;
  mkdirSync(dir, { recursive: true });
  const path = join(dir, `${id}-${safe}`);
  if (!existsSync(path)) copyFileSync(source, path, constants.COPYFILE_EXCL);
  return { path, bytes: statSync(path).size };
}
