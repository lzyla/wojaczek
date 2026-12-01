import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { count, deviance, dispersion, keyness } from '../src/modules/datamining/research/keyness';
import type { ResearchIndex } from '../src/modules/datamining/research/measures';

const data=(name:string)=>JSON.parse(readFileSync('public/research/'+name+'.json','utf8'));
const index:ResearchIndex=data('v1/index');

test('reference, corpus, short samples, excluded witnesses and edition scores agree',()=>{
  const ref=data('v2/reference').results;
  expect(ref).toHaveLength(101);
  expect(new Set(ref.map(p=>p.url)).size).toBe(ref.length);
  expect(ref.reduce((n,p)=>n+p.tokens,0)).toBe(8777);
  for(const sample of ref) for (const key of ['forms','lemmas']) {
    expect(Object.values<number>(sample[key]).reduce((a,b)=>a+b,0)).toBe(sample.tokens);
  }
  const ld=data('v2/diversity');
  expect(ld.corpus_version).toBe(index.sha256);
  for(const poem of index.poems) {
    const row=ld.results.forms.poems[poem.id][3];
    expect(row[0]).toBe(poem.tokens);
    if(poem.tokens<50) expect(row[5]).toBeNull();
    if(poem.tokens<25) expect(row[4]).toBeNull();
    const lm=data('v2/surprisal/'+poem.id).results;
    expect(lm.excluded).toContain(poem.id);
    expect(lm.excluded.length+lm.training).toBe(index.poems.length);
    expect(lm.globalLines.length).toBe(poem.lines);
    expect(lm.globalLines.flat().length).toBe(poem.tokens);
  }
  expect(data('v2/surprisal/krzyz').results.excluded).toContain('krzyz-2');
  expect(new Set(data('v2/review-sample').results.map(p=>p.id)).size).toBe(30);
  expect(data('v2/profiles').results.sezon.pairs.every(([id])=>id!=='sezon')).toBe(true);
});

test('both rank tests, DP, G² and whole-poem resampling have verifiable baselines',()=>{
  const docs=[{tokens:10,forms:{a:5,b:5},lemmas:{a:5,b:5}},{tokens:30,forms:{a:15,b:15},lemmas:{a:15,b:15}}];
  expect(deviance(10,20,5,20)).toBeCloseTo(2.706,2);
  expect(deviance(1,2,2,4)).toBeCloseTo(0);
  expect(count(docs[0],'forms','constructor')).toBe(0);
  expect(dispersion(docs,'forms','a').dp).toBe(0);
  expect(dispersion(docs,'forms','missing').dp).toBeNull();
  const external=[{tokens:10,forms:{a:2,b:8},lemmas:{a:2,b:8}}];
  const token=keyness(docs,external,'forms',false).find(r=>r.word==='a')!;
  expect(token.p).toBeCloseTo(0.076715,6);
  expect(token.q).toBeGreaterThanOrEqual(token.p);
  expect(token.dp).toBe(0);
  expect(keyness(docs,external,'forms',true).every(r=>r.g===0)).toBe(true);
  expect(dispersion(docs,'lemmas','b')).toEqual(dispersion(docs,'lemmas','b'));
  const published=data('v2/keyness-lemmas-token').results;
  expect(published.slice(0,2)).toEqual(keyness(index.poems,data('v2/reference').results,'lemmas',false).slice(0,2));
});

test('comparative route supports source drill-down, distinct methods, null histogram and downloads',async({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.goto('/?widok=badania');
  await expect(page.getByRole('heading',{name:'Słowa kluczowe i dyspersja'})).toBeVisible();
  await page.getByLabel('Szukaj w rankingu').fill('ciało');
  await page.getByRole('button',{name:'ciało',exact:true}).click();
  const download=page.waitForEvent('download');
  await page.getByRole('button',{name:'Pobierz pełny ranking JSON'}).click();
  expect((await download).suggestedFilename()).toContain('keyness');
  const method=async(label:string)=>{
    await page.getByRole('button',{name:/Wybierz analizę/}).click();
    const dialog=page.getByRole('dialog');
    await dialog.getByRole('textbox').fill(label);
    await dialog.getByRole('button',{name:label,exact:true}).click();
  };
  await method('Różnorodność leksykalna');
  await expect(page.getByRole('heading',{name:'Co zmienia skrócenie wiersza?'})).toBeVisible();
  await method('Przewidywalność języka');
  await page.getByLabel('Model przyczynowy').selectOption('0');
  await expect(page.getByText('Bity na słowo', {exact:false}).first()).toBeVisible();
  await method('Chronologia publikacji');
  await expect(page.getByRole('img',{name:/Średnie i przedziały/})).toBeVisible();
  await method('Osie poetyki');
  await expect(page.getByRole('img',{name:'Wiersze na osiach PCA'})).toBeVisible();
  await method('Kolacja przekazów');
  await page.getByLabel('Para przekazów').selectOption('1');
  await page.getByLabel('Miejsce różnicy').selectOption({index:1});
  await expect(page.locator('.study-pair blockquote')).toHaveCount(2);
  await method('Profile relacyjne');
  await expect(page.getByRole('heading',{name:'Relacyjne profile wierszy'})).toBeVisible();
  await page.getByLabel('Zakres korpusu').selectOption('Sezon (1969)');
  await method('Kompozycja tomu');
  await expect(page.getByRole('img',{name:'Histogram 10 000 losowych układów'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
