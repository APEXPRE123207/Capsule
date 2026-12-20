

function formatArg(a: unknown): string {
  if (a instanceof Error) return `${a.message}\n${a.stack ?? ''}`;
  if (typeof a === 'string') return a;
  try { return JSON.stringify(a); } catch { return String(a); }
}

function write(level: string, ...args: unknown[]): void {
  const message = args.map(formatArg).join(' ');
  try {
    window.api.logWrite(level, message);
  } catch {  }
}

export const logger = {
  info(...args: unknown[]): void {
    console.log(...args);
    write('info', ...args);
  },
  warn(...args: unknown[]): void {
    console.warn(...args);
    write('warn', ...args);
  },
  error(...args: unknown[]): void {
    console.error(...args);
    write('error', ...args);
  },
};
