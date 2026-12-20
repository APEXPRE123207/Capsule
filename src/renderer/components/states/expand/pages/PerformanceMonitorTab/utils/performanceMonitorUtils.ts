

/**
 * @file performanceMonitorUtils.ts
       
 */

import { HIDE_PAGE_LAYOUT_TABS } from '../config/performanceMonitorConfig';
import type { PerformanceMonitorChartColors } from '../../../../../../utils/performanceMonitorColors';
import type {
  ExpandNavLayoutItem,
  PerformanceDashboardView,
  PerformanceSnapshot,
  Translate,
} from '../types/performanceMonitorTypes';

export function clampPercent(value: number | null | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

export function formatPercent(value: number | null | undefined): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '--';
  return `${Math.round(clampPercent(value))}%`;
}

export function formatBytes(bytes: number | null | undefined): string {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes <= 0) return '--';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let index = 0;
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024;
    index += 1;
  }
  return `${value >= 10 || index === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[index]}`;
}

export function formatTemp(value: number | null | undefined): string {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return '--';
  return `${Math.round(value)}℃`;
}

export function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export function normalizeHiddenLayout(value: unknown): ExpandNavLayoutItem[] {
  const defaults = HIDE_PAGE_LAYOUT_TABS.map((id) => ({
    id,
    visible: id !== 'performanceMonitor',
  }));
  if (!Array.isArray(value) || value.length === 0) return defaults;

  const known = new Set(defaults.map((item) => item.id));
  const merged = new Map<string, boolean>();
  value.forEach((item) => {
    if (!item || typeof item !== 'object') return;
    const candidate = item as { id?: unknown; visible?: unknown };
    if (typeof candidate.id !== 'string' || !known.has(candidate.id)) return;
    merged.set(candidate.id, candidate.visible !== false);
  });

  return defaults.map((item) => {
    if (item.id === 'overview') return { ...item, visible: true };
    if (item.id === 'performanceMonitor') return { ...item, visible: false };
    return {
      ...item,
      visible: merged.has(item.id) ? merged.get(item.id) === true : item.visible,
    };
  });
}

export function buildPerformanceDashboard(
  snapshot: PerformanceSnapshot,
  chartColors: PerformanceMonitorChartColors,
  t: Translate,
): PerformanceDashboardView {
  const gpuName = snapshot.gpu
    ? [snapshot.gpu.vendor, snapshot.gpu.model].filter(Boolean).join(' ') || t('expanded.performanceMonitor.status.unavailable', { defaultValue: 'Unavailable' })
    : t('expanded.performanceMonitor.status.noGpu', { defaultValue: 'No GPU detected' });
  const cpuName = [snapshot.cpu.manufacturer, snapshot.cpu.brand].filter(Boolean).join(' ') || t('expanded.performanceMonitor.status.unavailable', { defaultValue: 'Unavailable' });
  const osText = `${snapshot.host.platform} ${snapshot.host.release} · ${snapshot.host.arch}`;
  const speedText = snapshot.cpu.speedGhz && snapshot.cpu.speedMaxGhz
    ? `${snapshot.cpu.speedGhz.toFixed(2)} / ${snapshot.cpu.speedMaxGhz.toFixed(2)} GHz`
    : snapshot.cpu.speedGhz
      ? `${snapshot.cpu.speedGhz.toFixed(2)} GHz`
      : '--';
  const metrics = [
    {
      label: t('expanded.performanceMonitor.labels.cpu', { defaultValue: 'CPU' }),
      value: snapshot.cpu.loadPercent,
      valueText: formatPercent(snapshot.cpu.loadPercent),
      detail: `${snapshot.cpu.physicalCores}P / ${snapshot.cpu.cores}T · ${speedText}`,
      temperature: formatTemp(snapshot.cpu.temperatureCelsius),
      accent: chartColors.cpu,
    },
    {
      label: t('expanded.performanceMonitor.labels.gpu', { defaultValue: 'GPU' }),
      value: snapshot.gpu?.loadPercent ?? null,
      valueText: formatPercent(snapshot.gpu?.loadPercent ?? null),
      detail: snapshot.gpu?.vramTotalMb ? `${Math.round(snapshot.gpu.vramTotalMb)} MB VRAM` : gpuName,
      temperature: formatTemp(snapshot.gpu?.temperatureCelsius ?? null),
      accent: chartColors.gpu,
    },
    {
      label: t('expanded.performanceMonitor.labels.memory', { defaultValue: 'Memory' }),
      value: snapshot.memory.usagePercent,
      valueText: formatPercent(snapshot.memory.usagePercent),
      detail: `${formatBytes(snapshot.memory.usedBytes)} / ${formatBytes(snapshot.memory.totalBytes)}`,
      temperature: t('expanded.performanceMonitor.labels.available', { defaultValue: 'Available' }) + ` ${formatBytes(snapshot.memory.availableBytes)}`,
      accent: chartColors.memory,
    },
    {
      label: t('expanded.performanceMonitor.labels.disk', { defaultValue: 'Disk' }),
      value: snapshot.disk.usagePercent,
      valueText: formatPercent(snapshot.disk.usagePercent),
      detail: `${formatBytes(snapshot.disk.usedBytes)} / ${formatBytes(snapshot.disk.totalBytes)}`,
      temperature: formatTemp(snapshot.disk.temperatureCelsius),
      accent: chartColors.disk,
    },
  ];
  const infoItems = [
    { label: t('expanded.performanceMonitor.labels.host', { defaultValue: 'Host' }), value: snapshot.host.hostname },
    { label: t('expanded.performanceMonitor.labels.os', { defaultValue: 'OS' }), value: osText },
    { label: t('expanded.performanceMonitor.labels.cpuModel', { defaultValue: 'Processor' }), value: cpuName },
    { label: t('expanded.performanceMonitor.labels.gpuModel', { defaultValue: 'GPU' }), value: gpuName },
    { label: t('expanded.performanceMonitor.labels.uptime', { defaultValue: 'Uptime' }), value: formatUptime(snapshot.host.uptimeSeconds) },
  ];
  return { metrics, infoItems };
}
