



import type {
  PerformanceMonitorChartColors,
  PerformanceMonitorHardwareOptions,
} from '../../../../../../utils/performanceMonitorColors';


export type Translate = (key: string, options?: Record<string, unknown>) => string;


export interface PerformanceSnapshot {
  timestamp: number;
  host: {
    hostname: string;
    platform: string;
    release: string;
    arch: string;
    uptimeSeconds: number;
  };
  cpu: {
    manufacturer: string;
    brand: string;
    cores: number;
    physicalCores: number;
    speedGhz: number | null;
    speedMaxGhz: number | null;
    loadPercent: number;
    temperatureCelsius: number | null;
  };
  memory: {
    totalBytes: number;
    usedBytes: number;
    availableBytes: number;
    usagePercent: number;
  };
  gpu: {
    vendor: string;
    model: string;
    vramTotalMb: number | null;
    loadPercent: number | null;
    temperatureCelsius: number | null;
  } | null;
  disk: {
    totalBytes: number;
    usedBytes: number;
    usagePercent: number;
    temperatureCelsius: number | null;
  };
  hardwareOptions: PerformanceMonitorHardwareOptions;
}


export interface MetricCardProps {
  label: string;
  value: number | null;
  valueText: string;
  detail: string;
  temperature: string;
  accent: string;
}


export interface PerformanceInfoItem {
  label: string;
  value: string;
}


export interface PerformanceDashboardView {
  metrics: MetricCardProps[];
  infoItems: PerformanceInfoItem[];
}


export interface ExpandNavLayoutItem {
  id: string;
  visible: boolean;
}


export interface UsePerformanceMonitorTabReturn {
  snapshot: PerformanceSnapshot | null;
  monitoringEnabled: boolean;
  failed: boolean;
  chartColors: PerformanceMonitorChartColors;
  startMonitoring: () => void;
  stopMonitoring: () => void;
  handleHidePage: () => void;
  openHardwareSettings: () => void;
}
