import { t } from '../services/guide/settings';
import type { Point, Poem, GalleryImage, TimelineEvent, Letter } from '../types';

export const MAP_CENTER: [number, number] = [50.1690, 18.9040];
export const MAP_ZOOM = 15;
export const MAP_DETAIL_ZOOM = 16;

export const POINTS: Point[] = [
  {
    id: "1",
    title: "Dom Rodzinny",
    scene: "home",
    title_en: "Family home",
    description_en: "Rafał Mikołaj Wojaczek was born here on 6 December 1945. A plaque on the façade of this house on Jana Pawła II Street commemorates the poet.",
    category: t("BIOGRAFIA", "BIOGRAPHY"),
    lat: 50.170229,
    lng: 18.905494,
    description: "Kamienica przy ul. Jana Pawła II, w której 6 grudnia 1945 roku urodził się Rafał Mikołaj Wojaczek. Na fasadzie budynku znajduje się tablica pamiątkowa.",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    imageUrl: "/images/dom-rodzinny.jpg",
    duration: "4:20",
    resourceCount: 8,
    arExperience: {
      title: "Nie chcę tu mieszkać",
      hint: "Skieruj aparat na fasadę domu i utrzymaj kadr przez chwilę w centralnym oknie.",
      anchorLabel: "fasadę kamienicy",
      lines: [
        "NIE CHCĘ TU MIESZKAĆ",
        "W TYM DOMU MOICH RODZICÓW",
      ],
      activationRadiusMeters: 80,
      accentColor: "#d44545",
    },
    media: [
      { type: 'text', content: t('Rafał Wojaczek urodził się 6 grudnia 1945 roku w Mikołowie, w kamienicy przy ulicy Jana Pawła II (dawniej ul. 1 Maja). Dom rodzinny stał się pierwszą sceną jego poetyckiego życia. Na fasadzie budynku znajduje się tablica pamiątkowa upamiętniająca poetę — jednego z najważniejszych polskich twórców XX wieku.', "Wojaczek was born here on 6 December 1945. A plaque on the house, on a street once called 1 Maja, marks his birthplace.") },
      { type: 'photo', url: '/images/tablica-pamiatkowa.jpg', caption: 'Tablica pamiątkowa na domu rodzinnym poety' },
      { type: 'gallery', images: [
        { url: '/images/tablica-bliska.jpg', caption: 'Tablica z bliska' },
        { url: '/images/tablica-bok.jpg', caption: 'Tablica — widok z boku' },
        { url: '/images/klatka-schodowa.jpg', caption: 'Klatka schodowa' },
        { url: '/images/klatka-schodowa-2.jpg', caption: 'Klatka schodowa — widok z góry' },
      ]},
      { type: 'text', content: t('Wojaczek dorastał w cieniu górnośląskiej codzienności — między kominami hut a ciszą podmiejskich podwórek. Kamienica, w której się urodził, stała się później symbolem jego poetyckiego początku. Mieszkańcy Mikołowa do dziś wspominają rodzinę Wojaczków.', "He grew up among the courtyards and industrial landscape of Upper Silesia. The family home is still remembered in Mikołów.") },
      { type: 'video', url: 'https://www.youtube.com/embed/Y-MZW5LopKk', platform: 'youtube' },
      { type: 'text', content: t('Film dokumentalny przybliża postać poety — jego dzieciństwo w Mikołowie, trudne relacje rodzinne i pierwsze zetknięcie ze słowem pisanym. Wojaczek od najmłodszych lat wyróżniał się wrażliwością, która później przerodziła się w poetycki geniusz.', "The documentary follows his childhood, family relationships and early interest in writing.") },
      { type: 'poem', title: 'Który skrzywdził', content: 'Nie chcę tu mieszkać\nw tym domu moich rodziców\ngdzie wszystko jest prawdziwe\ni nic nie jest możliwe', background: '#1a1a1a' },
      { type: 'audio', url: '/audio/miejsce-dom.mp3', title: 'Narracja — Dom Rodzinny Wojaczka' },
      { type: 'audio', url: '/audio/wojaczek-wiersz.mp3', title: 'Wojaczek — czytanie wiersza' },
      { type: 'beforeAfter', before: { url: '/images/dom-rodzinny.jpg', label: 'Archiwalne' }, after: { url: '/images/tablica-pamiatkowa.jpg', label: 'Współcześnie' } },
      { type: 'map', lat: 50.170229, lng: 18.905494, zoom: 18 },
    ]
  },
  {
    id: "2",
    title: "Pomnik Rafała Wojaczka",
    scene: "bench",
    title_en: "Rafał Wojaczek monument",
    description_en: "Unveiled on 13 May 2022, this bronze sculpture by Maciej Paździor stands in central Mikołów.",
    category: t("KULTURA", "CULTURE"),
    lat: 50.169595,
    lng: 18.9048505,
    description: "Brązowy pomnik poety autorstwa rzeźbiarza Macieja Paździora, odsłonięty 13 maja 2022 roku w centrum Mikołowa.",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    imageUrl: "/images/wojaczek-tablica.jpg",
    duration: "3:15",
    resourceCount: 5,
    media: [
      { type: 'text', content: t('Pomnik Rafała Wojaczka autorstwa rzeźbiarza Macieja Paździora został odsłonięty 13 maja 2022 roku w centrum Mikołowa. Brązowa rzeźba przedstawia poetę siedzącego na ławce — w okularach przeciwsłonecznych, z papierosem. Jest najnowszym upamiętnieniem twórcy w jego rodzinnym mieście.', "Maciej Paździor’s bronze monument was unveiled on 13 May 2022. It shows the poet seated on a bench, wearing sunglasses and holding a cigarette.") },
      { type: 'photo', url: '/images/wojaczek-portret.jpg', caption: 'Portret Rafała Wojaczka' },
      { type: 'text', content: t('Pomnik przedstawia Wojaczka w charakterystycznej pozie — siedzi na ławce z papierosem, w okularach przeciwsłonecznych. Rzeźbiarz Maciej Paździor oddał zarówno nonszalancję, jak i melancholię poety. Odsłonięcie pomnika było wielkim wydarzeniem kulturalnym Mikołowa.', "The sculptor caught the poet in a relaxed pose. The unveiling brought people together in his home town.") },
      { type: 'video', url: 'https://www.youtube.com/embed/ujjZtBRRh1I', platform: 'youtube' },
      { type: 'text', content: t('Sylwetka poetycka Wojaczka — od debiutu po tragiczny koniec. Film przybliża kontekst literacki i biograficzny twórcy, którego pomnik stał się nowym punktem na kulturalnej mapie Mikołowa.', "The film follows his life as a writer from his debut to his death.") },
      { type: 'poem', title: 'Sezon', content: 'Znowu jest sezon na śmierć\nZnowu jest sezon na krew\nZnowu jest sezon na to\nCo w nas jest najgorsze', background: '#1a1a1a' },
      { type: 'audio', url: '/audio/miejsce-pomnik.mp3', title: 'Narracja — Pomnik Rafała Wojaczka' },
      { type: 'audio', url: '/audio/wojaczek-wiersz.mp3', title: 'Wojaczek — czytanie wiersza' },
      { type: 'map', lat: 50.169595, lng: 18.9048505, zoom: 18 },
    ]
  },
  {
    id: "3",
    scene: "square",
    title: "Rynek w Mikołowie",
    title_en: "Mikołów market square",
    description_en: "The historic market square is the heart of the old town. Its streets and everyday life helped shape the young poet’s imagination.",
    category: t("PRZESTRZEŃ", "TOWNSCAPE"),
    lat: 50.1690927,
    lng: 18.9042214,
    description: "Historyczny rynek starego miasta — centralny plac, który kształtował wyobraźnię młodego Wojaczka i pojawia się w kontekście jego twórczości.",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    imageUrl: "/images/rynek-ratusz.jpg",
    duration: "5:10",
    resourceCount: 7,
    media: [
      { type: 'text', content: t('Rynek w Mikołowie to serce miasta o średniowiecznym układzie urbanistycznym. Wojaczek był obserwatorem codzienności, który w banalnych gestach przechodniów dostrzegał tragizm istnienia. Spacerował tu godzinami, zapamiętując twarze i gesty, które później przetwarzał w poezję.', "The old square follows a medieval street plan. The gestures and faces of passers-by form part of the world evoked on this stop.") },
      { type: 'gallery', images: [
        { url: '/images/rynek-ratusz.jpg', caption: 'Ratusz' },
        { url: '/images/ratusz-noca.jpg', caption: 'Ratusz nocą' },
        { url: '/images/rynek-panorama.jpg', caption: 'Rynek — panorama' },
        { url: '/images/kamienice.jpg', caption: 'Kamienice rynkowe' },
      ]},
      { type: 'text', content: t('Rynek mikołowski zachował średniowieczny układ urbanistyczny. Kamienice pamiętają czasy, gdy młody Wojaczek obserwował stąd życie prowincjonalnego miasteczka. Każda twarz mijana na rynku mogła stać się bohaterem wiersza — poeta czerpał z codzienności jak z niewyczerpanego źródła.', "The town houses surround the square that Wojaczek knew as a young man.") },
      { type: 'poem', title: 'W mieście', content: 'Idę przez miasto które mnie nie zna\nI które ja nie znam\nChoć tu się urodziłem\nI tu pewnie umrę', background: '#2a1a1a' },
      { type: 'video', url: 'https://www.youtube.com/embed/Y-MZW5LopKk', platform: 'youtube' },
      { type: 'text', content: t('Wehikuł czasu cofający nas do świata Wojaczka — poetyckiego outsidera, który w mikołowskim Rynku widział scenę dla swoich egzystencjalnych dramatów. Dziś Rynek jest miejscem corocznych "Dni Wojaczka".', "The film returns to the streets and atmosphere of the poet’s town.") },
      { type: 'map', lat: 50.1690927, lng: 18.9042214, zoom: 19 },
      { type: 'beforeAfter', before: { url: '/images/ratusz-stary.jpg', label: 'Ratusz' }, after: { url: '/images/rynek-ratusz.jpg', label: 'Rynek' } },
      { type: 'audio', url: '/audio/miejsce-rynek.mp3', title: 'Narracja — Rynek w Mikołowie' },
      { type: 'audio', url: '/audio/wojaczek-wiersz.mp3', title: 'Wojaczek — czytanie wiersza' },
    ]
  },
  {
    id: "4",
    scene: "school",
    title: "I Liceum Ogólnokształcące",
    title_en: "Karol Miarka secondary school",
    description_en: "Wojaczek developed his interest in literature and wrote his first poems at this school before leaving for university.",
    category: t("EDUKACJA", "EDUCATION"),
    lat: 50.1679306,
    lng: 18.8941716,
    description: "I LO im. Karola Miarki — szkoła, w której Wojaczek rozwinął talent literacki i napisał pierwsze wiersze, zanim wyjechał na studia.",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    imageUrl: "/images/centrum-panoramio.jpg",
    duration: "3:45",
    resourceCount: 6,
    media: [
      { type: 'text', content: t('I Liceum Ogólnokształcące im. Karola Miarki w Mikołowie — szkoła średnia, w której uczył się Rafał Wojaczek. To właśnie w tych murach rozwinął się jego talent literacki i zainteresowanie poezją. Nauczyciele wspominali, że jego wypracowania zszokowały dojrzałością i mrocznym pięknem.', "Wojaczek attended Karol Miarka secondary school in Mikołów. This stop explores his school years and early writing.") },
      { type: 'photo', url: '/images/wojaczek-portret.jpg', caption: 'Młody Rafał Wojaczek — portret poety' },
      { type: 'timeline', events: [
        { year: '1959', title: 'Początek nauki', description: 'Wojaczek rozpoczyna naukę w liceum ogólnokształcącym w Mikołowie.' },
        { year: '1961', title: 'Pierwsze wiersze', description: 'Powstają pierwsze zachowane utwory poetyckie, podziwiane przez nauczycieli.' },
        { year: '1963', title: 'Matura i wyjazd', description: 'Zdaje maturę w Kędzierzynie. Rozpoczyna studia polonistyczne na Uniwersytecie Jagiellońskim w Krakowie.' },
      ]},
      { type: 'poem', title: 'Szkoła', content: 'Uczyli mnie liter\nA ja uczyłem się krzyczeć\nUczyli mnie liczb\nA ja liczyłem dni do ucieczki', background: '#1a1a2a' },
      { type: 'text', content: t('Nauczyciele wspominali Wojaczka jako ucznia niezwykłego — milczącego, zamkniętego, ale piszącego wypracowania, które wprawiały w osłupienie dojrzałością i mrocznym pięknem. Już w liceum było jasne, że rodzi się wielki talent.', "Teachers recalled a quiet student whose writing stood out.") },
      { type: 'video', url: 'https://www.youtube.com/embed/ujjZtBRRh1I', platform: 'youtube' },
      { type: 'text', content: t('Wojaczek zdał maturę w liceum wieczorowym w Kędzierzynie w 1963 roku. Następnie krótko studiował polonistykę na Uniwersytecie Jagiellońskim. W 1964 roku przeniósł się do Wrocławia.', "Wojaczek took his school-leaving exam in Kędzierzyn in 1963. He briefly studied Polish literature at the Jagiellonian University in Kraków and moved to Wrocław in 1964.") },
      { type: 'audio', url: '/audio/miejsce-liceum.mp3', title: 'Narracja — Liceum w Mikołowie' },
      { type: 'map', lat: 50.1679306, lng: 18.8941716, zoom: 17 },
    ]
  },
  {
    id: "5",
    scene: "culture",
    title: "Miejski Dom Kultury",
    title_en: "Municipal cultural centre",
    description_en: "The centre at Rynek 19 hosts literary meetings and events devoted to Wojaczek’s work.",
    category: t("KULTURA", "CULTURE"),
    lat: 50.1696433,
    lng: 18.904414,
    description: "MDK przy Rynku 19 — centrum życia kulturalnego Mikołowa, miejsce spotkań literackich i wydarzeń poświęconych twórczości Wojaczka.",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    imageUrl: "/images/instytut.jpg",
    duration: "2:55",
    resourceCount: 5,
    media: [
      { type: 'text', content: t('Miejski Dom Kultury mieści się przy Rynku 19 w zabytkowym budynku. Instytucja organizuje wydarzenia kulturalne, w tym spotkania literackie i wydarzenia poświęcone twórczości Wojaczka. To tutaj odbywają się coroczne "Dni Wojaczka" — festiwal poetycki przyciągający miłośników literatury z całej Polski.', "The cultural centre at Rynek 19 occupies a historic building and hosts local cultural events.") },
      { type: 'photo', url: '/images/instytut.jpg', caption: 'Instytut Mikołowski im. Rafała Wojaczka' },
      { type: 'text', content: t('Instytut Mikołowski im. Rafała Wojaczka to jedno z najważniejszych miejsc literackich na Śląsku. Organizowane tu wydarzenia — spotkania autorskie, wieczory poetyckie, warsztaty — kultywują pamięć o poecie i inspirują kolejne pokolenia twórców.', "The Mikołów Institute is a literary centre in Silesia that preserves the memory of the poet.") },
      { type: 'video', url: 'https://www.youtube.com/embed/Y-MZW5LopKk', platform: 'youtube' },
      { type: 'audio', url: '/audio/miejsce-mdk.mp3', title: 'Narracja — Miejski Dom Kultury' },
      { type: 'text', content: t('Coroczne "Dni Wojaczka" przyciągają poetów, krytyków i miłośników literatury z całej Polski. To wydarzenie sprawia, że Mikołów — niewielkie śląskie miasto — staje się na kilka dni stolicą polskiej poezji.', "The annual Wojaczek Days bring poets, critics and readers to Mikołów.") },
      { type: 'poem', title: 'Który nie był', content: 'Byłem, który nie był\nKochałem, który nie kochał\nUmarłem, który nie umarł\nZostałem, który nie został', background: '#1a2a1a' },
    ]
  },
  {
    id: "6",
    scene: "park",
    title: "Park Planty",
    title_en: "Planty Park",
    description_en: "This listed municipal park was part of the landscape of Wojaczek’s youth. Its paths offer a quiet stop on the walk.",
    category: t("PRZESTRZEŃ", "TOWNSCAPE"),
    lat: 50.1691212,
    lng: 18.9016419,
    description: "Zabytkowy park miejski wpisany do rejestru zabytków — zielona przestrzeń refleksji, element krajobrazu młodości poety.",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    imageUrl: "/images/park-planty.jpg",
    duration: "3:30",
    resourceCount: 5,
    media: [
      { type: 'text', content: t('Małe Planty — zabytkowy park miejski w centrum Mikołowa, tuż obok Rynku. Zielona przestrzeń, która stanowiła element krajobrazu dzieciństwa i młodości poety. Park jest wpisany do rejestru zabytków. Tu Wojaczek spacerował godzinami, szukając samotności i inspiracji wśród starych drzew.', "Małe Planty is a listed town park close to the market square.") },
      { type: 'gallery', images: [
        { url: '/images/park-planty.jpg', caption: 'Park Planty' },
        { url: '/images/park-alejki.jpg', caption: 'Alejki parkowe' },
        { url: '/images/park-teznia.jpg', caption: 'Tężnia solankowa' },
        { url: '/images/park-drzewa.jpg', caption: 'Drzewa w parku' },
      ]},
      { type: 'text', content: t('Park Planty to zielona oaza w sercu Mikołowa — miejsce, gdzie czas płynie wolniej. Stare drzewa pamiętają czasy, gdy młody Wojaczek szukał tu samotności. Dziś park z tężnią solankową przyciąga spacerowiczów, ale zachował swój kontemplacyjny charakter.', "Mature trees and quiet paths give this part of central Mikołów a different pace.") },
      { type: 'poem', title: 'Drzewa', content: 'Drzewa stoją jak strażnicy\nMoich snów zapomnianych\nIch korzenie sięgają tam\nGdzie ja nigdy nie dotrę', background: '#1a1a1a' },
      { type: 'video', url: 'https://www.youtube.com/embed/ujjZtBRRh1I', platform: 'youtube' },
      { type: 'audio', url: '/audio/miejsce-park.mp3', title: 'Narracja — Park Planty' },
      { type: 'map', lat: 50.1691212, lng: 18.9016419, zoom: 17 },
    ]
  },
  {
    id: "7",
    scene: "street",
    title: "Ulica Rafała Wojaczka",
    title_en: "Rafał Wojaczek Street",
    description_en: "A street in southern Mikołów bears the poet’s name, commemorating him in his home town.",
    category: t("LITERATURA", "LITERATURE"),
    lat: 50.159736,
    lng: 18.9034672,
    description: "Ulica w południowej części Mikołowa nazwana imieniem poety — trwałe upamiętnienie Wojaczka w topografii jego rodzinnego miasta.",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
    imageUrl: "/images/deptak-kamienice.jpg",
    duration: "2:20",
    resourceCount: 5,
    media: [
      { type: 'text', content: t('Ulica Rafała Wojaczka — jednokierunkowa ulica mieszkalna w południowej części Mikołowa. Nadanie nazwy ulicy stanowi trwałe upamiętnienie poety w topografii jego rodzinnego miasta. To symboliczny gest, który sprawia, że imię Wojaczka na stałe wpisało się w codzienność Mikołowa.', "A residential street in southern Mikołów carries the poet’s name.") },
      { type: 'photo', url: '/images/grob.jpg', caption: 'Grób Rafała i Andrzeja Wojaczków' },
      { type: 'photo', url: '/images/tablica-nagrobkowa.jpg', caption: 'Tablica nagrobkowa poety' },
      { type: 'text', content: t('Nadanie ulicy imienia Wojaczka było kontrowersyjne — poeta za życia bywał persona non grata, a jego twórczość szokuje do dziś. Jednak z perspektywy czasu stało się jasne, że Mikołów wydał jednego z najważniejszych polskich poetów powojennych.', "Naming the street after Wojaczek reflects changing attitudes to his place in the town’s history.") },
      { type: 'video', url: 'https://www.youtube.com/embed/Y-MZW5LopKk', platform: 'youtube' },
      { type: 'text', content: t('Wojaczek zmarł 11 maja 1971 roku we Wrocławiu, mając zaledwie 25 lat. Spoczywa na cmentarzu św. Wawrzyńca we Wrocławiu.', "Wojaczek died on 11 May 1971 in Wrocław, aged twenty-five. He is buried in St Lawrence Cemetery.") },
      { type: 'poem', title: 'Adres', content: 'Mój adres jest prosty\nMiędzy narodzinami a śmiercią\nMiędzy krzykiem a milczeniem\nMiędzy Mikołowem a nigdzie', background: '#1a1a2a' },
      { type: 'audio', url: '/audio/miejsce-ulica.mp3', title: 'Narracja — Ulica Rafała Wojaczka' },
    ]
  }
];

