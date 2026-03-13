'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { buildShareUrl } from '@/lib/urlCodec';

interface ShareButtonProps {
  leftJson: string;
  rightJson: string;
}

export function ShareButton({ leftJson, rightJson }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);
  const handleShare = async () => {
    const url = buildShareUrl(leftJson, rightJson);
    await navigator.clipboard.writeText(url);
    window.history.replaceState(null, '', url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <motion.button
      onClick={handleShare}
      className="btn-bruno text-sm px-3 py-1"
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={copied ? 'copied' : 'share'}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 5 }}
          transition={{ duration: 0.15 }}
          style={{ display: 'inline-block' }}
        >
          {copied ? '✓ Copied!' : '⇗ Share'}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
