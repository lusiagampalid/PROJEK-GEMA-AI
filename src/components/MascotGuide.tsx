import React from 'react';
import { SpeakButton } from './SpeakButton';

interface MascotGuideProps {
  character?: 'pakcik' | 'kakak';
  speakerName: string;
  message: string;
  muted?: boolean;
}

export const MascotGuide: React.FC<MascotGuideProps> = ({
  character = 'pakcik',
  speakerName,
  message,
  muted = false,
}) => {
  return (
    <div className="rounded-2xl bg-[#FFF9EA] border border-amber-300 p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
      {/* Custom SVG Kampung Mascot Avatar */}
      <div className="shrink-0 flex items-center gap-3">
        {character === 'pakcik' ? (
          <svg
            viewBox="0 0 80 80"
            className="w-16 h-16 rounded-2xl bg-amber-100 border border-amber-300"
            role="img"
            aria-label={speakerName}
          >
            {/* Face & neck */}
            <circle cx="40" cy="44" r="18" fill="#D99B66" />
            {/* Friendly eyes & smile */}
            <circle cx="34" cy="42" r="2.3" fill="#1C1917" />
            <circle cx="46" cy="42" r="2.3" fill="#1C1917" />
            <path d="M 33 50 Q 40 56 47 50" fill="none" stroke="#1C1917" strokeWidth="2.4" strokeLinecap="round" />
            {/* Shirt */}
            <path d="M 18 76 Q 22 60 40 60 Q 58 60 62 76 Z" fill="#15803D" />
            {/* Sabah Woven Sun Hat (Sirung / Topi Jerami) */}
            <ellipse cx="40" cy="27" rx="30" ry="7" fill="#D97706" stroke="#92400E" strokeWidth="2" />
            <path d="M 24 26 Q 40 8 56 26 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 80 80"
            className="w-16 h-16 rounded-2xl bg-emerald-100 border border-emerald-300"
            role="img"
            aria-label={speakerName}
          >
            {/* Headscarf outer */}
            <path d="M 18 68 Q 16 20 40 16 Q 64 20 62 68 Z" fill="#0F766E" />
            {/* Face */}
            <circle cx="40" cy="42" r="16" fill="#E4AA79" />
            {/* Glasses & smile */}
            <circle cx="34" cy="40" r="4" fill="none" stroke="#1C1917" strokeWidth="1.8" />
            <circle cx="46" cy="40" r="4" fill="none" stroke="#1C1917" strokeWidth="1.8" />
            <line x1="38" y1="40" x2="42" y2="40" stroke="#1C1917" strokeWidth="1.8" />
            <circle cx="34" cy="40" r="1.5" fill="#1C1917" />
            <circle cx="46" cy="40" r="1.5" fill="#1C1917" />
            <path d="M 34 49 Q 40 54 46 49" fill="none" stroke="#1C1917" strokeWidth="2.2" strokeLinecap="round" />
            {/* Collar */}
            <path d="M 20 76 Q 26 60 40 60 Q 54 60 60 76 Z" fill="#14B8A6" />
          </svg>
        )}
      </div>

      {/* Speech Bubble Copy + Speak Button */}
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-extrabold text-amber-900">{speakerName} berkata:</span>
          <SpeakButton text={message} muted={muted} label="Dengar Arahan" />
        </div>
        <p className="text-base sm:text-lg font-semibold text-stone-800 leading-relaxed">
          {message}
        </p>
      </div>
    </div>
  );
};
