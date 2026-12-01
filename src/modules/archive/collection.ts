import { t } from '../../services/guide/settings';
export interface ArchiveItem {
  file: string;
  caption: string;
  alt: string;
  source: string;
}

export const institute = t('Instytut Mikołowski · materiały przekazał Marcin Bies', 'Mikołów Institute · materials supplied by Marcin Bies');
export const museum = t('Materiały muzealne z Mikołowa · przekazał Marcin Bies', 'Museum materials from Mikołów · supplied by Marcin Bies');

export const biographyImages: Record<string, ArchiveItem[]> = {
  dziecinstwo: [
    { file: 'edward-1961', caption: t('Edward Wojaczek, ok. 1961. Fot. Rafał Wojaczek.', "Edward Wojaczek, circa 1961. Photograph by Rafał Wojaczek."), alt: t('Ojciec poety z dłonią przy twarzy', "The poet’s father with his hand by his face"), source: institute },
    { file: 'elzbieta-1961', caption: t('Elżbieta Wojaczek, sierpień 1961. Fot. Rafał Wojaczek.', "Elżbieta Wojaczek, August 1961. Photograph by Rafał Wojaczek."), alt: t('Matka poety siedząca pod drzewem', "The poet’s mother sitting beneath a tree"), source: institute },
  ],
  tomy: [
    { file: 'kazimierz-1967', caption: t('Rafał Wojaczek w Kazimierzu Dolnym, 1967.', "Rafał Wojaczek in Kazimierz Dolny, 1967."), alt: t('Poeta siedzi pod kamiennym murem', "The poet sitting against a stone wall"), source: institute },
  ],
  marzec68: [
    { file: 'karwia-1968', caption: t('Rafał Wojaczek nad morzem w Karwi, 1968.', "Rafał Wojaczek on the coast at Karwia, 1968."), alt: t('Wojaczek na plaży', "Wojaczek on the beach"), source: institute },
  ],
};

export const trailImages: Record<string, ArchiveItem> = {
  'Dom Rodzinny': { file: 'dom-1985', caption: t('Wejście do domu rodzinnego Wojaczka, Mikołów, 1985.', "Entrance to the Wojaczek family home, Mikołów, 1985."), alt: t('Brama kamienicy z numerem 8 i witryną obok', "A doorway marked number 8 beside a shop window"), source: institute },
  'Rynek w Mikołowie': { file: 'rynek-lata-30', caption: t('Restauracja na mikołowskim Rynku, lata 30. XX wieku.', "Restaurant on Mikołów market square, 1930s."), alt: t('Dwie osoby za ladą restauracji', "Two people behind a restaurant counter"), source: museum },
  'I Liceum Ogólnokształcące': { file: 'liceum-1985', caption: t('Elżbieta Wojaczek przed I Liceum Ogólnokształcącym w Mikołowie, 1985.', "Elżbieta Wojaczek outside the secondary school in Mikołów, 1985."), alt: t('Matka poety przy budynku szkoły', "The poet’s mother outside the school building"), source: institute },
  'Park Planty': { file: 'planty-poczatek-xx', caption: t('Planty w Mikołowie na pocztówce z początku XX wieku.', "Planty Park on an early twentieth-century postcard."), alt: t('Dawny widok zadrzewionego parku z odręcznym tekstem na dole pocztówki', "A tree-lined park, with handwriting beneath the picture"), source: museum },
};

export const poemDocuments: ArchiveItem[] = [
  { file: 'celnik', caption: t('Celnik · rękopis', "Celnik · manuscript"), alt: t('Odręczny zapis wiersza z podpisem u dołu karty', "A handwritten poem with a signature at the bottom"), source: institute },
  { file: 'dotknac', caption: t('Dotknąć · rękopis', "Dotknąć · manuscript"), alt: t('Karta z odręcznymi wersami i tytułem u góry', "A handwritten page with the title at the top"), source: institute },
  { file: 'ojczyzna', caption: t('Ojczyzna · rękopis', "Ojczyzna · manuscript"), alt: t('Strona z ręcznie zapisanym wierszem i wyróżnionym tytułem', "A handwritten poem with its title emphasised"), source: institute },
  { file: 'kwestie-grudniowe', caption: t('Kwestie grudniowe · maszynopis', "Kwestie grudniowe · typescript"), alt: t('Maszynopis z nazwiskiem poety w lewym rogu i trzema strofami pod tytułem', "A typescript with the poet’s name at top left and three stanzas beneath the title"), source: institute },
  { file: 'bylem-jestem', caption: t('Byłem, jestem · maszynopis', "Byłem, jestem · typescript"), alt: t('Maszynowa wersja wiersza z tytułem pośrodku strony', "A typewritten poem with the title centred"), source: institute },
];
