'use client';

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTextAnalysis, formatReadingTime } from '@/hooks/useTextAnalysis';
import type { Dictionary } from '@/lib/i18n/dictionaries';

interface TextAnalyzerProps {
  dict: Dictionary;
}

interface StatCardProps {
  label: string;
  value: string | number;
  index: number;
}

function StatCard({ label, value, index }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 + index * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="glass backdrop-blur-xl rounded-2xl p-4 sm:p-5 flex flex-col gap-1 group hover:bg-surface-hover transition-colors duration-200"
    >
      <span className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground tabular-nums">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={String(value)}
            initial={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
            transition={{ duration: 0.25 }}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="text-xs sm:text-sm text-muted font-medium uppercase tracking-widest">
        {label}
      </span>
    </motion.div>
  );
}

interface SelectionStatProps {
  label: string;
  value: string | number;
}

function SelectionStat({ label, value }: SelectionStatProps) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="text-lg sm:text-xl font-semibold tracking-tight text-foreground tabular-nums">
        {value}
      </span>
      <span className="text-xs text-muted font-medium uppercase tracking-widest">
        {label}
      </span>
    </div>
  );
}

interface CursorPosition {
  line: number;
  column: number;
}

function getCursorPosition(text: string, cursorOffset: number): CursorPosition {
  const before = text.substring(0, cursorOffset);
  const line = (before.match(/\n/g) || []).length + 1;
  const lastNewline = before.lastIndexOf('\n');
  const column = cursorOffset - lastNewline;
  return { line, column };
}

export default function TextAnalyzer({ dict }: TextAnalyzerProps) {
  const [text, setText] = useState('');
  const [selectedText, setSelectedText] = useState('');
  const [cursor, setCursor] = useState<CursorPosition>({ line: 1, column: 1 });
  const [hasFocus, setHasFocus] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const analysis = useTextAnalysis(text);
  const selectionAnalysis = useTextAnalysis(selectedText);

  const handleSelect = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    setCursor(getCursorPosition(text, end));
    if (start !== end) {
      setSelectedText(text.substring(start, end));
    } else {
      setSelectedText('');
    }
  }, [text]);

  const stats = [
    { label: dict.counter.words, value: analysis.words },
    { label: dict.counter.characters, value: analysis.characters },
    { label: dict.counter.charactersNoSpaces, value: analysis.charactersNoSpaces },
    { label: dict.counter.sentences, value: analysis.sentences },
    { label: dict.counter.paragraphs, value: analysis.paragraphs },
    { label: dict.counter.readingTime, value: formatReadingTime(analysis.readingTimeSeconds) },
  ];

  const hasSelection = selectedText.length > 0;

  const selectionStats = [
    { label: dict.counter.words, value: selectionAnalysis.words },
    { label: dict.counter.characters, value: selectionAnalysis.characters },
    { label: dict.counter.sentences, value: selectionAnalysis.sentences },
    { label: dict.counter.readingTime, value: formatReadingTime(selectionAnalysis.readingTimeSeconds) },
  ];

  return (
    <div className="flex flex-col gap-6 sm:gap-8 w-full">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => { setText(e.target.value); setSelectedText(''); }}
            onSelect={handleSelect}
            onFocus={() => setHasFocus(true)}
            onBlur={() => { setSelectedText(''); setHasFocus(false); }}
            placeholder={dict.counter.placeholder}
            aria-label={dict.counter.placeholder}
            className="textarea-glass backdrop-blur-xl w-full min-h-48 sm:min-h-64 rounded-2xl p-5 sm:p-6 pb-10 text-base sm:text-lg leading-relaxed text-foreground placeholder:text-muted/60 resize-y font-[family-name:inherit]"
            dir="auto"
          />
          <AnimatePresence>
            {hasFocus && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="absolute bottom-0 inset-x-0 px-5 sm:px-6 py-2 flex justify-end pointer-events-none"
              >
                <span className="text-xs text-muted/70 tabular-nums font-medium tracking-wide">
                  {dict.counter.line} {cursor.line}, {dict.counter.column} {cursor.column}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <AnimatePresence>
        {hasSelection && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="overflow-hidden"
          >
            <div className="glass backdrop-blur-xl rounded-2xl px-5 py-4 sm:px-6 sm:py-5 flex flex-wrap items-center gap-x-6 gap-y-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-accent">
                {dict.counter.selection}
              </span>
              {selectionStats.map((stat) => (
                <SelectionStat key={stat.label} label={stat.label} value={stat.value} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        {stats.map((stat, i) => (
          <StatCard key={stat.label} label={stat.label} value={stat.value} index={i} />
        ))}
      </div>
    </div>
  );
}
