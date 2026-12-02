export interface TtsResult {
  supported: boolean;
  reason?: string;
}

export interface SpeechVoiceSummary {
  supported: boolean;
  totalVoices: number;
  localVoicesCount: number;
  hasLocalVoice: boolean;
  networkOnly: boolean;
}

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function getSpeechVoiceSummary(): SpeechVoiceSummary {
  if (!isSpeechSynthesisSupported()) {
    return {
      supported: false,
      totalVoices: 0,
      localVoicesCount: 0,
      hasLocalVoice: false,
      networkOnly: false,
    };
  }
  try {
    const voices =
      typeof window.speechSynthesis.getVoices === 'function'
        ? window.speechSynthesis.getVoices()
        : [];
    const localCount = voices.filter((v) => v.localService).length;
    return {
      supported: true,
      totalVoices: voices.length,
      localVoicesCount: localCount,
      hasLocalVoice: localCount > 0,
      networkOnly: voices.length > 0 && localCount === 0,
    };
  } catch {
    return {
      supported: true,
      totalVoices: 0,
      localVoicesCount: 0,
      hasLocalVoice: false,
      networkOnly: false,
    };
  }
}

function selectPreferredVoice(langPrefix = 'en'): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported() || typeof window.speechSynthesis.getVoices !== 'function') {
    return null;
  }
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;
    const lowerPrefix = langPrefix.toLowerCase();
    const localMatch =
      voices.find((v) => v.localService && v.lang.toLowerCase().startsWith(lowerPrefix)) ??
      voices.find((v) => v.localService);
    if (localMatch) return localMatch;
    return (
      voices.find((v) => v.lang.toLowerCase().startsWith(lowerPrefix) && v.default) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(lowerPrefix)) ??
      null
    );
  } catch {
    return null;
  }
}

export function stopSpeech(): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech synthesis cancellation errors in sandboxed frames
  }
}

export function speakInstruction(
  text: string,
  options?: {
    rate?: number;
    volume?: number;
    onEnd?: () => void;
    onError?: () => void;
  }
): TtsResult {
  if (!isSpeechSynthesisSupported()) {
    return {
      supported: false,
      reason: 'Browser text-to-speech is not available on this device.',
    };
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    const preferredVoice = selectPreferredVoice('en');
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    utterance.rate = Math.max(0.6, Math.min(1.5, options?.rate ?? 1.0));
    utterance.volume = Math.max(0, Math.min(1, options?.volume ?? 1.0));
    utterance.pitch = 1.0;

    if (options?.onEnd) {
      utterance.onend = options.onEnd;
    }
    if (options?.onError) {
      utterance.onerror = options.onError;
    }

    window.speechSynthesis.speak(utterance);
    return { supported: true };
  } catch {
    return {
      supported: false,
      reason: 'Browser speech playback is currently blocked. Instructions remain shown on screen.',
    };
  }
}
