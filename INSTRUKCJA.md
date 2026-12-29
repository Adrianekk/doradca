# Doradca zestawów: jak uruchomić

Aplikacja działa bez logowania. Trzeba ją tylko raz wystawić pod adresem w internecie. Najwygodniej zrobić to na komputerze.

## Sposób A: GitHub Pages (darmowy, sam pobiera ogłoszenia)

1. Załóż konto na github.com i utwórz nowe repozytorium, np. `doradca`. Ustaw je jako **Public**.
2. Wejdź w **Settings → Pages** i w polu **Source** wybierz **GitHub Actions**.
3. Rozpakuj paczkę. Na stronie repozytorium wybierz **Add file → Upload files** i przeciągnij całą zawartość folderu, razem z folderem `.github`. Zatwierdź przyciskiem **Commit changes**.
4. Otwórz zakładkę **Actions** i poczekaj na zielony znaczek. Jeśli nic się nie uruchomiło, wybierz „Odśwież ogłoszenia i opublikuj” i kliknij **Run workflow**.
5. Adres to `https://TWOJA-NAZWA.github.io/doradca/`.

Na Macu folder `.github` jest ukryty. Pokażesz go skrótem Cmd + Shift + kropka.

Jeśli gałąź w repozytorium nie nazywa się `main`, zmień jej nazwę na `main`.

## Sposób B: Netlify Drop (najszybszy, bez automatycznych ogłoszeń)

Rozpakuj paczkę i przeciągnij folder na app.netlify.com/drop. Żeby adres nie wygasł, załóż darmowe konto.

## Na telefonie

- **iPhone:** otwórz adres w Safari, potem Udostępnij → Do ekranu początkowego.
- **Android:** otwórz adres w Chrome, potem menu → Dodaj do ekranu głównego.

Po pierwszym otwarciu działa też bez internetu. Odczyt zrzutów pobiera się przy pierwszym użyciu (około 10 MB).

## Co odświeża się samo, a co nie

| Co | Jak |
| --- | --- |
| Ogłoszenia gry i daty znalezione w ich treści | Raz dziennie, tylko sposób A. Daty wykryte automatycznie mają link, żeby je sprawdzić |
| Główny kalendarz sezonu | Plik `wydarzenia.json`. Obecny sięga 2 lutego 2027, potem trzeba go podmienić |
| Buildy i miejsca farmienia | Plik `data.js`. Warto poprawić po większej aktualizacji gry |

Jeśli w repozytorium długo nic się nie dzieje, GitHub może wyłączyć codzienne zadanie. Włączysz je z powrotem w zakładce **Actions**.

Nieoficjalna aplikacja fanowska, niezwiązana z Ubisoftem.
