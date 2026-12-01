import { POEMS } from '../../constants';
import { INTERPRETATION_POEMS } from '../../lib/interpretationService';
import { t } from '../../services/guide/settings';
import type { InterpretationPoem, Poem } from '../../types';

import editions from './editions.json' with { type: 'json' };
import contents from './volumeContents.json' with { type: 'json' };
import { editionSources } from './editionSources';

export type IndexItem = { id: string; title: string };

export interface CatalogEntry {
  key: string;
  title: string;
  corpusId?: string;
  saved?: Poem;
  source?: { label: string; url: string };
  interpretation?: InterpretationPoem;
  pending?: boolean;
  distinction?: string;
}

export function searchText(text: string) {
  return text.toLocaleLowerCase('pl').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ł', 'l');
}

const words = (text: string) => text.toLocaleLowerCase('pl').match(/[\p{L}\p{N}]+/gu)?.join(' ');
const collator = new Intl.Collator('pl', { numeric: true });

export function buildCatalog(index: IndexItem[], saved: Poem[]): CatalogEntry[] {
  const corpus = new Map<string, CatalogEntry>(index.map(({ id, title }) => [id, {
    key: 'corpus/' + id, corpusId: id, title,
    interpretation: INTERPRETATION_POEMS.find(poem => poem.id === id),
  }]));
  // The legacy analysis index also includes Bogusław Kierc’s afterword.
  corpus.delete('prawdziwy-bohater-bawi-sie-sam');
  for (const edition of editions) {
    const source = editionSources[edition.source];
    const label = edition.page ? source.label + t(', s. ', ', p. ') + edition.page : source.label;
    const url = edition.source === 'wz' ? source.url + '#' + edition.page : source.url;
    corpus.set(edition.id, { key: 'corpus/' + edition.id, corpusId: edition.id,
      title: edition.title, source: { label, url } });
  }
  for (const volume of contents) {
    for (const item of volume.items) {
      if (!item.id) continue;
      const entry = corpus.get(item.id) ?? { key: 'corpus/' + item.id, corpusId: item.id, title: item.title };
      // The page locates the work in the 2005 collection. Some transcriptions come from another edition.
      entry.source ??= { label: volume.title + ' · Wiersze zebrane (2005)' + t(', s. ', ', p. ') + item.page,
        url: item.page >= 56 && item.page <= 83
          ? 'https://www.biuroliterackie.pl/ksiazki/wiersze-zebrane-4/' : editionSources.wz.url + '#' + item.page };
      corpus.set(item.id, entry);
    }
  }
  const extra: CatalogEntry[] = [];
  for (const poem of saved) {
    const original = POEMS.find(p => p.title === poem.title && words(p.content) === words(poem.content));
    const interpretation = original && INTERPRETATION_POEMS.find(p => p.title === original.title);
    const entry = interpretation && corpus.get(interpretation.id);
    if (entry) {
      entry.saved = poem;
    } else {
      extra.push({ key: 'saved/' + poem.id, title: poem.title, saved: poem, interpretation,
        pending: original?.id === 'p2' || original?.id === 'p3' });
    }
  }
  const entries = [...corpus.values()].sort((a, b) =>
    collator.compare(a.title, b.title) || collator.compare(a.corpusId!, b.corpusId!));
  const groups = new Map<string, CatalogEntry[]>();
  for (const entry of entries) {
    const group = groups.get(entry.title);
    if (group) group.push(entry);
    else groups.set(entry.title, [entry]);
  }
  for (const group of groups.values()) {
    if (group.length > 1) group.forEach((entry, i) => {
      entry.distinction = t(`tekst ${i + 1} z ${group.length}`, `text ${i + 1} of ${group.length}`);
    });
  }
  return [...entries, ...extra.sort((a, b) => collator.compare(a.title, b.title))];
}

export async function readCorpusPoem(id: string, signal: AbortSignal): Promise<Poem> {
  const res = await fetch('/wiersze/' + encodeURIComponent(id) + '.txt', { signal });
  if (!res.ok) throw new Error('Poem unavailable');
  const [title, separator, author, blank, ...lines] = (await res.text()).replace(/\r\n?/g, '\n').split('\n');
  const content = lines.join('\n').replace(/\n+$/, '');
  if (!title || separator !== '' || author !== 'Rafał Wojaczek' || blank !== '' || !content.trim()) {
    throw new Error('Invalid poem file');
  }
  return { id, title, content };
}
