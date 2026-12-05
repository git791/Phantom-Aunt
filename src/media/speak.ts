export const isSpeechSupported = (): boolean =>
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  typeof SpeechSynthesisUtterance !== 'undefined';

export const stopSpeaking = (): void => {
  if (!isSpeechSupported()) {
    return;
  }
  window.speechSynthesis.cancel();
};

export const speakText = (text: string): void => {
  if (!isSpeechSupported() || text.trim().length === 0) {
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 0.95;
  window.speechSynthesis.speak(utterance);
};
