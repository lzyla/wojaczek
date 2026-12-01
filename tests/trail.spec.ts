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
  const photo = page.getByRole('button', { name: /Obejrzyj: Wejście do domu rodzinnego/ }).getByRole('img');
  expect(await photo.evaluate(async image => {
    await (image as HTMLImageElement).decode();
    return (image as HTMLImageElement).naturalWidth;
  })).toBeGreaterThan(0);
  const audio = page.locator('audio').first();
  await expect(audio).toHaveAttribute('src', '/audio/miejsce-dom.mp3');
  const media = await audio.evaluate(async element => {
    const response = await fetch((element as HTMLAudioElement).src, { headers: { Range: 'bytes=0-127' } });
    return [response.status, (await response.arrayBuffer()).byteLength];
  });
  expect(media).toEqual([206, 128]);
  await page.getByRole('button', { name: 'Otwórz menu' }).click();
  await page.getByRole('button', { name: 'Stół archiwisty' }).click();
  await page.getByRole('button', { name: 'Gdzie mieszkali Wojaczkowie?' }).click();
  await page.getByRole('button', { name: /Obejrzyj: Kamienica rodziny/ }).getByRole('img')
    .evaluate(img => (img as HTMLImageElement).decode());
});

test('archive scans can be inspected and the reader returns to the selected collection', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Otwórz menu' }).click();
  await page.getByRole('button', { name: 'Życiorys', exact: true }).click();
  await expect(page.getByRole('button', { name: /Obejrzyj: Edward Wojaczek/ })).toBeVisible();
  await page.getByRole('button', { name: 'Otwórz menu' }).click();
  await page.getByRole('button', { name: 'Wiersze', exact: true }).click();
  await page.getByRole('button', { name: 'Rękopisy i maszynopisy' }).click();
  const opener = page.getByRole('button', { name: 'Obejrzyj: Celnik · rękopis' });
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Celnik · rękopis' });
  await expect(dialog).toBeVisible();
  expect(await dialog.getByRole('img').evaluate(async image => {
    await (image as HTMLImageElement).decode();
    return (image as HTMLImageElement).naturalWidth;
  })).toBeGreaterThan(500);
  await dialog.getByRole('button', { name: 'Powiększ' }).click();
  await expect(dialog.getByRole('button', { name: 'Dopasuj do ekranu' })).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
});

test('archive follows family photographs to the trail and back, and opens typescripts', async ({ page }) => {
  await page.goto('/?widok=archiwum');
  await expect(page.getByRole('heading', { name: 'Stół archiwisty' })).toBeVisible();
  await page.getByRole('button', { name: 'Kogo jeszcze fotografował Rafał?' }).click();
  await expect(page.getByRole('heading', { name: 'Elżbieta pod drzewem' })).toBeVisible();
  await page.getByRole('button', { name: 'Zobacz dom rodziny w Mikołowie' }).click();
  await page.getByRole('button', { name: 'Na trasie: Dom Rodzinny' }).click();
  await expect(page.getByRole('heading', { name: 'Dom Rodzinny', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Zamknij', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Rodzinna kamienica' })).toBeVisible();
  await page.getByRole('button', { name: 'Poprzedni obiekt' }).click();
  await expect(page.getByRole('heading', { name: 'Elżbieta pod drzewem' })).toBeVisible();
  await page.getByRole('button', { name: 'Pracownia', exact: true }).click();
  await page.getByRole('button', { name: 'Kwestie grudniowe', exact: true }).click();
  await page.getByRole('button', { name: 'Obejrzyj: Kwestie grudniowe · maszynopis' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('dialog').getByRole('img').evaluate(img => (img as HTMLImageElement).decode());
});
