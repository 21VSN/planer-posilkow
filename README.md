# Co na obiad? – planer posiłków

Aplikacja do planowania posiłków na cały tydzień. Z zaplanowanych przepisów sama
składa listę zakupów, z ilościami przeliczonymi na liczbę porcji.

**Wersja online:** https://21vsn.github.io/planer-posilkow/

![Plan tygodnia](docs/plan.png)

## Co potrafi

- **Plan tygodnia**: śniadanie, obiad i kolacja na każdy dzień. Przełączasz tygodnie,
  ustawiasz porcje osobno dla każdego posiłku, a puste miejsca możesz wylosować z pasujących przepisów.
- **Przepisy**: dodawanie, edycja i usuwanie, wyszukiwanie po nazwie lub składniku,
  filtr po rodzaju posiłku. Podgląd przepisu przelicza składniki na wybraną liczbę porcji.
- **Lista zakupów**: składniki z całego tygodnia są zsumowane i pogrupowane według działów sklepu.
  `kg`/`l` są sprowadzane do `g`/`ml`, a różne jednostki tego samego produktu łączą się w jedną
  pozycję (np. „150 g + 3 łyżki”). Ilości są zaokrąglane w górę do wartości,
  które da się kupić. Kupione produkty odhaczasz, możesz dopisać własne i skopiować całą listę do schowka.
- **Dział sklepu podpowiada się sam** z nazwy składnika (np. „mleczko kokosowe” → słoiki i puszki).
- Dane zapisują się w `localStorage` przeglądarki. Eksport i import do pliku JSON służą jako kopia zapasowa
  i do przenoszenia danych między urządzeniami.
- Polska odmiana jednostek („1 łyżka”, „3 łyżki”, „5 łyżek”), tryb ciemny i układ pod telefon.

![Lista zakupów](docs/lista-zakupow.png)

## Uruchomienie

Wymaga Node.js 20+.

```bash
npm install
npm run dev       # serwer deweloperski: http://localhost:5173
npm test          # testy jednostkowe (Vitest)
npm run lint      # oxlint
npm run build     # wersja produkcyjna w dist/
npm run preview   # podgląd wersji produkcyjnej
```

## Publikacja

Każdy push na gałąź `main` uruchamia workflow `.github/workflows/deploy.yml`.
Workflow sprawdza kod (lint i testy), buduje aplikację i publikuje ją na GitHub Pages.
W ustawieniach repozytorium (**Settings → Pages**) jako źródło musi być wybrane **GitHub Actions**.
Ręcznie publikację można uruchomić w zakładce **Actions → Publikacja na GitHub Pages → Run workflow**.

## Struktura

```
src/
├── App.tsx                  # zakładki, stan aplikacji, okna, eksport/import
├── types.ts, constants.ts   # model danych, posiłki, jednostki, działy sklepu
├── components/
│   ├── PlannerView.tsx      # siatka tygodnia, losowanie, porcje
│   ├── RecipePicker.tsx     # wybór przepisu do posiłku
│   ├── RecipesView.tsx      # lista przepisów
│   ├── RecipeDetails.tsx    # podgląd z przeliczaniem porcji
│   ├── RecipeEditor.tsx     # formularz przepisu z walidacją
│   ├── ShoppingView.tsx     # lista zakupów
│   └── Modal.tsx, WeekNav.tsx, Icon.tsx, MealBadges.tsx
├── lib/
│   ├── shopping.ts          # sumowanie składników, formatowanie ilości (+ testy)
│   ├── aisles.ts            # podpowiadanie działu sklepu (+ testy)
│   ├── dates.ts             # tygodnie od poniedziałku, klucze dat (+ testy)
│   ├── plural.ts            # polska odmiana po liczebniku
│   ├── storage.ts           # useLocalStorage, wyszukiwanie bez polskich znaków
│   └── useToday.ts
└── data/sampleRecipes.ts    # 12 przepisów na start
```

## Pomysły na dalszy rozwój

- Synchronizacja między urządzeniami (np. Supabase albo Firebase) zamiast samego `localStorage`.
- Kopiowanie planu z poprzedniego tygodnia.
- Zdjęcia przepisów, tagi (wege, szybkie) i ulubione.
- Kalorie i makroskładniki na dzień.
- PWA, żeby lista zakupów działała w sklepie bez internetu.
