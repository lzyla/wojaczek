import contents from './volumeContents.json' with { type: 'json' };
import editions from './editions.json' with { type: 'json' };
import { editionSources } from './editionSources';

type VolumeItem = { title: string; id: string | null; page?: number };
export type Volume = { title: string; url: string; pagination?: string; contentsUnverified?: boolean; items: VolumeItem[] };
const firstEdition = 'https://www.biuroliterackie.pl/ksiazki/wiersze-zebrane-4/';

export const volumes: Volume[] = [
  ...contents.map(volume => ({ ...volume, url: firstEdition, pagination: 'Wiersze zebrane (2005)' })),
  {
    title: 'Wiersze zebrane (2011) · dodatek',
    url: 'https://culture.pl/pl/dzielo/rafal-wojaczek-wiersze-zebrane',
    items: [{ title: 'Kocham; jestem', id: null }],
  },
  {
    title: 'Nie te czasy. Utwory nieznane (2016)',
    url: editionSources.ntc.url,
    items: editions.filter(item => item.source === 'ntc').sort((a, b) => a.page! - b.page!),
  },
  {
    title: 'Byłem, jestem (2021) · uzupełnienia do Reszty krwi',
    url: 'https://bonito.pl/produkt/reszta-krwi',
    items: ['Trudny wiersz', '1966', 'Metamorfoza (Ptaszek w mowie Polaków)'].map(title => ({ title, id: null })),
  },
  {
    title: 'Dla M. (1977)',
    url: 'https://nowynapis.eu/autor/rafal-wojaczek',
    contentsUnverified: true,
    items: [],
  },
  {
    title: 'Brulion. Reprint (2014)',
    url: 'https://www.biuroliterackie.pl/biblioteka/ksiazki/brulion-reprint/',
    contentsUnverified: true,
    items: [],
  },
];

export const bibliography = volumes.map(volume => ({
  edition: volume.title, url: volume.url,
  titles: volume.items.filter(item => !item.id).map(item => item.title),
})).filter(volume => volume.titles.length);
