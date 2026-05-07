// Anthropic API wrapper. Stores the user's key in localStorage and calls
// the Messages API directly from the browser using the
// `anthropic-dangerous-direct-browser-access` opt-in header.
//
// This is appropriate for a personal/parody static deployment where each
// visitor brings their own key. It is NOT appropriate for an app served to
// other users where you would proxy via a backend you control.

const KEY_STORAGE = 'stalin-ai:apiKey';
const MODEL_STORAGE = 'stalin-ai:model';
const DEFAULT_MODEL = 'claude-sonnet-4-5';

export function getApiKey() {
  try {
    return localStorage.getItem(KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function setApiKey(value) {
  try {
    if (value && value.trim()) {
      localStorage.setItem(KEY_STORAGE, value.trim());
    } else {
      localStorage.removeItem(KEY_STORAGE);
    }
  } catch {
    /* localStorage may be disabled — ignore */
  }
}

export function hasApiKey() {
  return !!getApiKey();
}

export function getModel() {
  try {
    return localStorage.getItem(MODEL_STORAGE) || DEFAULT_MODEL;
  } catch {
    return DEFAULT_MODEL;
  }
}

export function setModel(value) {
  try {
    if (value && value.trim()) {
      localStorage.setItem(MODEL_STORAGE, value.trim());
    } else {
      localStorage.removeItem(MODEL_STORAGE);
    }
  } catch {}
}

export class NoApiKeyError extends Error {
  constructor() {
    super('NO_API_KEY');
    this.name = 'NoApiKeyError';
  }
}

export async function callClaude({ system, messages, tools, max_tokens = 1000 }) {
  const apiKey = getApiKey();
  if (!apiKey) throw new NoApiKeyError();

  const body = {
    model: getModel(),
    max_tokens,
    system,
    messages,
  };
  if (tools) body.tools = tools;

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const err = await res.json();
      if (err?.error?.message) detail = err.error.message;
    } catch {}
    throw new Error(detail);
  }

  return res.json();
}

// Pull the final text block out of a Messages response. Handles cases where
// server tools (like web_search) emit multiple content blocks.
export function extractText(data) {
  const blocks = (data?.content || []).filter((c) => c.type === 'text');
  return blocks[blocks.length - 1]?.text || '';
}

// Strip markdown fences and stray prose around a JSON object, return the
// substring from first '{' to last '}'.
export function isolateJson(raw) {
  let cleaned = String(raw).replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }
  return cleaned;
}
