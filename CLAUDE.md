# Espresso Tracker — Projektdokumentation

## Stack
- **Frontend:** React 18 + Vite + TypeScript + Tailwind CSS
- **Backend:** Supabase (PostgreSQL + Storage)
- **Deployment:** Vercel (live: https://espresso-tracker-wine.vercel.app/)
- **Repo:** https://github.com/lennartsf/espresso-tracker
- **Supabase:** https://hkvfsiiidmqazrghvlgj.supabase.co

## Lokaler Dev-Server
```bash
cd /Users/lennartfriedel/Documents/espresso-tracker
npm run dev
```

## Projektstruktur
```
src/
  marketing/     MarketingLayout, Landing, Try, components/(Hero, FeatureTeasers), auth/(AuthForm, Login, Signup, ForgotPassword, ResetPassword, authUi)  ← öffentliche Website (Dark Premium)
  pages/         Dashboard, NewShot, ShotHistory, CoffeeManager, Analysis, Roasters, Equipment, Brews, NewBrew, BrewDetail, Guide, GuideDetail, Glossary, Animate, AnimateDetail
  components/    BrewTimer, RatingInput, RecipeCard, RoasterMap, ShotCard, BrewCard, BrewRatioBar, PhotoUpload, Layout, CountUp
  components/animations/  BoilerAnimation, V60Animation, MilkAnimation, LatteHeartAnimation; hooks: usePhaseTimeline, animationEngine (useRamp/useSpin); pitcherShape.ts (Jug-Pfade)
  hooks/         useCoffees, useRoasters, useShots, useEquipment, useBrews
  types/         index.ts (alle Interfaces)
  lib/           supabase.ts, routes.ts (ROUTES — zentrale Pfade), auth.ts (getCurrentUserId — Multi-User-Naht)
  utils/         recipeCalc.ts, ratingColor.ts, drinkTypes.ts, equipmentTypes.ts, brewMethods.ts, timeFormat.ts, guideContent.ts, glossaryContent.ts, animationContent.ts
```

## Architektur: Website-Pivot (ab Phase 0, 2026-06-07)
Die App wird zur **Website mit integrierter App**. Route-Split (eine Vite-App):
- `/` Marketing-Landing, `/try` Demo (Stub), `/login` `/signup` Auth (Stubs, Optik only) → `MarketingLayout` (Dark Premium).
- `/app/*` die Tracker-App → bestehendes `Layout` (jetzt **Dark Premium**, Reskin live seit 2026-06-08).
- **Interne Links IMMER über `ROUTES` (`src/lib/routes.ts`)**, nie hartkodierte Pfade.

**Theming (seit Paket C1a, 2026-08-27):** Zwei Paletten in `src/index.css`, umgeschaltet
über `data-theme` am `<html>`. `src/lib/ThemeContext.tsx` (`ThemeProvider`/`useTheme`)
löst die Präferenz `'system' | 'light' | 'dark'` auf und **stempelt `data-theme` immer** —
ein ungestempelter Zustand fiele auf die Dark-Werte am `:root` zurück und ergäbe in Light
eine unlesbare Mischung. Inline-Skript in `index.html` stempelt vor dem ersten Paint
(sonst blitzt Dark auf). Schalter: `components/ThemeToggle.tsx`, in Sidebar + Mobile-„More".
**Default ist `light`** — für App UND Marketing-Website. Der Weg dahin: erst bewusst `dark` (solange der Light-Feinschliff lief), dann kurz `system`, seit 2026-09-01 `light`. Gegen `system` sprach, dass die Seite dann bei jedem Besucher anders aussieht — für eine öffentliche Website ist der erste Eindruck damit nicht mehr festgelegt. Es ist nur der ANFANGSWERT: die Wahl in den Einstellungen liegt in localStorage und schlägt ihn. Inline-Skript und `ThemeContext` stempeln zusätzlich `<meta name="theme-color">` mit — sonst hätte die iOS-PWA einen Balken in der falschen Farbe. **Die beiden Defaults (index.html und ThemeContext) sind dupliziert und werden von `ThemeContext.test.tsx` gegeneinander geprüft** — liefen sie auseinander, blitzte die Seite lautlos im falschen Theme auf.
- **Zwei Akzente:** `--coffee-accent` färbt alles, was Text oder Icon ist;
  `--coffee-accent-deco` **nur textfreie Flächen** (Balken, Ratio-Bar, Dial-Ringe).
  Grund: das Marken-Gold `#c9a35e` erreicht auf hellem Grund nur 2.33:1 und fällt für
  kleinen Text durch. In Light ist der Akzent `#835526`. Landet `accent-deco` je auf
  Text, ist die AA-Zusage still weg.
- **Dark wurde am 2026-09-01 bewusst geändert** (die frühere Zusage „pixelgleich“ ist aufgehoben).
  Zwei gemessene Gründe: (1) die Flächen lagen nur ~4.5 L* auseinander, Karten hoben sich kaum
  vom Grund ab — jetzt ~7 L*; (2) das warme Braun lag in derselben Farbfamilie wie eine
  Kaffeebohne, eine dunkle Röstung erreichte gegen die Karte 1.03:1. Neue Werte:
  bg `#171412`, surface `#26221e`, surface-2 `#38312b`, muted `#b0a08d`, line `.14`,
  field-border `.24`. `themeTokens.test.ts` prüft jetzt die **Eigenschaften**
  (Flächenabstand in L*, Textkontrast auf beiden Flächen), nicht nur die Ziffern.
  **Die Palette allein löst (2) nicht** — für 3:1 gegen eine fast schwarze Bohne müsste die
  Karte heller als `#696969` sein. Deshalb bringt `CoffeeBean` einen eigenen hellen
  Teller (`#efe8dc`→`#ded4c2`) plus Kontur (`#3a2c1e`) mit, in beiden Themes gleich.
  Die Kontur trägt die Silhouette, nicht die Füllung: eine helle Röstung erreicht auf dem
  Teller nur 2.1:1.
  **Ausnahme seit C1b:** die Rating-Rampe (`ratingHex`) wurde bewusst neu gewählt.
- **Rating-Skala (seit C1b, 2026-08-27):** EINE Rampe für beide Themes. Die Werte
  liegen im Luminanz-Fenster, in dem 3:1 gegen *beide* Kartenflächen gilt
  (L zwischen 0.145 und 0.295), und steigen monoton — dadurch ist die Bewertung
  erstmals auch ohne Farbunterscheidung ablesbar. Werte nur mit Kontrastprüfung
  gegen beide Flächen ändern; `ratingColor.test.ts` prüft die Eigenschaft, nicht
  nur die Literale.
- **`ratingInk(v)` (seit 2026-09-01):** lesbare Schrift AUF einer Rating-Fläche.
  Weil die Rampe im Luminanz-Fenster liegt, ist sie überall mittelhell — eine einzige
  Schriftfarbe reicht nicht, der Umschlag liegt bei Stufe 3 (`#fffdfa` → `#0a0806`).
  Gebraucht von `RatingInput`, das jetzt zwei Skalen kennt: `scale="quality"`
  (rot→grün, Flavor/Gesamtbewertung) und `scale="intensity"` (blass→satt, Body/
  Säure/Bitterness). **`scale` ist Pflicht-Prop** — ein falscher Default fiele nicht
  auf, er würde nur still das Falsche behaupten.
- **Chart-Farben liegen literal in `src/utils/chartTheme.ts`**, nicht als `var()`.
  Grund: Recharts setzt `stroke`/`fill` als SVG-Präsentationsattribut; Chromium löst
  `var()` dort auf, für Safari (iPhone!) ist es nicht verifiziert, und ein Ausfall
  wäre still. Ein Test hält `chartTheme.ts` und `index.css` synchron.
- **`intensityFill`/`intensityBadge` brauchen `theme` als Pflichtparameter** — ihre
  Grundfarbe kippt (Creme auf Dunkel, Braun auf Hell). Ohne Wechsel wäre die Skala
  in Light unsichtbar, ohne dass irgendwo ein Fehler entstünde.
- **`--coffee-on-accent` ist die Schrift auf Akzentflaechen**, nicht `--coffee-bg`.
  In Dark sind beide gleich, in Light nicht — `text-coffee-bg` auf einem Button waere
  dort hellbeige auf Braun. Seit C4 gilt das auch fuer Marketing/Auth.
- `cardClasses`/`buttonClasses` enthalten **keine** festen Farben mehr —
  Verlaufsendpunkt (`--coffee-surface-btm`) und Schatten (`--coffee-card-shadow`,
  `--coffee-glow-shadow`) sind Tokens. Embossed bleibt in beiden Themes.

**Design-System (Dark Premium):** Tokens als CSS-Vars in `src/index.css` (`--coffee-*`), via `tailwind.config.ts` als `coffee.*`-Farben + `font-display` (Fraunces) / `font-grotesk` (Space Grotesk) nutzbar. Fonts self-hosted (`@fontsource*`), Import in `main.tsx`. **Dark-Theme deckt jetzt Marketing/Auth UND die ganze App-Shell ab** (Reskin = Phase 1 ✓, live 2026-06-08). Funktionsfarben (Rating: 10-stufig rot→amber→grün, **ohne Brand-Gold** — Stufe 6 = `#bcae49`, Akzent `#c9a35e` = nur Marke/Interaktion) bleiben bewusst. Motion via GSAP (`gsap` + `@gsap/react`), `prefers-reduced-motion` respektieren (Stub in Tests: `src/__tests__/setup.ts` matchMedia-Polyfill). **Verbindlicher Design-Prompt: `docs/DESIGN.md`** (Tokens, Pull-Arc-Signatur, States-Pflicht, Motion-Regeln, Backlog) — bei jeder UI-Arbeit befolgen.
- **Seit 2026-06-10:** `EmptyState`-Primitive (`src/components/ui/EmptyState.tsx`, Copy in DESIGN.md), BrewTimer = Pull-Arc-Ring (0–40 s Fenster), Bottom-Nav `safe-area-inset-bottom`, NewShot „↻ Repeat last“ (prefillt letzten Shot ohne Ratings/Notes).
- **Einheitliches Layout v2 (2026-06-18):** Jede Seite = `<PageHeader>` (Eyebrow + Display-Titel + glow-Action) auf Seiten-bg + Embossed-Karten (`cardClasses` = Verlauf+Inset, `rounded-2xl`); kein Home-Radial-Wrapper mehr. „+ New" überall `buttonClasses('glow')`. Home = Wochenansicht (`Dashboard.tsx`: KW-Picker, Ø-Flavor-Dial, „shots per day"-Balken, Wochen-Shots; Korrelations-Scatter raus). Analyse-Rezepte als Dial/Stat-Kacheln (`RecipeCard` + Brews-Top-Recipe). Body/Säure/Bitterness = `intensityFill`/`intensityBadge` (Stärke, kein gut/schlecht); Flavor bleibt rot→grün. NewShot mobil = 5-Step-Flow (Coffee·Prep·Pull·Milk·Rate), Desktop Ein-Seiten-Form. Mobile: `overflow-x:hidden` + `min-w-0`/`truncate` in Karten (sonst sprengen lange Namen die Breite). Details: `docs/DESIGN.md` → „Einheitliches Layout (v2)".
- **Offline (seit 2026-06-15):** Write-Queue (`src/lib/writeQueue.ts` + `useWriteQueue`) puffert Shot/Brew-Creates offline in localStorage, Replay bei Reconnect; `Layout`-Banner zeigt „save locally" + Pending-Count. Nur CREATE; Edits/Deletes + Inline-New-Coffee brauchen Verbindung.
- **RoasterMap:** Esri Gray Canvas (`World_Dark_Gray_Base` / `World_Light_Gray_Base`), oranger Pin.
  **Weg von CARTO am 2026-09-01:** deren Basemaps kamen mit einem eingebrannten „API KEY REQUIRED“
  über der Karte. Der Schriftzug steckt IM Kachelbild, clientseitig also nicht zu entfernen.
  Esri ist schlüssellos und hat — anders als Voyager — eine echte dunkle Variante.
  `maxNativeZoom={16}` ist Pflicht: darüber gibt es keine Kacheln, ohne den Wert wäre die
  Karte beim Reinzoomen leer.
