# Dokumentacja wdrożeniowa aplikacji `wojaczek`

## 1. Cel dokumentu

Dokument opisuje sposób wdrożenia aplikacji `wojaczek` w obecnym kształcie repozytorium. Obejmuje:

- frontend SPA zbudowany w `Vite + React`,
- funkcje AI dostępne pod `/api/*`,
- opcjonalny backend CMS/API w `Django`,
- wymagane zmienne środowiskowe,
- ograniczenia aktualnej architektury.

## 2. Architektura rozwiązania

Repozytorium zawiera trzy niezależne warstwy:

| Warstwa | Lokalizacja | Rola | Docelowa platforma |
| --- | --- | --- | --- |
| Frontend | `/` | aplikacja SPA, assety statyczne, logika UI | Vercel lub inny hosting statyczny |
| Funkcje AI | `/api` | czat, wiersze i refleksje przez Vercel AI Gateway | Vercel |
| Backend CMS/API | `/backend` | panel admina, REST API, dane edytowalne | Railway |

Najważniejsze zależności:

- frontend może działać bez backendu Django, bo ma fallback do danych lokalnych,
- endpointy `/api/chat`, `/api/reflection` i `/api/generate-poem` są przygotowane pod Vercel Functions,
- backend Django udostępnia edytowalne treści pod `/api/*` oraz panel `/admin/`,
- funkcje tekstowe uwierzytelniają się po stronie serwera przez tożsamość projektu Vercel (OIDC).

## 3. Obsługiwane warianty wdrożenia

### Wariant A: rekomendowany

`Vercel (frontend + /api)` + `Railway (backend Django)`

Ten wariant zapewnia:

- działający frontend,
- blokada płatnych endpointów czatu i generatora (HTTP 503 dla POST),
- działający panel administracyjny i REST API,
- możliwość zarządzania treścią bez zmian w kodzie.

### Wariant B: uproszczony

`Vercel (frontend + /api)` bez backendu Django

Ten wariant zapewnia:

- działający frontend,
- blokada płatnych endpointów czatu i generatora (HTTP 503 dla POST),
- dane ładowane z lokalnych stałych w frontendzie,
- brak panelu admina i brak zdalnej edycji treści.

### Wariant C: statyczny hosting frontendu poza Vercel

Możliwy technicznie, ale z ograniczeniami:

- frontend będzie działał,
- jeśli nie ma obsługi `/api/chat` i `/api/generate-poem`, funkcje AI oparte o te endpointy nie będą działać,
- rootowy `railway.toml` uruchamia wyłącznie zbudowane `dist`, bez funkcji serwerowych Vercel.

## 4. Wymagania

### Wymagania aplikacyjne

- Node.js od 22.12 (budowanie pakietu offline korzysta z `node:fs/promises.glob`),
- npm,
- Python 3.12 dla backendu,
- konto Vercel,
- konto Railway.

### Wymagania operacyjne

- osobne domeny lub subdomeny dla frontendu i backendu,
- bezpieczne przechowywanie sekretów poza repozytorium,
- ograniczenia domenowe dla kluczy map i usług zewnętrznych.

## 5. Zmienne środowiskowe

### 5.1. Frontend i funkcje Vercel

| Zmienna | Wymagana | Gdzie używana | Uwagi |
| --- | --- | --- | --- |
| `VITE_API_URL` | dla instalacji z CMS | frontend | baza API Django z końcówką `/api` |
| `VITE_TRAIL_ANALYTICS` | opcjonalna | frontend | `true` włącza wysyłanie zdarzeń do tego CMS |
| `VITE_GUIDE_INSTITUTION` | dla dodatkowej instytucji | frontend | nazwa instytucji, osobna instalacja przewodnika po jej miejscach |
| `VITE_GUIDE_TITLE`, `VITE_GUIDE_TITLE_EN` | opcjonalne | frontend | tytuł przewodnika w obu językach |

Dodatkowa instytucja może ustawić adresy własnej ikony i manifestu w `VITE_GUIDE_ICON` oraz `VITE_GUIDE_MANIFEST`.

Wersja testowa działa bez kluczy do usług płatnych. Po ustawieniu zmiennych `VITE_*` trzeba ponownie zbudować frontend.

### 5.2. Backend Django na Railway

