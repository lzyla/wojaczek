import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { repetitions, rhymes, vectorSpace, orderTest, type ResearchIndex, type Line } from '../src/modules/datamining/research/measures';

const folder = 'public/research/v1';
const index: ResearchIndex = JSON.parse(readFileSync(folder + '/index.json','utf8'));
const linesFor = (id: string): Line[] => JSON.parse(readFileSync(folder + '/poems/' + id + '.json','utf8'));

test('research measurements are current and every token and dependency has source evidence', () => {
  const sources = readdirSync('public/wiersze').filter(x=>x.endsWith('.txt') && x!=='prawdziwy-bohater-bawi-sie-sam.txt').sort();
  const hash = createHash('sha256');
  expect(index.poems.map(p=>p.id+'.txt')).toEqual(sources);
  for (const p of index.poems) {
    const data = readFileSync('public/wiersze/' + p.id + '.txt');
    hash.update(p.id + '.txt\0').update(data);
    const raw = data.toString().split('\n').slice(4);
    const lines = linesFor(p.id);
    const tokens = lines.flatMap(l=>l.tokens);
    const ids = new Set(tokens.map(x=>x.index));
    expect(lines.length).toBe(p.lines);
    expect(tokens.filter(x=>x.word).length).toBe(p.tokens);
    expect(lines.every(l=>raw[l.raw-1]===l.text)).toBe(true);
    expect(tokens.every(x=>ids.has(x.head))).toBe(true);
    expect(lines.every((l,i)=>l.crossings.every(([a,b])=>
      [a,b].some(x=>l.tokens.some(y=>x===y.index)) && [a,b].some(x=>lines[i+1]?.tokens.some(y=>x===y.index))))).toBe(true);
  }
  expect(index.sha256).toBe(hash.digest('hex'));
});

test('measurements preserve boundaries, distinguish rhyme ambiguity and use reproducible distances', () => {
  const base = linesFor('sezon')[0];
  const sample = (words: string[], tags: string[]) => ({...base,wordEnd:words.at(-1)!,tags,phones:['ɔ','d','ɔ̃'],
    tokens:words.map(form=>({...base.tokens[0],word:true,form,lemma:form}))});
  const lines = [sample(['nad','wodą'],['A']),sample(['pod','brodą'],['A','B']),sample(['nad','wodą'],['A'])];
  expect(repetitions(lines,'form',2)).toEqual([['nad wodą',[0,2]]]);
  expect(repetitions(lines,'form',3)).toEqual([]);
  expect(rhymes(lines).matches.map(m=>m.grammar)).toEqual([50,50]);
  expect(rhymes([lines[0],{...lines[1],tags:['A']}]).matches[0].grammar).toBe(100);
  expect(rhymes([lines[0],{...lines[1],tags:[]}]).matches[0].grammar).toBeNull();
  const model = vectorSpace(index.poems,'forms',25,[]);
  expect(model.distance(0,0)).toBe(0);
  expect(model.distance(0,1)).toBeCloseTo(model.distance(1,0));
  const m = Float32Array.from([0,1,3,1,0,1,3,1,0]);
  const result = orderTest(m,3,[0,1]);
  expect(result?.observed).toBe(1);
  expect(orderTest(m,3,[0,1])).toEqual(result);
});

async function chooseMethod(page: import('@playwright/test').Page, label:string, en=false) {
  await page.getByRole('button',{name:en?/Choose analysis/:/Wybierz analizę/}).click();
  const dialog=page.getByRole('dialog');
  await dialog.getByRole('textbox').fill(label);
  await dialog.getByRole('button',{name:label,exact:true}).click();
}

