// 本文件部分实现移植自 dsh-context v0.87.1
// https://github.com/bowenliang123/dsh-context
// Copyright 2025 bowenliang123. Licensed under Apache-2.0.
// Modified for WorkBuddy / CodeBuddy Code by agent-context-bridge contributors, 2026.
// See ../NOTICE.md and ../THIRD_PARTY_LICENSES/dsh-context-LICENSE.

export const CHARS_PER_TOKEN = 4;
export const ROLE_OVERHEAD = 4;
export const BLOCK_OVERHEAD = 4;

function finite(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

export function estimateTextTokens(text) {
  if (typeof text !== "string" || text.length === 0) return 0;
  return Math.ceil(text.length / CHARS_PER_TOKEN) + BLOCK_OVERHEAD;
}

export function estimateSystemTokens(text) {
  if (typeof text !== "string" || text.length === 0) return 0;
  return Math.ceil(text.length / CHARS_PER_TOKEN) + ROLE_OVERHEAD;
}

export function estimateJsonTokens(value) {
  if (value === undefined || value === null) return 0;
  let json;
  try {
    json = typeof value === "string" ? value : JSON.stringify(value);
  } catch {
    return 0;
  }
  return typeof json === "string" ? estimateTextTokens(json) : 0;
}

export function clampNonNegative(value) {
  return Math.max(0, Math.round(finite(value)));
}

export function cachedTokensOf(usage, rawUsage) {
  const direct = finite(rawUsage?.prompt_cache_hit_tokens);
  if (direct > 0) return direct;
  const details = usage?.inputTokensDetails;
  if (Array.isArray(details)) {
    return details.reduce((sum, item) => sum + finite(item?.cached_tokens), 0);
  }
  return 0;
}

export function reasoningTokensOf(usage, rawUsage) {
  const direct = finite(rawUsage?.completion_tokens_details?.reasoning_tokens);
  if (direct > 0) return direct;
  const thinking = finite(rawUsage?.completion_thinking_tokens);
  if (thinking > 0) return thinking;
  const details = usage?.outputTokensDetails;
  if (Array.isArray(details)) {
    return details.reduce((sum, item) => sum + finite(item?.reasoning_tokens), 0);
  }
  return 0;
}

export function usageOf(pd) {
  const usage = pd?.usage && typeof pd.usage === "object" ? pd.usage : {};
  const rawUsage = pd?.rawUsage && typeof pd.rawUsage === "object" ? pd.rawUsage : {};
  const inputTokens = finite(usage.inputTokens) || finite(rawUsage.prompt_tokens);
  const outputTokens = finite(usage.outputTokens) || finite(rawUsage.completion_tokens);
  const totalTokens = finite(usage.totalTokens) || finite(rawUsage.total_tokens) || inputTokens + outputTokens;
  return {
    requests: finite(usage.requests) || (totalTokens > 0 ? 1 : 0),
    inputTokens,
    outputTokens,
    totalTokens,
    cachedTokens: cachedTokensOf(usage, rawUsage),
    reasoningTokens: reasoningTokensOf(usage, rawUsage),
    credit: finite(rawUsage.credit),
  };
}

export function formatTokens(value) {
  const n = finite(value);
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(Math.round(n));
}
