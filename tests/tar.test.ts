import {expect, it} from 'vitest';
import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import {Header, extract} from 'tar';

it.each([
  {type: 'Link', entryPath: 'a/b', linkpath: 'a'},
  {type: 'Link', entryPath: 'a', linkpath: 'a/b'},
  {type: 'SymbolicLink', entryPath: 'a/b', linkpath: 'a'},
  {type: 'SymbolicLink', entryPath: 'a', linkpath: 'a/b'}
] as const)('completes async extraction for $type $entryPath targeting $linkpath', async ({type, entryPath, linkpath}) => {
  const cwd = await fs.mkdtemp(path.join(os.tmpdir(), 'tar-reservations-'));
  try {
    const link = Buffer.alloc(512);
    new Header({path: entryPath, type, linkpath, size: 0, mode: 0o644}).encode(link);
    const marker = Buffer.alloc(512);
    new Header({path: 'marker', type: 'File', size: 0, mode: 0o644}).encode(marker);
    await extract({cwd, input: Buffer.concat([link, marker, Buffer.alloc(1024)])});
    expect((await fs.stat(path.join(cwd, 'marker'))).isFile()).toBe(true);
  } finally {
    await fs.rm(cwd, {recursive: true, force: true});
  }
});
