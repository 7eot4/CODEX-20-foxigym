# FoxiGym

## Audyt elementów — 9.12.2026, część wizualna otwarta

Sprawdzono źródła i interakcje wszystkich 10 sekcji, nagłówka i stopki w PL/EN/UK: każda wersja zawiera 32 nagłówki, 17 obrazów, 54 odnośniki i 14 przycisków. Brak pustych odnośników, brakujących atrybutów alt i zerwanych powiązań aria-controls. Menu pozostaje w kolejności dokumentu. Pięć oficjalnych stron informacyjnych zwróciło HTTP 200; odnośnik dokumentów ustawiono na ostateczną ścieżkę `/o-nas/dokumenty/`.

Poprawiono odmianę licznika treningów, zagnieżdżoną obsługę Escape i reset wyboru języka przy zamykaniu menu, przejście z sekcji fitness do lokalnego grafiku, pełny grafik podczas drukowania i przywracanie filtra po wydruku. Ujednolicono czasowniki zapytań o karnety, minimalną wysokość tych przycisków, dolne odstępy kart oferty, miejsca na nazwę i rolę w sąsiadujących kartach kadry. Jednokolumnowy widok nie rezerwuje pustych wierszy. Zmieniono mylące „Bez filtrów” w galerii oraz dodano odstępy przy br, aby kopiowane nagłówki nie sklejały słów. Ceny, zajęcia, godziny rozpiski i dane kadry nie były zmieniane.

Wielkość głównego telefonu skaluje się zamiast pozostawać stale na 46 px, również z fontem Manrope w UK. Odczyt tabel hmtx/cmap fontu dał około 347,6 px szerokości napisu przy 46 px i 208,9 px przy 28 px (bez kerningu, z uwzględnieniem letter-spacing). Przy szerokości okna 601 px reguły CSS dają kolumnę około 246 px. To dowód ryzyka niepotrzebnego łamania numeru, nie wynik pomiaru przeglądarkowego.

23 testy przechodzą. Podświetlenie nawigacji uwzględnia przewijanie w obie strony, powrót na początek, wysokość nagłówka i koniec strony. Sprawdzono logikę na zadanych współrzędnych. Wyniki przeglądu element po elemencie zapisano w istniejącym `raport.html#audyt`. Przeglądarka i natywny host są niedostępne; nie obejrzano rzeczywistych renderów ani nie zmierzono prostokątów elementów w przeglądarce. Wizualne potwierdzenie wyrównania, zawinięć, kadrowania logo i sąsiedztwa elementów przy szerokościach 320/375/768/1024/1440 px pozostaje wymagane. Nie przedstawiać tego etapu jako zakończonego pełnego audytu wizualnego.

## Aktualny kierunek wizualny — logo Facebooka

Paleta: zieleń `#31b546`, biel i czarne/neutralne tła. Wycofano limonkę, oliwkowe panele, kolorowe tła platform i dekoracyjną pochyloną etykietę godzin. CSS uporządkowano jako jeden arkusz bez kolejnych warstw poprawek.

W nawigacji i stopce użyto faktycznego logo z Facebooka (`assets/facebook-profile.jpg`), prezentowanego przez `object-fit` bez modyfikacji pliku graficznego. Zachowano proporcje znaku. FB i IG są wyłącznie monochromatycznymi ikonami w nagłówku i stopce: bez kafelków, nazw profilu i obramowanych przycisków. Każda ikona ma niewidoczną nazwę dla czytników ekranu oraz obszar aktywny około 44 px. Usunięto powtarzającą się sekcję „Na bieżąco” oraz społecznościowe odnośniki z kontaktu. Grafik, kadra, cennik, instrukcja i źródła godzin pozostały dostępne. Wersje PL/EN/UK generowane wspólnie.

Poniższe opisy wcześniejszych kart społecznościowych i palety dokumentują historię zmian, nie aktualny wygląd. Aktualnie 17 testów obejmuje również lokalizację i postać ikon oraz kontrast dwóch kombinacji tekstu przycisków. Testy nie zastępują pełnego audytu dostępności ani wizualnego odbioru w przeglądarce, która pozostaje niedostępna w tej sesji.

Odnośniki społecznościowe mają zwarty, spójny układ: lokalne ikony SVG, nazwa platformy i nazwa profilu. Duże karty Facebooka i Instagrama zastąpiono tymi odnośnikami w sekcji aktualności oraz kontakcie. Otwierają właściwy profil w nowej karcie, bez ładowania skryptów platform. Zmiana obejmuje PL/EN/UK.

## Analiza Instagram — 8.12.2026

