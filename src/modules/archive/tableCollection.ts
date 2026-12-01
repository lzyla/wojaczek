import { t } from '../../services/guide/settings';
import { biographyImages, institute, museum, poemDocuments, trailImages, type ArchiveItem } from './collection';

export const groups = ['Ludzie', 'Miasto', 'Pracownia'] as const;
type Group = typeof groups[number];

const photos: ArchiveItem[] = [
  { file: 'autoportret-1965', caption: t('Rafał Wojaczek, autoportret, 1965.', "Rafał Wojaczek, self-portrait, 1965."), alt: t('Poeta w białej koszuli i ciemnym krawacie spogląda w obiektyw', "The poet in a white shirt and dark tie looking into the lens"), source: institute },
  { file: 'portret-1966', caption: t('Rafał Wojaczek, 1966.', "Rafał Wojaczek, 1966."), alt: t('Wojaczek siedzi przed kamiennym murem z pochyloną głową', "Wojaczek seated against a wall with his head bowed"), source: institute },
  { file: 'portret-1971', caption: t('Rafał Wojaczek, 1971.', "Rafał Wojaczek, 1971."), alt: t('Stojący poeta w ciemnej koszuli, w tle zabudowania i drzewa', "The poet standing in a dark shirt with buildings and trees behind him"), source: institute },
  { file: 'kamienica-rodzinna', caption: t('Kamienica rodziny Wojaczków przy dawnej ul. 1 Maja 8 w Mikołowie. Dziś to ul. Jana Pawła II.', "The Wojaczek family house, formerly 8 ulica 1 Maja, now Jana Pawła II Street."), alt: t('Piętrowa kamienica z witrynami na parterze', "A two-storey house with shop windows on the ground floor"), source: institute },
  { file: 'lindego-1985', caption: t('Ostatni dom Rafała Wojaczka, ul. Lindego 12 we Wrocławiu. Zdjęcie z 1985 roku.', "Wojaczek’s last home, 12 Lindego Street, Wrocław. Photographed in 1985."), alt: t('Jasny budynek widziany zza ogrodzenia i drzewa', "A light-coloured house seen through a fence and trees"), source: institute },
  { file: 'ulica-1936', caption: t('Ulica 1 Maja w Mikołowie, 1936.', "1 Maja Street in Mikołów, 1936."), alt: t('Widok wzdłuż ulicy z rowerzystą i narożną kamienicą z wieżyczką', "A cyclist on the street by a corner house with a turret"), source: museum },
  { file: 'rynek-2000', caption: t('Rynek w Mikołowie, 2000.', "Mikołów market square, 2000."), alt: t('Żółta fasada kamienicy z wysokim szczytem przy placu', "A yellow house with a high gable on the square"), source: museum },
  { file: 'dedykacja-szwajcer', caption: t('Dedykacja Rafała Wojaczka dla Józefa Szwajcera.', "An inscription by Rafał Wojaczek for Józef Szwajcer."), alt: t('Odręczne słowa dedykacji i podpis na jasnej stronie książki', "A handwritten dedication and signature in a book"), source: institute },
];

const images = new Map([...photos, ...biographyImages.dziecinstwo, trailImages['Dom Rodzinny'], ...poemDocuments].map(image => [image.file, image]));

interface Card<Id extends string = string> {
  title: string;
  group: Group;
  place?: string;
  links: readonly (readonly [Id, string])[];
}

