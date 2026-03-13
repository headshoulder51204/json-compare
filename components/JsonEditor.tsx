'use client';

import dynamic from 'next/dynamic';
import { useRef, useCallback } from 'react';
import { useTheme } from 'next-themes';
import { motion, AnimatePresence } from 'framer-motion';
import type { editor } from 'monaco-editor';
import { ParseResult } from '@/types/diff';
import { parseJson } from '@/lib/jsonParser';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

interface JsonEditorProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  parseResult: ParseResult;
}

type DotVariant = 'valid' | 'invalid' | 'empty' | 'converted';

const statusConfig: Record<
  ParseResult['status'],
  { icon: string; text: string; cls: string; dot: DotVariant }
> = {
  valid:                    { icon: '✓', text: 'Valid JSON',               cls: 'text-green-700 dark:text-green-400', dot: 'valid' },
  'single-quote-converted': { icon: '⚡', text: 'Single quotes converted', cls: 'text-amber-700 dark:text-amber-400', dot: 'converted' },
  invalid:                  { icon: '✗', text: '',                        cls: 'text-red-700 dark:text-red-400',     dot: 'invalid' },
  empty:                    { icon: '',  text: '',                        cls: '',                                   dot: 'empty' },
};

const dotClass: Record<DotVariant, string> = {
  valid:     'status-dot status-dot-valid',
  invalid:   'status-dot status-dot-invalid',
  empty:     'status-dot status-dot-empty',
  converted: 'status-dot status-dot-converted',
};

function formatIfValid(raw: string): string {
  const result = parseJson(raw);
  if (result.value !== null) return JSON.stringify(result.value, null, 2);
  return raw;
}

export function JsonEditor({ label, value, onChange, parseResult }: JsonEditorProps) {
  const { resolvedTheme } = useTheme();
  const monacoTheme = resolvedTheme === 'dark' ? 'vs-dark' : 'vs';
  const timerRef   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const editorRef  = useRef<editor.IStandaloneCodeEditor | null>(null);
  const isPasting  = useRef(false);

  const handleMount = useCallback((ed: editor.IStandaloneCodeEditor) => {
    editorRef.current = ed;
    ed.onDidPaste(() => {
      isPasting.current = true;
      const raw = ed.getValue();
      const formatted = formatIfValid(raw);
      if (formatted !== raw) {
        const pos = ed.getPosition();
        ed.setValue(formatted);
        onChange(formatted);
        if (pos) ed.setPosition(pos);
      }
      isPasting.current = false;
    });
  }, [onChange]);

  const handleChange = useCallback((raw: string | undefined) => {
    const v = raw ?? '';
    onChange(v);
    if (isPasting.current) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const formatted = formatIfValid(v);
      if (formatted !== v && editorRef.current) {
        const pos = editorRef.current.getPosition();
        editorRef.current.setValue(formatted);
        onChange(formatted);
        if (pos) editorRef.current.setPosition(pos);
      }
    }, 800);
  }, [onChange]);

  const config = statusConfig[parseResult.status];

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-2.5 border-b-2 border-skin bg-skin-header">
        <div className="flex items-center gap-2.5">
          <span className={dotClass[config.dot]} />
          <span className="font-display text-xl font-bold text-skin">{label}</span>
        </div>
        <AnimatePresence mode="wait">
          {parseResult.status !== 'empty' && (
            <motion.span
              key={parseResult.status}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className={`text-xs font-bold font-mono ${config.cls}`}
            >
              {config.icon} {parseResult.status === 'invalid' ? parseResult.error : config.text}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <div className="flex-1 min-h-0">
        <MonacoEditor
          height="100%"
          language="json"
          theme={monacoTheme}
          value={value}
          onMount={handleMount}
          onChange={handleChange}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            automaticLayout: true,
            tabSize: 2,
            formatOnPaste: false,
            formatOnType: false,
            fontFamily: 'JetBrains Mono, Fira Code, monospace',
            fontLigatures: true,
            renderLineHighlight: 'line',
            padding: { top: 12, bottom: 12 },
          }}
        />
      </div>
    </div>
  );
}
