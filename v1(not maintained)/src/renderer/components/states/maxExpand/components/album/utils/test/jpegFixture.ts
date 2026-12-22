

export interface ExifEntry {
  tag: number;
  type: number;
  count: number;
  bytes?: number[];
  pointer?: number;
}

export function jpeg(entries: ExifEntry[], exifEntries: ExifEntry[] = [], little = true): Uint8Array {
  const bytes = new Uint8Array(2048);
  const view = new DataView(bytes.buffer);
  bytes.set([0xFF, 0xD8, 0xFF, 0xE1, 0x07, 0xFA, 0x45, 0x78, 0x69, 0x66, 0, 0]);
  bytes.set(little ? [0x49, 0x49] : [0x4D, 0x4D], 12);
  view.setUint16(14, 42, little);
  view.setUint32(16, 8, little);
  let payload = 1024;
  const write = (offset: number, rows: ExifEntry[]): void => {
    view.setUint16(offset, rows.length, little);
    rows.forEach((entry, index) => {
      const start = offset + 2 + index * 12;
      view.setUint16(start, entry.tag, little);
      view.setUint16(start + 2, entry.type, little);
      view.setUint32(start + 4, entry.count, little);
      if (entry.pointer !== undefined) {
        view.setUint32(start + 8, entry.pointer, little);
      } else if ((entry.bytes?.length ?? 0) <= 4) {
        bytes.set(entry.bytes ?? [], start + 8);
      } else {
        view.setUint32(start + 8, payload - 12, little);
        bytes.set(entry.bytes!, payload);
        payload += entry.bytes!.length;
      }
    });
  };
  write(20, exifEntries.length > 0 ? [...entries, { tag: 0x8769, type: 4, count: 1, pointer: 500 }] : entries);
  if (exifEntries.length > 0) {
    write(512, exifEntries);
  }
  return bytes;
}

export function unsigned(values: number[], width = 4, little = true): number[] {
  const bytes = new Uint8Array(values.length * width);
  const view = new DataView(bytes.buffer);
  values.forEach((value, index) => {
    if (width === 2) {
      view.setUint16(index * width, value, little);
    } else {
      view.setUint32(index * width, value, little);
    }
  });
  return [...bytes];
}