- **Animate** (`/app/animate/*`) ist seit 2026-09-01 **nicht mehr in der Navigation**;
  die Routen bleiben erreichbar, damit Lesezeichen weiter funktionieren.
- **Reskin-Folge-Tasks: alle ERLEDIGT.** (1) 4 Animations-SVGs dark-getunt + Animate-Nav zurück (2026-06-15). (2) Analysis Chart-Punktfarben schon 10-stufig (`DOT_COLOR=ratingHex`). (3) ShotDetail-„RATIO —"-Bug schon gefixt (Fallback yield/dose, `ShotDetail.tsx:59-63`).

## Multi-User / Auth (Phase 2, 2026-06-16 — Branch `auth-phase2`)
- E-Mail+Passwort via Supabase Auth. `src/lib/AuthContext.tsx` (`AuthProvider`/`useAuth`) hält die Session + synct `getCurrentUserId()` (Modul-Cache via `onAuthStateChange`); `ProtectedRoute` schützt `/app/*`; Logout in `Layout` (Sidebar + Mobile-„More").
- Alle 10 Tabellen haben `user_id` + RLS (`auth.uid() = user_id`). `equipment_defaults` PK = `(user_id, method)`. Jeder Hook in `src/hooks/use*.ts` filtert `.eq('user_id', uid)`, `enabled: !!uid`, und setzt `user_id` beim Insert. Offline-Queue trägt `user_id` mit.
- **Rollout ABGESCHLOSSEN (2026-06-18, live):** alle 3 Migrationen + Backfill ausgeführt, RLS aktiv, „Confirm email" AUS + Signups AN im Supabase-Dashboard. Owner-Account = `lennartsiegfriedfriedel@gmail.com`. Beim RLS-Enable mussten 4 alte „Public access"-Policies (shots/coffees/roast_dates/roasters) gedroppt werden (hätten sonst allen Vollzugriff gegeben) — **Regel: bei RLS-Enable immer `pg_policies` auf brachliegende permissive Policies prüfen.** SQL-Dateien unter `docs/migrations/2026-06-16-auth-{1,2,3}-*.sql` bleiben als Referenz.
- RLS zuletzt → kein Datenverlust, kein Aussperren. Plan/Spec: `docs/superpowers/{plans,specs}/2026-06-16-auth-phase2*`.
- **Login und Konten (2026-12-11):** Passwort-Reset, E-Mail-Bestätigung und Foto-Regeln gebaut.
  Offen bleibt der geteilte Katalog-Split. Details im Abschnitt „Login und Konten“ weiter unten.

## Datenbank-Schema (aktuell)

### `roasters`
| Spalte | Typ |
|--------|-----|
| id | uuid PK |
| name | text |
| address | text |
| lat, lng | float8 |
| website | text |
| photo_url | text |
| created_at | timestamptz |

### `coffees`
| Spalte | Typ |
|--------|-----|
| id | uuid PK |
| name | text |
| roaster | text (denorm.) |
| roaster_id | uuid FK → roasters |
| origin | text |
| roast_date | text (legacy) |
| notes | text |
| arabica_pct | int2 |
| robusta_pct | int2 |
| roast_level | int2 (1–10, **abgeleitet** — gerundet aus roast_level_fine) |
| roast_level_fine | numeric(4,2) — **die Wahrheit**, wird ungerundet geschrieben |
| origin_country | text |
| origin_region | text |
| altitude_m | int4 |
| photo_url | text |
| rec_dose_g | real | ⚠ Migration 2026-06-15 (Röster-Rezept) |
| rec_yield_g | real | ⚠ Migration 2026-06-15 |
| rec_temp_c | real | ⚠ Migration 2026-06-15 |
| rec_time_s | int4 | ⚠ Migration 2026-06-15 |
| created_at | timestamptz |

> ✅ `rec_*`-Spalten live (Migration `docs/migrations/2026-06-15-coffee-roaster-recipe.sql` ausgeführt).
> ✅ `rec_grind_note` **entfernt** (Paket A2, Migration
> `docs/migrations/2026-08-27-grind-note-to-notes.sql` ausgeführt 2026-08-27):
> Inhalt ist nach `coffees.notes` gewandert, Spalte gedroppt.

### `roast_dates`
| Spalte | Typ |
|--------|-----|
| id | uuid PK |
| coffee_id | uuid FK → coffees |
| roast_date | date |
| created_at | timestamptz |

### `shots`
| Spalte | Typ |
|--------|-----|
| id | uuid PK |
| coffee_id | uuid FK → coffees |
| roast_date_id | uuid FK → roast_dates |
| grind_setting | float4 |
| dose_g | float4 |
| yield_g | float4 |
| brew_ratio | float4 (auto-calc: yield/dose) |
| brew_time_s | int4 |
| temp_c | float4 |
| pressure_bar | float4 (DEFAULT 9) |
| preinfusion_s | float4 |
| rating | int2 (1–10, Pflicht) |
| body_score | int2 (1–10) |
| acidity_score | int2 (1–10) |
| bitterness_score | int2 (1–10) |
| tasting_notes | text |
| used_rdt | boolean DEFAULT false |
| used_wdt | boolean DEFAULT false |
| used_leveler | boolean DEFAULT false |
| grinder_id | uuid FK → grinders ON DELETE SET NULL |
| machine_id | uuid FK → machines ON DELETE SET NULL |
| basket_id | uuid FK → baskets ON DELETE SET NULL |
| drink_type | text DEFAULT 'espresso' |
| milk_type | text |
| milk_ml | float4 |
| pulled_at | timestamptz |
| created_at | timestamptz |

### `grinders`
| Spalte | Typ |
|--------|-----|
| id | uuid PK |
| name | text |
| brand | text |
| notes | text |
| grinder_type | text ('flat' / 'conical') |
| burr_size_mm | float4 |
| motor_watt | int4 |
| stepless | boolean DEFAULT false |
| has_hopper | boolean DEFAULT false |
| is_favorite | boolean DEFAULT false |
| created_at | timestamptz |

### `machines`
| Spalte | Typ |
|--------|-----|
| id | uuid PK |
| name | text |
| brand | text |
| notes | text |
| funktionsweise | text ('einkreiser' / 'zweikreiser' / 'dualboiler' / 'thermoblock') |
| brew_group_type | text |
| brew_group_size_mm | float4 |
| is_favorite | boolean DEFAULT false |
| created_at | timestamptz |

### `baskets`
| Spalte | Typ |
|--------|-----|
| id | uuid PK |
| name | text |
| brand | text |
| diameter_mm | float4 |
| size_g | float4 |
| notes | text |
| is_favorite | boolean DEFAULT false |
| created_at | timestamptz |

### `brew_devices`
| Spalte | Typ |
|--------|-----|
| id | uuid PK |
| name | text |
| brand | text |
| device_type | text ('french_press' / 'v60' / 'aeropress' / 'moka_pot' / 'chemex' / 'other') |
| notes | text |
| is_favorite | boolean DEFAULT false |
| created_at | timestamptz |

### `equipment_defaults`
| Spalte | Typ |
|--------|-----|
| method | text PK ('espresso' / 'french_press' / 'v60' / 'aeropress' / 'moka_pot') |
| grinder_id | uuid FK → grinders ON DELETE SET NULL |
| machine_id | uuid FK → machines ON DELETE SET NULL |
| basket_id | uuid FK → baskets ON DELETE SET NULL |
| brew_device_id | uuid FK → brew_devices ON DELETE SET NULL |

### `dashboard_layout`
| Spalte | Typ |
|--------|-----|
| user_id | uuid PK → auth.users ON DELETE CASCADE |
| layout | jsonb (`[{id, visible}]`, Reihenfolge = Anzeigereihenfolge) |
| nav_layout | jsonb (dasselbe Format, für die Navigation) |
| updated_at | timestamptz |

> ✅ Migration `docs/migrations/2026-08-28-dashboard-layout.sql` ausgeführt.
> ✅ Migration `docs/migrations/2026-09-03-nav-layout.sql` (`nav_layout`) — **ausgeführt 2026-12-05.**
> Vorher fehlte die Spalte drei Monate lang. Folge war eine LEERE Seitenleiste
> nach ~7 s: die Abfrage scheiterte, und `placeholderData` deckt nur das Laden ab, nicht
> den Fehler. Seitdem liefert `useNavLayout` bei jedem Fehlschlag den Standard
> (`navLayoutFallback.test.tsx`). **Regel: die Navigation darf von keinem Fetch abhängen,
> um überhaupt zu erscheinen.**
> Registry + IDs in `src/utils/dashboardWidgets.ts` (Dashboard) und `src/utils/navItems.ts`
> (Navigation). **IDs nie umbenennen** — sie stehen in der DB auf allen Geräten.
> `reconcileLayout`/`reconcileNav` fangen fremde, fehlende und doppelte IDs ab.
> `reconcileNav` fällt zusätzlich auf den Standard zurück, wenn ALLES ausgeblendet ist —
> sonst gäbe es keinen Knopf mehr, über den man es zurücknehmen könnte. Die Icons liegen
> bewusst NICHT in `navItems.ts`: eine Datei mit Datenvertrag soll keine React-Komponenten
> importieren.

### `coffee_recipes`
| Spalte | Typ |
|--------|-----|
| id | uuid PK |
| coffee_id | uuid FK → coffees ON DELETE CASCADE |
| user_id | uuid FK → auth.users |
| name | text |
| dose_g, yield_g, temp_c | real |
| time_s | int4 |
| grinder_id | uuid FK → grinders ON DELETE SET NULL |
| grind_setting | real |
| grind_hint | text (jetzt allgemeines Notizfeld, UI-Label „Notes") |
| is_default | boolean |
| matches_roaster | boolean (bei jedem Schreiben neu berechnet) |
| created_at | timestamptz |

> ✅ Migration `docs/migrations/2026-09-01-recipe-grinder.sql` ausgeführt (in der DB geprüft 2026-12-05).
> `grind_hint` wird NICHT gedroppt und NICHT migriert: aus „2.5 on the Niche" ließe sich
> zwar eine Zahl ziehen, aber welche Mühle gemeint ist, weiß nur der Nutzer.
> `grind_setting` ohne `grinder_id` ist bedeutungslos — Mahlgradskalen sind zwischen
> Mühlen nicht vergleichbar. Die UI erzwingt das (Feld gesperrt, wird beim Entfernen
> der Mühle geleert), die Anzeige nennt immer den Mühlennamen dazu.

### `brews`
| Spalte | Typ |
|--------|-----|
| id | uuid PK |
| coffee_id | uuid FK → coffees |
| grinder_id | uuid FK → grinders ON DELETE SET NULL |
| brew_device_id | uuid FK → brew_devices ON DELETE SET NULL |
| brew_method | text ('french_press' / 'v60' / 'aeropress' / 'moka_pot') |
| grind_setting | float4 |
| dose_g | float4 |
| water_ml | float4 |
| temp_c | float4 |
| brew_time_s | int4 |
| rating | int2 (1–10, Pflicht) |
| acidity_score | int2 (1–10) |
| bitterness_score | int2 (1–10) |
| tasting_notes | text |
| bloom_ml | float4 |
| bloom_time_s | int4 |
| inverted | boolean DEFAULT false |
| first_stir_s | int4 |
| brewed_at | timestamptz |
| created_at | timestamptz |

## Implementierter Stand (Mai 2026)
- [x] Dashboard: Shot-Statistiken (total, Ø Bewertung, Top Shots, Ø Verhältnis) + Brews-Statistiken + letzte Shots & Brews
- [x] Röstereien-Seite mit Karte (Leaflet/react-leaflet, CartoDB Tiles)
- [x] Kaffee-Detailseite: Bohnenart, Röstgrad (1–10 Skala), Herkunft, Röstdaten-Liste
- [x] NewShot: Kaffee-Dropdown (+ Mühle direkt darunter), Röstdatum-Auswahl, Brew-Ratio Bar, BrewTimer, Mahlgrad/Temp/Druck, Preinfusion (Checkbox + inline Sekunden), Bewertungen mit i-Button
- [x] **Mahlgrad-Vorschlag pro Bohne** (Paket A1, 2026-08-27): Kaffeewahl prefillt `grind_setting`
      aus dem letzten Shot **genau dieser Bohne** (`useShots(coffeeId)`), mit Hinweis
      „↻ From your last shot of this coffee". `grindTouched`-Ref schützt eigene Eingaben
      vor Refetch und Kaffeewechsel; „↻ Repeat last" setzt den Ref ebenfalls.
- [x] **Notizfeld pro Kaffee** (Paket A2, 2026-08-27): `coffees.notes` ist jetzt in New/Edit
      editierbar und wird in der Detailseite + in NewShot („Note: …") gezeigt. Ersetzt die
      frühere „Grind note" der Röster-Empfehlung.
- [x] ShotHistory → Shot-Detail (/shots/:id) mit View- und Edit-Modus
- [x] Kaffee- und Rösterei-Fotos (Supabase Storage)
- [x] Responsive layout: Mobile Bottom-Nav (4 primary + "⋯ More" panel), Desktop Sidebar (all 8)
- [x] **App in English** — UI fully translated (routes, labels, content, guides, glossary)
- [x] Bewertungs-Farbskala 10-stufig (ratingColor utility)
- [x] RDT / WDT / Leveler Checkboxen beim Shot
- [x] Shot-Bewertungsparameter: rating (Pflicht), body_score, acidity_score, bitterness_score — alle mit i-Button Erklärung
- [x] ShotCard: zeigt Mühlenname in Unterzeile wenn verknüpft
- [x] Equipment-Seite (/ausruestung): Mühlen, Maschinen, Siebe, **Geräte** mit CRUD + ⭐ Favorit; Detail-View zeigt Leerstate wenn keine optionalen Felder gesetzt
- [x] Equipment-Felder: Grinder (Typ, Mahlwerk-mm, Watt, stufenlos, Behälter), Machine (Funktionsweise, Brühgruppe), Basket (Ø mm, Nenndosis g), BrewDevice (Typ, Marke)
- [x] Shot ↔ Equipment FK-Verknüpfung (grinder_id, machine_id, basket_id)
- [x] **Equipment-Defaults**: „Standard für ▾"-Button auf jeder Equipment-Karte → setzt Methoden-spezifische Vorauswahl in `equipment_defaults`
- [x] **Automatische Vorauswahl** in NewShot (espresso-Defaults) und NewBrew (methodenspezifisch, wechselt bei Methodenwahl); Fallback auf `is_favorite`
- [x] Milchgetränke: drink_type (Espresso/Cappuccino/Latte/Flat White/Cortado/Macchiato), Milchsorte + ml
- [x] ShotHistory: Filter-Tabs (Alle / Espresso / Milchgetränke)
- [x] ShotCard: Getränketyp-Badge + angepasste Unterzeile + Mühlenname
- [x] Brühmethoden: `/brews` Seite (French Press, V60, AeroPress, Moka Pot), BrewCard, NewBrew, BrewDetail, MM:SS-Zeitformat
- [x] Brew-Bewertungsparameter: rating (Pflicht), acidity_score, bitterness_score — alle mit i-Button Erklärung
- [x] Brew ↔ Brew-Device FK-Verknüpfung (brew_device_id); Gerät-Dropdown in NewBrew + BrewDetail
- [x] BrewCard: zeigt Mühle + Gerät in Unterzeile wenn verknüpft
- [x] i-Button Methoden-Erklärung in NewBrew + BrewDetail (BREW_METHOD_INFO in brewMethods.ts)
- [x] **Guide-Tab** (`/guide`): 6 statische Guides (Espresso, French Press, V60, AeroPress, Moka Pot, Milch), Übersicht als Karten-Grid, Detail mit Quick-Chips + Schritt-für-Schritt + Troubleshooting-Akkordeon
- [x] **Analysis** (`/analyse`): 3 Tabs — Espresso (Scatter Mahlgrad→Bewertung, Mühlen-Filter, Best-Recipe), Brews (Methoden/Kaffee/Mühlen-Filter, Top-Rezept mit Ø-Parametern), Milch (Typ-Aufschlüsselung + Ø-Bewertung); Hinweis wenn keine Mühle gefiltert
- [x] **Glossar** (`/glossar`): 46 Fachbegriffe alphabetisch sortiert mit Volltextsuche; Kategorien: Espresso, Brühen, Equipment, Milch; eigener Nav-Eintrag im „⋯ Mehr"-Panel
- [x] **Animate** (`/animate`): 4 SVG explainers — Boiler Types, V60 Pour Pattern, Milk Steaming, Latte Art Heart (alle self-computed-geometry-Engine, gradient/shadow-Stil, gleich große Side/Top-Views; rebuilt 2026-05-31)

## Dial-in-Algorithmus (`src/utils/dialIn.ts`, überarbeitet 2026-09-01)

**Modell.** Über den kleinen Dial-in-Bereich ist Mahlgrad→Durchlaufzeit linear.
Der *Offset* wechselt mit jeder Tüte — und mit dem Sieb. Die *Steigung*
(Sekunden pro Klick) ist über Bohnen hinweg stabil, **aber nicht über Siebe**:
ein Korb mit anderem Durchfluss reagiert anders stark auf einen Klick.
Deshalb: Steigung aus den Shots dieser Mühle **in diesem Sieb**, Offset aus dem
letzten Shot dieser Bohne in diesem Sieb.

**Das Sieb wirkt zweimal, und beides muss raus** (Ergänzung 2026-09-01):
1. *Offset* — erledigt die Zentrierung je `(coffee_id, basket_id)`-Gruppe.
2. *Steigung* — erledigt die Zentrierung NICHT. Wer über mehrere Siebe hinweg
   eine Gerade legt, mittelt zwei unterschiedlich steile Geraden zu einer, die
   zu keiner passt. Nachgerechnet: wahre −1.6 (enger Korb) und −0.7 (offener)
   ergeben gepoolt −1.15; bei 4 s Lücke also −3.5 Klicks statt korrekt −2.5
   bzw. −5.7. `learnGrinder(shots, basketId)` schätzt deshalb nur aus diesem
   Sieb und fällt auf „alle Siebe gepoolt" nur zurück, wenn das Sieb allein zu
   wenig hergibt — sichtbar über `scope: 'all-baskets'`, damit die UI dazusagt,
   dass die Zahl ein Mittel über verschiedene Körbe ist.
   `learnPerBasket` liefert die Steigung je Sieb für den Vergleich.

**Die zwei Fehler der ersten Fassung** (gemeldet: Mahlgrad 10.1 → Vorschlag −3):
1. Die Steigung wurde in EINER Regression über alle Bohnen geschätzt. Jede Bohne
   bringt ihren eigenen Arbeitspunkt mit, und diese Streuung ist größer als der
   Effekt eines Klicks — die Regression misst vor allem die Unterschiede
   *zwischen* den Tüten und verwässert die Steigung gegen null. Nachgerechnet:
   aus wahren −1.2 s/Klick wurden −0.2.
2. Durch diese Fast-Null wurde geteilt. 3 s Lücke ⇒ 15 Klicks.

**Die drei Regeln, die das verhindern — bitte nicht aufweichen:**
- **Fixed Effects.** Jede `(coffee_id, basket_id)`-Gruppe wird auf ihren eigenen
  Mittelwert zentriert, bevor gemeinsam geschätzt wird. Gruppen mit einem Shot
  tragen nach dem Zentrieren nur (0,0) bei und fliegen raus.
- **Die Schätzung muss etwas taugen.** Geprüft werden Mindest-Spannweite der
  Mahlgrade (`MIN_SPREAD`) und der Standardfehler der Steigung
  (`MIN_SIGNAL_TO_NOISE`). Ohne Variation im Mahlgrad gibt es nichts zu lernen,
  egal wie viele Shots vorliegen — das Ergebnis ist dann `basis: 'fallback'`
  mit einem `rejected`-Grund, nicht eine erfundene Zahl.
- **Nie durch eine kleine Zahl teilen.** Steigung in ein plausibles Band
  (über den benutzten Bereich 2–90 s Effekt), Schritt auf den halben benutzten
  Bereich begrenzt, Ergebnis auf `[min − 25 %, max + 25 %]` des je benutzten
  Bereichs zurückgeholt (`clamped: true` wird gemeldet).

**Konfidenz hängt am Modell, nicht an der Shot-Zahl.** Vorher stand sie auf
`high`, während der Vorschlag Unsinn war.

**`compareBaskets`** misst den Siebeffekt ausschließlich INNERHALB derselben
Bohne (nur Bohnen, die in ≥2 Sieben gezogen wurden) und bereinigt vorher um den
Mahlgrad — mit der Steigung **des jeweiligen Siebs**, nicht einer gemeinsamen;
sonst bliebe ein Rest des Mahlgradunterschieds stehen und würde als Siebeffekt
gezählt. Sonst misst man die Bohne und nennt es Sieb.

**UI:** `components/GrindAdvice.tsx` (Hinweis in NewShot, volle Zeilenbreite,
Optik der Eingabefelder) und `components/DialInPlanner.tsx` (Analyse-Tab
„Dial-in": Zielzeit setzen → Mahlgrad, Siebeffekt, aufklappbare Herleitung).

**Welcher Vorschlag gilt, entscheidet `utils/grindPlan.ts` — an EINER Stelle.**
Dial-in aus eigenen Shots, sonst der Röst-Prior. Die Regel „Prior nur bei
`confidence: 'none'`" stand vorher nur in NewShot; der Analyse-Tab kannte sie
nicht und zeigte bei einer neuen Bohne „No shot with this coffee yet", während
NewShot für dieselbe Bohne einen Startwert nannte.

**Beide Einstiege füttern den Algorithmus aus `hooks/useDialInShots.ts` — und
nur daraus.** Vorher holte NewShot alle Shots und der Analyse-Tab nur
`drink_type in ('espresso','caffe_crema')`; bei gleicher Bohne, gleichem Rezept
und gleichem Sieb kamen zwei verschiedene Zahlen heraus. Milchgetränke gehören
dazu: ein Cappuccino ist ein Espresso mit Milch obendrauf, Mahlgrad und Zeit
entstehen beim Bezug. Zweite Ursache derselben Abweichung war die Vorauswahl —
NewShot hatte eine Mühle gesetzt, der Planner stand auf „All grinders" und
mittelte über nicht vergleichbare Skalen. Der Planner belegt Mühle und Sieb
jetzt aus den Equipment-Standards vor und warnt, wenn wirklich gemischt wird.
`dialInConsistency.test.ts` hält beides fest.

**Die Zielzeit ist ein eigenes Feld, kein Rezeptfeld.** Ein Röster-Rezept trägt
meistens keine Sekundenzahl (auf der Tüte stehen Dosis, Menge, Temperatur), und
vorher endete der Tab dann in „add a time to the recipe". Ein Rezept füllt das
Feld nur vor.

## Backlog (aktuell) — `docs/BACKLOG.md`
**Verbindliche Quelle für alle offenen Aufgaben: `docs/BACKLOG.md`** (abgeglichen 2026-12-11 —
der Abschnitt „Aktueller Stand" ganz oben ist die Wahrheit, die Pakete darunter die Herleitung).
Dort sind die Wünsche zu Paketen A–H gebündelt (Aufwand, Abhängigkeiten, Reihenfolge):
A Dial-in Quick Wins · B Rezepte pro Bohne · C Design Light/Dark + Website ·
D Röstgrad-Feinskala + Bohnen-Visual · E Dial-in-Algorithmus · F Bluetooth-Waage ·
G Native Apps (App Store) · H Schönere Röster-Karte.
Bei neuer Feature-Arbeit dort zuerst nachsehen und den Status danach dort pflegen.

## Weitere geplante Features
- [x] **App in English** — complete UI translation
- [ ] Multi-User via Supabase Auth
- [x] **Animations** — dedicated `/animate` page, AnimeJS + SVG illustrated style:
  - Boiler types (Single Boiler, Heat Exchanger, Dual Boiler, Thermoblock) — animated water flow diagrams
  - V60 — pouring pattern with time markers (Bloom 0:00, Pour 1–3, Drain)
  - Milk steaming — pitcher cross-section, foam volume per drink (Cappuccino 1/3, Flat White microfoam, Cortado minimal, Latte Macchiato medium)
  - Latte art Heart — animated pitcher path; Tulip + Rosetta deferred
  - Spec: docs/superpowers/specs/2026-05-30-animations-design.md
  - Plan: docs/superpowers/plans/2026-05-30-animations.md

## Wichtige Hinweise
- Nach jeder Supabase-Migration immer fragen ob User die SQL bereits ausgeführt hat
- Supabase Storage: Buckets `coffee-photos`/`roaster-photos` sind public (Anzeige über `getPublicUrl`), Schreiben nur in den eigenen Ordner `{user_id}/…` — siehe „Login und Konten“
- Brew-Ratio wird client-seitig berechnet (yield / dose), nicht als Trigger in DB
- `roaster`-Spalte in `coffees` ist denormalisiert (Name-Cache), wird bei Update mitgeschrieben
- `drink_type` DEFAULT 'espresso' — alle bestehenden Shots sind automatisch Espresso
- Alle Tabellen in `public` haben RLS mit `auth.uid() = user_id` (am 2026-12-11 in der DB geprüft) — auch `equipment_defaults` und `brews`; frühere Notizen „ohne RLS“ sind überholt
- Vorauswahl in NewShot/NewBrew: `useRef`-Guard verhindert Überschreiben nach User-Auswahl bei react-query-Refetches
- `drinkTypes.ts`: DRINK_TYPES, MILK_TYPES, drinkTypeLabel(), milkTypeLabel()
- `equipmentTypes.ts`: GRINDER_TYPES, FUNKTIONSWEISE_TYPES, DEVICE_TYPES, grinderTypeLabel(), funktionsweiseLabel(), deviceTypeLabel()
- `brewMethods.ts`: BREW_METHODS, BREW_METHOD_INFO, brewMethodLabel()
- `timeFormat.ts`: secondsToMMSS(), MMSSToSeconds(), normalizeTimeInput()
- `guideContent.ts`: GUIDES (Guide[]), Typen QuickProblem, TroubleshootingItem, Step, Guide
- `glossaryContent.ts`: GLOSSARY (GlossaryTerm[]), Interface GlossaryTerm { term, definition, category }; 46 Begriffe alphabetisch sortiert
- `animationContent.ts`: ANIMATIONS (AnimationMeta[]), Interface AnimationMeta { id, title, icon, description, tags }; 4 Einträge (boiler, v60, milk, latte-heart). **id + title NICHT ändern** — AnimateDetail/animationContent Tests hängen dran (tags/description sind frei).
- **Animationen-Tech (Stand 2026-05-31):** V60/Milk/Latte rendern Geometrie **selbst berechnet pro Frame** — kein Animations-Lib für diese SVGs (Framer Motion verworfen: imperatives `animate()` animiert SVG-Attribute wie height/cy/y2 *nicht*, nur Transform). Stattdessen: `usePhaseTimeline` = Phasen-Takt (Captions/Chips/Replay, deterministisch testbar), `animationEngine.ts` = `useRamp(key, ms)` (Fortschritt 0→1 je Phase via rAF) + `useSpin(active, degPerSec)` (rotierender Winkel, z.B. Vortex). Komponenten rechnen Wasser-Polygon / Schaum / Tip-Tiefe / Pitcher-Position / Blob→Herz-Morph direkt aus (phase, p).
- `usePhaseTimeline(count, step)`: `step` = `number` (gleichmäßig) **oder** `number[]` (gewichtete Phasendauern in ms — z.B. V60 Bloom lang, Pulse kurz). Array muss stabil sein (Modul-Konstante `DUR`, nicht inline). phase -1 (idle) → 0..count-1 → playing=false; `replay()` neu. Tests via fake timers; rAF-Hooks guarded (kein rAF in jsdom → Visuals bewusst ungetestet, Tests prüfen nur Captions/Chips/Buttons).
- `pitcherShape.ts`: `JUG_BODY/JUG_HANDLE` (aufrecht, Milch-Querschnitt) + `POUR_JUG_BODY/POUR_JUG_HANDLE` (gekippte Gieß-Form, Ausguss = tiefster Punkt, Henkel oben). Latte Herz-Morph: `DISC`/`HEART` Punkt-Arrays gleicher Pfad-Struktur (M + 4 Cubics) → `lerpArr` morpht ohne Größensprung.
- **Animationen sind technik-akkurat aus Briefs gebaut** (Latte/V60/Milch nach James-Hoffmann-Technik). Vorlage: `docs/animation-brief-template.md`; ausgefüllt: `docs/animation-brief-milk.md`. Für neue/geänderte Animationen: Brief + Referenz-Stills → bauen.
- **Animations-Workflow (wichtig, so läuft's ab):**
  1. User liefert *einmal*: ausgefülltes Brief (`docs/animation-brief-template.md`) + Referenz-Stills + optional Stil-Vorbild.
  2. Bauen (self-computed Engine, gemeinsamer Stil).
  3. **Self-Review statt blind raten:** `npm run shoot [ids]` (`scripts/shoot.mjs`, Playwright + sharp, dev-deps) screenshottet `/animate/:id` über Phasen und stitcht zu *einer* Montage `screenshots/{id}-montage.png`. → **Montage lesen (ein Bild)** → gegen Brief/Stills selbst kritisieren → fixen → 2–3× intern.
  4. Erst dann dem User die Montage zeigen; **eine** gebündelte Notizrunde, nicht Runde-für-Runde.
  - `SHOTS`-Frame-Zeiten in shoot.mjs decken bis ~11,5 s ab (längste Animation V60). `screenshots/` ist gitignored. rAF-Hooks rendern in jsdom nicht → Tests prüfen nur Captions/Chips/Buttons, Visuals nur per Screenshot.
- **Nächste Verbesserungs-Idee (noch ausprobieren — gewünscht für nächstes Mal):** der Qualitäts-Engpass ist die handgezeichnete SVG-Grafik. Hebel = *designte/erzeugte* statische Kunst, die die Engine nur noch animiert. Konkret (alles kostenlos):
  - **Statische Kunst-Handoff** — `docs/animation-art-handoff.md`: feste viewBoxen + Anker; statische Szene als SVG aus **Figma/Inkscape** oder freien Packs (unDraw, SVGRepo); Skelett-SVGs liegen in `assets/animation-art/` (z.B. `v60-side-scene.svg`) zum „Hübschmachen" (IDs/Struktur behalten).
  - **Prompt-basierte Vektor-AI** — Tools wie **Recraft** oder **SVG.io** (kostenlose Tiers) erzeugen SVG aus Text-Prompt → ich passe IDs/Anker an und klinke sie in die Engine.
  - **Lottie** (LottieFiles, freie Lizenz, `lottie-react`) für sehr hübsche fertige Animationen — aber generisch/play-only, weniger technik-exakt; **Rive** (gratis Editor+Runtime) für interaktive, bespoke Explainer (jemand muss im GUI authoren).
  - Empfohlene Reihenfolge fürs Experiment: erst designte/AI-SVG-Szene + bestehende Engine (behält exakte Technik), Lottie/Rive nur falls rein dekorativ.
- **Alle 4 Animationen** (inkl. Boiler) nutzen jetzt die self-computed-Engine — `animejs` wurde entfernt (war nur für Boiler). Boiler zeichnet die Flow-Linien per `useRamp` + `pathLength="1"`/`strokeDasharray="1 1"`/`strokeDashoffset={1-p}` (kein `getTotalLength`, kein Lib).
- **Gemeinsamer Stil:** helle Karte (`bg-slate-50 … border`), SVG-Verläufe (`linearGradient`/`radialGradient`) + weicher Schatten (`feDropShadow`), Keramik/Edelstahl-Optik. Side/Top-Views teilen denselben viewBox (240×168) → gleich groß nebeneinander; Top-Inhalt via `translate/scale`-Wrapper zentriert (Animationslogik bleibt in 0..120-Koordinaten).

## Typecheck: `npm run typecheck`, NICHT `tsc --noEmit`
Das Root-`tsconfig.json` ist eine reine Solution-Datei (`"files": []` + `references`).
`npx tsc --noEmit` prüft dort **nichts** und meldet immer Erfolg — der Build
(`tsc -b`) prüft dagegen `tsconfig.app.json` mit `strict: true`. Genau daran ist
am 2026-09-01 ein Vercel-Build gescheitert, während lokal alles „grün" war.
Vor jedem Push: `npm run build` (oder `npm run typecheck`) — nie nur `vite build`,
denn das überspringt den Typcheck komplett.


## Untere Leiste und Safe Area (2026-09-03)
Der untere Rand von `<main>` und die Höhe der mobilen Leiste hängen zusammen, und
**beide müssen dasselbe `env(safe-area-inset-bottom)` tragen.** Gemessen (390×844,
Inset 34 px, gegen das gebaute CSS): Leiste 57 px ohne Inset, 91 px am iPhone —
reserviert waren aber fest 80 px, also lagen 11 px Inhalt unter der Leiste, auf jeder
Seite. Jetzt `pb-[calc(5rem+env(safe-area-inset-bottom))]`: 114 px, 23 px Luft, und der
Abstand bleibt auf jedem Gerät gleich, weil beide Seiten mit der Safe Area wachsen.
`layoutSafeArea.test.ts` hält die Beziehung fest (Eigenschaft, nicht Pixelwert).

## Hero-„Live-Bild" auf der Website (2026-09-03)
`marketing/components/HoverVideo.tsx`: Standbild, das beim Überfahren zu laufen beginnt.
Die Videodateien liegen unter **`public/hero.webm`** und **`public/hero.mp4`** — bewusst
`public/` und kein Bundle-Import, damit ein Austausch nur das Ersetzen der Datei
verlangt. **Fehlen sie, bleibt es beim Standbild**, und der Play-Hinweis erscheint gar
nicht erst. `muted` + `playsInline` sind Pflicht (sonst blockieren Safari/Chrome das
Abspielen und iOS reißt es ins Vollbild). Auf Touch-Geräten gibt es kein Hover — dort
startet ein Tippen, sonst wäre das Feature für die Hälfte der Besucher unerreichbar.
`prefers-reduced-motion` unterbindet das Abspielen ganz.
Das Standbild selbst ist weiterhin `src/assets/hero-extraction.jpg`.


## Röstgrad: die Dezimalzahl ist die Wahrheit (2026-09-03)
Gespeichert wird `roast_level_fine` (numeric(4,2)) — der Regler arbeitet in
Zehntelschritten und der Wert geht **ungerundet** in die Datenbank, sowohl beim
Anlegen als auch beim Bearbeiten. `roast_level` (int2) ist nur die daraus gerundete
Zweitschrift für grobe Filter; `coarseRoastLevel` erzeugt sie beim Speichern.

Mehrere Stellen der UI zeigten trotzdem `roast_level` — also „Roast 7", wo 7.3 in der
Datenbank steht. Das liest sich, als speichere die App nur gerundet. **Wer den Röstgrad
anzeigt, nimmt `formatRoast(fine, coarse)`**, und wer prüft, ob überhaupt einer erfasst
ist, nimmt `hasRoast(fine, coarse)` — eine Prüfung nur auf `roast_level` versteckt einen
Kaffee, der ausschließlich einen feinen Wert hat. `roastStorage.test.tsx` hält fest, dass
zwischen Regler und Speicherung nichts rundet.


## Login und Konten (2026-12-11)

**Fotos — Storage-Regeln.** Vorher hatten beide Buckets KEINE Policy bei aktivem RLS:
jeder Upload wurde abgelehnt, der Foto-Upload war für alle kaputt (0 Dateien in der DB).
Migration `docs/migrations/2026-12-11-storage-policies.sql`: Lesen, Hochladen, Löschen nur
im eigenen Ordner `{user_id}/…`, kein update-Recht (Upload mit eindeutigem Namen und
`upsert: false`), 5 MB und JPEG/PNG/WebP/GIF als Bucket-Limit. Pfade und Limits stehen in
`utils/photoStorage.ts`; `PhotoUpload.test.tsx` hält sie mit der Migration synchron.
**Ausgeführt 2026-12-11** und in der DB nachgestellt: Upload in den eigenen Ordner geht,
in einen fremden Ordner und ohne Anmeldung wird abgelehnt.
Löschen geht über den VOLLEN Pfad aus der URL (`storagePathFromPublicUrl`) — das frühere
`split('/').pop()` hätte mit Ordnern still die falsche Datei getroffen. Das alte Foto wird
erst NACH erfolgreichem Upload entfernt.

**Passwort-Reset.** `/forgot-password` → `resetPasswordForEmail` mit `redirectTo` auf
`/reset-password`. Die Erfolgsmeldung ist absichtlich neutral (verrät nicht, ob ein Konto
existiert). `/reset-password` erkennt einen gültigen Link an der **Session**, nicht an der
URL: Supabase (implicit flow) liest das Token beim Start und leert `location.hash`.
`lib/recoveryLink.ts` liest den Hash deshalb VOR `createClient` (Import als Erstes in
`lib/supabase.ts`), und `RecoveryRedirect` schickt einen Reset-Link, der auf der falschen
Seite landet, zum Formular — sonst wäre der Nutzer still eingeloggt, ohne je ein neues
Passwort zu setzen.

**E-Mail-Bestätigung.** `AuthForm` funktioniert mit „Confirm email“ an UND aus: ohne
Session nach `signUp` erscheint „Check your inbox“ mit „Resend“, statt nach `/app` zu
springen (wo `ProtectedRoute` kommentarlos zurück zum Login schickte). Login erkennt
`email_not_confirmed`. Fehlercodes übersetzt `authErrorMessage` (`lib/authHelpers.ts`).

**Was nur im Supabase-Dashboard geht:**
- Authentication → URL Configuration: Site URL = Live-Domain; Redirect URLs müssen
  `/reset-password` und `/app` der Live-Domain (und ggf. localhost) erlauben. Sonst landen
  Links auf der Site URL. *Laut User eingerichtet 2026-12-11.*
- **E-Mail-Versand:** der eingebaute Versand stellt seit 2024-09 **nur an Mitglieder des
  Supabase-Teams** zu, höchstens **2 Mails/Stunde**. Für alle anderen schlagen Bestätigung
  und Reset mit `email_address_not_authorized` fehl. Für echte Fremd-Nutzer braucht es
  eigenen SMTP (Authentication → Emails → SMTP Settings). **Entschieden 2026-12-11: Fremde
  sollen die App nutzen — eigener SMTP ist nötig, noch nicht eingerichtet.** Mit eigenem
  SMTP gilt zunächst ein Limit von 30 Mails/Stunde (Authentication → Rate Limits).
- „Confirm email“ erst einschalten, wenn der Versand an Fremde funktioniert — sonst kann
  sich niemand außerhalb des Teams mehr registrieren. Bestehende Konten sind alle bestätigt
  (2026-12-11: 2 Konten, 0 unbestätigt), es wird also niemand ausgesperrt.

**Globaler Katalog (geplant, User 2026-12-11):** geteilt werden die Sorte und wie sie
definiert ist, dazu Röster-Rezept (`rec_*`) und Fotos — das Röstdatum bleibt pro User,
ebenso Shots, Brews und eigene Rezepte. Änderungsmodell beschlossen 2026-12-11: vor dem
Anlegen Dubletten-Suche, Ersteller ändert nur solange er allein den Eintrag nutzt, sonst
Meldung (Kategorie + Freitext) an den Admin, der übernimmt, „geprüft“ setzt und Dubletten
zusammenführt. Dazu eine
Röstgrad-Erkennung per Foto (Bohnen auf weißem Untergrund als Farbreferenz). Alles in
`docs/BACKLOG.md`, „Offen — technisch“.

**SMTP:** erst ein eigenes Gmail-Konto mit App-Passwort, eine eigene Domain später —
das ist nur eine Einstellung in Supabase, kein Code. Ein geändertes Google-Passwort
widerruft das App-Passwort, und der Mailversand bricht still ab.

