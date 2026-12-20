

import { qrcTripleDesDecrypt } from './qrcDes';
import { inflateAuto } from './inflate';

export async function decryptQRC(hexCipher: string): Promise<string> {
  const decrypted = qrcTripleDesDecrypt(hexCipher);
  try {
    const inflated = await inflateAuto(decrypted);
    return new TextDecoder('utf-8').decode(inflated);
  } catch (err) {
    const cipherLen = hexCipher.length / 2;
    const head = Array.from(decrypted.subarray(0, Math.min(8, decrypted.length)))
      .map((b) => b.toString(16).padStart(2, '0')).join(' ');
    const hint = cipherLen <= 128
      ? 'track may lack QRC'
      : 'inflate mismatch or invalid ciphertext';
    throw new Error(
      `QRC inflate failed(${hint}); ciphertext length=${cipherLen}B, decrypted head 8 bytes=[${head}]: ${(err as Error).message}`,
    );
  }
}
