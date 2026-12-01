import { t } from '../../services/guide/settings';
// ── Dane biografii Rafała Wojaczka ──
// Oparte na: Bogusław Kierc, "Rafał Wojaczek. Prawdziwe życie bohatera" (2007)

export interface BiographySection {
  id: string;
  title: string;
  content: string; // paragraphs separated by \n\n
}

export interface TimelineEvent {
  year: string;
  title: string;
  summary: string;
  detail: string;
  type: 'life' | 'poetry' | 'death';
}

export const BIOGRAPHY_SECTIONS: BiographySection[] = [
  {
    id: 'narodziny',
    title: t('Narodziny', "Birth"),
    content: t(`Przyjście na świat Rafała Wojaczka było dla rodziców swoistym prezentem. Urodził się szóstego grudnia 1945 roku, w dniu świętego Mikołaja, o godzinie 21:45, w kamienicy przy ulicy 1 Maja 8 w Mikołowie. Otrzymał imiona Rafał Grzegorz Mikołaj. Dziesięć dni później, szesnastego grudnia, został ochrzczony w kościele pod wezwaniem Świętego Wojciecha.

Ojciec, Edward Wojaczek, był nauczycielem — uczył matematyki i języka niemieckiego w mikołowskim gimnazjum. Już czternastego lutego 1945 roku, trzy tygodnie po wkroczeniu Armii Czerwonej do pobliskich Gliwic, rozpoczął powojenną pracę pedagogiczną. Matka, Elżbieta z domu Sobecka, również była nauczycielką. Dom przy ulicy 1 Maja 8 — ten sam, w którym dzisiaj mieści się Instytut Mikołowski — stał się kolebką jednego z najważniejszych poetów polskiej powojennej literatury.

Rafał miał starszego brata Piotra, urodzonego około 1933 roku, i młodszego Andrzeja, który przyszedł na świat dwa lata po nim. Była jeszcze siostra Kasia, urodzona około 1940 roku, która zmarła na dyfteryt we wrześniu tego samego roku, mając niespełna pięć lat. Rodzina Wojaczków została wówczas wyeksmitowana z kamienicy przy ulicy Kościelnej — sąsiedzi złożyli petycję do niemieckich władz, że nie życzą sobie mieszkać obok „polskiego nacjonalisty". Uciekli do rodzinnych Jejkowic. Dzieci zachorowały. Piotr wyzdrowiał, ale Kasia dusiła się — najbliższy lekarz, Niemiec z Rybnika, odmówił pomocy.

Ta utrata naznaczyła rodzinę milczeniem. Nigdy o Kasi głośno nie mówiono. Ale Rafał niósł ją w sobie. Lata później, już we Wrocławiu, stawał nagle na ulicy, przerywał rozmowę i tłumaczył: „Siostra, znowu siostra mnie woła". W najwcześniejszych brulionach poetyckich, jeszcze sprzed debiutu, pojawiają się próby wierszy z wezwaniem do niej — „śniąc w tej katedrze boga uwierzyłem siostro / że ciebie nie ma wcale zmiłuj się nad nami".`, "Rafał Wojaczek was born on 6 December 1945 in Mikołów, in the house at 8 ulica 1 Maja, now Jana Pawła II Street. His parents Edward and Elżbieta were teachers."),
  },
  {
    id: 'dziecinstwo',
    title: t('Dzieciństwo w Mikołowie', "Childhood in Miko\u0142\u00f3w"),
    content: t(`Mikołów lat pięćdziesiątych był małym miastem na granicy Górnego Śląska. Nowa Polska Ludowa dopiero się konsolidowała — wokół dokonywały się dramatyczne przekształcenia rzeczywistości. Na pierwszomajowych pochodach sprzedawano kiełbasę z ciężarówek, robotnicy i robotnice tańczyli rosyjskie tańce. Siedmioletni Rafał pozował do zdjęcia z ojcem i bratem Andrzejem, przekornie uśmiechnięty, z transparentami w tle.

Mieszkanie przy ulicy 1 Maja 8 liczyło sto czterdzieści metrów kwadratowych. Pokój chłopców — Rafała i Andrzeja — stał się ich autonomiczną republiką dopiero po wyjeździe Piotra na studia. W centrum stało biurko, które zastępowało im stół pingpongowy, ołtarz i podium. W jego szufladach kryły się stosy fotografii — skutek prawdziwej manii fotografowania, której oddawał się przede wszystkim ojciec. Rafał przejął ją po nim, z większym wyrafinowaniem i ambicjami artystycznymi.

Dom pachniał węglem z pieca kaflowego i drewnem z drewutni na podwórzu. W kuchni stał stary żeliwny zlew, emaliowany, z jednym kranem na zimną wodę. Według dosięgania do niego mierzyło się, ile przybyło wzrostu. Ten zlew — banalny sprzęt domowy — pojawi się później w wierszach Wojaczka jako rekwizyt graniczny między dzieciństwem a dorosłością.

Andrzej wspominał, jak trzynastoletni Rafał objaśniał mu istotę nieskończoności wszechświata. Andrzej spostrzegł wówczas przy remontowanej ulicy tablicę z napisem KONIEC. Takie anegdoty, pozornie błahe, odsłaniają temperament chłopca, który w codzienności szukał metafizycznych pęknięć. Chłopca, który w liście do „Błękitnej Sztafety" — cyklicznej audycji radiowej dla młodzieży — zaprezentował format intelektualny daleko przekraczający jego czternaście lat.`, "Rafał grew up with his brothers in the family flat. Photography was a shared interest. The family photographs on this page include images he took of his parents."),
  },
  {
    id: 'harcerstwo',
    title: t('Harcerstwo i dojrzewanie', "Scouting and adolescence"),
    content: t(`Harcerstwo było dla Rafała ważnym doświadczeniem formacyjnym. Uczestniczył w obozie w Gdyni, chodził na zbiórki, poznawał rówieśników spoza Mikołowa. Szczególne znaczenie miał legendarny HOW — Harcerski Ośrodek Wodny w Wiśle Wielkiej. Tam, na obozie wodnym, spotkał Stefanię Cisek, dwa lata młodszą licealistkę. Była jego pierwszą poważną fascynacją. Pisał do niej długie, gęste listy pełne lektur, przemyśleń, tęsknoty.

Dwudziestego pierwszego sierpnia 1962 roku odbył pełny rejs morski na żaglowcu „Arka" jako bosman-praktykant. To doświadczenie — rozległość morza, rytm fal, fizyczny wysiłek — utrwaliło się w nim jako jedno z nielicznych wspomnień czystej radości.

W liceum imienia Karola Miarki w Mikołowie zaczęły się konflikty. Rafał nie pasował do szkolnej dyscypliny. Był zbyt ostry, zbyt inteligentny, zbyt niespokojny. Czytał obsesyjnie — Manna, Dostojewskiego, Kafkę, Camusa. Rilkego, Rimbauda, Baudelaire'a. Kochanowskiego, Sępa-Szarzyńskiego, Mickiewicza, Norwida, Miłosza. Ten monstrualny nawyk czytania nie był kursem literackim — był ascezą, odsłanianiem życia z powłok nakładanych na nie przez systemy wychowawcze.

Około szesnastego roku życia, w Kędzierzynie, gdzie pracował ojciec, doszło do pierwszej próby samobójczej. Odkręcił kurki pieca gazowego. Przeżył. Wydarzenie to, choć zakryte milczeniem rodziny, stało się zapowiedzią wzorca, który będzie się powtarzał — desperackiego gestu balansującego na granicy gry i prawdy.`, "Scouting gave Wojaczek opportunities to travel and sail. As a teenager he also read widely and began developing his own literary interests."),
  },
  {
    id: 'krakow',
    title: t('Kraków — studia i inicjacja', "Studying in Krak\u00f3w"),
    content: t(`Jesienią 1963 roku Rafał Wojaczek rozpoczął studia polonistyczne na Uniwersytecie Jagiellońskim. Zamieszkał w akademiku „Żaczek" przy ulicy 3 Maja. Jego współlokatorem został Jerzy Kronhold — ich spotkanie miało charakter znaku: obaj pojawili się tego samego dnia z tym samym tomem „Sensu poetyckiego" Juliana Przybosia. Książka okazała się „znakiem rozpoznawczym" przynależności do „braci surowszej reguły".

Kraków tamtych lat był miastem poetyckich fermentów. Studiowali wówczas Julian Kornhauser, Adam Zagajewski, Helmut Kajzar. Sam Przyboś — ówczesny arcymistrz i najwyższy prawodawca polskiej poezji — pojawiał się w „Żaczku". Jego przykazanie „Pisz tak, jakby słowa miały być ostatnimi twoimi słowami, jakbyś pisał testament" stało się dla Rafała miarą, do której pragnął przyłożyć swoje pisanie. Zanim zaczął tę miarę przykładać do swojego życia.

Rafał żył oszczędnie. Sześćset złotych przysyłanych z domu przeznaczał głównie na książki. Żywił się w barach mlecznych — bułka z mlekiem na śniadanie, naleśniki na obiad. Bywało, że jadł bułki znalezione na śmietnikach. Ale to wygłodzenie było czymś więcej niż biedą studencką — było cierpliwym stwarzaniem bohatera, który miał go zastąpić.

Nocne wędrówki po Krakowie układały się w oniryczny labirynt. Jego drogi krakowskie, wbrew pozorom, były wytyczone dawnym szlakiem ojca, który krótko studiował teologię. Ale Rafał nie szukał ojca — szukał syna. Tego pisanego dużą literą, przychodzącego nie z Pisma Świętego wprost, lecz z pism Dostojewskiego.`, "In 1963 he began studying Polish literature at the Jagiellonian University. He lived in the Żaczek student residence and encountered a new circle of writers."),
  },
  {
    id: 'szpital',
    title: t('Szpital psychiatryczny', "Hospital and writing"),
    content: t(`We wrześniu 1964 roku Rafał żyletką przeciął tętnicę i odkręcił kurki gazowe. Przeżył, ale trafił do krakowskiej kliniki psychiatrycznej. Prowadził tam dziennik — drobiazgowy, bezlitosny zapis codzienności szpitalnej. Te notatki, później przetworzone w poemat prozą „Sanatorium", stały się jednym z najbardziej przejmujących dokumentów jego pisarstwa.

W klinice poznał Annę Kowalską — studentkę medycyny odbywającą praktykę pielęgniarską. Była piękna, konkretna, z innego świata niż jego poetyckie obsesje. Ich spotkanie miało w sobie coś z fatalnej logiki — poeta spotyka pielęgniarkę w szpitalu dla umysłowo chorych.

Szpital nie był dla Rafała tylko miejscem leczenia. Był laboratorium doświadczeń granicznych, przestrzenią, w której granice między normą a szaleństwem, między życiem a śmiercią okazywały się absurdalnie cienkie. Bohater jego „Sanatorium", Piotr G. Sobecki, przedstawiony jest w całej nędzy codziennego bytowania, w beznadziei alkoholowych pocieszeń, w upokorzeniu bezsilnością motywowaną wymaganiami powołania.

To doświadczenie psychiatryczne nie było jednorazowe. Rafał wielokrotnie wracał do szpitali. Każdy pobyt zasilał jego pisarstwo, ale też pogłębiał spiralę samozniszczenia, którą sam w sobie obserwował z chirurgiczną precyzją.`, "In Kraków he received psychiatric care and kept a hospital diary. That experience later informed his work on Sanatorium."),
  },
  {
    id: 'debiut',
    title: t('Debiut w „Poezji"', "First publication"),
    content: t(`W grudniu 1965 roku w miesięczniku „Poezja" ukazały się pierwsze opublikowane wiersze Rafała Wojaczka. Polecił go Tymoteusz Karpowicz — jeden z nielicznych, którzy od początku rozpoznali skalę jego talentu. To Karpowicz stał się mentorem, mistrzem, surowym sędzią i obrońcą Wojaczka w środowisku literackim.

Debiut w „Poezji" był momentem przełomowym. Rafał miał dwadzieścia lat i nagle stał się widoczny. Jego wiersze uderzały bezkompromisowością, cielesnością języka, zderzeniem sacrum z profanum. Pisał tak, jak nikt przed nim w polskiej poezji nie pisał — z etyczną brutalnością, która zawłaszczała obszary strzeżone przez publiczne i polityczne tabu.

Julian Przyboś, współredaktor „Poezji", rozpoznał w nim talent, choć styl Wojaczka był czymś zupełnie obcym wobec awangardowej poetyki Przybosia. Rafał nie był epigonem niczyjego stylu. Jego poetyka — którą Kierc nazywa „chirurgią językiem" — wyrastała z Rimbauda i Baudelaire'a, ale przeszczepiona na grunt polszczyzny nabrała zupełnie nowego, brutalnego życia.

Publikował również w „Odrze", głównym wrocławskim magazynie literackim. Wrocław, do którego przeniósł się na polonistykę, stał się jego miastem — areną życia i autodestrukcji, sceną, na której rozgrywał się dramat „prawdziwego bohatera".`, "In December 1965 his poems appeared in the literary journal Poezja. Tymoteusz Karpowicz supported his early work."),
  },
  {
    id: 'milosc',
    title: t('Miłość i małżeństwo', "Marriage and family"),
    content: t(`Jedenastego stycznia 1966 roku Rafał Wojaczek poślubił Annę Kowalską. Świadkiem na ślubie był Rudolf Szwajcera, kolega szkolny. Małżeństwo trwało zaledwie kilka miesięcy, ale jego owocem była córka Dagmara, urodzona piętnastego czerwca 1966 roku.

Anna była z innego świata — konkretna, racjonalna, medyczna. Rafał potrzebował kobiety jako lustra, w którym mógłby ujrzeć swojego bohatera. Ale lustro musiało być wystarczająco twarde, żeby nie pęknąć od tego, co w nim zobaczył. Anna nie pękła — odeszła.

Wiosną 1966 roku w życiu Rafała pojawiła się Teresa Ziomber. Ich związek, trwający do listopada 1969 roku, stał się jednym z najintensywniejszych doświadczeń jego życia. Teresa była muzą — nie w sentymentalnym, poetyckim sensie, lecz jako realna kobieta, do której pisał listy pełne teologicznych rozważań, erotycznych wizji i rozpaczliwej czułości. W liście do niej z 25 kwietnia 1966 roku wyznał swoją „żydowskość" — „to moje myślenie talmudyczne, quasi-dialektyczne, bo nie zmierzające do syntezy, lecz raczej obracające się po obwodzie, dążące do zamknięcia koła".

Kobiety w życiu Wojaczka były czymś więcej niż kochankami. Były postaciami w dramacie, który reżyserował ze swoim bohaterem. „Mówię do Ciebie, jak chłopiec" — pisał do Stefy. „Będziesz mnie pamiętać jako wesołego chłopca". A potem dodawał: „Stałaś się dla mnie czymś niedostępnym, zbyt idealnym, zbyt wysoko jesteś".`, "He married Anna Kowalska in January 1966. Their daughter Dagmara was born in June."),
  },
  {
    id: 'wroclaw',
    title: t('Wrocław — tworzenie i autodestrukcja', "Writing in Wroc\u0142aw"),
    content: t(`Wrocław stał się areną głównego aktu dramatu Rafała Wojaczka. Mieszkał przy ulicy Stolarskiej 76. Publikował, pisał obsesyjnie, pił. Bywał w Klubie Muzyki i Literatury, w Związku Literatów. Znał wszystkich i wszyscy znali jego. Ale to poznanie miało podwójne dno — ludzie znali Wojaczka-legendę, postać z anegdot o wyskokach przez okno i bitkach z portierami.

Dwudziestego października 1967 roku doszło do słynnego incydentu w Związku Twórczych we Wrocławiu. Pijany Rafał próbował wejść siłą do lokalu, strofował prezesa przy delegacji niemieckiej, uderzył portiera w szczękę. Protokół milicyjny jest suchy — imię, nazwisko, data urodzenia, adres, zarzut. Ale Rafał przetworzył tę historię w groteskową litanię na cześć portiera — „Męczenniku obowiązku, chwalebny wzorze gorliwego wypełniania powinności..."

Opowiadano o nim z mieszanką podziwu i przerażenia. O przejściach przez szklane drzwi, o wyskokach z drugiego piętra, o zgubionym buciku szukanym przez nieszczęsnego, a nieposzkodowanego skoczka. O wściekłości na siebie, kiedy zadźgawszy się w szyję, uratowany, musiał zapłacić za czterdzieści szwów. Ale on sam tej sympatii dla swojego bohatera nie podzielał, skłonny raczej trzymać z tymi, których krzywdził.

W tym chaosie powstawały wiersze o przejmującej precyzji formalnej. To był paradoks Wojaczka: poezja buntu, łamiąca wszelkie reguły, wykrystalizowywała rygorystyczne formy wiersza regularnego. Dobrze wychowany, wrażliwy młodzieniec wcielał się w postać „Tego skurwysyna Wojaczka, poety".`, "In Wrocław he took part in the city’s literary life. Bodies, identity and the limits of language became recurring subjects in his writing."),
  },
  {
    id: 'tomy',
    title: t('Tomy poetyckie', "Poetry collections"),
    content: t(`W 1969 roku ukazał się pierwszy tom — „Sezon". Zawierał wiersze pisane od 1965 roku, około czterdziestu tekstów. Tytuł, nawiązujący do Rimbauda i jego „Sezonu w piekle", nie był przypadkowy. Wojaczek traktował Rimbauda jak brata — pokrewnego duchem, nie stylem.

W 1970 roku wyszła „Inna bajka" — drugi i ostatni tom opublikowany za życia. Był mroczniejszy, gęstszy, bardziej hermetyczny. Wojaczek rozwinął w nim swoją poetykę zderzania rejestrów — liturgia obok wulgaryzmu, anatomia obok psalmu, rachunek obok modlitwy. Ciało w jego wierszach jest anatomiczne: żyły, obojczyk, kość ogonowa, łopatki, pachwiny, chrząstka, ślina, żółć. Nigdy abstrakcyjne.

Trzeci tom, „Którego nie było", ukazał się pośmiertnie. Tytuł, czytany po śmierci autora, nabiera dodatkowego, dojmującego sensu — „którego nie było" to zarówno poetycki podmiot, jak i sam Wojaczek, którego już nie ma.

Karpowicz, Łukasiewicz i może dwóch innych ludzi ze środowiska mieli kompetencje, by krytycznie orzekać o jego wierszach. Reszta albo podziwiała, albo nie rozumiała. Rafał wiedział o tym i nie zmniejszało to przyjemności, z jaką wysłuchiwał pochwał, świadomy ich zdawkowego poloru.`, "Sezon, his first collection, appeared in 1969. Inna bajka followed in 1970. These were the two collections published during his lifetime."),
  },
  {
    id: 'marzec68',
    title: t('Rok 1968', "1968"),
    content: t(`Rok 1968 był dla Wojaczka okresem intensywnej twórczości. Marcowe wydarzenia polityczne — studenckie protesty, antysemicka nagonka, atmosfera zastraszenia — przeszły przez Wrocław jak wstrząs. Rafał nie był typowym „zaangażowanym" poetą, ale wydarzenia te nie mogły go nie dotknąć. Żył w tym samym Wrocławiu, chodził tymi samymi ulicami, pił w tych samych knajpach co studenci, których pałowano i wyrzucano z uczelni.

Jego poezja odpowiedziała na ten czas nie manifestami, lecz pogłębieniem mroku. Napisał wówczas niektóre z najważniejszych wierszy, w tym „Piosenkę z najwyższej wieży" — utwór, w którym sacrum i profanum zderzają się z siłą, jakiej nie znała dotąd polska liryka. „Ja jestem wieża, abym wyniośle wciąż nad siebie mógł róść" — to nie metafora, to wyznanie wiary poety w wieżę kościoła jako upostaciowanie obecności Boga.

W tym samym roku powstała „Ojczyzna", zaczynająca się zdaniem „Matka mądra jak wieża kościoła". Wieża Dawidowa, Wieża z kości słoniowej — Litania Loretańska, dobrze Rafałowi znana, rezonowała w tych wierszach nowym, niepokojącym brzmieniem.`, "Against the backdrop of the political events of March 1968, his poems drew on liturgical language and transformed it."),
  },
  {
    id: 'upadek',
    title: t('Spirala — 1969–1971', "The final years"),
    content: t(`Drugiego stycznia 1969 roku Rafał trafił do szpitala po kolejnej próbie samobójczej. Spirala się zaciskała. Pił coraz więcej, pisał coraz mniej, ale to, co pisał, osiągało nową jakość — gęstą, skondensowaną, bliską ostatniego tchnienia.

Związek z Teresą Ziomber rozpadł się w listopadzie 1969 roku. Na przełomie lat napisał „Zapis z podziemia" — tekst przeznaczony na Nowy Rok 1970, rodzaj poetyckiego testamentu, choć śmierć była jeszcze o rok dalej.

Jego zachowanie stawało się coraz bardziej nieprzewidywalne. Skakał przez szyby, wyskakiwał z okien, kaleczył się, prowokował bijatyki. Ale w każdym z tych gestów była ta sama rozpaczliwa logika — potwierdzanie realności istnienia przez ból. „Moje ciało jest jedynym dowodem istnienia" — ta formuła, choć nigdy tak wprost niewypowiedziana, przenika całe jego życie.

W ostatnich miesiącach pojawiła się Elżbieta Fediuk — kobieta, do której pisał ostatnie listy. Listy pełne zmęczenia i dziwnej pogody, jakby już wiedział.`, "In 1969 and 1970 he continued to write through periods of illness. Private correspondence and later poems document these years."),
  },
  {
    id: 'smierc',
    title: t('Ostatnie dni', "Death"),
    content: t(`Rafał Wojaczek zmarł 11 maja 1971 roku we Wrocławiu. Miał 25 lat. Jego grób znajduje się na wrocławskim cmentarzu św. Wawrzyńca.`, "Rafał Wojaczek died in Wrocław on 11 May 1971, aged twenty-five. He is buried in the city’s St Lawrence Cemetery."),
  },
];

