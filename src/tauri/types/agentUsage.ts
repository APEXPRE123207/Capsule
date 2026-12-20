




export type AgentUsageProviderId = 'claude' | 'codex';


export interface AgentUsageTokens {
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
  total: number;
}


export interface AgentUsageRateLimitWindow {
  usedPercent: number;
  windowMinutes: number | null;
  resetsAt: number | null;
}


export interface AgentUsageRateLimits {
  primary: AgentUsageRateLimitWindow | null;
  secondary: AgentUsageRateLimitWindow | null;
  planType: string | null;
  updatedAt: number;
}


export interface AgentUsageProviderSnapshot {
  provider: AgentUsageProviderId;

  available: boolean;
  today: AgentUsageTokens;

  week: AgentUsageTokens;
  todaySessions: number;

  topModel: string | null;
  rateLimits: AgentUsageRateLimits | null;
}


export interface AgentUsageSnapshot {
  generatedAt: number;
  providers: AgentUsageProviderSnapshot[];
}
