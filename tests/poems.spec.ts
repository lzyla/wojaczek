import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import editions from '../src/modules/literature/editions.json' with { type: 'json' };
import { buildCatalog } from '../src/modules/literature/poemCatalog';
import { POEMS } from '../src/constants';

const folder = 'public/wiersze';
const { poemIndex } = JSON.parse(readFileSync('public/analyses/corpus.json', 'utf8'));
const catalog = buildCatalog(poemIndex, POEMS);
const texts = catalog.filter(entry => entry.corpusId);

test('every poetry catalogue record opens a complete source file with a unique ID', () => {
  const files = readdirSync(folder).filter(file => file.endsWith('.txt') && file !== 'prawdziwy-bohater-bawi-sie-sam.txt');
  expect(texts.map(e => e.corpusId + '.txt').sort()).toEqual(files.sort());
  for (const file of files) {
    expect(readFileSync(join(folder, file), 'utf8')).toMatch(/^[^\n]+\r?\n\r?\nRafał Wojaczek\r?\n\r?\n[\s\S]*\S/);
  }
  expect(new Set(editions.map(e => e.id)).size).toBe(editions.length);
  expect(editions.filter(e => e.source === 'ntc')).toHaveLength(68);
  expect(catalog.filter(e => e.pending)).toHaveLength(2);
});

test('the reader keeps editions distinct and displays the text and bibliographic source', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Otwórz menu' }).click();
  await page.getByRole('button', { name: 'Wiersze', exact: true }).click();
  await expect(page.getByText('Teksty do czytania: ' + texts.length)).toBeVisible();
  const search = page.getByRole('searchbox');
  await search.fill('prosba');
  const list = page.getByRole('region', { name: 'Spis utworów' });
  await expect(list.getByRole('button')).toHaveCount(3);
  await list.getByRole('button', { name: 'Prośba tekst 1 z 3' }).click();
  await expect(page.getByRole('button', { name: 'Sieć interpretacji' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Odtwórz nagranie' })).toBeVisible();
  await page.getByRole('button', { name: 'Wiersze', exact: true }).click();
  await list.getByRole('button', { name: 'Prośba tekst 3 z 3' }).click();
  await expect(page.getByText('Zrób coś, abym rozebrać się mogła jeszcze bardziej')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Odtwórz nagranie' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Wiersze', exact: true }).click();
  await search.fill('druga pewna');
  await list.getByRole('button', { name: 'Druga pewna sytuacja' }).click();
  await expect(page.getByText('Ten pająk tu chodzi', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /Nie te czasy.*s. 12/ })).toHaveAttribute('href', /Wojaczek-Nie-Te-Czasy/);
  await page.getByRole('button', { name: 'Wiersze', exact: true }).click();
  await search.fill('Ptaszek');
  await expect(page.getByText('Metamorfoza (Ptaszek w mowie Polaków)')).toBeVisible();
  await expect(list).toHaveCount(0);
});