export const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    year: '1945',
    title: t('Narodziny', "Birth"),
    summary: t('Mikołów, 6 grudnia, godz. 21:45', "Mikołów, 6 December, 9.45 pm"),
    detail:
      t('Rafał Grzegorz Mikołaj Wojaczek przychodzi na świat w kamienicy przy ulicy 1 Maja 8 w Mikołowie. Syn Edwarda (nauczyciela) i Elżbiety (nauczycielki). Ochrzczony 16 grudnia w kościele św. Wojciecha.', "He was born at 8 ulica 1 Maja in Mikołów to Edward and Elżbieta, both teachers. He was baptised on 16 December."),
    type: 'life',
  },
  {
    year: '~1950',
    title: t('Dzieciństwo', "Childhood"),
    summary: t('Pokój chłopców, harcerstwo, lektury', "Family, scouting and reading"),
    detail:
      t('Rafał dorasta w Mikołowie z bratem Andrzejem. Pokój chłopców z biurkiem pełnym fotografii. Ojciec Edward fotografuje obsesyjnie — Rafał przejmie tę pasję. Pierwszy kontakt z harcerstwem, obóz w Gdyni.', "He shared a room with his brother Andrzej. Their father’s interest in photography influenced him, and he spent time in scouting camps."),
    type: 'life',
  },
  {
    year: '~1959',
    title: t('List do „Błękitnej Sztafety"', "A letter to a radio programme"),
    summary: t('Czternastolatek o niepokojącej dojrzałości', "A letter written at fourteen"),
    detail:
      t('W szufladzie biurka zachował się list czternastoletniego Rafała do audycji radiowej. Dokument o formacie intelektualnym daleko przekraczającym wiek. Czyta obsesyjnie — Manna, Dostojewskiego, Kafkę, Rimbauda.', "He wrote to the youth radio programme Błękitna Sztafeta. His reading included Mann, Dostoevsky, Kafka and Rimbaud."),
    type: 'life',
  },
  {
    year: '1962',
    title: t('Rejs na „Arce"', "Aboard the Arka"),
    summary: t('21 VIII — bosman-praktykant', "21 August, trainee boatswain"),
    detail:
      t('Rafał odbywa pełny rejs morski na żaglowcu jako bosman-praktykant. Jedno z nielicznych wspomnień czystej radości. W Harcerskim Ośrodku Wodnym w Wiśle Wielkiej poznaje Stefanię Cisek, swoją pierwszą miłość.', "He sailed as a trainee boatswain and met Stefania Cisek through the scouting water sports centre."),
    type: 'life',
  },
  {
    year: '1963',
    title: t('Studia w Krakowie', "University in Kraków"),
    summary: t('Polonistyka na UJ, akademik „Żaczek"', "Polish studies at the Jagiellonian University"),
    detail:
      t('Rozpoczyna studia polonistyczne na Uniwersytecie Jagiellońskim. Mieszka w „Żaczku" z Jerzym Kronholdem. Spotyka Przybosia, Różewicza, Harasymowicza. Żyje za 600 złotych miesięcznie — większość wydaje na książki.', "He studied Polish literature and shared a room in the Żaczek student residence with Jerzy Kronhold."),
    type: 'life',
  },
  {
    year: '1964',
    title: t('Pierwsza próba samobójcza', "Hospital in Kraków"),
    summary: t('10 września — żyletka i gaz', "September 1964"),
    detail:
      t('Przecina żyletką tętnicę i odkręca kurki gazowe. Trafia do kliniki psychiatrycznej w Krakowie. Poznaje Annę Kowalską, studentkę medycyny. Prowadzi dziennik szpitalny, z którego wyrośnie poemat „Sanatorium".', "During treatment in Kraków he met Anna Kowalska and began a hospital diary that later informed Sanatorium."),
    type: 'life',
  },
  {
    year: 'XII 1965',
    title: t('Debiut w „Poezji"', "Debut in Poezja"),
    summary: t('Polecony przez Tymoteusza Karpowicza', "With the support of Tymoteusz Karpowicz"),
    detail:
      t('W grudniowym numerze „Poezji" ukazują się pierwsze opublikowane wiersze. Karpowicz staje się jego mistrzem i obrońcą w środowisku literackim. Rafał przenosi się na polonistykę do Wrocławia.', "His first published poems appeared in the December issue of Poezja. Karpowicz became an important supporter."),
    type: 'life',
  },
  {
    year: 'I 1966',
    title: t('Ślub z Anną Kowalską', "Marriage to Anna Kowalska"),
    summary: t('11 stycznia — małżeństwo', "11 January"),
    detail:
      t('Poślubia Annę, poznaną w klinice psychiatrycznej. Świadkiem jest Rudolf Szwajcera. Małżeństwo trwa kilka miesięcy. 15 czerwca rodzi się córka Dagmara.', "The marriage lasted several months. His daughter Dagmara was born on 15 June."),
    type: 'life',
  },
  {
    year: '1968',
    title: t('Rok twórczego szczytu', "A year of intense writing"),
    summary: t('Marzec, protesty, najważniejsze wiersze', "Poetry against the backdrop of March 1968"),
    detail:
      t('Intensywna twórczość na tle marcowych wydarzeń politycznych. Powstają „Piosenka z najwyższej wieży", „Ojczyzna" i inne kluczowe teksty. Zderzenie sacrum z profanum osiąga apogeum.', "His writing during this period included Ojczyzna. The sacred and the everyday come into close contact in the poems."),
    type: 'life',
  },
  {
    year: '1969',
    title: t('„Sezon" — pierwszy tom', "Sezon, the first collection"),
    summary: t('Debiut książkowy', "First book publication"),
    detail:
      t('Ukazuje się „Sezon" — pierwszy tom poetycki Wojaczka. Około czterdziestu wierszy pisanych od 1965 roku. Tytuł nawiązuje do Rimbauda. Wrocław staje się areną życia i autodestrukcji — mieszka przy ul. Stolarskiej 76.', "Sezon brought together poems written since 1965. Wojaczek was living in Wrocław."),
    type: 'poetry',
  },
  {
    year: '1970',
    title: t('„Inna bajka" — drugi tom', "Inna bajka, the second collection"),
    summary: t('Mroczniejszy, gęstszy, bardziej hermetyczny', "The second book published during his lifetime"),
    detail:
      t('Ukazuje się drugi i ostatni tom opublikowany za życia. Zderzanie rejestrów — liturgia obok wulgaryzmu, anatomia obok psalmu. 2 I 1969 — kolejna próba samobójcza i hospitalizacja. W listopadzie kończy się związek z Teresą Ziomber.', "His second collection, Inna bajka, juxtaposes liturgical, anatomical and everyday language."),
    type: 'poetry',
  },
  {
    year: '1970–71',
    title: t('Ostatni rok', "The final year"),
    summary: t('Autodestrukcja, prowokacje, ostatnie wiersze', "Illness, correspondence and late poems"),
    detail:
      t('Zachowanie coraz bardziej nieprzewidywalne: skoki przez szyby, wyskoki z okien, prowokacje. Pisze intensywnie — powstają ostatnie wiersze. Pojawia się Elżbieta Fediuk — adresatka ostatnich listów. Coraz częstsze pobyty w szpitalach.', "The last poems and letters date from this period. Elżbieta Fediuk was among his correspondents."),
    type: 'life',
  },
  {
    year: '11 V 1971',
    title: t('Śmierć', "Death"),
    summary: t('Wrocław', "Wrocław"),
    detail: t('Rafał Wojaczek zmarł 11 maja 1971 roku we Wrocławiu. Miał 25 lat. Jego grób znajduje się na wrocławskim cmentarzu św. Wawrzyńca.', "He died on 11 May 1971 in Wrocław, aged twenty-five, and was buried in St Lawrence Cemetery."),
    type: 'death',
  },
];

// Full text for "Listen" mode — concatenated from sections
export const BIOGRAPHY_FULL_TEXT = BIOGRAPHY_SECTIONS.map(
  (s) => s.content
).join('\n\n');
