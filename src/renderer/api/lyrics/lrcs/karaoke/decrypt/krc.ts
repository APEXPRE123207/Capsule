

import { inflateAuto } from './inflate';

const KRC_XOR_KEY = new Uint8Array([
  0x40, 0x47, 0x61, 0x77, 0x5e, 0x32, 0x74, 0x47,
  0x51, 0x36, 0x31, 0x2d, 0xce, 0xd2, 0x6e, 0x69,
]);

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

export async function decryptKRC(b64Cipher: string): Promise<string> {
  const clean = b64Cipher.replace(/\s+/g, '');
  const decoded = base64ToBytes(clean);
  if (decoded.length <= 4) {
    throw new Error(`KRC: decoded too short: ${decoded.length} bytes`);
  }

  const body = new Uint8Array(decoded.length - 4);
  for (let i = 0; i < body.length; i++) {
    body[i] = decoded[i + 4] ^ KRC_XOR_KEY[i % KRC_XOR_KEY.length];
  }

  const inflated = await inflateAuto(body);
  const bomLen = inflated[0] === 0xef && inflated[1] === 0xbb && inflated[2] === 0xbf ? 3 : 1;
  if (inflated.length <= bomLen) {
    throw new Error(`KRC: inflated too short after skip(${bomLen}): ${inflated.length}`);
  }
  return new TextDecoder('utf-8').decode(inflated.subarray(bomLen));
}
