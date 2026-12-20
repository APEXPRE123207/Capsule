


import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const packageFile = require.resolve('stylelint/package.json');
const pkg = JSON.parse(readFileSync(packageFile, 'utf8'));
const binary = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin.stylelint;
const result = spawnSync(process.execPath, [resolve(dirname(packageFile), binary), ...process.argv.slice(2)], { stdio: 'inherit', windowsHide: true });
if (result.error) console.error(result.error.message);
process.exitCode = result.status ?? 1;
