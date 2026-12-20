

export class AlbumThumbnailCache {
  private entries = new Map<number, number>();
  private bytes = 0;
  
  touch(ids: Iterable<number>): void {
    Array.from(ids).forEach((id) => {
      const size = this.entries.get(id);
      if (size === undefined) return;
      this.entries.delete(id);
      this.entries.set(id, size);
    });
  }
  
  put(id: number, url: string, visible: ReadonlySet<number>): number[] {
    this.remove(id);
    this.entries.set(id, url.length * 2);
    this.bytes += url.length * 2;
    const candidates = [...this.entries.keys()];
    const order = [...candidates.filter((key) => !visible.has(key)), ...candidates.filter((key) => visible.has(key))];
    const evicted: number[] = [];
    order.some((key) => {
      if (this.entries.size <= 128 && this.bytes <= 8 * 1024 * 1024) return true;
      this.remove(key);
      evicted.push(key);
      return false;
    });
    return evicted;
  }
  
  remove(id: number): void {
    this.bytes -= this.entries.get(id) ?? 0;
    this.entries.delete(id);
  }
}
