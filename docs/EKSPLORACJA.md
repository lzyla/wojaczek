# Eksploracja wierszy

Nowy widok pobiera [indeks pomiarów](/public/research/v1/index.json) i na żądanie anotacje poszczególnych transkrypcji. Zakres tomu i kolejność biorą się ze spisów w module literatury. W całym korpusie każdy przekaz ma swój identyfikator. Teksty bez potwierdzonego zapisu, materiały CMS i posłowie Kierca pozostają poza obliczeniami. Starsze analizy zachowują własny zakres 310 rekordów i osobne wejście.

## Odtworzenie danych

W środowisku Python 3.12 zainstaluj zależności, następnie uruchom generator z katalogu projektu. Wygenerowane dane są dołączone do wydania. Serwer produkcyjny nie potrzebuje modelu ani klucza API.

```sh
python -m pip install 'spacy==3.8.18' 'morfeusz2==1.99.16' 'phonemizer==3.6.0' 'espeakng-loader==0.2.4' 'https://github.com/explosion/spacy-models/releases/download/pl_core_news_sm-3.8.0/pl_core_news_sm-3.8.0-py3-none-any.whl'
python scripts/build-poetry-research.py
```

Numer wersji, wersje silników i skrót SHA-256 źródeł są dostępne w aplikacji. Test porównuje skrót z aktualnymi transkrypcjami. Po zmianie tekstów trzeba przeliczyć indeks, anotacje i indeks paralel.

## Zakres pomiarów

- Słowo jest alfabetycznym tokenem spaCy. Zachowujemy zapis źródłowy, lemat, UPOS, cechy fleksyjne i zależności. Jedna analiza kontekstowa obejmuje cały utwór. Każdy wers ma także numer fizycznej linii w treści pliku. Pomijamy rozpoznane nagłówki, puste linie i końcowe datowania. Dedykacje lub inne nierozpoznane elementy transkrypcji mogą wpływać na wynik. Morfeusz sprawdza osobno rozpoznawalność formy w słowniku.
- N-gramy o długości od 1 do 5 zawierają kolejne słowa jednego wersu, z pominięciem interpunkcji. Uwzględniamy nakładające się wystąpienia. Dyspersja podaje frekwencję oraz liczbę różnych wersów lub tekstów. Porównanie tomu pokazuje częstość na 1000 słów po zsumowaniu tokenów i średnią z częstości każdego utworu.
- Wymowę ostatniego słowa wersu podaje polski głos eSpeak NG. Porównujemy zakończenia od ostatniego akcentu głównego w oknie do czterech wersów. Wyłączamy identyczne formy i brak transkrypcji. Wynik to długość wspólnego sufiksu fonemów podzielona przez długość dłuższego zakończenia. Kandydat wymaga co najmniej dwóch wspólnych fonemów, wśród nich samogłoski, oraz wyniku co najmniej ⅔. Morfeusz dostarcza rozwinięte tagi odczytów całej formy. Rozłączne zbiory dają 0%, dwa pojedyncze identyczne odczyty gramatyczne 100%, pozostałe przecięcia 50%. Brak odczytu pozostaje brakiem danych. [Opara](https://doi.org/10.1093/llc/fqu029)
- Delimitacja zachowuje końcowy znak. Niezależnie liczymy granice, przez które przechodzi zależność między tokenami w sąsiednich wersach. Uwzględniamy relacje case, amod, nmod, obj, iobj, det, nummod, fixed i compound wraz z podtypami. Wymieniamy oba wyrazy i typ zależności. Szacunek sylab ortograficznych pomija i przed kolejną samogłoską. [Okulska, Kołos i Skibski](https://doi.org/10.5604/01.3001.0054.2629)
- Macierz leksykalna używa 25, 50 lub 100 najczęstszych form i odległości 1 − cosinus na standaryzowanych częstościach względnych. Osobne macierze mierzą pierwiastek ze średniej kwadratów różnic częstości POS i sześciu cech wersowych w skali z. Cechy wersowe obejmują średnią i odchylenie liczby słów i sylab na wers, udział zakończeń interpunkcyjnych i udział granic z zależnością. W widoku wierszy wzorcem jest cały korpus, także przy oglądaniu wybranego tomu. W widoku tomów wzorcem są tylko zagregowane zbiory. Macierz i selektory wskazują tę samą parę. Wysokie podobieństwo może odzwierciedlać wariant lub małą długość tekstu. [Plecháč i in.](https://doi.org/10.12697/smp.2018.5.2.02)
- Test kolejności porównuje średnią odległość rzeczywistych sąsiadów z 10 000 permutacji Fisher–Yates z ustalonym ziarnem. Braki w spisie pozostają na miejscach. Jednostronną wartość p liczymy jako (1 + liczba wyników nie większych od obserwowanego) / 10 001.
- Ranking paralel sumuje wagi log(N/df) różnych wspólnych bigramów lematów. Maksymalna liczba tekstów zawierających bigram jest wybieralna. Każde dopasowanie prowadzi do obu fragmentów. Trafność rankingu i progów wymaga oceny na znanych paralelach.

## Walidacja

Testy regresji sprawdzają zgodność plików z czytnikiem, granice n-gramów, identyfikatory źródłowe, niejednoznaczność rymu, macierz, permutacje i przebieg interakcji. Błąd modelu na poezji Wojaczka jest nieznany. Do oszacowania precision, recall i F1 przerzutni potrzebne są niezależne oznaczenia przykładowo 300–500 granic przez dwie osoby oraz uzgodniony kodeks. Podobnie należy ręcznie sprawdzić próbkę tokenów i par rymowych. Testy aplikacji nie wyznaczają tych miar trafności.
