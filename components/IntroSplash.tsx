'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface IntroSplashProps {
  onDone: () => void;
}

const CODE_SNIPPETS = [
  '{ "name": "Alice", "age": 30 }',
  '"status": "comparing..."',
  '"diff": { "added": 2 }',
  '[ true, false, null ]',
  '"version": "2.0.0"',
];

export function IntroSplash({ onDone }: IntroSplashProps) {
  const [phase, setPhase] = useState<'enter' | 'typing' | 'hold' | 'exit'>('enter');
  const [typed, setTyped] = useState('');
  const [charBounceIdx, setCharBounceIdx] = useState(-1);
  const fullText = '{ "tool": "JSON Comparator" }';
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timerRef.current = setTimeout(() => setPhase('typing'), 600);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  useEffect(() => {
    if (phase !== 'typing') return;
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setTyped(fullText.slice(0, i));
      setCharBounceIdx(i - 1);
      if (i >= fullText.length) {
        clearInterval(interval);
        setPhase('hold');
        timerRef.current = setTimeout(() => setPhase('exit'), 900);
      }
    }, 40);
    return () => clearInterval(interval);
  }, [phase]);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {phase !== 'exit' && (
        <motion.div
          key="splash"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-skin overflow-hidden"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        >
          {CODE_SNIPPETS.map((snippet, i) => (
            <motion.div
              key={i}
              className="absolute font-mono text-xs text-skin-muted pointer-events-none select-none"
              style={{
                top: `${12 + i * 18}%`,
                left: i % 2 === 0 ? '4%' : 'auto',
                right: i % 2 !== 0 ? '4%' : 'auto',
              }}
              initial={{ opacity: 0, x: i % 2 === 0 ? -24 : 24 }}
              animate={{ opacity: 0.15, x: 0 }}
              transition={{ delay: 0.25 + i * 0.1, duration: 0.7 }}
            >
              {snippet}
            </motion.div>
          ))}

          <motion.div
            className="absolute inset-x-0 h-px pointer-events-none"
            style={{ background: 'linear-gradient(to right, transparent, var(--accent), transparent)', opacity: 0.35 }}
            initial={{ top: '-2px' }}
            animate={{ top: '102vh' }}
            transition={{ duration: 2.2, delay: 0.15, ease: 'linear' }}
          />

          <motion.div
            initial={{ scale: 0.55, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
            className="flex flex-col items-center gap-8"
          >
            <motion.span
              className="font-display text-8xl font-bold text-accent leading-none select-none"
              animate={phase === 'typing' || phase === 'hold' ? { rotate: [0, -7, 7, -3, 3, 0] } : {}}
              transition={{ duration: 0.7, ease: 'easeInOut' }}
            >
              {'{ }'}
            </motion.span>

            <h1 className="font-display text-5xl font-bold text-skin tracking-wide">
              JSON Comparator
            </h1>

            <motion.div
              className="font-mono text-sm text-skin-muted bg-skin-panel border-2 border-skin rounded-xl px-5 py-2.5 min-w-[28rem] h-10 flex items-center"
              style={{ boxShadow: '4px 4px 0 var(--border)' }}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.4 }}
            >
              <span className="text-accent mr-2">›</span>
              <span>
                {typed.split('').map((char, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ y: 0 }}
                    animate={charBounceIdx === idx ? { y: [-5, 0] } : { y: 0 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    style={{ display: 'inline-block' }}
                  >
                    {char === ' ' ? '\u00A0' : char}
                  </motion.span>
                ))}
              </span>
              <motion.span
                animate={{ opacity: [1, 0, 1] }}
                transition={{ repeat: Infinity, duration: 0.8 }}
                className="ml-0.5 inline-block w-0.5 h-4 bg-accent"
              />
            </motion.div>

            {phase === 'hold' && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-2"
              >
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-accent"
                    animate={{ scale: [1, 1.6, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 0.8, delay: i * 0.18, repeat: Infinity }}
                  />
                ))}
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