Odczytano publiczne metadane https://www.instagram.com/foxigym/ : nazwa „FOXI GYM | Siłownia & Fitness | Mszana Dolna”, opis treningu dla początkujących i zaawansowanych, treningów personalnych i fitness oraz godziny „5:00–24:00”. Nie ustalono daty zmiany opisu ani dni obowiązywania godzin; to deklaracja profilu odczytana w tej sesji, nie potwierdzenie bieżącej dostępności drzwi.

Ta deklaracja przeczy wcześniejszemu oznaczeniu 24/7. Zastąpiono je na stronie godzinami 5:00–24:00 z widocznym źródłem. Starsza strona klubu z 2024 r. nadal podaje 6:00–23:00. Obydwa źródła są wskazane w domyślnie rozwiniętym objaśnieniu, a klient jest proszony o potwierdzenie aktualnego dostępu i godzin recepcji. Historyczne informacje o 24/7 w poniższej dokumentacji i raporcie opisują poprzednią wersję, nie aktualną deklarację strony.

Nie udało się odczytać konkretnych postów, rolek, podpisów ani ich dat; publiczna odpowiedź nie zawierała odnośników do pojedynczych publikacji. Nie kopiowano nieodczytanych zdjęć ani filmów. Nie użyto liczników obserwujących i postów. Wyszukanie konektorów zwróciło głównie obsługę własnych kont, reklam i publikowania, a nie odczyt publicznych postów wskazanego klubu; nie proponowano zbędnej instalacji. Dodano bezpośredni odnośnik do Instagrama oraz potwierdzony opis zakresu usług, w PL/EN/UK, bez automatycznych osadzeń i dodatkowych połączeń z Instagramem przy ładowaniu strony.

Raport zawiera decyzje redakcyjne: co wykorzystano, co można wykorzystać dopiero po weryfikacji, co zostaje w social media i co odrzucono. Łącznie 15 testów, w tym kontrola źródeł godzin oraz braku nieuzasadnionej obietnicy 24/7 w treści strony.

Responsywna, interaktywna wersja poglądowa strony klubu w Mszanie Dolnej. GitHub Pages, bez zmiany domeny i bez płatnych usług.

## Uzupełnienie z profilu Facebook — 8.12.2026

Sprawdzono wskazany przez użytkownika https://www.facebook.com/Foxigym/ . W odpowiedzi HTTP dostępne są metadane: nazwa FoxiGym Fitness Club, Mszana Dolna, opis stref siłowej/cardio i zajęć fitness oraz zdjęcie profilowe. Zapisano tylko publiczny obraz logo jako `assets/facebook-profile.jpg`; krótkotrwały adres CDN nie jest używany na stronie. Nie publikujemy liczby obserwujących ani ocen jako aktualnych danych.

Wpisy, filmy i daty postów nie były dostępne: narzędzie internetowe zwróciło blokadę, zwykły odczyt HTML zawierał jedynie metadane, a zagnieżdżone publiczne dane JSON nie udostępniały treści wpisów. Host przeglądarki i aplikacji natywnych jest niedostępny. W katalogu konektorów nie znaleziono odpowiedniego narzędzia do czytania publicznych wpisów tej strony; narzędzia reklamowe i skrzynki wiadomości nie są zamiennikiem. Nie korzystano z cudzych sesji ani nie obchodzono logowania.

Dodano w PL/EN/UK sekcję `#aktualnosci` z oficjalną identyfikacją profilu oraz odnośnikami do Facebooka, grafiku, oryginalnego źródła, instrukcji karty i recepcji. Brak automatycznego pobierania postów jest jasno opisany. Nie utworzono fikcyjnej listy aktualności, nie zmieniono cennika, kadry, godzin ani rozpiski na podstawie nieodczytanych wpisów. Pełne uzupełnienie o informacje z konkretnych filmów i postów pozostaje niewykonane z powodu braku dostępu do ich treści.

## Utrzymanie wersji językowych

Polski: `index.html`, angielski: `en.html`, ukraiński: `uk.html` (UA w interfejsie, prawidłowy kod języka `uk`). Przełącznik ma lokalne flagi SVG i nazwy języków; działa również bez JavaScript. Z JavaScript zachowuje bieżącą sekcję. Nie zmienia języka automatycznie i nie zapisuje wyboru w cookie.

Źródłem treści jest polski `index.html`. `translations.mjs` zawiera tłumaczenia, a `language.mjs` komunikaty interaktywne. Po zmianie treści: `npm run build`, następnie `npm test`. Brakujące tłumaczenie zatrzymuje generowanie. `node build-languages.mjs --check` kontroluje zgodność wygenerowanych wersji. Nie edytuj ręcznie plików EN/UK. Raport pozostaje po polsku; odnośniki w tłumaczeniach to wskazują. Znaczenie i redakcję tłumaczeń przejrzano osobno; nie przeprowadzono niezależnej korekty przez native speakera.