| Zmienna | Wymagana | Uwagi |
| --- | --- | --- |
| `DATABASE_URL` | dla PostgreSQL | adres bazy z wymaganymi przez dostawcę opcjami TLS |
| `AWS_STORAGE_BUCKET_NAME` | dla mediów S3 | nazwa zasobnika dla tej instytucji |
| `AWS_S3_ENDPOINT_URL`, `AWS_S3_REGION_NAME` | zależnie od dostawcy | adres usługi S3 i region |
| `DJANGO_SECRET_KEY` | tak | ustawić własną wartość produkcyjną |
| `DJANGO_DEBUG` | tak | w produkcji `false` |
| `DJANGO_ALLOWED_HOSTS` | tak | lista hostów rozdzielona przecinkami |
| `CORS_ALLOWED_ORIGINS` | tak | pełne originy frontendu, rozdzielone przecinkami |
| `CSRF_TRUSTED_ORIGINS` | tak | pełne adresy HTTPS frontendu i backendu |
| `PORT` | nie | ustawiane automatycznie przez Railway |
| `RAILWAY_PUBLIC_DOMAIN` | nie | ustawiane automatycznie przez Railway |

Przykład:

```env
DJANGO_SECRET_KEY=...
DJANGO_DEBUG=false
DJANGO_ALLOWED_HOSTS=backend.example.com
CORS_ALLOWED_ORIGINS=https://app.example.com
CSRF_TRUSTED_ORIGINS=https://app.example.com,https://backend.example.com
```

## 6. Procedura wdrożenia rekomendowanego

### 6.1. Backend Django na Railway

1. Utworzyć nowy serwis Railway z katalogiem roboczym ustawionym na `/backend`.
2. Upewnić się, że Railway korzysta z plików:
   - `/backend/railway.toml`
   - `/backend/nixpacks.toml`
3. Dodać zmienne środowiskowe z sekcji 5.2.
4. Wdrożyć serwis.

Obecny start backendu wykonuje automatycznie:

```bash
python manage.py migrate --noinput
python manage.py collectstatic --noinput
gunicorn wojaczek_admin.wsgi --bind 0.0.0.0:$PORT --workers 2 --timeout 120
```

Po pierwszym wdrożeniu wykonać jednorazowo:

```bash
python manage.py seed_data
python manage.py createsuperuser
```

Punkty kontrolne backendu:

- `https://<backend-domain>/api/settings/` zwraca `200`,
- `https://<backend-domain>/admin/` otwiera panel administracyjny.

### 6.2. Frontend i funkcje `/api` na Vercel

1. Zaimportować repozytorium do Vercel z rootem ustawionym na `/`.
2. Pozostawić domyślną konfigurację z `vercel.json`.
3. Dodać zmienne środowiskowe z sekcji 5.1.
4. Wykonać wdrożenie.

Obecna konfiguracja frontendu:

- build command: `npm run build`,
- output directory: `dist`,
- SPA rewrite do `index.html`,
- funkcje z katalogu `/api` publikowane jako endpointy Vercel.

Jeśli backend Django ma być używany, `VITE_API_URL` musi wskazywać dokładnie na bazę API z końcówką `/api`, np.:

```text
https://backend.example.com/api
```

### 6.3. Powiązanie frontendu z backendem

Po wdrożeniu obu usług:

1. ustawić `VITE_API_URL` w Vercel,
2. ustawić `CORS_ALLOWED_ORIGINS` i `CSRF_TRUSTED_ORIGINS` w Railway,
3. wykonać ponowne wdrożenie frontendu i backendu.

## 7. Procedura uproszczona bez backendu Django

Jeżeli aplikacja ma działać bez CMS:

1. wdrożyć root projektu na Vercel,
2. nie ustawiać `VITE_API_URL`,
3. ustawić tylko te klucze, które są potrzebne do aktywnych funkcji.

W tym trybie:

- treści `points`, `poems`, `gallery`, `timeline` i `letters` ładują się z lokalnych stałych,
- interpretacje są ładowane ze statycznych plików JSON z `public/interpretations`,
- blokada płatnych funkcji obowiązuje również przy skonfigurowanym kluczu,
- panel admina Django nie jest używany.

## 8. Checklista powdrożeniowa

Po wdrożeniu należy sprawdzić:

1. Czy otwiera się strona główna i nawigacja po widokach.
2. Czy endpoint `GET https://<backend-domain>/api/settings/` zwraca `200`.
3. Czy lista miejsc, wierszy i galerii ładuje się z backendu po ustawieniu `VITE_API_URL`.
4. Czy w zakładce „Czat” w życiorysie pojawia się odpowiedź.
5. Czy generator kończy wiersz i czy przycisk w opisie miejsca wyświetla refleksję.
6. Czy pliki audio z `public/audio` odtwarzają się poprawnie.
7. Czy nawigacja otwiera trasę pieszą i pozwala przejść do miejsca.
8. Czy panel `/admin/` pozwala zalogować administratora.

## 9. Ograniczenia i ryzyka aktualnej implementacji

### 9.1. SQLite w produkcji

Bez `DATABASE_URL` backend używa lokalnej bazy `sqlite3`. W Railway oznacza to brak odporności produkcyjnej:

