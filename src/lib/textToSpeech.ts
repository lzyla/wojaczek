function speakText(text: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!window.speechSynthesis) {
      reject(new Error('Brak syntezy mowy'));
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pl-PL';
    utterance.rate = 0.65;   // Slower - theatrical recitation
    utterance.pitch = 0.75;  // Lower pitch - older, deeper voice
    utterance.volume = 0.9;

    const voices = speechSynthesis.getVoices();
    const polishVoice = voices.find((v) => v.lang.startsWith('pl'));
    if (polishVoice) utterance.voice = polishVoice;

    utterance.onend = () => resolve();
    utterance.onerror = () => reject(new Error('Błąd syntezy'));
    speechSynthesis.speak(utterance);
  });
}

export async function generateAudio(text: string): Promise<{
  type: 'blob' | 'webspeech';
  url?: string;
  speak?: () => Promise<void>;
}> {
  return {
    type: 'webspeech',
    speak: () => speakText(text),
  };
}
