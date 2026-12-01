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

## Propozycja dla pozostałych materiałów — „Stół archiwisty”

Użytkownik wybiera kartę ze zbioru „Ludzie”, „Miasto” lub „Pracownia”. Obok powiększonego zdjęcia albo dokumentu widzi podpis, źródło i jeden lub dwa powiązane obiekty. Na przykład od fotografii ojca można przejść do fotografii matki wykonanej przez Rafała, a potem do domu rodzinnego na trasie. Z rękopisu można otworzyć powiązany maszynopis, gdy opis archiwalny potwierdza, że to ten sam utwór. Pozwala to oglądać kolekcję według własnych skojarzeń również na telefonie.

Pierwsza wersja mogłaby objąć 12–15 opisanych obiektów. Daty nieustalone pozostają nieoznaczone. Do zestawień „dawniej i dziś” wybieramy tylko ujęcia tego samego miejsca. Skany z roboczymi nazwami wymagają identyfikacji przed przypisaniem do osób i utworów.