- dane mogą zostać utracone po przebudowie lub zmianie instancji,
- brak współdzielenia między replikami,
- brak wygodnego backupu i skalowania.

Backend obsługuje PostgreSQL przez `DATABASE_URL`. Przed przełączeniem istniejącej instalacji należy odtworzyć kopię w osobnej bazie, porównać liczbę rekordów i sprawdzić klucze obce oraz logowanie redaktora.

### 9.2. Media i uploady

`MEDIA_ROOT` wskazuje na lokalny katalog backendu. To oznacza, że uploady z panelu admina nie mają trwałego storage.

Ustawienie `AWS_STORAGE_BUCKET_NAME` włącza magazyn zgodny z S3. Poświadczenia są odczytywane przez SDK z tożsamości usługi lub standardowych zmiennych AWS. Dotychczasowe pliki trzeba skopiować pod te same klucze i sprawdzić ich sumy kontrolne, zanim frontend zacznie korzystać z nowych adresów.

### 9.3. Klucze po stronie klienta

Na Vercelu funkcje Node korzystają z OIDC projektu. Przy pracy lokalnej można ustawić serwerowy `AI_GATEWAY_API_KEY` w pliku `.env.local` i uruchomić `npm run dev`. Serwer wybiera model `nvidia/nemotron-3.5-lightning-free` i sprawdza jego stawki wejściowe oraz wyjściowe w katalogu dostawcy. Wynik potwierdzający zerowe ceny zachowuje przez minutę. Brak ceny, cena dodatnia lub niedostępność modelu powodują przerwanie wywołania. Limit odpowiedzi wynosi 450 tokenów dla czatu, 700 dla wiersza i 350 dla refleksji.

Galeria ładuje istniejące zdjęcia. Narracja korzysta z plików audio i syntezy systemowej. Przycisk „Otwórz mapę 3D” ładuje otwarty styl i dane budynków OpenFreeMap w MapLibre GL oraz wysokości terenu z publicznych kafli Mapzen. Usługi te są dostępne bez klucza.

### 9.4. Dodatkowa instytucja

Uruchom osobny backend, bazę i magazyn dla instytucji. Wprowadź jej miejsca w panelu Django i ustaw nazwę, tytuły oraz adres jej API w osobnym buildzie frontendu. Polecenie `seed_data` ładuje kolekcję Mikołowa i służy wyłącznie tej kolekcji. W profilu instytucji nawigacja udostępnia jej trasę i mapę. Przy błędzie serwera przewodnik pokazuje komunikat z możliwością ponowienia.

### 9.5. PWA i offline

`npm run build` generuje `dist/offline.js` i informację o rozmiarze pakietu. W przewodniku po Mikołowie zapis rozpoczyna użytkownik na ekranie „Ślady”. Do testu użyj HTTPS albo localhost, zapisz trasę i po odłączeniu sieci otwórz ponownie stronę, zdjęcie i nagranie. Dodatkowe instytucje korzystają z treści swojego serwera online.

### Analityka trasy

Przy włączonej analityce frontend wysyła zdarzenia rozpoczęcia, otwarcia punktu na trasie i zakończenia do `POST /api/trail-events/`. W panelu „Statystyki spacerów” redaktor widzi liczbę zdarzeń według dnia, miejsca i typu. Są to sumy zgłoszeń online. Jedna osoba może odbyć kilka spacerów. Model zapisuje liczniki bez identyfikatora zwiedzającego i pozycji telefonu.

### 9.6. Sekrety w plikach lokalnych

Zmienne środowiskowe powinny być przechowywane poza repozytorium i poza publicznym buildem. Przed wdrożeniem produkcyjnym należy:

- upewnić się, że pliki `.env*` nie są publikowane,
- trzymać sekrety w Vercel/Railway,
- zrotować klucze, jeśli były wcześniej udostępnione lub wersjonowane.

## 10. Rekomendacje przed produkcją

Minimalny zakres prac przed publicznym uruchomieniem:

1. przenieść bazę z SQLite do PostgreSQL,
2. przenieść media do zewnętrznego storage,
3. sprawdzić dostępność modelu i aktualny cennik AI Gateway,
4. sprawdzić zapis i odtworzenie pakietu offline na docelowych telefonach,
5. sprawdzić dostęp do kafli mapy 3D na docelowych telefonach,
6. dodać monitoring błędów i logowanie aplikacyjne.

## 11. Podsumowanie

Najbezpieczniejszy obecnie model wdrożenia to:

- `Vercel` dla frontendu i endpointów `/api/chat` oraz `/api/generate-poem`,
- `Railway` dla backendu Django uruchamianego z katalogu `/backend`.

Wariant bez backendu Django jest możliwy i prostszy, ale ogranicza zarządzanie treścią do danych zaszytych w repozytorium.