const cards = {
  'edward-1961': { title: t('Ojciec w obiektywie Rafała', 'The poet’s father'), group: 'Ludzie', links: [['elzbieta-1961', t('Kogo jeszcze fotografował Rafał?', 'Who else did Rafał photograph?')], ['kamienica-rodzinna', t('Gdzie mieszkali Wojaczkowie?', 'Where did the Wojaczek family live?')]] },
  'elzbieta-1961': { title: t('Elżbieta pod drzewem', 'Elżbieta under a tree'), group: 'Ludzie', links: [['autoportret-1965', t('Jak Rafał fotografował siebie?', 'How did Rafał photograph himself?')], ['kamienica-rodzinna', t('Zobacz dom rodziny w Mikołowie', 'See the family home in Mikołów')]] },
  'autoportret-1965': { title: t('Przed własnym obiektywem', 'Self-portrait'), group: 'Ludzie', links: [['edward-1961', t('Zobacz portret ojca wykonany przez Rafała', 'See Rafał’s photograph of his father')], ['portret-1966', t('Rafał rok później', 'Rafał a year later')]] },
  'portret-1966': { title: t('Portret pod murem', 'Portrait by a wall'), group: 'Ludzie', links: [['portret-1971', t('Zobacz poetę pięć lat później', 'See the poet five years later')], ['autoportret-1965', t('Wróć do autoportretu z 1965 roku', 'Return to the 1965 self-portrait')]] },
  'portret-1971': { title: t('Rafał w 1971 roku', 'Rafał in 1971'), group: 'Ludzie', links: [['lindego-1985', t('Gdzie mieszkał we Wrocławiu?', 'Where did he live in Wrocław?')], ['dedykacja-szwajcer', t('Zobacz podpis poety w książce', 'See the poet’s signature')]] },
  'kamienica-rodzinna': { title: t('Rodzinna kamienica', 'The family home'), group: 'Miasto', place: 'Dom Rodzinny', links: [['dom-1985', t('Przyjrzyj się bramie tej kamienicy', 'Look at the gate of this building')], ['ulica-1936', t('Jak wyglądała ta ulica w 1936 roku?', 'What did the street look like in 1936?')]] },
  'dom-1985': { title: t('Brama pod ósemką', 'The gate at number eight'), group: 'Miasto', place: 'Dom Rodzinny', links: [['elzbieta-1961', t('Poznaj Elżbietę, matkę Rafała', 'Meet Elżbieta, Rafał’s mother')], ['lindego-1985', t('Drugi adres: Wrocław', 'A second address in Wrocław')]] },
  'ulica-1936': { title: t('Dawna ulica 1 Maja', 'The old 1 Maja Street'), group: 'Miasto', links: [['kamienica-rodzinna', t('Która kamienica była domem Wojaczków?', 'Which house belonged to the family?')], ['rynek-2000', t('Przejdź na mikołowski Rynek', 'Visit Mikołów market square')]] },
  'rynek-2000': { title: t('Kamienica na Rynku', 'A house on the market square'), group: 'Miasto', place: 'Rynek w Mikołowie', links: [['ulica-1936', t('Obejrzyj przedwojenną ulicę 1 Maja', 'See 1 Maja Street before the war')], ['kamienica-rodzinna', t('Odszukaj dom rodziny Wojaczków', 'Find the family home')]] },
  'lindego-1985': { title: t('Dom przy Lindego', 'The house on Lindego Street'), group: 'Miasto', links: [['dom-1985', t('Mikołów na fotografii z tego samego roku', 'Mikołów in a photograph from the same year')], ['portret-1971', t('Zobacz portret Rafała z 1971 roku', 'See the portrait from 1971')]] },
  'dedykacja-szwajcer': { title: t('Dla Józefa Szwajcera', 'For Józef Szwajcer'), group: 'Pracownia', links: [['ojczyzna', t('Porównaj pismo z rękopisem „Ojczyzny”', 'Compare the handwriting with Ojczyzna')], ['autoportret-1965', t('Zobacz autoportret autora', 'See the writer’s self-portrait')]] },
  'ojczyzna': { title: t('Ojczyzna', 'Ojczyzna'), group: 'Pracownia', links: [['celnik', t('Obejrzyj rękopis „Celnika”', 'Look at the manuscript of Celnik')], ['kwestie-grudniowe', t('Jak wygląda wiersz pisany na maszynie?', 'What does a typescript look like?')]] },
  'celnik': { title: t('Celnik', 'Celnik'), group: 'Pracownia', links: [['dedykacja-szwajcer', t('Porównaj podpis z dedykacją w książce', 'Compare the signature with a dedication')], ['ojczyzna', t('Drugi rękopis: „Ojczyzna”', 'Another manuscript: Ojczyzna')]] },
  'kwestie-grudniowe': { title: t('Kwestie grudniowe', 'Kwestie grudniowe'), group: 'Pracownia', links: [['bylem-jestem', t('Obejrzyj maszynopis „Byłem, jestem”', 'See the typescript of Byłem, jestem')], ['ojczyzna', t('Przejdź do odręcznej „Ojczyzny”', 'See the handwritten Ojczyzna')]] },
  'bylem-jestem': { title: t('Byłem, jestem', 'Byłem, jestem'), group: 'Pracownia', links: [['kwestie-grudniowe', t('Drugi maszynopis: „Kwestie grudniowe”', 'Another typescript: Kwestie grudniowe')], ['celnik', t('Zobacz odręczny zapis „Celnika”', 'See the handwritten Celnik')]] },
} as const satisfies Record<string, Card>;

export type CardId = keyof typeof cards;

const linkedCards: Record<CardId, Card<CardId>> = cards;
export const tableCards = Object.entries(linkedCards).map(([id, card]) => {
  const image = images.get(id);
  if (!image) throw new Error('Brak skanu: ' + id);
  return { ...card, id: id as CardId, image };
});
