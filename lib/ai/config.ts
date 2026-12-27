export type AiProvider = "openai" | "openai-compatible" | "vercel-ai-gateway";

export interface AiRuntimeConfig {
  key: string;
  url: string;
  model: string;
  provider: AiProvider;
  timeoutMs: number;
  maxTokens: number;
}

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";
const GATEWAY_URL = "https://ai-gateway.vercel.sh/v1/chat/completions";
const DEFAULT_TIMEOUT_MS = 12_000;
const DEFAULT_MAX_TOKENS = 700;

export function resolveAiConfig(): AiRuntimeConfig | null {
  const openaiKey = firstEnv("AI_API_KEY", "OPENAI_API_KEY");
  const gatewayKey = firstEnv("AI_GATEWAY_API_KEY", "VERCEL_OIDC_TOKEN");
  const customUrl = process.env.AI_API_URL?.trim() ?? "";
  const timeoutMs = readPositiveInt(process.env.AI_TIMEOUT_MS, DEFAULT_TIMEOUT_MS, 3_000, 20_000);
  const maxTokens = readPositiveInt(process.env.AI_MAX_TOKENS, DEFAULT_MAX_TOKENS, 200, 1_200);

  if (openaiKey) {
    const url = customUrl || OPENAI_URL;
    return {
      key: openaiKey,
      url,
      model: process.env.AI_MODEL?.trim() || "gpt-4o-mini",
      provider: url === OPENAI_URL ? "openai" : "openai-compatible",
      timeoutMs,
      maxTokens,
    };
  }

  if (gatewayKey) {
    return {
      key: gatewayKey,
      url: customUrl || GATEWAY_URL,
      model: process.env.AI_MODEL?.trim() || "openai/gpt-4o-mini",
      provider: "vercel-ai-gateway",
      timeoutMs,
      maxTokens,
    };
  }

  return null;
}

export function aiStatusPayload() {
  const config = resolveAiConfig();
  if (!config) {
    return {
      available: false,
      mode: "rule-based" as const,
      provider: null,
      model: null,
      label: "Rule-based fallback is active because no AI credentials are configured.",
    };
  }

  return {
    available: true,
    mode: "live-ai" as const,
    provider: config.provider,
    model: config.model,
    label: `Live AI analysis is configured with ${config.model}. Results are labelled separately from the rule-based fallback.`,
  };
}

function firstEnv(...names: string[]): string {
  for (const name of names) {
    const value = process.env[name]?.trim();
    if (value) return value;
  }
  return "";
}

function readPositiveInt(raw: string | undefined, fallback: number, min: number, max: number): number {
  const parsed = Number(raw);
  if (!Number.isInteger(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}
