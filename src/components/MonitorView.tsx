// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
import { useEffect, useState } from 'react';
import { fmtBytes, fmtUptime, invoke } from '../lib/ipc';
import type { Settings, SystemSnapshot } from '../types';

interface MonitorViewProps {
  settings?: Settings;
}

export function MonitorView({ settings }: MonitorViewProps) {
  const [snap, setSnap] = useState<SystemSnapshot | null>(null);
  const refreshMs = settings?.monitorRefreshMs || 1500;
  const cpuColor = settings?.monitorCpuColor || '#38bdf8';
  const memColor = settings?.monitorMemColor || '#a855f7';
  const diskColor = settings?.monitorDiskColor || '#34d399';

  useEffect(() => {
    let alive = true;
    const poll = () => {
      invoke<SystemSnapshot>('system_snapshot')
        .then((s) => { if (alive) setSnap(s); })
        .catch(() => {});
    };
    poll();
    const id = window.setInterval(poll, Math.max(500, refreshMs));
    return () => { alive = false; window.clearInterval(id); };
  }, [refreshMs]);

  if (!snap) {
    return <div className="flex h-full items-center justify-center text-xs text-[var(--fg-muted)]">Reading system metrics…</div>;
  }

  const cpu = snap.cpu;
  const mem = snap.memory;
  const net = snap.network;
  const bat = snap.battery;
  const os = snap.os;
  const disks = (snap.disks || []).slice(0, 3);

  return (
    <div className="capsule-scroll flex h-full flex-col gap-2.5 pr-1">
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.04] p-3">
          <div className="text-[11px] text-[var(--fg-muted)]">CPU</div>
          <div className="mt-0.5 text-2xl font-bold tabular-nums">{Math.round(cpu?.usage || 0)}%</div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full transition-all duration-300" style={{ width: `${Math.min(100, cpu?.usage || 0)}%`, background: cpuColor }} />
          </div>
          <div className="mt-1 truncate text-[10px] text-[var(--fg-dim)]">{cpu?.name || `${cpu?.cores || 0} cores`}</div>
        </div>

        <div className="rounded-xl border border-white/[0.06] bg-white/[0.04] p-3">
          <div className="text-[11px] text-[var(--fg-muted)]">Memory</div>
          <div className="mt-0.5 text-2xl font-bold tabular-nums">{Math.round(mem?.percent || 0)}%</div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full transition-all duration-300" style={{ width: `${Math.min(100, mem?.percent || 0)}%`, background: memColor }} />
          </div>
          <div className="mt-1 text-[10px] text-[var(--fg-dim)] tabular-nums">{fmtBytes(mem?.used)} / {fmtBytes(mem?.total)}</div>
        </div>

        <div className="rounded-xl border border-white/[0.06] bg-white/[0.04] p-3">
          <div className="text-[11px] text-[var(--fg-muted)]">Network</div>
          <div className="mt-1 text-sm font-semibold tabular-nums">↓ {fmtBytes(net?.rxBps)}/s</div>
          <div className="text-xs text-[var(--fg-muted)] tabular-nums">↑ {fmtBytes(net?.txBps)}/s</div>
          <div className="mt-2 text-[10px] text-[var(--fg-dim)]">
            {bat?.present ? `Battery ${bat.percent}%${bat.charging ? ' · Charging' : ''}` : 'Desktop AC'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.04] p-3">
          <div className="mb-2 text-xs font-semibold">Storage</div>
          <div className="flex flex-col gap-2">
            {disks.map((d) => {
              const pct = d.total > 0 ? (d.used / d.total) * 100 : 0;
              return (
                <div key={d.mount}>
                  <div className="mb-0.5 flex justify-between text-[11px]">
                    <span>{d.mount}</span>
                    <span className="text-[var(--fg-muted)] tabular-nums">{fmtBytes(d.used)} / {fmtBytes(d.total)}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full" style={{ width: `${pct.toFixed(1)}%`, background: diskColor }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.06] bg-white/[0.04] p-3 text-xs">
          <div className="mb-2 font-semibold">System</div>
          <div className="flex justify-between py-0.5"><span className="text-[var(--fg-muted)]">OS</span><span>{os?.name} {os?.version}</span></div>
          <div className="flex justify-between py-0.5"><span className="text-[var(--fg-muted)]">Host</span><span>{os?.host}</span></div>
          <div className="flex justify-between py-0.5"><span className="text-[var(--fg-muted)]">Uptime</span><span className="tabular-nums">{fmtUptime(os?.uptimeSec)}</span></div>
          <div className="flex justify-between py-0.5"><span className="text-[var(--fg-muted)]">Refresh</span><span className="tabular-nums">{refreshMs} ms</span></div>
        </div>
      </div>
    </div>
  );
}
