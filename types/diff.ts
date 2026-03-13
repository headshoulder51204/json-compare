export type DiffStatus = 'added' | 'removed' | 'modified' | 'unchanged';

export interface DiffNode {
  key: string;
  path: string;
  status: DiffStatus;
  leftValue: unknown;
  rightValue: unknown;
  children?: DiffNode[];
  isObject: boolean;
  isArray: boolean;
}

export interface DiffSummary {
  added: number;
  removed: number;
  modified: number;
  unchanged: number;
}

export interface DiffResult {
  nodes: DiffNode[];
  summary: DiffSummary;
}

export type ParseStatus = 'valid' | 'single-quote-converted' | 'invalid' | 'empty';

export interface ParseResult {
  status: ParseStatus;
  value: unknown | null;
  error?: string;
  converted?: boolean;
}
