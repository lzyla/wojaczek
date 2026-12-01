import { test, expect } from '@playwright/test';
import chat from '../api/chat';
import poem from '../api/generate-poem';

test('paid endpoints reject requests even when a key is configured', async () => {
  const previous = process.env.ANTHROPIC_API_KEY;
  process.env.ANTHROPIC_API_KEY = 'test-only';
  const original = globalThis.fetch;
  let outbound = 0;
  globalThis.fetch = async () => { outbound++; throw new Error('Unexpected upstream call'); };
  try {
    for (const handle of [chat, poem]) {
      const response = await handle(new Request('https://example.test/', { method: 'POST' }));
      expect(response.status).toBe(503);
    }
    expect(outbound).toBe(0);
  } finally {
    globalThis.fetch = original;
    if (previous === undefined) delete process.env.ANTHROPIC_API_KEY;
    else process.env.ANTHROPIC_API_KEY = previous;
  }
});

test('saved trail opens without a network and serves the narration', async ({ context, page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Wejdź na szlak' }).click();
  await page.getByRole('button', { name: /Pobierz trasę offline/ }).click();
  await expect(page.getByRole('button', { name: 'Trasa zapisana offline' })).toBeVisible({ timeout: 60000 });
  await page.waitForFunction(() => navigator.serviceWorker.controller?.scriptURL.endsWith('/offline.js'));
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Ścieżka' }).click();
  await page.getByRole('button', { name: 'Rozpocznij' }).click();
  await page.getByRole('button', { name: 'Otwórz miejsce' }).click();
  await expect(page.getByRole('heading', { name: 'Dom Rodzinny', exact: true })).toBeVisible();
  const audio = page.locator('audio').first();
  await expect(audio).toHaveAttribute('src', '/audio/miejsce-dom.mp3');
  const media = await audio.evaluate(async element => {
    const response = await fetch((element as HTMLAudioElement).src, { headers: { Range: 'bytes=0-127' } });
    return [response.status, (await response.arrayBuffer()).byteLength];
  });
  expect(media).toEqual([206, 128]);
});
