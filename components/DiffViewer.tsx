'use client';

import { motion, type Variants } from 'framer-motion';
import { DiffNode, DiffStatus } from '@/types/diff';

const rowVariants: Variants = {
  hidden: { opacity: 0, x: -14 },
  show:   { opacity: 1, x: 0, transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] } },
};
const listVariants: Variants = {
  hidden: {},
  show:   { transition: { staggerChildren: 0.016 } },
};

interface DiffViewerProps { nodes: DiffNode[]; }

const statusStyles: Record<DiffStatus, { rowClass: string; leftCell: string; rightCell: string; badge: string; badgeText: string; keyColor: string; }> = {
  added:     { rowClass: 'diff-added hover:brightness-105 transition-all duration-100',    leftCell: 'opacity-25', rightCell: '', badge: 'bg-green-200 dark:bg-green-900/60 text-green-800 dark:text-green-300 border-2 border-green-400 dark:border-green-700',   badgeText: '+', keyColor: 'text-skin' },
  removed:   { rowClass: 'diff-removed hover:brightness-105 transition-all duration-100',  leftCell: '', rightCell: 'opacity-25', badge: 'bg-red-200 dark:bg-red-900/60 text-red-800 dark:text-red-300 border-2 border-red-400 dark:border-red-700',             badgeText: '−', keyColor: 'text-skin' },
  modified:  { rowClass: 'diff-modified hover:brightness-105 transition-all duration-100', leftCell: '', rightCell: '', badge: 'bg-amber-200 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 border-2 border-amber-400 dark:border-amber-700',           badgeText: '~', keyColor: 'text-skin' },
  unchanged: { rowClass: 'hover:bg-skin-panel transition-all duration-100',                leftCell: '', rightCell: '', badge: 'bg-skin-panel text-skin-muted border-2 border-skin',                                                                               badgeText: '=', keyColor: 'text-skin-muted' },
};

function formatValue(val: unknown): string {
  if (val === undefined) return '—';
  if (val === null) return 'null';
  if (typeof val === 'string') return `"${val}"`;
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

function DiffRow({ node, depth }: { node: DiffNode; depth: number }) {
  const style = statusStyles[node.status];
  const indent = depth * 18;
  const hasChildren = node.children && node.children.length > 0;
  return (
    <>
      <motion.div variants={rowVariants} className={`flex items-stretch border-b border-skin/40 ${style.rowClass}`}>
        <div className="w-9 flex items-center justify-center flex-shrink-0 border-r-2 border-skin">
          <span className={`text-[10px] font-black font-mono w-5 h-5 flex items-center justify-center rounded-full ${style.badge}`}>{style.badgeText}</span>
        </div>
        <div className="flex flex-1 min-w-0 divide-x divide-skin/40">
          <div className={`flex-1 py-1.5 pr-4 min-w-0 ${style.leftCell}`} style={{ paddingLeft: `${indent + 12}px` }}>
            <span className={`text-xs font-mono font-bold ${style.keyColor}`}>{node.key}</span>
            {!hasChildren && node.status !== 'added' && (
              <span className={`ml-2 text-xs font-mono ${node.status === 'removed' ? 'text-red-700 dark:text-red-400' : node.status === 'modified' ? 'text-amber-600 dark:text-amber-400 line-through opacity-60' : 'text-skin-muted'}`}>{formatValue(node.leftValue)}</span>
            )}
            {!hasChildren && node.status === 'added' && <span className="ml-2 text-xs font-mono text-skin-muted opacity-40">—</span>}
          </div>
          <div className={`flex-1 py-1.5 pr-4 min-w-0 ${style.rightCell}`} style={{ paddingLeft: `${indent + 12}px` }}>
            <span className={`text-xs font-mono font-bold ${style.keyColor}`}>{node.key}</span>
            {!hasChildren && node.status !== 'removed' && (
              <span className={`ml-2 text-xs font-mono ${node.status === 'added' ? 'text-green-700 dark:text-green-400 font-bold' : node.status === 'modified' ? 'text-amber-700 dark:text-amber-300 font-bold' : 'text-skin-muted'}`}>{formatValue(node.rightValue)}</span>
            )}
            {!hasChildren && node.status === 'removed' && <span className="ml-2 text-xs font-mono text-skin-muted opacity-40">—</span>}
          </div>
        </div>
      </motion.div>
      {hasChildren && node.children!.map((child) => <DiffRow key={child.path} node={child} depth={depth + 1} />)}
    </>
  );
}

export function DiffViewer({ nodes }: DiffViewerProps) {
  const hasChanges = nodes.some((n) => n.status !== 'unchanged');
  if (nodes.length === 0) return <div className="flex items-center justify-center h-full text-skin-muted text-sm font-mono">—</div>;
  return (
    <div className="flex flex-col">
      <div className="flex divide-x-2 divide-skin border-b-2 border-skin bg-skin-header sticky top-0 z-10">
        <div className="w-9 flex-shrink-0" />
        <div className="flex-1 px-4 py-2"><span className="font-display text-lg font-bold text-skin-muted">JSON A</span></div>
        <div className="flex-1 px-4 py-2"><span className="font-display text-lg font-bold text-skin-muted">JSON B</span></div>
      </div>
      {!hasChanges ? (
        <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }} className="flex items-center justify-center h-20">
          <span className="font-display text-2xl font-bold text-green-700 dark:text-green-400">✓ Identical — no differences found</span>
        </motion.div>
      ) : (
        <motion.div className="font-mono" variants={listVariants} initial="hidden" animate="show">
          {nodes.map((node) => <DiffRow key={node.path || node.key} node={node} depth={0} />)}
        </motion.div>
      )}
    </div>
  );
}
