import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  getSpeechVoiceSummary,
  isSpeechSynthesisSupported,
  speakInstruction,
  stopSpeech,
} from '../../utils/tts';
import { Button } from './Button';

export interface ReadAloudButtonProps {
  text: string;
  enabled?: boolean;
  rate?: number;
  label?: string;
}

export const ReadAloudButton: React.FC<ReadAloudButtonProps> = ({
  text,
  enabled = true,
  rate = 1.0,
  label = 'Read Aloud',
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [fallbackMessage, setFallbackMessage] = useState<string | null>(null);

  useEffect(() => {
    setIsSpeaking(false);
    return () => {
      stopSpeech();
    };
  }, [text]);

  if (!enabled) {
    return null;
  }

  const handleToggle = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }

    if (!isSpeechSynthesisSupported()) {
      setFallbackMessage('Browser speech is unavailable on this device; text remains on screen.');
      return;
    }

    const summary = getSpeechVoiceSummary();
    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    if (isOffline && summary.networkOnly) {
      setFallbackMessage(
        'Only online voices are installed on this browser. Instructions remain shown on screen.'
      );
      return;
    }

    setFallbackMessage(null);
    setIsSpeaking(true);

    const res = speakInstruction(text, {
      rate,
      onEnd: () => setIsSpeaking(false),
      onError: () => {
        setIsSpeaking(false);
        setFallbackMessage('Audio playback was blocked; instructions remain visible in text.');
      },
    });

    if (!res.supported) {
      setIsSpeaking(false);
      setFallbackMessage(res.reason ?? 'Browser speech is unavailable.');
    }
  };

  return (
    <div className="inline-flex flex-col items-start gap-1.5">
      <Button
        variant="secondary"
        size="sm"
        onClick={handleToggle}
        aria-pressed={isSpeaking}
      >
        {isSpeaking ? (
          <>
            <VolumeX className="h-4 w-4" aria-hidden="true" />
            <span>Stop Audio</span>
          </>
        ) : (
          <>
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            <span>{label}</span>
          </>
        )}
      </Button>
      {fallbackMessage ? (
        <p role="status" className="text-xs text-[var(--text-muted)]">
          {fallbackMessage}
        </p>
      ) : null}
    </div>
  );
};
