import { DiffNode, DiffResult, DiffSummary } from '@/types/diff';

function isObject(val: unknown): val is Record<string, unknown> {
  return val !== null && typeof val === 'object' && !Array.isArray(val);
}

function isArray(val: unknown): val is unknown[] {
  return Array.isArray(val);
}

function buildPath(parentPath: string, key: string): string {
  if (!parentPath) return key;
  return `${parentPath}.${key}`;
}

function diffValues(key: string, path: string, left: unknown, right: unknown, summary: DiffSummary): DiffNode {
  const leftIsObj = isObject(left);
  const rightIsObj = isObject(right);
  const leftIsArr = isArray(left);
  const rightIsArr = isArray(right);

  if ((leftIsObj && rightIsObj) || (leftIsArr && rightIsArr)) {
    const children = diffRecursive(
      left as Record<string, unknown> | unknown[],
      right as Record<string, unknown> | unknown[],
      path, summary
    );
    const hasChanges = children.some((c) => c.status !== 'unchanged');
    const status = hasChanges ? 'modified' : 'unchanged';
    if (status === 'modified') summary.modified++;
    else summary.unchanged++;
    return { key, path, status, leftValue: left, rightValue: right, children, isObject: leftIsObj || rightIsObj, isArray: leftIsArr || rightIsArr };
  }

  if (JSON.stringify(left) === JSON.stringify(right)) {
    summary.unchanged++;
    return { key, path, status: 'unchanged', leftValue: left, rightValue: right, isObject: false, isArray: false };
  }

  summary.modified++;
  return { key, path, status: 'modified', leftValue: left, rightValue: right, isObject: false, isArray: false };
}

function diffRecursive(left: Record<string, unknown> | unknown[], right: Record<string, unknown> | unknown[], parentPath: string, summary: DiffSummary): DiffNode[] {
  const nodes: DiffNode[] = [];

  if (isArray(left) && isArray(right)) {
    const maxLen = Math.max(left.length, right.length);
    for (let i = 0; i < maxLen; i++) {
      const key = String(i);
      const path = buildPath(parentPath, key);
      if (i >= left.length) {
        summary.added++;
        nodes.push({ key, path, status: 'added', leftValue: undefined, rightValue: right[i], isObject: isObject(right[i]), isArray: isArray(right[i]) });
      } else if (i >= right.length) {
        summary.removed++;
        nodes.push({ key, path, status: 'removed', leftValue: left[i], rightValue: undefined, isObject: isObject(left[i]), isArray: isArray(left[i]) });
      } else {
        nodes.push(diffValues(key, path, left[i], right[i], summary));
      }
    }
    return nodes;
  }

  const leftObj = left as Record<string, unknown>;
  const rightObj = right as Record<string, unknown>;
  const allKeys = Array.from(new Set([...Object.keys(leftObj), ...Object.keys(rightObj)]));

  for (const key of allKeys) {
    const path = buildPath(parentPath, key);
    const inLeft = Object.prototype.hasOwnProperty.call(leftObj, key);
    const inRight = Object.prototype.hasOwnProperty.call(rightObj, key);
    if (inLeft && !inRight) {
      summary.removed++;
      nodes.push({ key, path, status: 'removed', leftValue: leftObj[key], rightValue: undefined, isObject: isObject(leftObj[key]), isArray: isArray(leftObj[key]) });
    } else if (!inLeft && inRight) {
      summary.added++;
      nodes.push({ key, path, status: 'added', leftValue: undefined, rightValue: rightObj[key], isObject: isObject(rightObj[key]), isArray: isArray(rightObj[key]) });
    } else {
      nodes.push(diffValues(key, path, leftObj[key], rightObj[key], summary));
    }
  }
  return nodes;
}

export function deepDiff(left: unknown, right: unknown): DiffResult {
  const summary: DiffSummary = { added: 0, removed: 0, modified: 0, unchanged: 0 };
  if (!isObject(left) && !isArray(left)) return { nodes: [], summary };
  if (!isObject(right) && !isArray(right)) return { nodes: [], summary };
  const nodes = diffRecursive(
    left as Record<string, unknown> | unknown[],
    right as Record<string, unknown> | unknown[],
    '', summary
  );
  return { nodes, summary };
}
