

async function decompress(data: Uint8Array, format: 'deflate' | 'deflate-raw'): Promise<Uint8Array> {
  
  const owned = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
  const stream = new Blob([owned]).stream().pipeThrough(new DecompressionStream(format));
  const buffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(buffer);
}

const MAX_TAIL_TRIM_BYTES = 16;

async function decompressWithTailTrim(
  data: Uint8Array,
  format: 'deflate' | 'deflate-raw',
): Promise<Uint8Array> {
  let lastErr: unknown = null;

  const maxTrim = Math.min(MAX_TAIL_TRIM_BYTES, Math.max(0, data.length - 1));
  for (let trim = 0; trim <= maxTrim; trim += 1) {
    const payload = trim === 0 ? data : data.subarray(0, data.length - trim);
    try {
      const out = await decompress(payload, format);
      if (out.byteLength > 0) return out;
      lastErr = new Error(`Inflate: ${format} produced empty output (trim=${trim})`);
    } catch (err) {
      lastErr = err;
    }
  }

  throw lastErr ?? new Error(`Inflate: ${format} failed`);
}

export async function inflateAuto(data: Uint8Array): Promise<Uint8Array> {
  try {
    return await decompressWithTailTrim(data, 'deflate');
  } catch { /* fallthrough to raw deflate */ }

  try {
    return await decompressWithTailTrim(data, 'deflate-raw');
  } catch (err) {
    throw new Error(`Inflate: both zlib and raw deflate failed (${(err as Error).message})`);
  }
}
