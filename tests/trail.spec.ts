import { test, expect } from '@playwright/test';
import { handle as chat } from '../api/chat';
import { handle as poem } from '../api/generate-poem';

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

test('keyboard users can dismiss the menu and navigate to the archive', async ({ page }) => {
  await page.goto('/');
  const opener = page.getByRole('button', { name: 'Otwórz menu' });
  await opener.focus();
  await page.keyboard.press('Enter');
  const menu = page.getByRole('dialog', { name: 'Menu główne' });
  await expect(menu.getByRole('button', { name: 'Zamknij menu' })).toBeFocused();
  await opener.evaluate(button => button.focus());
  await expect(menu.getByRole('button', { name: 'Zamknij menu' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(menu.getByRole('button', { name: 'Życiorys' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(opener).toBeFocused();

  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(menu.getByRole('button', { name: 'Stół archiwisty' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Stół archiwisty' })).toBeVisible();
});

test('map marker opens a stop directly and Back restores keyboard focus', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('button', { name: 'Map', exact: true }).click();
  const marker = page.getByRole('button', { name: '1. Family home', exact: true });
  await marker.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Family home', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Previous screen' }).click();
  await expect(marker).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page.getByRole('heading', { name: 'Family home', exact: true })).toBeVisible();
  await expect(page.getByText('Rafał Mikołaj Wojaczek was born here', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Polski' }).click();
  await expect(page.getByRole('heading', { name: 'Dom Rodzinny', exact: true })).toBeVisible();
});

test('weak GPS allows manual entry and a precise fix advances to the stop', async ({ context, page }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 50.1706, longitude: 18.9054, accuracy: 100 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Wejdź na szlak' }).click();
  await page.getByRole('button', { name: 'Ścieżka' }).click();
  await page.getByRole('button', { name: 'Rozpocznij' }).click();
  await expect(page.getByRole('status')).toContainText('Słaby sygnał GPS');
  await expect(page.getByRole('button', { name: 'Otwórz miejsce' })).toBeVisible();
  await context.setGeolocation({ latitude: 50.1706, longitude: 18.9054, accuracy: 5 });
  await expect(page.getByRole('button', { name: 'Otwórz kamerę AR' })).toBeVisible();
  await page.getByRole('button', { name: 'Zamknij', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Pomnik Rafała Wojaczka' })).toBeVisible();
});

test('camera permission denial can be dismissed back to the same stop', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('Denied', 'NotAllowedError'); };
  });
  await page.goto('/?widok=archiwum');
  await page.getByRole('button', { name: 'Gdzie mieszkali Wojaczkowie?' }).click();
  await page.getByRole('button', { name: 'Na trasie: Dom Rodzinny' }).click();
  await page.getByRole('button', { name: 'Otwórz kamerę AR' }).click();
  await page.getByRole('button', { name: 'Włącz kamerę' }).click();
  await expect(page.getByRole('alert')).toContainText('Zezwól na dostęp do kamery');
  await page.getByRole('button', { name: 'Zamknij tryb AR' }).click();
  await expect(page.getByRole('heading', { name: 'Dom Rodzinny', exact: true })).toBeVisible();
});

test('unavailable speech synthesis keeps the biography readable and can be exited', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'speechSynthesis', { value: undefined }));
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('button', { name: 'Otwórz menu' }).click();
  await page.getByRole('button', { name: 'Życiorys', exact: true }).click();
  await page.getByRole('button', { name: 'Posłuchaj' }).click();
  await expect(page.getByRole('button', { name: 'Odtwórz biografię' })).toBeDisabled();
  await expect(page.getByText('Twoja przeglądarka nie obsługuje syntezy mowy.')).toBeVisible();
  await page.getByRole('button', { name: 'Oś czasu' }).click();
  await expect(page.getByRole('button', { name: /1945.*Narodziny/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test('AR reveals the verse near the site and releases the simulated camera on exit', async ({ context, page }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 50.18, longitude: 18.9054, accuracy: 5 });
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const canvas = document.createElement('canvas');
      const stream = canvas.captureStream(10);
      canvas.getContext('2d')!.fillRect(0, 0, canvas.width, canvas.height);
      return stream;
    };
  });
  await page.goto('/?widok=archiwum');
  await page.getByRole('button', { name: 'Gdzie mieszkali Wojaczkowie?' }).click();
  await page.getByRole('button', { name: 'Na trasie: Dom Rodzinny' }).click();
  await page.getByRole('button', { name: 'Otwórz kamerę AR' }).click();
  await page.getByRole('button', { name: 'Włącz kamerę' }).click();
  await expect(page.getByText('KADR', { exact: true })).toBeVisible();
  await context.setGeolocation({ latitude: 50.1706, longitude: 18.9054, accuracy: 3 });
  await expect(page.getByText('Wers został uchwycony.')).toBeVisible();
  const track = await page.locator('dialog[open] video').evaluateHandle(video =>
    ((video as HTMLVideoElement).srcObject as MediaStream).getVideoTracks()[0]);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: 'Dom Rodzinny', exact: true })).toBeVisible();
  await expect.poll(() => track.evaluate(item => item.readyState)).toBe('ended');
});