test('mobile explorer links poem evidence, book dispersion, matrix and ranked parallel passages', async ({page}) => {
  await page.goto('/');
  await page.getByRole('button',{name:'Otwórz menu'}).click();
  await page.getByRole('button',{name:/Eksploracja/}).click();
  await expect(page.getByRole('heading',{name:'Eksploracja wierszy'})).toBeVisible();
  await page.getByLabel('Badany wiersz').selectOption('sezon');
  await expect(page.getByRole('heading',{name:'Wers źródłowy 1'})).toBeVisible();
  await chooseMethod(page,'Powtórzenia');
  await expect(page.getByLabel('Powtarzana sekwencja')).toBeVisible();
  await chooseMethod(page,'Granice wersów');
  await page.getByLabel('Tylko kandydaci na przerzutnię').check();
  await chooseMethod(page,'Dyspersja');
  await page.getByRole('textbox',{name:'Słowo',exact:true}).fill('krew');
  await expect(page.getByText('na 1000 słów łącznie')).toBeVisible();
  await chooseMethod(page,'Podobieństwo');
  await expect(page.getByRole('img',{name:'Macierz odległości 45 × 45'})).toBeVisible();
  await page.getByRole('button',{name:'Sprawdź kolejność tomu'}).click();
  await expect(page.getByText(/Średnia z 10 000 permutacji/)).toBeVisible();
  await chooseMethod(page,'Paralele');
  await expect(page.getByLabel('Kandydat według wyniku')).toBeVisible();
  await page.getByRole('button',{name:'Zbadaj drugi utwór'}).click();
  await page.getByRole('button',{name:'Otwórz w czytniku'}).click();
  await page.getByRole('button',{name:'Zbadaj wersy'}).click();
  await expect(page.getByRole('heading',{name:'Wers źródłowy 1'})).toBeVisible();
});

