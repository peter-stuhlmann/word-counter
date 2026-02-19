'use client';

import { useMemo } from 'react';

export interface TextAnalysis {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  readingTimeSeconds: number;
}

const WORDS_PER_MINUTE = 238;

export function useTextAnalysis(text: string): TextAnalysis {
  return useMemo(() => {
    if (!text.trim()) {
      return {
        words: 0,
        characters: 0,
        charactersNoSpaces: 0,
        sentences: 0,
        paragraphs: 0,
        readingTimeSeconds: 0,
      };
    }

    const characters = text.length;
    const charactersNoSpaces = text.replace(/\s/g, '').length;

    const words = text
      .trim()
      .split(/\s+/)
      .filter((word) => word.length > 0).length;

    const sentences = text
      .split(/[.!?]+/)
      .filter((s) => s.trim().length > 0).length;

    const paragraphs = text
      .split(/\n\s*\n/)
      .filter((p) => p.trim().length > 0).length || (text.trim() ? 1 : 0);

    const readingTimeSeconds = Math.ceil((words / WORDS_PER_MINUTE) * 60);

    return {
      words,
      characters,
      charactersNoSpaces,
      sentences,
      paragraphs,
      readingTimeSeconds,
    };
  }, [text]);
}

export function formatReadingTime(seconds: number): string {
  if (seconds === 0) return '0 s';
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (remainingSeconds === 0) return `${minutes} min`;
  return `${minutes} min ${remainingSeconds} s`;
}
