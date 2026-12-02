import { readTextStream } from './readTextStream';
import { TOPIC_PROMPTS, type TopicKey } from './poetryPrompt';
import { gatherPoemContext, formatContextForPrompt } from './poemContext';

export async function generatePoem(
  topic: TopicKey,
  onChunk: (text: string) => void,
  onComplete: (fullText: string) => void,
  onError: (error: string) => void
): Promise<void> {
  try {
    // Gather live context (weather, location, time, philosophy motif)
    let contextBlock = '';
    try {
      const ctx = await gatherPoemContext();
      contextBlock = formatContextForPrompt(ctx);
    } catch {
      // Context is optional — generate without it
    }

    // Build the full user prompt: topic + live context
    const topicPrompt = TOPIC_PROMPTS[topic];
    const fullPrompt = contextBlock
      ? `${topicPrompt}\n\n${contextBlock}`
      : topicPrompt;

    const response = await fetch('/api/generate-poem', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: fullPrompt }),
    });

    const fullText=await readTextStream(response,onChunk);
    onComplete(fullText);
  } catch (error) {
    onError(error instanceof Error ? error.message : 'Błąd połączenia — spróbuj ponownie');
  }
}