test('the full matrix and volume aggregates are accessible in English on a narrow screen', async ({page}) => {
  await page.setViewportSize({width:360,height:800});
  await page.goto('/?lang=en');
  await page.getByRole('button',{name:'Open menu'}).click();
  await page.getByRole('button',{name:'Explore the corpus',exact:true}).click();
  await page.getByLabel('Corpus scope').selectOption('');
  await chooseMethod(page,'Similarity',true);
  await expect(page.getByRole('img',{name:`Distance matrix ${index.poems.length} × ${index.poems.length}`})).toBeVisible();
  await page.getByLabel(/^Compare/).selectOption('books');
  await page.getByLabel('Feature space').selectOption('pos');
  await expect(page.getByRole('img',{name:'Distance matrix 7 × 7'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test('shared catalogue preserves a poem across series and makes missing archive data explicit',async({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.goto('/?widok=badania');
  await chooseMethod(page,'Morfoskładnia');
  await page.getByLabel('Badany wiersz').selectOption('sezon');
  await chooseMethod(page,'Części mowy — rozkład');
  await expect(page.getByLabel('Badany wiersz')).toHaveValue('sezon');
  await expect(page.getByRole('heading',{name:'Części mowy — rozkład'})).toBeVisible();
  await page.getByRole('button',{name:'Cały zbiór archiwalny'}).click();
  await expect(page.getByLabel('Zakres korpusu')).toHaveCount(0);
  await page.getByRole('button',{name:'Pojedynczy wiersz'}).click();
  await page.getByLabel('Badany wiersz').selectOption('ntc-7-poemat');
  await expect(page.getByText(/Ten przekaz nie ma wyniku/)).toBeVisible();
  await chooseMethod(page,'Różnorodność leksykalna');
  await expect(page.getByLabel('Badany wiersz')).toHaveValue('ntc-7-poemat');
  await page.reload();
  await expect(page.getByLabel('Badany wiersz')).toHaveValue('ntc-7-poemat');
  await expect(page.getByRole('heading',{name:'Różnorodność leksykalna'})).toBeVisible();
});

test('desktop catalogue is keyboard accessible and restores the originating concordance',async({page})=>{
  await page.setViewportSize({width:1280,height:900});
  await page.goto('/?widok=badania&lang=en');
  const catalogue=page.getByRole('complementary',{name:'Analysis catalogue'});
  const search=catalogue.getByRole('textbox');
  await search.fill('not-in-the-library');
  await expect(catalogue.getByRole('status')).toBeVisible();
  await search.fill('Dispersion');
  await catalogue.getByRole('button',{name:'Dispersion',exact:true}).focus();
  await page.keyboard.press('Enter');
  await page.getByRole('textbox',{name:'Word',exact:true}).fill('krew');
  await page.locator('.result-panel li button').first().click();
  await expect(page.getByRole('heading',{name:/Occurrences by line/})).toBeVisible();
  await page.getByRole('button',{name:/Back to analysis/}).click();
  await expect(page.getByRole('textbox',{name:'Word',exact:true})).toHaveValue('krew');
  await expect(catalogue.getByRole('button',{name:'Dispersion',exact:true})).toHaveAttribute('aria-current','true');
});

test('phone visual picks open actual charts and source lines and restore the previous volume',async({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.goto('/?widok=badania');
  const picks=page.getByRole('region',{name:'Polecane wizualizacje'});
  const collapse=picks.getByRole('button',{name:'Polecane wizualizacje',exact:true});
  await expect(collapse).toHaveAttribute('aria-expanded','true');
  await page.getByLabel('Zakres korpusu').selectOption('Inna bajka (1970)');
  await picks.getByRole('button',{name:/Mapa rymów/}).click();
  const rhymes=page.getByRole('region',{name:'Mapa rymów · Pewniki',exact:true});
  await expect(rhymes).toBeFocused();
  await expect(rhymes.getByRole('img')).toBeInViewport();
  const back=rhymes.getByRole('button',{name:'Wróć do wizualizacji'});
  await expect.poll(()=>back.evaluate(button=>{
    const rect=button.getBoundingClientRect();
    return button.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
  })).toBe(true);
  await rhymes.getByRole('button',{name:/Przejdź do wersu 3 · szorstkością/}).click();
  await expect(page.getByRole('heading',{name:'Wers źródłowy 3'})).toBeFocused();
  await rhymes.getByRole('button',{name:'Wróć do wizualizacji'}).click();
  await expect(collapse).toBeFocused();
  await expect(page.getByLabel('Zakres korpusu')).toHaveValue('Inna bajka (1970)');
  await picks.getByRole('button',{name:/Podobieństwo wierszy/}).click();
  const matrix=page.getByRole('region',{name:'Podobieństwo wierszy · Sezon (1969)'});
  await expect(matrix.getByRole('img',{name:'Macierz odległości 45 × 45'})).toBeInViewport();
  await matrix.getByRole('button',{name:'Wróć do wizualizacji'}).click();
  await picks.getByRole('button',{name:/Słowa kluczowe/}).click();
  const keywords=page.getByRole('region',{name:'Słowa kluczowe',exact:true});
  await expect(keywords).toBeFocused();
  await expect(keywords.getByRole('img',{name:'Wykres kluczowości'})).toBeInViewport();
  await expect(page.getByLabel('Zakres korpusu')).toHaveValue('');
  await keywords.getByRole('button',{name:'Wróć do wizualizacji'}).click();
  await expect(page.getByLabel('Zakres korpusu')).toHaveValue('Inna bajka (1970)');
});

test('phone fractal card, branch reader and direct link use the measured archive',async({page})=>{
  await page.setViewportSize({width:320,height:640});
  await page.goto('/?widok=badania');
  const picks=page.getByRole('region',{name:'Polecane wizualizacje'});
  const card=picks.getByRole('button',{name:/Drzewo fraktalne/});
  await expect(card).toBeInViewport();
  await card.click();
  const tree=page.getByRole('region',{name:'Drzewo fraktalne',exact:true});
  await expect(tree).toBeFocused();
  await expect(tree.getByRole('img',{name:'Drzewo fraktalne · 244'})).toBeInViewport();
  await expect(tree.locator('option')).toHaveCount(244);
  await tree.getByLabel('Tekst na drzewie').selectOption('list-spod-celi');
  await expect(tree.locator('[aria-live]')).toContainText('H = 1.695');
  await tree.getByRole('button',{name:'Zobacz pomiar tego tekstu'}).click();
  const measurement=page.getByRole('region',{name:'Pomiar tekstu · List spod celi'});
  await expect(measurement.getByRole('img',{name:'Skalowanie DFA'})).toBeVisible();
  await measurement.getByRole('button',{name:'Wróć do wizualizacji'}).click();
  await expect(card).toBeVisible();
  await page.goto('/?widok=badania&analiza=fraktale&lang=en');
  const direct=page.getByRole('region',{name:'Fractal tree',exact:true});
  await expect(direct).toBeFocused();
  await expect(direct.getByRole('img')).toBeInViewport();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('visual directory and mobile plots follow real line, sample and witness selections',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/?widok=badania&analiza=wykresy');
  const directory=page.locator('.visual-directory');
  await directory.getByRole('button',{name:'Profil wersu',exact:true}).click();
  await page.getByLabel('Badany wiersz').selectOption('sezon');
  const profile=page.locator('.sequence-profile');
  await page.getByLabel('Miara w profilu wersu').selectOption('syllables');
  await profile.getByRole('button',{name:'Następna pozycja'}).click();
  await expect(profile.locator('output')).toContainText('Wers 2');
  await expect(profile.locator('q')).toHaveText(linesFor('sezon')[1].text);
  await profile.getByRole('button',{name:'Sprawdź wers w tekście'}).click();
  await expect(page.getByRole('heading',{name:'Wers źródłowy 2'})).toBeFocused();
  await chooseMethod(page,'Różnorodność leksykalna');
  const short=index.poems.find(p=>p.tokens<25)!;
  await page.getByLabel('Badany wiersz').selectOption(short.id);
  await page.getByLabel('Miara na wykresie').selectOption('4');
  await expect(profile.locator('output')).toContainText('—');
  await expect(profile.getByText('× oznacza brak pomiaru.')).toBeVisible();
  await chooseMethod(page,'Kolacja przekazów');
  await page.getByLabel('Para przekazów').selectOption('1');
  await page.locator('.variant-map button').nth(1).click();
  await expect(page.getByLabel('Miejsce różnicy')).toHaveValue('1');
  await page.getByLabel('Para przekazów').selectOption('7');
  await expect(page.locator('.variant-map')).toHaveCount(0);
  await chooseMethod(page,'Profile relacyjne');
  const first=page.locator('.neighbor-plot button').first();
  const title=await first.locator('span').first().textContent();
  await first.click();
  await expect(page.getByRole('heading',{name:title!,exact:true}).first()).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('p5 draws responsive poem data and preserves the canvas during selection',async({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.emulateMedia({reducedMotion:'reduce'});
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/?widok=badania&analiza=wykresy');
  await page.locator('.visual-directory').getByRole('button',{name:'Profil wersu',exact:true}).click();
  const profile=page.locator('.sequence-profile');
  const canvas=profile.locator('canvas');
  await expect(canvas).toBeVisible();
  await expect.poll(()=>canvas.evaluate(node=>{
    const c=node as HTMLCanvasElement;
    const pixels=c.getContext('2d')!.getImageData(0,0,c.width,c.height).data;
    const colors=new Set<number>();
    for(let i=0;i<pixels.length;i+=40)colors.add(pixels[i]*65536+pixels[i+1]*256+pixels[i+2]);
    return colors.size;
  })).toBeGreaterThan(10);
  const old=await canvas.elementHandle();
  await canvas.click({position:{x:130,y:42}});
  await expect(profile.locator('output')).not.toContainText('Wers 1 ·');
  expect(await canvas.evaluate((node,initial)=>node===initial,old)).toBe(true);
  await page.setViewportSize({width:320,height:680});
  await expect.poll(()=>canvas.evaluate(node=>Math.abs(node.width/window.devicePixelRatio-node.clientWidth))).toBeLessThan(2);
  await profile.getByRole('button',{name:'Sprawdź wers w tekście'}).click();
  await expect(page.locator('.source-line-heading:focus')).toBeVisible();
  expect(errors).toEqual([]);
});