export const POEMS: Poem[] = [
  {
    id: "p1",
    title: "Sezon",
    year: "1965",
    content: `Jest poręcz
ale nie ma schodów
Jest ja
ale mnie nie ma
Jest zimno
ale nie ma ciepłych skór zwierząt
niedźwiedzich futer lisich kit
Od czasu kiedy jest mokro
jest bardzo mokro
ja kocha mokro
na placu, bez parasola
Jest ciemno
jest ciemno jak najciemniej
mnie nie ma
Nie ma spać
Nie ma oddychać
Żyć nie ma
Tylko drzewa się ruszają
niepospolite ruszenie drzew
rodzą czarnego kota
który przebiega wszystkie drogi`
  },
  {
    id: "p2",
    title: "Który skrzywdził",
    year: "1967",
    content: `Który skrzywdził małego chłopca
Ten niech się nie odzywa
Ten niech siada i czeka
Godzinami
Niech siedzi cicho
Jak skrzywdzony chłopiec
W kącie pokoju
Na podłodze
Niech zaciska pięści
I niech milczy
Bo gdyby się odezwał
Umarłby ze wstydu`
  },
  {
    id: "p3",
    title: "Który nie był",
    year: "1970",
    content: `Który nie był
a jednak
Który był
a przecież go nie ma
Który umarł
a ciągle się rodzi
w oku kamery
w ustach aktora
w rękach czytelnika
Który nie był sobą
był każdym z nas`
  },
  {
    id: "p4",
    title: "Prośba",
    year: "1966",
    content: `Dać mi miotłę bym zamiótł publiczny plac
Albo kobietę bym ją kochał i zapładniał
Dać mi ojczyznę bym opiewał
Pejzaż lub ustrój lżył czy chwalił rząd
Przedstawić mi człowieka bym ujrzał jego wielkość
Czy nędzę i opisał w ciekawych słowach
Wskazać mi zakochanych bym się wzruszył
Posłać mnie do szpitala. Na komunalny cmentarz
Urządzić mi teatr igrzyska sportowe
Wojnę żniwa we wsi festyn w mieście
Albo nauczyć mnie prowadzić samochód pisać na maszynie
Zmusić do nauki języków czytania gazet
A ostatecznie dać mi choć wódki żebym pił
I potem rzygał bo poetów należy używać`
  },
  {
    id: "p5",
    title: "Krzyż",
    year: "1966",
    content: `Ja jestem pozioma
Ty jesteś pionowy
Ty jesteś góra
Ja jestem dolina
Ja jestem Ziemia
Ty jesteś Słońce
Ja jestem tarcza
Ty jesteś miecz
Ja jestem rana
Ty jesteś ból
Ja jestem noc
Ty jesteś Bóg
Ty jesteś ogień
Ja jestem woda
Ja jestem naga
Ty jesteś we mnie
Ja jestem pozioma
Ale nie zawsze
Ty jesteś pionowy
Ale do czasu
Ja jestem pionowa
Góra orgazmu
Ty jesteś pionowy
Przy mnie`
  },
  {
    id: "p6",
    title: "Reszta krwi",
    year: "1967",
    content: `Widzisz
to jest Ziemia
Wygląda jak gwiazda
na dnie
łzy
Moja kochana nie wiem
co tam świeci, to pewnie
boża krówka
Mój kochany powiem:
to reszta naszej krwi
glob
prześwieca`
  }
];

