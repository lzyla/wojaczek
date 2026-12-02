export async function readTextStream(response: Response, update: (value: string) => void) {
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || 'Usługa AI jest niedostępna.');
  }
  const reader = response.body?.getReader();
  if (!reader) throw new Error('Brak odpowiedzi z modelu.');
  const decoder = new TextDecoder();
  let buffer = '',
    text = '',
    finished = false;
  function consume(line: string) {
    if (!line.startsWith('data:')) return;
    const data = line.slice(5).trim();
    if (data === '[DONE]') {
      finished = true;
      return;
    }
    if (!data) return;
    const event = JSON.parse(data);
    if (event.error) throw new Error('Model przerwał odpowiedź. Spróbuj ponownie.');
    const delta = event.choices?.[0]?.delta?.content;
    if (typeof delta === 'string' && delta) {
      text += delta;
      update(text);
    }
  }
  try {
    while (!finished) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      const lines = buffer.split('\n');
      buffer = lines.pop()!;
      for (const line of lines) consume(line);
      if (done) {
        consume(buffer);
        break;
      }
    }
    if (!text.trim() || !finished) throw new Error('Model nie ukończył odpowiedzi. Spróbuj ponownie.');
    return text;
  } finally {
    await reader.cancel().catch(() => {});
  }
}
