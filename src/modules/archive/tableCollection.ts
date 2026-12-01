import { biographyImages, institute, museum, poemDocuments, trailImages, type ArchiveItem } from './collection';

export const groups = ['Ludzie', 'Miasto', 'Pracownia'] as const;
type Group = typeof groups[number];

const photos: ArchiveItem[] = [
  { file: 'autoportret-1965', caption: 'Rafał Wojaczek, autoportret, 1965.', alt: 'Poeta w białej koszuli i ciemnym krawacie spogląda w obiektyw', source: institute },
  { file: 'portret-1966', caption: 'Rafał Wojaczek, 1966.', alt: 'Wojaczek siedzi przed kamiennym murem z pochyloną głową', source: institute },
  { file: 'portret-1971', caption: 'Rafał Wojaczek, 1971.', alt: 'Stojący poeta w ciemnej koszuli, w tle zabudowania i drzewa', source: institute },
  { file: 'kamienica-rodzinna', caption: 'Kamienica rodziny Wojaczków przy dawnej ul. 1 Maja 8 w Mikołowie. Dziś to ul. Jana Pawła II.', alt: 'Piętrowa kamienica z witrynami na parterze', source: institute },
  { file: 'lindego-1985', caption: 'Ostatni dom Rafała Wojaczka, ul. Lindego 12 we Wrocławiu. Zdjęcie z 1985 roku.', alt: 'Jasny budynek widziany zza ogrodzenia i drzewa', source: institute },
  { file: 'ulica-1936', caption: 'Ulica 1 Maja w Mikołowie, 1936.', alt: 'Widok wzdłuż ulicy z rowerzystą i narożną kamienicą z wieżyczką', source: museum },
  { file: 'rynek-2000', caption: 'Rynek w Mikołowie, 2000.', alt: 'Żółta fasada kamienicy z wysokim szczytem przy placu', source: museum },
  { file: 'dedykacja-szwajcer', caption: 'Dedykacja Rafała Wojaczka dla Józefa Szwajcera.', alt: 'Odręczne słowa dedykacji i podpis na jasnej stronie książki', source: institute },
];

const images = new Map([...photos, ...biographyImages.dziecinstwo, trailImages['Dom Rodzinny'], ...poemDocuments].map(image => [image.file, image]));

interface Card<Id extends string = string> {
  title: string;
  group: Group;
  place?: string;
  links: readonly (readonly [Id, string])[];
}

const cards = {
  'edward-1961': { title: 'Ojciec w obiektywie Rafała', group: 'Ludzie', links: [['elzbieta-1961', 'Kogo jeszcze fotografował Rafał?'], ['kamienica-rodzinna', 'Gdzie mieszkali Wojaczkowie?']] },
  'elzbieta-1961': { title: 'Elżbieta pod drzewem', group: 'Ludzie', links: [['autoportret-1965', 'Jak Rafał fotografował siebie?'], ['kamienica-rodzinna', 'Zobacz dom rodziny w Mikołowie']] },
  'autoportret-1965': { title: 'Przed własnym obiektywem', group: 'Ludzie', links: [['edward-1961', 'Zobacz portret ojca wykonany przez Rafała'], ['portret-1966', 'Rafał rok później']] },
  'portret-1966': { title: 'Portret pod murem', group: 'Ludzie', links: [['portret-1971', 'Zobacz poetę pięć lat później'], ['autoportret-1965', 'Wróć do autoportretu z 1965 roku']] },
  'portret-1971': { title: 'Rafał w 1971 roku', group: 'Ludzie', links: [['lindego-1985', 'Gdzie mieszkał we Wrocławiu?'], ['dedykacja-szwajcer', 'Zobacz podpis poety w książce']] },
  'kamienica-rodzinna': { title: 'Rodzinna kamienica', group: 'Miasto', place: 'Dom Rodzinny', links: [['dom-1985', 'Przyjrzyj się bramie tej kamienicy'], ['ulica-1936', 'Jak wyglądała ta ulica w 1936 roku?']] },
  'dom-1985': { title: 'Brama pod ósemką', group: 'Miasto', place: 'Dom Rodzinny', links: [['elzbieta-1961', 'Poznaj Elżbietę, matkę Rafała'], ['lindego-1985', 'Drugi adres: Wrocław']] },
  'ulica-1936': { title: 'Dawna ulica 1 Maja', group: 'Miasto', links: [['kamienica-rodzinna', 'Która kamienica była domem Wojaczków?'], ['rynek-2000', 'Przejdź na mikołowski Rynek']] },
  'rynek-2000': { title: 'Kamienica na Rynku', group: 'Miasto', place: 'Rynek w Mikołowie', links: [['ulica-1936', 'Obejrzyj przedwojenną ulicę 1 Maja'], ['kamienica-rodzinna', 'Odszukaj dom rodziny Wojaczków']] },
  'lindego-1985': { title: 'Dom przy Lindego', group: 'Miasto', links: [['dom-1985', 'Mikołów na fotografii z tego samego roku'], ['portret-1971', 'Zobacz portret Rafała z 1971 roku']] },
  'dedykacja-szwajcer': { title: 'Dla Józefa Szwajcera', group: 'Pracownia', links: [['ojczyzna', 'Porównaj pismo z rękopisem „Ojczyzny”'], ['autoportret-1965', 'Zobacz autoportret autora']] },
  'ojczyzna': { title: 'Ojczyzna', group: 'Pracownia', links: [['celnik', 'Obejrzyj rękopis „Celnika”'], ['kwestie-grudniowe', 'Jak wygląda wiersz pisany na maszynie?']] },
  'celnik': { title: 'Celnik', group: 'Pracownia', links: [['dedykacja-szwajcer', 'Porównaj podpis z dedykacją w książce'], ['ojczyzna', 'Drugi rękopis: „Ojczyzna”']] },
  'kwestie-grudniowe': { title: 'Kwestie grudniowe', group: 'Pracownia', links: [['bylem-jestem', 'Obejrzyj maszynopis „Byłem, jestem”'], ['ojczyzna', 'Przejdź do odręcznej „Ojczyzny”']] },
  'bylem-jestem': { title: 'Byłem, jestem', group: 'Pracownia', links: [['kwestie-grudniowe', 'Drugi maszynopis: „Kwestie grudniowe”'], ['celnik', 'Zobacz odręczny zapis „Celnika”']] },
} as const satisfies Record<string, Card>;

export type CardId = keyof typeof cards;

const linkedCards: Record<CardId, Card<CardId>> = cards;
export const tableCards = Object.entries(linkedCards).map(([id, card]) => {
  const image = images.get(id);
  if (!image) throw new Error('Brak skanu: ' + id);
  return { ...card, id: id as CardId, image };
});
