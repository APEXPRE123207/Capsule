


/** Remove updater signing secrets without mutating the caller's environment.
 * @param env - Build or test process environment.
 * @returns Child environment for native apps, verifiers and upload tools.
 */
export default function withoutSigningSecrets(env) {
  const result = { ...env };
  delete result.TAURI_SIGNING_PRIVATE_KEY;
  delete result.TAURI_SIGNING_PRIVATE_KEY_PATH;
  delete result.TAURI_SIGNING_PRIVATE_KEY_PASSWORD;
  return result;
}
