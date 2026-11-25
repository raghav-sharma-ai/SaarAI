import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCw } from 'lucide-react';
import { Flashcard } from '../types';

interface FlashcardDeckProps {
  flashcards: Flashcard[];
}

export const FlashcardDeck: React.FC<FlashcardDeckProps> = ({ flashcards }) => {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === ' ') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight' && index < flashcards.length - 1) {
        setIndex((i) => i + 1);
        setFlipped(false);
      } else if (e.key === 'ArrowLeft' && index > 0) {
        setIndex((i) => i - 1);
        setFlipped(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [index, flashcards.length]);

  if (!flashcards.length) {
    return (
      <p className="text-sm py-8 text-center" style={{ color: 'var(--text-muted)' }}>
        No flashcards generated for this lecture yet.
      </p>
    );
  }

  const card = flashcards[index];

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => setFlipped(!flipped)}
        aria-label={`Flashcard ${index + 1} of ${flashcards.length}. Showing ${
          flipped ? 'answer' : 'question'
        }. Press Enter or Space to flip.`}
        className="w-full min-h-[260px] p-8 rounded-2xl border-2 text-left flex flex-col justify-between transition-all cursor-pointer shadow-sm"
        style={{
          backgroundColor: flipped ? 'var(--accent-soft)' : 'var(--surface)',
          borderColor: flipped ? 'var(--accent)' : 'var(--border)',
        }}
      >
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
          <span style={{ color: 'var(--text-muted)' }}>
            Card {index + 1} of {flashcards.length}
          </span>
          <span style={{ color: flipped ? 'var(--success)' : 'var(--accent)' }}>
            {flipped ? 'Answer (Back)' : 'Question (Front)'}
          </span>
        </div>

        <p
          className="text-xl sm:text-2xl font-semibold text-center my-8 leading-relaxed"
          style={{ color: 'var(--text-primary)' }}
        >
          {flipped ? card.back : card.front}
        </p>

        <div
          className="flex items-center justify-center gap-2 text-xs font-medium"
          style={{ color: 'var(--text-muted)' }}
        >
          <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
          Click card or press Space to flip
        </div>
      </button>

      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => {
            setIndex((i) => Math.max(0, i - 1));
            setFlipped(false);
          }}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border font-semibold touch-target disabled:opacity-40 cursor-pointer"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--surface)',
            color: 'var(--text-primary)',
          }}
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          Previous
        </button>
        <button
          type="button"
          disabled={index === flashcards.length - 1}
          onClick={() => {
            setIndex((i) => Math.min(flashcards.length - 1, i + 1));
            setFlipped(false);
          }}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold touch-target disabled:opacity-40 cursor-pointer"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-fg)',
          }}
        >
          Next
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
