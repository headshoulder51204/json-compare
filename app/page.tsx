'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { JsonEditor } from '@/components/JsonEditor';
import { DiffViewer } from '@/components/DiffViewer';
import { SummaryPanel } from '@/components/SummaryPanel';
import { ShareButton } from '@/components/ShareButton';
import { ThemeToggle } from '@/components/ThemeToggle';
import { IntroSplash } from '@/components/IntroSplash';
import { ParticleBackground } from '@/components/ParticleBackground';
import { parseJson } from '@/lib/jsonParser';
import { deepDiff } from '@/lib/deepDiff';
import { parseShareUrl } from '@/lib/urlCodec';
import { DiffResult } from '@/types/diff';

const EMPTY_DIFF: DiffResult = { nodes: [], summary: { added: 0, removed: 0, modified: 0, unchanged: 0 } };

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const } },
};

export default function HomePage() {
  const [leftJson,   setLeftJson]   = useState('');
  const [rightJson,  setRightJson]  = useState('');
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    const shared = parseShareUrl();
    if (shared) { setLeftJson(shared.left); setRightJson(shared.right); }
  }, []);

  const leftParsed  = useMemo(() => parseJson(leftJson),  [leftJson]);
  const rightParsed = useMemo(() => parseJson(rightJson), [rightJson]);
  const diffResult  = useMemo(() => {
    if (leftParsed.value === null || rightParsed.value === null) return EMPTY_DIFF;
    return deepDiff(leftParsed.value, rightParsed.value);
  }, [leftParsed.value, rightParsed.value]);

  const showDiff = leftParsed.status !== 'empty' && leftParsed.status !== 'invalid' && rightParsed.status !== 'empty' && rightParsed.status !== 'invalid';
  const hasError = leftParsed.status === 'invalid' || rightParsed.status === 'invalid';

  return (
    <>
      <IntroSplash onDone={() => setSplashDone(true)} />
      <ParticleBackground />
      <motion.div className="flex flex-col h-screen overflow-hidden bg-skin relative z-10" variants={containerVariants} initial="hidden" animate={splashDone ? 'show' : 'hidden'}>
        <motion.header variants={itemVariants} className="bg-skin-header border-b-2 border-skin flex items-center justify-between px-6 py-3 flex-shrink-0">
          <div className="flex items-center gap-3">
            <motion.span className="font-display text-3xl font-bold text-accent leading-none select-none" whileHover={{ rotate: [0,-12,12,-6,6,0], transition:{ duration:0.5 } }}>{'{ }'}</motion.span>
            <h1 className="font-display text-3xl font-bold text-skin leading-none tracking-wide">JSON Comparator</h1>
          </div>
          <div className="flex items-center gap-2">
            <ShareButton leftJson={leftJson} rightJson={rightJson} />
            <ThemeToggle />
          </div>
        </motion.header>

        <div className="flex flex-col flex-1 min-h-0">
          <motion.div variants={itemVariants} className="flex divide-x-2 divide-skin" style={{ height: '52%' }}>
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden editor-glow">
              <JsonEditor label="JSON A" value={leftJson}  onChange={setLeftJson}  parseResult={leftParsed}  />
            </div>
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden editor-glow">
              <JsonEditor label="JSON B" value={rightJson} onChange={setRightJson} parseResult={rightParsed} />
            </div>
          </motion.div>

          <AnimatePresence>
            {showDiff && (
              <motion.div key="summary" initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:'auto' }} exit={{ opacity:0, height:0 }} transition={{ duration:0.3 }} className="flex-shrink-0 border-t-2 border-skin overflow-hidden">
                <SummaryPanel summary={diffResult.summary} />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex-1 min-h-0 overflow-auto border-t-2 border-skin">
            <AnimatePresence mode="wait">
              {showDiff ? (
                <motion.div key="diff" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} transition={{ duration:0.25 }} className="h-full">
                  <DiffViewer nodes={diffResult.nodes} />
                </motion.div>
              ) : (
                <motion.div key="empty" initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-10 }} transition={{ duration:0.3 }} className="flex flex-col items-center justify-center h-full gap-4">
                  <motion.div className="font-display text-8xl font-bold text-skin-muted select-none" animate={hasError ? {} : { y:[0,-8,0] }} transition={{ duration:3, repeat:Infinity, ease:'easeInOut' }}>
                    {hasError ? '⚠' : '{ }'}
                  </motion.div>
                  <p className="font-display text-2xl font-bold text-skin-muted">
                    {hasError ? 'Fix the JSON errors above' : 'Paste JSON in both editors ↑'}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </>
  );
}
