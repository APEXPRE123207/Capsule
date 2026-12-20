


import { join } from 'node:path';
import { nativeManifest, projectRoot, releaseArtifact, releaseOptions, writeManifest } from './release-artifacts.mjs';
import { loadEnvFile } from './aws-upload.mjs';

loadEnvFile(join(projectRoot, '.env'));
const options = releaseOptions(process.argv.slice(2));
if (options.help) console.log('Usage: node scripts/native/create-update-manifest.mjs [--target-dir <Cargo target> | --dist <NSIS directory>]');
else {
  const artifact = await releaseArtifact(projectRoot, options, process.env);
  const base = process.env.EISLAND_TAURI_RELEASE_BASE_URL || 'https://eisland-server-download-cdn.pyisland.com/eisland-update/tauri';
  console.log(`Created native update manifest: ${writeManifest(artifact, nativeManifest(artifact, base))}`);
}
