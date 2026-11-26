// 本文件部分实现移植自 dsh-context v0.87.1
// https://github.com/bowenliang123/dsh-context
// Copyright 2025 bowenliang123. Licensed under Apache-2.0.
// Modified for WorkBuddy / CodeBuddy Code by agent-context-bridge contributors, 2026.

export const CATEGORIES = [
  { key: "system", label: "系统提示与工具定义", color: "#6366f1", inferred: true },
  { key: "inject", label: "注入上下文", color: "#8b5cf6" },
  { key: "user", label: "用户消息", color: "#22c55e" },
  { key: "toolCalls", label: "工具调用参数", color: "#f59e0b" },
  { key: "toolResults", label: "工具结果", color: "#14b8a6" },
  { key: "assistant", label: "助手回复", color: "#3b82f6" },
  { key: "reasoning", label: "推理", color: "#a855f7" },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((item) => [item.key, item]));

export function emptyBreakdown() {
  return Object.fromEntries(CATEGORIES.map((item) => [item.key, 0]));
}

export function anchorParts(parts, target) {
  const source = parts.map((part) => ({ ...part, raw: part.value }));
  const total = source.reduce((sum, part) => sum + part.raw, 0);
  if (!target || target <= 0 || total <= 0) return source;
  const scale = target / total;
  let assigned = 0;
  const scaled = source.map((part, index) => {
    const value = index === source.length - 1 ? Math.max(0, target - assigned) : Math.round(part.raw * scale);
    assigned += value;
    return { ...part, value };
  });
  return scaled;
}

export function splitOutputBreakdown(outputTokens, reasoningTokens, answerTokens, callTokens) {
  const output = Math.max(0, Math.round(outputTokens || 0));
  const reasoning = Math.max(0, Math.round(reasoningTokens || 0));
  const rest = Math.max(0, output - reasoning);
  const answers = Math.max(0, Math.round(answerTokens || 0));
  const calls = Math.max(0, Math.round(callTokens || 0));
  const denominator = answers + calls;
  if (denominator === 0) {
    return { assistant: rest, reasoning: Math.min(reasoning, output), toolCalls: 0 };
  }
  const answerPart = Math.round(rest * (answers / denominator));
  return {
    assistant: answerPart,
    reasoning: Math.min(reasoning, output),
    toolCalls: rest - answerPart,
  };
}

export function inferSystemTokens(inputTokens, estimatedParts) {
  const known = Object.entries(estimatedParts)
    .filter(([key]) => key !== "system")
    .reduce((sum, [, value]) => sum + (Number(value) || 0), 0);
  return Math.max(0, Math.round((inputTokens || 0) - known));
}
