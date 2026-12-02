import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, RotateCcw } from 'lucide-react';
import {
  getSpeechVoiceSummary,
  isSpeechSynthesisSupported,
  speakInstruction,
  stopSpeech,
} from '../../../../utils/tts';
import { Button } from '../../../ui/Button';

export interface SupportiveAudioControlProps {
  text: string;
  defaultRate: number;
  label?: string;
  visualFallbackText?: string;
  onPlaybackChange?: (info: { usedTts: boolean; isVisualFallback: boolean }) => void;
}

export const SupportiveAudioControl: React.FC<SupportiveAudioControlProps> = ({
  text,
  defaultRate,
  label = 'Play Spoken Audio',
  visualFallbackText,
  onPlaybackChange,
}) => {
  const [rate, setRate] = useState<number>(defaultRate || 1.0);
  const [volume, setVolume] = useState<number>(1.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [runtimeFailure, setRuntimeFailure] = useState<string | null>(null);

  useEffect(() => {
    setIsPlaying(false);
    return () => {
      stopSpeech();
    };
  }, [text]);

  const voiceSummary = getSpeechVoiceSummary();
  const ttsAvailable = isSpeechSynthesisSupported() && !runtimeFailure;

  const handlePlay = () => {
    if (!ttsAvailable) {
      onPlaybackChange?.({ usedTts: false, isVisualFallback: true });
      return;
    }
    setIsPlaying(true);
    const res = speakInstruction(text, {
      rate,
      volume,
      onEnd: () => setIsPlaying(false),
      onError: () => {
        setIsPlaying(false);
        setRuntimeFailure(
          'Browser speech voice is unavailable offline right now. Visual text cues are active below.'
        );
        onPlaybackChange?.({ usedTts: false, isVisualFallback: true });
      },
    });
    if (!res.supported) {
      setIsPlaying(false);
      setRuntimeFailure(res.reason ?? 'Speech synthesis unavailable on this device.');
      onPlaybackChange?.({ usedTts: false, isVisualFallback: true });
    } else {
      onPlaybackChange?.({ usedTts: true, isVisualFallback: false });
    }
  };

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handlePlay}
            aria-label={isPlaying ? 'Replay spoken audio' : label}
          >
            {isPlaying ? (
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            ) : ttsAvailable ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{isPlaying ? 'Replay Audio' : label}</span>
          </Button>
          {isPlaying ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                stopSpeech();
                setIsPlaying(false);
              }}
            >
              Stop
            </Button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
          <label className="inline-flex items-center gap-1.5">
            <span>Speed:</span>
            <select
              aria-label="Speech playback speed"
              value={String(rate)}
              onChange={(e) => setRate(Number(e.target.value))}
              className="min-h-[36px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-primary)]"
            >
              <option value="0.75">0.75x</option>
              <option value="0.9">0.9x</option>
              <option value="1">1.0x</option>
              <option value="1.15">1.15x</option>
            </select>
          </label>
          <label className="inline-flex items-center gap-1.5">
            <span>Volume:</span>
            <input
              aria-label="Speech volume"
              type="range"
              min="0.2"
              max="1"
              step="0.2"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-20 accent-[var(--accent-primary)]"
            />
          </label>
        </div>
      </div>

      {!ttsAvailable ? (
        <div
          role="note"
          className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-2.5 text-xs text-[var(--text-primary)] space-y-1"
        >
          <p className="font-semibold">
            Visual-Text Sound Mode Active (Browser Speech Output Unavailable)
          </p>
          <p className="text-[var(--text-secondary)]">
            {runtimeFailure ??
              'This browser or offline environment does not expose Web Speech synthesis. Visual pattern and syllable cues are shown so this activity remains fully playable.'}
          </p>
          {visualFallbackText ? (
            <p className="font-medium text-[var(--text-primary)]">{visualFallbackText}</p>
          ) : null}
        </div>
      ) : voiceSummary.networkOnly ? (
        <p className="text-[11px] text-[var(--text-muted)]">
          Browser voices on this device may require a network connection. All visual text cues below remain available offline.
        </p>
      ) : (
        <p className="text-[11px] text-[var(--text-muted)]">
          {voiceSummary.hasLocalVoice
            ? `Uses offline-ready local device speech (${voiceSummary.localVoicesCount} local voice${
                voiceSummary.localVoicesCount === 1 ? '' : 's'
              } available).`
            : 'Uses browser-native Web Speech synthesis. Offline availability depends on voices installed on your device.'}
        </p>
      )}
    </div>
  );
};
