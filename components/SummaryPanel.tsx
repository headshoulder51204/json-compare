'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { DiffSummary } from '@/types/diff';

interface SummaryPanelProps { summary: DiffSummary; }

const summaryItems = [
  { key: 'added'     as const, label: 'Added',     color: 'text-green-700 dark:text-green-400', bg: 'bg-green-100 dark:bg-green-900/40',   border: 'border-green-400 dark:border-green-700', glow: 'hover:shadow-[0_0_14px_rgba(74,140,63,0.45)]',   emoji: '🟢' },
  { key: 'removed'   as const, label: 'Removed',   color: 'text-red-700 dark:text-red-400',     bg: 'bg-red-100 dark:bg-red-900/40',       border: 'border-red-400 dark:border-red-700',     glow: 'hover:shadow-[0_0_14px_rgba(200,83,26,0.45)]',   emoji: '🔴' },
  { key: 'modified'  as const, label: 'Modified',  color: 'text-amber-700 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-900/40',   border: 'border-amber-400 dark:border-amber-700', glow: 'hover:shadow-[0_0_14px_rgba(180,140,20,0.45)]',  emoji: '🟡' },
  { key: 'unchanged' as const, label: 'Unchanged', color: 'text-skin-muted',                    bg: 'bg-skin-panel',                       border: 'border-skin',                           glow: '',                                               emoji: '✅' },
];

function AnimatedCount({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  const prev = useRef(0);
  useEffect(() => {
    const start = prev.current; const end = value;
    prev.current = value;
    if (start === end) return;
    const steps = 18; const delta = (end - start) / steps;
    let current = start; let step = 0;
    const id = setInterval(() => {
      step++; current += delta;
      setDisplay(step >= steps ? end : Math.round(current));
      if (step >= steps) clearInterval(id);
    }, 18);
    return () => clearInterval(id);
  }, [value]);
  return <span>{display}</span>;
}

export function SummaryPanel({ summary }: SummaryPanelProps) {
  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-skin-panel flex-wrap">
      {summaryItems.map(({ key, label, color, bg, border, glow, emoji }, i) => (
        <motion.div
          key={key}
          initial={{ opacity: 0, scale: 0.75, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: i * 0.07, duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
          whileHover={{ scale: 1.06 }}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full border-2 transition-shadow duration-200 cursor-default ${bg} ${border} ${glow}`}
        >
          <span className="text-sm">{emoji}</span>
          <span className={`text-sm font-black tabular-nums ${color}`}><AnimatedCount value={summary[key]} /></span>
          <span className="text-xs font-bold text-skin-muted">{label}</span>
        </motion.div>
      ))}
    </div>
  );
}
