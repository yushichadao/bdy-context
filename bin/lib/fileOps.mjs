// 本文件部分实现移植自 dsh-context v0.87.1
// https://github.com/bowenliang123/dsh-context
// Copyright 2025 bowenliang123. Licensed under Apache-2.0.
// Modified for WorkBuddy / CodeBuddy Code by agent-context-bridge contributors, 2026.

import { commandDialectOf, commandProgramsOf } from './commandProgram.mjs';

const KIND_BY_TOOL = {
  read: "read",
  read_image: "read",
  viewimage: "read",
  write: "write",
  edit: "write",
  notebookedit: "write",
  str_replace_editor: "write",
  grep: "search",
  glob: "search",
};

const IMAGE_FILE_EXT = /\.(png|jpe?g|gif|webp|svg|bmp|ico|avif)$/i;

export function parseCallArgs(raw) {
  if (typeof raw !== "string" || raw.trim() === "") return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function kindOfTool(tool) {
  if (typeof tool !== "string") return null;
  const normalized = tool.toLowerCase();
  if (normalized === "str_replace_editor") return "write";
  return KIND_BY_TOOL[normalized] ?? null;
}

export function pathOfArgs(tool, args) {
  if (!args) return null;
  const keys = ["file_path", "filePath", "path", "notebook_path", "file_url"];
  for (const key of keys) {
    const value = args[key];
    if (typeof value === "string" && value !== "") return value;
  }
  if (/^(grep|glob)$/i.test(tool || "")) {
    for (const key of ["pattern", "include"]) {
      const value = args[key];
      if (typeof value === "string" && value !== "") return value;
    }
  }
  return null;
}

export function linesOf(text) {
  if (typeof text !== "string" || text.length === 0) return 0;
  let count = 0;
  for (const char of text) if (char === "\n") count += 1;
  return text.endsWith("\n") ? count : count + 1;
}

function pairOf(added, removed) {
  return { added: linesOf(added), removed: linesOf(removed) };
}

function deltaOf(tool, args) {
  const name = (tool || "").toLowerCase();
  if (name === "edit") return pairOf(args.new_string, args.old_string);
  if (name === "write") return pairOf(args.content, undefined);
  if (name === "notebookedit") return pairOf(args.new_source, args.old_source);
  if (name === "str_replace_editor") {
    if (args.command === "str_replace") return pairOf(args.new_str, args.old_str);
    if (args.command === "insert") return pairOf(args.new_str, undefined);
    if (args.command === "create") return pairOf(args.file_text, undefined);
  }
  return { added: 0, removed: 0 };
}

export function opOfCall({ tool, argsRaw, step, time, error }) {
  const args = parseCallArgs(argsRaw);
  const kind = kindOfTool(tool);
  if (kind === null || !args) return null;
  const path = pathOfArgs(tool, args);
  if (!path) return null;
  const { added, removed } = deltaOf(tool, args);
  return {
    path,
    kind,
    tool,
    step,
    time: time || null,
    error: error === true,
    added,
    removed,
    image: /image/i.test(tool || "") || IMAGE_FILE_EXT.test(path),
  };
}

export function commandOfCall({ tool, argsRaw }) {
  const dialect = commandDialectOf(tool);
  if (dialect === null) return null;
  const args = parseCallArgs(argsRaw);
  const command = dialect === 'run_code' ? args?.code : args?.command;
  if (typeof command !== "string" || command.trim() === "") return null;
  // Delegate program naming to the upstream parser verbatim: it strips quotes,
  // skips variable assignments / wrappers / cd prefixes, drops paths and
  // executable suffixes, and returns every program in a compound command.
  const programs = commandProgramsOf(dialect, command);
  const program = programs[0] || dialect;
  // Surface the runner's own background flag. WorkBuddy/CodeBuddy record it in
  // the tool args (run_in_background: true), never in the command text, so a
  // text regex cannot see it. Keep it on the record so the collector can carry
  // it through to the UI's `background` field.
  const background = args?.run_in_background === true;
  return { program, programs, tool: dialect, command, ...(background ? { background: true } : {}) };
}