export const GALLERY_IMAGES: GalleryImage[] = [
  { id: "g1", url: "/images/wojaczek-portret.jpg", title: "Portret Rafała Wojaczka" },
  { id: "g2", url: "/images/dom-rodzinny.jpg", title: "Dom Rodzinny Poety" },
  { id: "g3", url: "/images/tablica-pamiatkowa.jpg", title: "Tablica Pamiątkowa" },
  { id: "g4", url: "/images/rynek-ratusz.jpg", title: "Rynek z Ratuszem" },
  { id: "g5", url: "/images/klatka-schodowa.jpg", title: "Klatka schodowa domu poety" },
  { id: "g6", url: "/images/park-planty.jpg", title: "Park Planty" },
  { id: "g7", url: "/images/grob.jpg", title: "Grób poety" },
  { id: "g8", url: "/images/ratusz-noca.jpg", title: "Ratusz nocą" },
];

export const TIMELINE_EVENTS: TimelineEvent[] = [
  { year: "1945", title: "Narodziny", description: "6 grudnia w Mikołowie przychodzi na świat Rafał Mikołaj Wojaczek." },
  { year: "1959", title: "Liceum", description: "Rozpoczyna naukę w I LO im. Karola Miarki w Mikołowie." },
  { year: "1963", title: "Studia w Krakowie", description: 'Po maturze podejmuje studia polonistyczne na Uniwersytecie Jagiellońskim.' },
  { year: "1965", title: "Debiut", description: "Jego wiersze ukazują się w pierwszym numerze miesięcznika „Poezja”." },
  { year: "1969", title: "Sezon", description: 'Ukazuje się debiutancki tom wierszy "Sezon", który staje się sensacją literacką.' },
  { year: "1970", title: "Inna bajka", description: 'Wydanie drugiego tomu "Inna bajka". Wojaczek staje się ikoną buntu.' },
  { year: "1971", title: "Śmierć", description: "11 maja we Wrocławiu poeta popełnia samobójstwo w wieku 25 lat." },
  { year: "1999", title: "Film", description: 'Premiera filmu "Wojaczek" w reżyserii Lecha Majewskiego. Nagroda za reżyserię na FPFF w Gdyni.' },
  { year: "2022", title: "Pomnik", description: "13 maja odsłonięcie brązowego pomnika Wojaczka autorstwa Macieja Paździora w centrum Mikołowa." }
];

export const LETTERS: Letter[] = [
  {
    id: "l1",
    to: "Matki",
    date: "1964",
    excerpt: "Piszę do Ciebie, bo tylko Ty potrafisz zrozumieć ten ciężar, który noszę pod powiekami. Mikołów jest teraz taki szary, jakby ktoś wyssał z niego całe światło."
  },
  {
    id: "l2",
    to: "Brata",
    date: "1967",
    excerpt: "Słowa są jedyną rzeczą, która mnie jeszcze trzyma przy życiu. Reszta to tylko dekoracje, teatr dla ubogich duchem."
  },
  {
    id: "l3",
    to: "Przyjaciela",
    date: "1970",
    excerpt: "Wrocław mnie dusi. Tęsknię za spokojem mikołowskich uliczek, choć wiem, że tam też nie zaznałbym ukojenia."
  }
];
