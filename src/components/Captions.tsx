import React from 'react';
import { COPY, Lang } from '../i18n';

export interface WordItem { text: string; start: number; end: number; }
export interface PhraseItem { start: number; end: number; text: string; words: WordItem[]; }

const cleanTok = (s: string) => s.toLowerCase().replace(/[^a-z0-9áéíóúüñ%]+/gi, '');

export const CaptionsBand: React.FC<{ time: number; phrases: PhraseItem[]; lang: Lang }> = ({ time, phrases, lang }) => {
  let active: PhraseItem | null = null;
  for (let i = 0; i < phrases.length; i++) {
    const p = phrases[i];
    const next = phrases[i + 1];
    const holdEnd = next && next.start - p.end < 0.55 ? next.start - 0.04 : p.end + 0.16;
    if (time >= p.start - 0.04 && time <= holdEnd) {
      active = p;
      break;
    }
  }
  if (!active || !active.words.length) return null;
  const keySet = new Set(COPY[lang].keyWords);

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 410, background: 'linear-gradient(180deg, rgba(14,11,11,0.94) 0%, rgba(14,11,11,0.74) 65%, rgba(14,11,11,0) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '56px 72px 80px', pointerEvents: 'none', zIndex: 20 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '10px 16px', maxWidth: 920 }}>
        {active.words.map((w, idx) => {
          const isCurrent = time >= w.start - 0.03 && time <= w.end + 0.08;
          const isPast = time > w.end + 0.08;
          const isKey = keySet.has(cleanTok(w.text));
          return (
            <span
              key={idx}
              style={{
                fontSize: 52,
                fontWeight: isCurrent ? 900 : 700,
                lineHeight: 1.15,
                color: isCurrent ? (isKey ? '#7dd3fc' : '#ffffff') : isPast ? 'rgba(248,244,236,0.88)' : 'rgba(218,212,202,0.46)',
                padding: isCurrent && isKey ? '4px 14px' : '4px 2px',
                borderRadius: 10,
                background: isCurrent && isKey ? 'rgba(56, 189, 248, 0.18)' : 'transparent',
                border: isCurrent && isKey ? '2.5px solid rgba(125, 211, 252, 0.92)' : '2.5px solid transparent',
                transform: isCurrent ? 'scale(1.05)' : 'scale(1)',
                textShadow: '0 4px 16px rgba(0,0,0,0.8)',
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
