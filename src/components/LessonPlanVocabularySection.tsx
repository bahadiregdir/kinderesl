'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { LessonVocabularyCard, LessonVocabularyGroup } from '@/lib/lesson-plan-vocabulary';

interface LessonPlanVocabularySectionProps {
  groups: LessonVocabularyGroup[];
}

function stopSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function speakWord(text: string, onDone: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onDone();
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 0.9;
  utterance.onend = onDone;
  utterance.onerror = onDone;
  window.speechSynthesis.speak(utterance);
}

function VocabularyCard({
  card,
  playing,
  onPlay,
}: {
  card: LessonVocabularyCard;
  playing: boolean;
  onPlay: (card: LessonVocabularyCard) => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(card.imageUrl) && !imageFailed;
  const initial = card.speakText.replace(/[^A-Za-z]/g, '').charAt(0).toUpperCase() || '?';

  return (
    <article
      className={`flex flex-col rounded-2xl border-2 bg-white overflow-hidden transition-all ${
        playing
          ? 'border-[#2E6B6B] shadow-md ring-2 ring-[#2E6B6B]/25'
          : 'border-slate-200 shadow-2xs'
      }`}
    >
      <div className="aspect-square bg-[#FAF8F3] flex items-center justify-center p-3">
        {showImage ? (
          <img
            src={card.imageUrl || ''}
            alt={`Illustration of ${card.speakText}`}
            className="max-h-full max-w-full object-contain"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div
            className="flex h-24 w-24 items-center justify-center rounded-full bg-[#F0F7F7] border border-[#d0e3e3]"
            aria-hidden="true"
          >
            <span className="text-4xl font-extrabold text-[#2E6B6B] font-heading">{initial}</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col items-center gap-2.5 px-3 py-3 text-center">
        <p className="text-base font-extrabold text-slate-900 leading-snug break-words font-heading">
          {card.word}
        </p>
        <button
          type="button"
          onClick={() => onPlay(card)}
          aria-pressed={playing}
          aria-label={playing ? `Playing ${card.speakText}` : `Play ${card.speakText}`}
          className={`inline-flex items-center justify-center gap-1.5 min-w-[6.5rem] px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
            playing
              ? 'bg-[#2E6B6B] text-white'
              : 'bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3] hover:bg-[#2E6B6B] hover:text-white hover:border-[#2E6B6B]'
          }`}
        >
          <Volume2 className={`w-3.5 h-3.5 ${playing ? 'animate-pulse' : ''}`} />
          <span>{playing ? 'Playing' : 'Play'}</span>
        </button>
      </div>
    </article>
  );
}

function CardGrid({
  cards,
  playingId,
  onPlay,
}: {
  cards: LessonVocabularyCard[];
  playingId: string | null;
  onPlay: (card: LessonVocabularyCard) => void;
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
      {cards.map((card) => (
        <VocabularyCard
          key={card.id}
          card={card}
          playing={playingId === card.id}
          onPlay={onPlay}
        />
      ))}
    </div>
  );
}

export function LessonPlanVocabularySection({ groups }: LessonPlanVocabularySectionProps) {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playToken = useRef(0);

  const stopMedia = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    stopSpeech();
  };

  useEffect(() => {
    return () => {
      playToken.current += 1;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
      stopSpeech();
    };
  }, []);

  if (groups.length === 0) return null;

  const showGroupHeadings = groups.some((group) => group.id !== 'all');

  const playCard = (card: LessonVocabularyCard) => {
    if (playingId === card.id) {
      playToken.current += 1;
      stopMedia();
      setPlayingId(null);
      return;
    }

    const token = ++playToken.current;
    stopMedia();
    setPlayingId(card.id);

    const finish = () => {
      if (playToken.current === token) setPlayingId(null);
    };

    const speak = () => {
      if (playToken.current !== token) return;
      speakWord(card.speakText, finish);
    };

    if (card.audioUrl) {
      const audio = new Audio(card.audioUrl);
      audioRef.current = audio;
      audio.onended = finish;
      audio.onerror = speak;
      audio.play().catch(speak);
      return;
    }

    speak();
  };

  return (
    <section className="space-y-5" aria-labelledby="lesson-vocabulary-heading">
      <div className="space-y-1">
        <h2
          id="lesson-vocabulary-heading"
          className="text-2xl font-extrabold text-slate-900 font-heading"
        >
          Target Vocabulary
        </h2>
        <p className="text-sm text-slate-600">
          Each word is its own card. Tap Play to hear the pronunciation for the class.
        </p>
      </div>

      {showGroupHeadings
        ? groups.map((group) => (
            <div key={group.id} className="space-y-3">
              <div className="space-y-0.5">
                <h3 className="text-lg font-bold text-slate-900 font-heading">{group.title}</h3>
                <p className="text-sm text-slate-600">{group.description}</p>
              </div>
              <CardGrid cards={group.cards} playingId={playingId} onPlay={playCard} />
            </div>
          ))
        : groups.map((group) => (
            <CardGrid
              key={group.id}
              cards={group.cards}
              playingId={playingId}
              onPlay={playCard}
            />
          ))}
    </section>
  );
}
