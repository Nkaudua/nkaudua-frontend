/* The parts of the browser's speech API used here (TypeScript doesn't ship types for them). */
export interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: (e: { error: string }) => void;
  onend: () => void;
  start: () => void;
  abort: () => void;
}
type SpeechWindow = { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };

export const engine = () => {
  const w = window as unknown as SpeechWindow;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};
export const speechSupported = () => Boolean(engine());
export const OPEN_VOICE = 'nk:voice-open';

export const PROBLEMS: Record<string, string> = {
  'not-allowed': 'The microphone is blocked. Allow it in your browser settings, then try again.',
  'service-not-allowed': 'Voice is not allowed in this browser.',
  'audio-capture': 'No microphone was found.',
  network: 'Voice needs an internet connection.',
};
