# Śladami Wojaczka — kolejność wdrożeń

1. Wyłączyć płatne integracje w aplikacji testowej, również po stronie serwera.
2. Uzgodnić biogram, chronologię i dane dla czatu ze źródłami redakcyjnymi.
3. Zmniejszyć początkowy JavaScript poniżej 250 kB gzip.
4. Dodać pakiet offline pobierany na życzenie. Sprawdzić ponowne otwarcie bez sieci.
5. Sprawdzić zależności, dodać testy regresji, poprawić dostępność wejścia i menu.
6. Sprawdzić GPS, kamerę, czytnik ekranu i odsłuch na fizycznych telefonach w Mikołowie.
7. Zweryfikować atrybucję wierszy i cytatów oraz transkrypcje z redakcją.
8. Przed przywróceniem płatnego AI dodać limity po stronie serwera, budżety i odpowiedzi oparte na źródłach.
9. Rozszerzenia platformy: język angielski, analityka trasy, CMS z walidacją i podglądem, trwała baza i magazyn mediów, konfiguracja następnych instytucji. Migracje wymagają danych i weryfikacji kopii zapasowej.

## Zrealizowane na gałęzi testowej

- 1–2. Czat, generator, płatne TTS, Gemini i Mapbox są wyłączone w wersji testowej. Czytanie systemowe i nagrane pliki audio są dostępne. Poprawiono daty tomów, śmierci i miejsce pochówku w biogramie i danych aplikacji.
- 3. Moduły ładowane na żądanie. Startowy JS około 116 kB gzip. Pliki zdjęć w katalogu aplikacji zajmują 7 MiB.
- 4. Na ekranie „Ślady” można zapisać pakiet na spacer. Sprawdzono ponowne otwarcie, kartę miejsca i żądanie fragmentu MP3 po odłączeniu sieci. Internet jest nadal potrzebny do podkładu map i filmów.
- 5. Zaktualizowano zależności, opisano przyciski wejścia i menu, zastąpiono symulację odtwarzania prawdziwym nagraniem. Testy obejmują blokadę opłat i spacer po pobraniu trasy. Pełny audyt dostępności i test terenowy pozostają otwarte.

Pakiet spacerowy pomija archiwum 310 analiz i 310 plików tekstowych korpusu. Są dostępne online. Teksty kart, nagrania i zdjęcia trasy nadal działają po odłączeniu sieci.

## Stół archiwisty

W menu i pod adresem `/?widok=archiwum` można otworzyć 15 obiektów podzielonych na zbiory „Ludzie”, „Miasto” i „Pracownia”. Każdy ma podpis, źródło, powiększenie i dwa przejścia do innych kart. Z fotografii rodzinnej kamienicy, jej bramy oraz Rynku można przejść do miejsca na trasie. Zdjęcia i dokumenty wchodzą do pakietu offline.

Datowanie fotografii i opisy skanów pochodzą z przekazanych materiałów. Dawny i obecny adres domu rodzinnego potwierdzają [biogram w Wikipedii](https://pl.wikipedia.org/wiki/Rafa%C5%82_Wojaczek) i [szkic o Instytucie Mikołowskim w „Nowym Napisie”](https://nowynapis.eu/tygodnik/nr-10/artykul/instytut-mikolowski-dwadziescia-lat-pozniej). Skany z roboczymi nazwami czekają na identyfikację.

## Weryfikacja i rozszerzenia w lokalnym wydaniu testowym

Menu, znacznik mapy i karta miejsca obsługują klawiaturę. Scenariusze przeglądarkowe obejmują słaby i dokładny sygnał GPS oraz odmowę dostępu do kamery. Odbiór terenowy na fizycznych telefonach pozostaje otwarty. Wyniki porównania wierszy i cytatów z lokalnym korpusem są w [notatce dla redakcji](WERYFIKACJA_TEKSTOW.md).

Przewodnik ma przełącznik języka, angielskie opisy siedmiu przystanków i angielską narrację biograficzną do czytania i odsłuchu. CMS obsługuje drugi język kart, podgląd tekstu przed zapisem i walidację współrzędnych oraz bloków mediów. Przy włączonej analityce sumuje rozpoczęcia spacerów, otwarcia miejsc i zakończenia. Kolejne instytucje mogą ustawić własny tytuł, bazę API i zbiór miejsc w osobnej instalacji. Konfigurację PostgreSQL i magazynu S3 opisuje [instrukcja wdrożeniowa](../DOKUMENTACJA_WDROZENIOWA.md).

Oba endpointy AI oraz lokalna integracja Vite wymagają serwerowej rezerwacji dziennego budżetu przed wywołaniem modelu. Domyślne limity wynoszą zero. Sprawdzono odmowę po wyczerpaniu limitu oraz dołączenie źródła biograficznego do zapytania czatu w teście z zastąpionym dostawcą.

## Odbiór terenowy i produkcyjny

| Próba | Oczekiwany wynik |
|---|---|
| Spacer w Mikołowie z dokładnym i słabym GPS | Przy dokładnym pomiarze wejście w promień 50 m otwiera punkt. Przy dokładności gorszej niż 30 m można otworzyć go ręcznie. |
| AR przy domu rodzinnym, za zgodą i po odmowie | W pobliżu miejsca prawidłowe ustawienie telefonu odsłania wers. Odmowa kamery daje komunikat, a zamknięcie AR zwalnia kamerę. |
| VoiceOver na iPhonie i TalkBack na Androidzie | Czytnik odczytuje nazwy przycisków menu, numer i nazwę przystanku oraz kartę. Po zamknięciu menu fokus wraca do przycisku w nagłówku. |
| Odsłuch i spacer bez sieci | Po pobraniu pakietu i odłączeniu sieci można otworzyć zdjęcie i odsłuchać nagranie na telefonie. W biografii należy sprawdzić głos systemowy, pauzę, zmianę zdania i zatrzymanie po opuszczeniu widoku. |
| Przełączenie produkcji na nowe zasoby | Najpierw odtworzyć rzeczywistą kopię danych w oddzielnej bazie, porównać rekordy, sprawdzić pliki w docelowym magazynie i logowanie redaktora. |

Próba techniczna na danych demonstracyjnych objęła odtworzenie rekordów Django z SQLite do PostgreSQL oraz zapis i odczyt zdjęcia z emulowanego S3. Pakiet startowy frontendowego JavaScriptu po rozszerzeniach ma około 119 kB gzip.
