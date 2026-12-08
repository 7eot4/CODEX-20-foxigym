# FoxiGym

Responsywna, interaktywna wersja poglądowa strony klubu w Mszanie Dolnej. GitHub Pages, bez zmiany domeny i bez płatnych usług.

## Obsługa projektu

- `index.html`, `style.css`: treść i wygląd.
- `app.js`: menu, kalkulator, instrukcja karty, galeria i kopiowanie adresu.
- `pricing.mjs`: obliczenia porównania karnetów. Zmieniając ceny, zaktualizuj również widoczny cennik i testy.
- `raport.html`: raport porównania czterech innych stron i priorytety rozwoju, dostępny także w stopce strony.
- `assets/`: zdjęcia klubu oraz lokalne fonty Barlow Condensed i Manrope. Licencje fontów w `assets/fonts/*-OFL.txt`.

Instalacja narzędzi testowych: `npm ci`. Testy: `npm test`. W PowerShell z blokadą skryptów użyj `npm.cmd`. Podgląd: `python -m http.server 8765`. Strona działa bez procesu budowania; narzędzia Node służą wyłącznie do testów.

Push do `main` uruchamia testy i publikację. Workflow kopiuje wyłącznie jawnie wymienione pliki strony i `assets/`. Pliki testów, dokumentacja i zależności nie trafiają do paczki GitHub Pages. Repozytorium pozostaje publiczne.

## Funkcje i granice

Kalkulator porównuje jednorazowe wejścia (25 zł), karnet 8 wejść (129 zł) i Open miesiąc (155 zł), dla 1–24 wizyt. Dolicza opcjonalną opłatę członkowską 20 zł raz do każdego wariantu. Zastosowanie opłaty do wejść jednorazowych należy potwierdzić w recepcji. Nie obejmuje ulg ani fitness i nie stanowi oferty sprzedaży.

Podstawowa treść, pełna instrukcja, FAQ i odnośniki działają bez JavaScript. Kopiowanie adresu wymaga bezpiecznego kontekstu i obsługi schowka. Galeria używa natywnego okna dialogowego z obsługą Escape, strzałek i przywracaniem fokusu. Przy braku tej funkcji odnośniki otwierają zdjęcia bezpośrednio.

Brak płatności, rezerwacji, kont, analityki i plików cookie aplikacji. Fonty są hostowane lokalnie, bez zapytań do Google podczas odwiedzin. Grafik i dokumenty otwierają oficjalną stronę. Nie wyświetlamy fikcyjnej dostępności, opinii ani liczby trenujących.

## Źródła i aktualność — 8.12.2026

- https://foxigym.pl/cennik/ — ceny i opłata członkowska; aktualność wymaga potwierdzenia przez klub.
- https://foxigym.pl/kontakt/ — adres, telefon, e-mail.
- https://foxigym.pl/nowe-godziny-otwarcia-klubu/ — procedura użycia karty, przycisku wyjścia i godziny recepcji. Komunikat z 23.10.2024 podaje dostęp 6:00–23:00. Dostęp 24/7 przekazany przez zleceniodawcę 8.12.2026, bez niezależnego potwierdzenia aktualnym publicznym komunikatem. Rozbieżność jawnie opisana przy instrukcji. Nie ustalono dokładnego położenia czytników względem drzwi; brak niepotwierdzonych opisów.
- https://foxigym.pl/harmonogram-fitness/ — grafik utrzymywany u źródła.
- https://foxigym.pl/galeria/ — archiwalne zdjęcia `001-1024x682.jpg` i `003-1024x683.jpg`. Materiały wykorzystane w projekcie odświeżenia klubu; nie udostępniamy ich na otwartej licencji. Nie sugerujemy, że przedstawiają stan z 2026 r.
- https://www.facebook.com/Foxigym/ — profil powiązany z oficjalną stroną. Nie udało się odczytać filmu instruktażowego; odnośnik nie jest przedstawiany jako link do filmu.
- Raport: https://elite-fitness.pl/ , https://cityfit.pl/ , https://justgym.pl/appka , https://wellfitness.pl/ . Obserwacje dotyczą treści i deklarowanych funkcji; nie przeprowadzano zakupów ani testów zalogowanego użytkownika.

## Weryfikacja

Dziewięć testów: progi kalkulatora i naliczenie opłaty, aktualizacje widoku, granice instrukcji i wydruk, menu, galeria, powodzenie i błąd kopiowania, niedostępny schowek w niezabezpieczonym kontekście, działanie treści bez JavaScript, odnośniki i kodowanie polskich znaków. Interakcje testowane w Happy DOM; natywne renderowanie modalu i Escape wymagają rzeczywistej przeglądarki. W tej sesji przeglądarka jest niedostępna. Nie deklarujemy wizualnego odbioru mobilnego, pomiarów Lighthouse ani pełnego audytu WCAG.

Przed użyciem jako oficjalnej strony: potwierdzić aktualny dostęp 24/7, procedurę, godziny recepcji i cennik, dostarczyć aktualne zdjęcia czytników, wykonać odbiór wizualny i podłączyć zatwierdzony system sprzedaży/rezerwacji.
