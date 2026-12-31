import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { gunzipSync } from 'node:zlib';

// Writes the files of one folder of a .tar.gz into dest, and returns how many there were.
// Not the tar command: under systemd's RestrictSUIDSGID, which DynamicUser turns on, GNU tar cannot open any file.
export function untarFolder(gz, folder, dest) {
  const tar = gunzipSync(gz);
  const text = (from, size) => tar.toString('utf8', from, from + size).replace(/\0[^]*$/, '');
  let count = 0, longPath = null;
  for (let at = 0; at + 512 <= tar.length && tar[at];) {
    const size = parseInt(text(at + 124, 12).trim() || '0', 8), type = text(at + 156, 1) || '0', from = at + 512;
    if (!Number.isSafeInteger(size) || size < 0 || from + size > tar.length) throw new Error('damaged archive');
    at = from + Math.ceil(size / 512) * 512;
    // A path that does not fit in the header comes just before its file, as "<length> path=<path>\n".
    if (type === 'x') { longPath = /(?:^|\n)\d+ path=([^\n]*)/.exec(text(from, size))?.[1] ?? null; continue; }
    if (type === 'g') continue;
    const prefix = text(from - 512 + 345, 155), path = longPath ?? (prefix ? `${prefix}/` : '') + text(from - 512, 100);
    longPath = null;
    // Folders are made for their files. Links and the rest are left out.
    if (type !== '0' || !path.startsWith(`${folder}/`)) continue;
    const parts = path.slice(folder.length + 1).split('/');
    if (parts.some((p) => !p || p === '.' || p === '..' || /[\\:]/.test(p))) throw new Error('unsafe path in the archive');
    const file = join(dest, ...parts);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, tar.subarray(from, from + size));
    count++;
  }
  return count;
}