Oryginalne logo klubu znajduje się w stopce; zachowano dotychczasowy styl nagłówka. Widoczne numery telefonu oraz odnośniki do dzwonienia mają prefiks +48.

Grafik w sekcji `#grafik` przepisano wizualnie z https://foxigym.pl/wp-content/uploads/2026/06/Zajecia-kwiecien-2025.jpg, obrazu na https://foxigym.pl/harmonogram-fitness/ (wpis z 6.06.2026). Nazwa pliku wskazuje starszy okres, a obraz nie podaje daty obowiązywania. Nie deklarujemy bieżącej aktualności. Zachowano pięć dni, dziesięć pozycji o 18:00 i 19:00 oraz oryginalne nazwy zajęć, także w tłumaczeniach. Pusta godzina 17:00 nie jest zajęciem. Nie dodano weekendów ani Step + TBC z samej legendy, którego nie ma w tabeli. Źródło i kopia oryginału są dostępne obok nowej prezentacji. Zmiany rozpiski ustala klub; aktualizacja nie jest automatyczna.

Kadra i portrety pochodzą z https://foxigym.pl/o-nas/nasza-kadra/ : Emilia Wacławik-Kapłon, Robert Dudzik, Izabela Fudala i Patrycja Swachta. Opisy są skrótami profili klubu, nie niezależnym potwierdzeniem kwalifikacji ani aktualnego zatrudnienia. Przy braku portretu użyto inicjałów. Aktualność składu zaznaczona przy sekcji. Oryginalne logo: https://foxigym.pl/wp-content/uploads/2015/06/logo-retina@2x.png .

Łącznie 14 testów obejmuje także kompletność języków, przełącznik, prefiksy telefonów, kadrę i zachowanie rozpiski. Font Manrope zweryfikowano pod kątem ukraińskich liter ІЇЄҐіїєґ; jest używany również do ukraińskich nagłówków, ponieważ Barlow Condensed ich nie zawiera. Podgląd w rzeczywistej przeglądarce pozostaje niedostępny w tej sesji.

## Obsługa projektu

- `index.html`, `style.css`: treść i wygląd.
- `app.js`: menu, kalkulator, instrukcja karty, galeria i kopiowanie adresu.
- `pricing.mjs`: obliczenia porównania karnetów. Zmieniając ceny, zaktualizuj również widoczny cennik i testy.
- `raport.html`: raport porównania czterech innych stron i priorytety rozwoju, dostępny także w stopce strony.
- `assets/`: zdjęcia klubu oraz lokalne fonty Barlow Condensed i Manrope. Licencje fontów w `assets/fonts/*-OFL.txt`.

Instalacja narzędzi: `npm ci`. Generowanie języków: `npm run build`. Testy: `npm test`. W PowerShell z blokadą skryptów użyj `npm.cmd`. Podgląd: `python -m http.server 8765`. Opublikowana strona składa się ze statycznych plików; Node służy do przygotowania języków i testów.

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

Przyciski telefonu: pięć wyraźnych odnośników połączenia w skrócie informacji, instrukcji wejścia, grafiku, FAQ i kontakcie. Etykiety PL/EN/UK oraz dekoracyjna ikona słuchawki; numery +48 pozostają czytelne w kontakcie. Użyto natywnego tel:, bez dodatkowego skryptu i bez automatycznego inicjowania rozmowy.

## Druga publikacja: początkowe kolory, układ przewijany

Adres: https://7eot4.github.io/foxigym/wersja-pierwotna/

`build-color-version.mjs` generuje PL/EN/UK i oddzielny arkusz kolorów ze wspólnej aktualnej treści. Kolory pochodzą z pierwszego commitu projektu `c0f15c6`: limonka #D9FA49, grafit #171918, panele #222522. Nie jest to kopia starego serwisu klubu ani przywrócenie starego kodu. Obecna zielona wersja jest zachowana. Generator nie przywraca paska podglądu ani wycofanych podstron. 24 testy przechodzą, w tym zgodność sekcji i odnośników drugiej publikacji. Odbiór wizualny pozostaje niezweryfikowany.

Kontrola mobilna 10.12.2026: rozwinięte menu ma ograniczoną wysokość widocznego ekranu i własne przewijanie, z rezerwą na dolny pasek telefonu. Lista języków rozwija się wewnątrz menu. Odnośniki menu, suwak oraz zamknięcie galerii mają obszar dotykowy minimum 44 px; etykieta opłaty członkowskiej również ma większy obszar. 24 testy przechodzą. Brak działającego podglądu nadal uniemożliwia ocenę obrazu na rzeczywistych szerokościach i potwierdzenie braku błędów układu. Zmiany obejmują obie palety.
