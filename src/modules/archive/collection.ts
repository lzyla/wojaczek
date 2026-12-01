export interface ArchiveItem {
  file: string;
  caption: string;
  alt: string;
  source: string;
}

export const institute = 'Instytut Mikołowski · materiały przekazał Marcin Bies';
export const museum = 'Materiały muzealne z Mikołowa · przekazał Marcin Bies';

export const biographyImages: Record<string, ArchiveItem[]> = {
  dziecinstwo: [
    { file: 'edward-1961', caption: 'Edward Wojaczek, ok. 1961. Fot. Rafał Wojaczek.', alt: 'Ojciec poety z dłonią przy twarzy', source: institute },
    { file: 'elzbieta-1961', caption: 'Elżbieta Wojaczek, sierpień 1961. Fot. Rafał Wojaczek.', alt: 'Matka poety siedząca pod drzewem', source: institute },
  ],
  tomy: [
    { file: 'kazimierz-1967', caption: 'Rafał Wojaczek w Kazimierzu Dolnym, 1967.', alt: 'Poeta siedzi pod kamiennym murem', source: institute },
  ],
  marzec68: [
    { file: 'karwia-1968', caption: 'Rafał Wojaczek nad morzem w Karwi, 1968.', alt: 'Wojaczek na plaży', source: institute },
  ],
};

export const trailImages: Record<string, ArchiveItem> = {
  'Dom Rodzinny': { file: 'dom-1985', caption: 'Wejście do domu rodzinnego Wojaczka, Mikołów, 1985.', alt: 'Brama kamienicy z numerem 8 i witryną obok', source: institute },
  'Rynek w Mikołowie': { file: 'rynek-lata-30', caption: 'Restauracja na mikołowskim Rynku, lata 30. XX wieku.', alt: 'Dwie osoby za ladą restauracji', source: museum },
  'I Liceum Ogólnokształcące': { file: 'liceum-1985', caption: 'Elżbieta Wojaczek przed I Liceum Ogólnokształcącym w Mikołowie, 1985.', alt: 'Matka poety przy budynku szkoły', source: institute },
  'Park Planty': { file: 'planty-poczatek-xx', caption: 'Planty w Mikołowie na pocztówce z początku XX wieku.', alt: 'Dawny widok zadrzewionego parku z odręcznym tekstem na dole pocztówki', source: museum },
};

export const poemDocuments: ArchiveItem[] = [
  { file: 'celnik', caption: 'Celnik · rękopis', alt: 'Odręczny zapis wiersza z podpisem u dołu karty', source: institute },
  { file: 'dotknac', caption: 'Dotknąć · rękopis', alt: 'Karta z odręcznymi wersami i tytułem u góry', source: institute },
  { file: 'ojczyzna', caption: 'Ojczyzna · rękopis', alt: 'Strona z ręcznie zapisanym wierszem i wyróżnionym tytułem', source: institute },
  { file: 'kwestie-grudniowe', caption: 'Kwestie grudniowe · maszynopis', alt: 'Maszynopis z nazwiskiem poety w lewym rogu i trzema strofami pod tytułem', source: institute },
  { file: 'bylem-jestem', caption: 'Byłem, jestem · maszynopis', alt: 'Maszynowa wersja wiersza z tytułem pośrodku strony', source: institute },
];
