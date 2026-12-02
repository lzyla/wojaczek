import { expect, test } from '@playwright/test';
import { handle } from '../api/chat';
import { readTextStream } from '../src/lib/readTextStream';

test('paid and missing model prices block the upstream completion', async () => {
  const key = process.env.AI_GATEWAY_API_KEY;
  const originalFetch = globalThis.fetch;
  process.env.AI_GATEWAY_API_KEY = 'test-only';
  try {
    for (const pricing of [{ input: '0', output: '0.001' }, { input: '0' }]) {
      const paths: string[] = [];
      globalThis.fetch = async url => {
        paths.push(new URL(String(url)).pathname);
        return Response.json({ data: [{ id: 'nvidia/nemotron-3.5-lightning-free', pricing }] });
      };
      const response = await handle(new Request('https://example.test/api/chat', {
        method: 'POST', body: JSON.stringify({ messages: [{ role: 'user', content: 'Pytanie' }] }),
      }));
      expect(response.status).toBe(503);
      expect(paths).toEqual(['/v1/models']);
    }
  } finally {
    globalThis.fetch = originalFetch;
    if (key === undefined) delete process.env.AI_GATEWAY_API_KEY;
    else process.env.AI_GATEWAY_API_KEY = key;
  }
});

test('stream reader handles byte splits and detects interrupted replies', async () => {
  const message = 'data: {"choices":[{"delta":{"content":"Śląsk"}}]}\r\n\r\n';
  const bytes = new TextEncoder().encode(message + 'data: [DONE]\n\n');
  const stream = new ReadableStream({
    start(controller) {
      for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
      controller.close();
    },
  });
  const updates: string[] = [];
  expect(await readTextStream(new Response(stream), value => updates.push(value))).toBe('Śląsk');
  expect(updates).toEqual(['Śląsk']);
  await expect(readTextStream(new Response(message), () => {})).rejects.toThrow('nie ukończył');
});
