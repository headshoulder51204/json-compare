import { ParseResult } from '@/types/diff';

function convertSingleQuotes(input: string): string {
  let result = '';
  let i = 0;
  let inDoubleQuote = false;
  let inSingleQuote = false;

  while (i < input.length) {
    const ch = input[i];
    const prev = i > 0 ? input[i - 1] : '';

    if (inDoubleQuote) {
      if (ch === '"' && prev !== '\\') inDoubleQuote = false;
      result += ch;
    } else if (inSingleQuote) {
      if (ch === "'" && prev !== '\\') {
        inSingleQuote = false;
        result += '"';
      } else if (ch === '"') {
        result += '\\"';
      } else {
        result += ch;
      }
    } else {
      if (ch === '"' && prev !== '\\') {
        inDoubleQuote = true;
        result += ch;
      } else if (ch === "'") {
        inSingleQuote = true;
        result += '"';
      } else {
        result += ch;
      }
    }
    i++;
  }
  return result;
}

export function parseJson(input: string): ParseResult {
  if (!input || input.trim() === '') {
    return { status: 'empty', value: null };
  }
  const trimmed = input.trim();
  try {
    const value = JSON.parse(trimmed);
    return { status: 'valid', value, converted: false };
  } catch { }
  try {
    const converted = convertSingleQuotes(trimmed);
    const value = JSON.parse(converted);
    return { status: 'single-quote-converted', value, converted: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown parse error';
    return { status: 'invalid', value: null, error: message };
  }
}

export function prettifyJson(input: string): string | null {
  const result = parseJson(input);
  if (result.value === null) return null;
  return JSON.stringify(result.value, null, 2);
}