test('AI requires a successful server reservation and attaches the biographical source', async () => {
  const { sendBudgetedMessage } = await import('../server/ai');
  const previous = { url: process.env.AI_RESERVATION_URL, token: process.env.AI_RESERVATION_TOKEN };
  const fetchBefore = globalThis.fetch;
  try {
    process.env.AI_RESERVATION_URL = 'https://cms.example.test/reserve';
    process.env.AI_RESERVATION_TOKEN = 'test-only';
    const calls: string[] = [];
    let approved = false;
    globalThis.fetch = async (input, init) => {
      calls.push(String(input));
      if (String(input) === process.env.AI_RESERVATION_URL) {
        expect(JSON.parse(String(init?.body)).units).toBeGreaterThan(150);
        return new Response(null, { status: approved ? 204 : 429 });
      }
      expect(JSON.parse(String(init?.body)).system).toContain('https://culture.pl/pl/tworca/rafal-wojaczek');
      return new Response('test');
    };
    const init = { body: JSON.stringify({ system: 'Test', messages: [{ role: 'user', content: 'Kiedy?' }], max_tokens: 150 }) };
    expect((await sendBudgetedMessage('chat', init)).status).toBe(429);
    expect(calls).toHaveLength(1);
    approved = true;
    expect((await sendBudgetedMessage('chat', init)).status).toBe(200);
    expect(calls).toHaveLength(3);
  } finally {
    globalThis.fetch = fetchBefore;
    if (previous.url === undefined) delete process.env.AI_RESERVATION_URL;
    else process.env.AI_RESERVATION_URL = previous.url;
    if (previous.token === undefined) delete process.env.AI_RESERVATION_TOKEN;
    else process.env.AI_RESERVATION_TOKEN = previous.token;
  }
});

test('a stop opened directly from the trail offers the same next leg as the walk', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Wejdź na szlak' }).click();
  await page.getByRole('button', { name: 'Ścieżka' }).click();
  await page.getByRole('button', { name: /1 Dom Rodzinny.*Podgląd/ }).click();
  const preview = page.getByRole('dialog', { name: 'Dom Rodzinny' });
  await preview.getByRole('button', { name: 'Idź dalej · Pomnik Rafała Wojaczka' }).click();
  await expect(page.getByRole('heading', { name: 'Pomnik Rafała Wojaczka', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Otwórz miejsce' }).click();
  await expect(page.getByRole('button', { name: 'Idź dalej · Rynek w Mikołowie' })).toBeVisible();
});

test('screen history restores the stop preview and drops forward history on a new branch', async ({ page }) => {
  await page.goto('/');
  const button = (name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
  await expect(button('Poprzedni ekran')).toBeDisabled();
  await button('Wejdź na szlak').click();
  await button('Ścieżka').click();
  await button(/1 Dom Rodzinny.*Podgląd/).click();
  const preview = page.getByRole('dialog', { name: 'Dom Rodzinny' });
  await preview.getByRole('button', { name: /Idź dalej · Pomnik/ }).click();
  await expect(page.getByRole('heading', { name: 'Pomnik Rafała Wojaczka', exact: true })).toBeVisible();
  await page.goBack();
  await expect(preview).toBeVisible();
  await preview.getByRole('button', { name: 'Dalej w historii' }).click();
  await expect(page.getByRole('heading', { name: 'Pomnik Rafała Wojaczka', exact: true })).toBeVisible();
  await button('Poprzedni ekran').click();
  await page.goForward();
  await expect(page.getByRole('heading', { name: 'Pomnik Rafała Wojaczka', exact: true })).toBeVisible();
  await button('Poprzedni ekran').click();
  await preview.getByRole('button', { name: 'Nawiguj do tego miejsca' }).click();
  await expect(page.getByRole('heading', { name: 'Dom Rodzinny', exact: true })).toBeVisible();
  await expect(button('Dalej w historii')).toBeDisabled();
});

test('the MDK marker near the monument opens its own stop with one tap', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 375, height: 700 }, hasTouch: true });
  try {
    const page = await context.newPage();
    await page.goto('/');
    await page.getByRole('button', { name: 'Otwórz menu' }).tap();
    await page.getByRole('button', { name: 'Mapa', exact: true }).tap();
    await page.getByRole('button', { name: '5. Miejski Dom Kultury', exact: true }).tap();
    await expect(page.getByRole('heading', { name: 'Miejski Dom Kultury', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Zamknij', exact: true }).tap();
    await expect(page.getByRole('button', { name: '5. Miejski Dom Kultury', exact: true })).toBeVisible();
  } finally { await context.close(); }
});
