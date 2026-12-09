import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { speakMalayText, stopSpeech } from '../game/audio';

interface SpeakButtonProps {
  text: string;
  muted?: boolean;
  label?: string;
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({
  text,
  muted = false,
  label = 'Dengar',
}) => {
  const [speaking, setSpeaking] = useState(false);

  const handleToggle = () => {
    if (speaking) {
      stopSpeech();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    const started = speakMalayText(text, muted, () => setSpeaking(false));
    if (!started) {
      window.setTimeout(() => setSpeaking(false), 600);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={speaking ? 'Berhenti membaca' : label}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        speaking
          ? 'bg-amber-500 border-amber-600 text-stone-950'
          : 'bg-white border-stone-300 hover:bg-amber-50 text-stone-800'
      }`}
    >
      <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{speaking ? 'Membaca...' : label}</span>
    </button>
  );
};
