




export interface ExecuteAgentLocalToolRequest {
  requestId?: string;
  tool: string;
  arguments?: Record<string, unknown>;
  workspaces?: string[];
}


export interface ExecuteAgentLocalToolResult {
  success: boolean;
  result: unknown;
  error: string;
  durationMs: number;
}


export interface OllamaChatRequest {

  token?: string;
  model: string;
  systemPrompt: string;
  userMessage: string;
  context?: string;
  baseUrl?: string;
  temperature?: number;
}


export interface CustomDirectChatRequest {

  token?: string;
  model: string;
  systemPrompt: string;
  userMessage: string;
  context?: string;
  baseUrl: string;
  apiKey: string;
  temperature?: number;
}


export interface ChatEvent {
  type: string;
  payload: Record<string, unknown>;
}


export interface ChatStartResult {
  started: boolean;
  sessionId: string;
}


export interface ChatAbortResult {
  aborted: boolean;
}
