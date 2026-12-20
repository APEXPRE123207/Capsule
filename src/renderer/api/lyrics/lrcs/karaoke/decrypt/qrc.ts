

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
      ? '可能是此曲无 QRC(服务端占位密文)'
      : '更可能是解压兼容差异或密文不匹配';
    throw new Error(
      `QRC inflate 失败(${hint}); ciphertext 长度=${cipherLen}B, 解密头8字节=[${head}]: ${(err as Error).message}`,
    );
  }
}
