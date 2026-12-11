# Espresso Tracker — Backlog (angelegt 2026-08-25, abgeglichen 2026-12-05)

> Aufnahme der Wünsche aus der User-Runde vom 2026-08-25, gebündelt zu Paketen.
> Sortierung = Themenbereich + Aufwand, nicht zwingend Reihenfolge der Umsetzung.
> Reihenfolge-Vorschlag ganz unten unter **Empfohlene Reihenfolge**.
>
> Aufwands-Skala: **XS** ≈ < 1 h · **S** ≈ halber Tag · **M** ≈ 1–2 Tage ·
> **L** ≈ 3–5 Tage · **XL** ≈ > 1 Woche (jeweils fokussierte Arbeitszeit, inkl. Tests).

---

## Aktueller Stand (2026-12-11) — hier zuerst lesen

> Abgeglichen gegen Datenbank und Code, nicht gegen die Notizen darunter. Mehrere
> Abschnitte trugen noch „Migration offen", obwohl die Spalten längst existierten.
> **Diese Liste ist die Wahrheit; die Pakete darunter sind die Herleitung.**

**Erledigt:** Pakete A, B, C (C1–C4), D, E (inkl. E2) und die Durchgänge
2026-09-01 und 2026-09-03. Login und Konten im Code (2026-12-11, siehe ganz unten).
**Alle Migrationen sind ausgeführt** — zuletzt `2026-12-11-storage-policies.sql` am
2026-12-11 (Regeln in der DB nachgestellt: eigener Ordner ja, fremder Ordner und ohne
Anmeldung nein).

### Offen — braucht den User
| # | Punkt | Aufwand |
|---|-------|---------|
| 1 | **Hero-Video liefern:** `public/hero.mp4` (+ optional `hero.webm`). 4:5 hochkant, 6–10 s, ohne Ton, < ~3 MB. Bis dahin bleibt das Standbild. | — |
| 2 | **Esri-Kacheln der Röster-Karte am Gerät prüfen.** Aus der Entwicklungsumgebung nicht verifizierbar (Proxy sperrt Kachel-Hosts). Ersatz wäre eine Zeile (`TILES` in `RoasterMap.tsx`). | — |
| 3 | *Optional:* alte `grind_hint`-Texte („2.5 on the Niche") von Hand in Mühle + Mahlgrad übertragen. Bewusst kein Automatismus. | — |
| 4 | **Frage zu G:** Android als Testballon (25 $ einmalig) — ja oder nein? | — |
| 5 | ~~**Storage-Migration freigeben**~~ — ✅ ausgeführt und geprüft 2026-12-11. Der Foto-Upload funktioniert, sobald der neue Code live ist. | — |
| 6 | ~~**Supabase → URL Configuration**~~ — ✅ laut User erledigt 2026-12-11 (von hier aus nicht einsehbar). | — |
| 7 | **Eigenen SMTP einrichten** — entschieden 2026-12-11: Fremde sollen die App nutzen können. Erst ein eigenes Gmail-Konto (App-Passwort, `smtp.gmail.com`, Port 587); eine eigene Domain lässt sich später im selben Formular nachziehen, ohne Code-Änderung. Supabase → Authentication → Emails → SMTP Settings. Ohne eigenen SMTP erreichen Bestätigungs- und Reset-Mails nur Mitglieder des Supabase-Teams (max. 2/Stunde). **Achtung:** ändert man das Passwort des Google-Kontos, widerruft Google alle App-Passwörter — der Versand bricht dann still ab, bis ein neues App-Passwort eingetragen ist. **Danach** „Confirm email" einschalten — und erst, wenn der neue Code live ist. | — |

### Offen — technisch
| # | Punkt | Aufwand |
|---|-------|---------|
| 1 | ~~**Auth-Rest:** Passwort-Reset, E-Mail-Bestätigung, Storage-RLS + per-User-Pfade~~ — ✅ **im Code erledigt 2026-12-11.** Offen sind nur die Punkte 5–7 oben (Migration, Dashboard, Versand). | — |
| 2 | **Globaler Katalog für Röstereien und Kaffees** (Vorgaben User 2026-12-11). **Global ist die Sorte und wie sie definiert ist** — Name, Rösterei, Herkunft, Arabica/Robusta-Anteil, Röstgrad, **Röster-Rezept (`rec_*`) und Fotos**. **Das Röstdatum wird NICHT geteilt**, es bleibt pro User (`roast_dates` trägt schon `user_id`). Ebenso privat bleiben Shots, Brews und eigene Rezepte (`coffee_recipes`). Noch offen: das Notizfeld (Vorschlag: privat, dort stehen seit A2 persönliche Mahlgrad-Notizen). **Wer was ändern darf, ist beschlossen** — siehe „Änderungsmodell" und „Meldefunktion" unten. **Abhängigkeit:** die Storage-Regeln erlauben heute nur den eigenen Ordner `{user_id}/…`; Katalogfotos brauchen eine eigene Regel. | L |
| 3 | `components/dashboard/CorrelationScatter.tsx` löschen — toter Code seit dem Dashboard-Redesign, nur der eigene Test hängt dran. | XS |
| 4 | Röster-Karte: Marker-Clustering (`react-leaflet-cluster`). Bei der heutigen Zahl an Röstereien kein echtes Problem. | S |
| 5 | **Analyse für Mahlgrad / Dial-in verbessern** (User 2026-12-11). Umfang noch offen — vor dem Bau klären, *was* an Vorschlag und Analyse-Tab heute nicht reicht. Kandidaten aus den bisherigen Notizen: Bohnenalter (`roast_dates`), Dosis-Schwankung und Puck-Prep als Störgrößen; Yield-Zusammenhang „dunkel ⇒ eher 1:2" (gleiches Muster wie E2); bayessches Update mit Mühlen-Prior. Die drei Regeln unter „Dial-in-Algorithmus" in `CLAUDE.md` gelten weiter. | M–L |
| 6 | Foto entfernen/ersetzen erst beim Speichern im Storage ausführen — heute sofort, bricht man das Formular ab, zeigt der Datensatz auf eine gelöschte Datei (`CoffeeManager.tsx`, `Roasters.tsx`). Vorbestehend, gefunden 2026-12-11. | S |
| 7 | **Röstgrad-Erkennung per Foto** (User 2026-12-11, gehört zum globalen Katalog). Die App fordert auf, die Bohnen **auf weißem Untergrund** zu fotografieren bzw. so ein Foto hochzuladen — der Kontrast trennt Bohne und Hintergrund. **Ansatz vom User bestätigt:** der weiße Untergrund dient zugleich als Referenz für Weißabgleich und Belichtung, die das Handy automatisch verstellt — gemessen wird die Bohnenfarbe *relativ* zum Weiß, nicht absolut. Ergebnis ist ein Vorschlag für `roast_level_fine`, den der Nutzer bestätigt. Braucht Kalibrierung mit Bohnen bekannten Röstgrads; die Farbrampe in `utils/beanColor.ts` ist für die Darstellung gewählt, nicht an Fotos gemessen, und taugt höchstens als Startpunkt. | M–L |

**Änderungsmodell für den globalen Katalog — beschlossen 2026-12-11** (Vorschlag unten vom User angenommen).
Wunsch des Users: wer einen Eintrag anlegt, legt ihn fest; wenn jeder ändern und neu
anlegen kann, entstehen Datenmüll und Dopplungen. Vergleich mit Food-Trackern:
- *MyFitnessPal* macht genau das: ein öffentlich geteilter Eintrag ist danach gesperrt,
  auch für den Ersteller. Korrigieren geht nur über „Report Food" oder einen neuen
  Eintrag. Gerade daher kommen dort die vielen Dopplungen — der neue Eintrag ist der
  einzige Weg, einen Fehler loszuwerden. Ein Häkchen markiert von MFP geprüfte Einträge.
- *Cronometer* macht es umgekehrt: eigene Einträge sind privat; wer einen veröffentlichen
  will, reicht ihn ein, das Team prüft und korrigiert. Sauber, aber langsam, und es
  braucht jemanden, der prüft.

Beschlossen: Anlegen darf jeder, aber vor dem Speichern sucht
die App nach Ähnlichem (gleiche Rösterei, ähnlicher Name) und bietet den vorhandenen
Eintrag an — das ist der eigentliche Hebel gegen Dopplungen. Der Ersteller darf ändern,
solange nur er den Eintrag nutzt; sobald jemand anderes ihn verwendet, ist er gesperrt.
Andere melden Korrekturen, der Admin (Owner) übernimmt sie, setzt ein „geprüft"-Zeichen
und kann **Dopplungen zusammenführen** — das fehlt MFP. Zusammenführen heißt: alle
Verweise (Shots, Brews, Röstdaten, eigene Rezepte aller Nutzer) auf den verbleibenden
Eintrag umhängen.

**Meldefunktion** (User 2026-12-11) — gehört zum Katalog dazu. Wer einen Fehler sieht,
meldet ihn mit Begründung: **eine Kategorie zur Auswahl plus ein freies Textfeld**, damit
auch Fälle ohne passende Kategorie gehen. Vorschlag für die Kategorien:
- *Falsche Angabe* (Röstgrad, Herkunft, Röster-Rezept …) — dazu gleich die Korrektur
  eintragen lassen: Feld und richtiger Wert. Dann übernimmt der Admin sie mit einem Klick,
  statt sie aus einem Freitext abzuschreiben.
- *Doppelter Eintrag* — dazu den anderen Eintrag auswählen; führt direkt zum Zusammenführen.
- *Falsche Rösterei zugeordnet*
- *Name oder Schreibweise falsch*
- *Foto falsch oder unpassend*
- *Gibt es nicht mehr / umbenannt*
- *Spam oder unangemessen*
- *Sonstiges* — hier ist das Textfeld Pflicht, bei den anderen freiwillig.

Für den Bau zu klären: eigene Tabelle (Ziel Kaffee/Rösterei, Melder, Kategorie, Text,
vorgeschlagene Änderung, Verweis auf Dublette, Status offen/übernommen/abgelehnt);
eine Admin-Rolle, die alle Meldungen sieht — heute gibt es nur `auth.uid() = user_id`;
eine Liste „Meldungen“ für den Admin; höchstens eine offene Meldung je Nutzer und Eintrag,
damit niemand die Liste flutet. Ob der Melder erfährt, was aus seiner Meldung wurde, ist
offen.

### Zurückgestellt (User 2026-09-01)
- **F — Bluetooth-Waage:** Logik + Auto-Stopp gebaut und getestet; UI fehlt, Bookoo-UUIDs
  am Gerät unverifiziert. Auf dem iPhone erst mit G nutzbar.
- **G — Native Apps:** wegen 99 $/Jahr für Apple. Siehe Frage 4 oben.

### Ideen, nicht beauftragt
- ~~Dial-in Stufe 3~~ — seit 2026-12-11 beauftragt, steht als Punkt 5 unter „Offen — technisch".
- Dunkler Schein als Ersatz für die Glows in Light (C1b, Entscheidung b).

---

## Paket A — Dial-in Quick Wins ✅ ERLEDIGT (2026-08-27)
> Beide Tasks umgesetzt, 178 Tests grün, `tsc` sauber. Offen ist nur noch das
> Ausführen der SQL-Migration für A2 (siehe unten).


**Aufwand gesamt: S** · Kein Design-Impact · Beide Tasks fassen dieselben Dateien an
(`NewShot.tsx`, `CoffeeManager.tsx`, `RoasterRecipeFields.tsx`) → sinnvoll in *einem* Branch.

### A1 · Mahlgrad aus letztem Shot der Bohne übernehmen  *(Task 4)* — ✅ **ERLEDIGT**
Beim Auswählen eines Kaffees in `NewShot` den `grind_setting` des **letzten Shots
mit genau dieser Bohne** vorbefüllen (nicht des global letzten Shots).
- Heute: `↻ Repeat last` prefillt den letzten Shot *insgesamt* (`NewShot.tsx:116-137`),
  und die Röster-Empfehlung prefillt Dose/Yield/Temp (`NewShot.tsx:174-180`).
- Neu: `useShots` nach `coffee_id` filtern → jüngster Shot → `grind_setting` setzen.
- **Achtung `useRef`-Guard:** Vorauswahl darf User-Eingaben nach Coffee-Wechsel
  nicht überschreiben (Muster wie bei den Equipment-Defaults).
- Offene Detailfrage: auch bei Röstdatum-Wechsel neu vorschlagen? (Vorschlag: ja,
  aber nur wenn Feld noch unberührt.)
- Keine Migration.

### A2 · „Grind Note" bei Coffees durch Notizen ersetzen  *(Task 9)* — ✅ **ERLEDIGT**
Das Feld `rec_grind_note` im Block *Roaster Recipe* verschwindet als eigenes
Textarea; stattdessen läuft der Inhalt über das allgemeine `notes`-Feld des Kaffees.
- Betroffen: `RoasterRecipeFields.tsx` (Feld raus, `recipePayload` anpassen),
  `CoffeeManager.tsx` (Detail-Anzeige), `NewShot.tsx:398-399` (Anzeige „Roaster grind:").
- **Migration:** `docs/migrations/2026-08-27-grind-note-to-notes.sql` —
  ✅ **ausgeführt 2026-08-27.** Spalte `rec_grind_note` ist weg.
- **Beim Bauen gefunden:** `coffees.notes` existierte in DB und Typ, war aber in *keinem*
  Formular editierbar und wurde nirgends angezeigt — „austauschen" hieß hier also erst
  einmal, das Zielfeld überhaupt zu bauen (New + Edit + Detail-Karte).
- ✅ **Bestätigt (User 2026-08-25):** Grind Note entfällt als eigenes Feld und
  wandert vollständig ins allgemeine `notes`-Feld des Kaffees.
- Kollision mit **Paket B:** wenn Rezepte pro Bohne kommen, bekommt *jedes Rezept*
  ein eigenes `grind_hint`-Feld (siehe B). Der Kaffee-`notes`-Text bleibt davon
  unberührt und beschreibt die Bohne, nicht das Rezept.

---

## Paket B — Rezepte pro Bohne + Ziel-Anzeige *(Task 5)* — ✅ **ERLEDIGT (2026-08-29)**
*(Migration `docs/migrations/2026-08-29-coffee-recipes.sql` ausgeführt — Tabelle in der DB, geprüft 2026-12-05)*

> Tabelle `coffee_recipes`, Hook, Rezeptliste in der Kaffee-Detailseite,
> Rezept-Picker + Ziel-Ghosts in NewShot. 264 Tests grün.
>
> **Konflikt A1 ↔ B gelöst, nachgeschärft am 2026-09-01:** das Rezept übernimmt
> **Dosis und Temperatur** — beides stellt man *vor* dem Bezug ein. **Menge und
> Zeit** bleiben Ziel-Ghost, weil sie Ergebnis sind: vorgetragen läsen sie sich wie
> eine Messung, die noch nicht stattgefunden hat. Der Ghost steht in **allen vier**
> Feldern, auch bei den übernommenen — so sieht man beim Abweichen sofort, wie weit
> man weg ist. Der Mahlgrad-Prefill aus A1 (letzter Shot dieser Bohne) bleibt
> unangetastet; das Rezept fasst ihn nicht an. Begründung: ein eingetragener Wert liest sich wie eine Messung, gewogen ist
> aber noch nichts. Die Kesseltemperatur stellt man dagegen *vor* dem Bezug ein —
> dort ist Vorbelegung eine Einstellung, keine Behauptung übers Ergebnis. Der
> Mahlgrad-Prefill aus A1 bleibt damit unangetastet.
>
> **`matches_roaster` wird beim Speichern serverseitig neu berechnet**
> (`withRoasterFlag` im Hook), nicht vom Aufrufer übernommen. Sonst lügt das Badge
> „= Röster", sobald jemand nach dem Markieren die Dosis ändert.
>
> ~~**Noch offen:** „Diesen Shot als Rezept speichern"~~ — ✅ **gebaut im Durchgang
> 2026-09-01** (`components/SaveShotAsRecipe.tsx`, eingebunden in `ShotDetail`).

Mehrere benannte Rezepte pro Kaffee statt der heutigen *einen* Röster-Empfehlung
(`coffees.rec_*`). Bei „Rezept übernehmen" werden Dose/Zeit/Yield **nicht** in die
Felder geschrieben, sondern als leuchtender Zielwert *neben* dem Eingabefeld gezeigt
(Orientierung statt Vorbelegung). Nur Mahlgrad/Equipment dürfen weiterhin prefillen.

**✅ Datenmodell entschieden (2026-08-27): Röster-Rezept bleibt getrennt.**
Das Röster-Rezept ist **keine** Rezept-Zeile, sondern bleibt die unveränderliche
Referenz in `coffees.rec_*`. Eigene Rezepte leben daneben und können auf die
Referenz *zeigen* („entspricht dem Röster-Rezept"), sie aber nie ersetzen.
→ **Kein Backfill, `rec_*` wird NICHT deprecated.** (Ersetzt die frühere Planung,
die alle `rec_*` in die neue Tabelle migrieren und die Spalten droppen wollte.)

- **Neue Tabelle `coffee_recipes`:** `id`, `coffee_id` FK, `user_id` + RLS,
  `name` (z. B. „Mein Standard", „Ristretto"), `dose_g`, `yield_g`, `temp_c`,
  `time_s`, `grind_hint`, `is_default`, `matches_roaster boolean default false`,
  `created_at`.
- **`matches_roaster`** ist die gewünschte Verknüpfung: markiert ein eigenes Rezept
  als deckungsgleich mit der Röster-Vorgabe. Bewusst ein Flag und keine FK — die
  Referenz ist ja keine Zeile.
  - UI zeigt das als Badge „= Röster-Rezept" am Rezept.
  - **Drift-Fall bedenken:** ändert der User danach Dosis oder Zeit, stimmt das Flag
    nicht mehr. Regel: beim Speichern gegen `coffees.rec_*` vergleichen und das Flag
    automatisch löschen, wenn die Werte auseinanderlaufen. Sonst lügt das Badge.
- **Anzeige:** Röster-Rezept steht weiterhin als eigener Block in der Kaffee-Detail-
  seite (wie heute), die eigenen Rezepte als Liste darunter. Zwei Ebenen, klar getrennt.
- **In NewShot:** beide sind wählbar — „Roaster recipe" und die eigenen Rezepte in
  einem Picker, Herkunft am Eintrag erkennbar.
- **UI:** Rezept-Liste + CRUD in der Kaffee-Detailseite; Rezept-Picker in `NewShot`;
  neue UI-Primitive **„Target-Ghost"** (Zielwert glühend neben/unter dem Input,
  Delta-Farbe wenn Ist ≠ Ziel). Gehört als Baustein in `docs/DESIGN.md`.
- **Vorsicht Offline-Queue:** Rezept-CRUD ist *kein* Create-Shot → läuft nicht über
  `writeQueue` (nur Creates), also online-only wie Edits heute.
- Hängt zusammen mit **A2** (wo lebt die Grind Note?) und **A1** (Prefill-Regeln).

**Konflikt A1 ↔ B — ✅ gelöst (siehe Kasten oben am Paket: A1 gewinnt beim Prefill).**
Beide wollen den Mahlgrad vorbelegen: A1 füllt aus dem letzten Shot dieser Bohne
(live seit 2026-08-27), ein B-Rezept bringt `grind_hint` mit.
**Vorschlag: A1 gewinnt beim Prefill**, der Rezept-Grind erscheint nur als Ziel-Ghost
daneben. Begründung: ein an deiner Mühle gemessener Wert schlägt eine Röster-Angabe,
die eine fremde Mühle meint. Umgekehrt wäre der Vorschlag bei jeder zweiten Bohne
falsch und müsste von Hand korrigiert werden.

**Offen für B (✅ inzwischen gebaut, s. o.):** „Diesen Shot als Rezept speichern" — Button in `ShotDetail`, der aus
einem guten Shot ein benanntes Rezept macht? Billig, wenn von Anfang an mitgeplant
(Rezept-Insert aus den Shot-Werten); nachträglich teurer, weil dann Rezept-Herkunft
und Namensvergabe nachgerüstet werden müssen.

---

## Paket C — Design-Relaunch Light/Dark im MacroFactor-Look *(Tasks 1 + 2)*
**Aufwand: L** (App) + **S–M** (Website) · **Bewusst als ein Paket** — App und
Website teilen die Tokens in `src/index.css` / `tailwind.config.ts`; zwei getrennte
Wellen würden das Design-System zweimal umbauen.

### C1 · Theme-System: Light + Dark  — **M**
> **C1a ✅ ERLEDIGT (2026-08-27).** Token-Layer, `ThemeProvider`, Drei-Wege-Schalter
> (Light · Dark · System) in Sidebar und Mobile-„More". 204 Tests grün.
> Dark-Pixelgleichheit ist per Test festgenagelt (`src/__tests__/themeTokens.test.ts`
> vergleicht gegen die Werte von vor dem Umbau). **C1b ist der nächste Schritt.**
- Tokens von „Dark-only" auf **semantische Paare** umstellen (`--surface`, `--fg`,
  `--muted`, `--line`, `--accent` …) mit Light-/Dark-Werten; heutige `--coffee-*`
  als Aliase behalten, damit nicht 30 Dateien gleichzeitig brechen.
- Umschalter: `data-theme` am `<html>` + Setting (System / Light / Dark), Persistenz
  in `localStorage`, `prefers-color-scheme` als Default.
- **Kritisch:** Funktionsfarben bleiben unangetastet in ihrer *Bedeutung*, brauchen
  aber Light-Varianten mit ausreichendem Kontrast — `ratingColor.ts` (10-stufig
  rot→grün), `intensityFill`/`intensityBadge`, Chart-Punktfarben in `Analysis.tsx`,
  Leaflet-Tiles (`dark_all` ↔ heller Tileset), die 4 Animations-SVGs (die sind
  *schon einmal* dark-getunt worden — hier droht Doppelarbeit, deshalb Token-basiert
  lösen statt hartkodiert).
- Regressionsrisiko: hoch, weil jede Seite betroffen ist. Gegenmittel: `npm run shoot`
  + Screenshot-Vergleich Light/Dark pro Seite.

**✅ Rollout entschieden (2026-08-27): zweistufig.**
- **C1a — reiner Token-Umbau.** Semantische Token-Paare, `data-theme`-Schalter,
  Persistenz, `prefers-color-scheme` als Default. Ziel: **Dark bleibt pixelgleich.**
  Alle heutigen `--coffee-*` bleiben als Aliase bestehen, damit nicht 30 Dateien
  gleichzeitig brechen. Abnahme = Screenshot-Diff gegen den Stand davor: sichtbare
  Änderung in Dark ⇒ Fehler, nicht Geschmackssache.
- **C1b ✅ ERLEDIGT (2026-08-27).** 225 Tests grün, `tsc` sauber, Produktions-Build ok.
  Umgesetzt: `ratingColor` auf die Zwei-Themen-Rampe, `intensityFill`/`intensityBadge`
  theme-explizit, `chartTheme.ts` neu, `EmbossedTile` auf `cardClasses` zusammengeführt,
  Equipment von 20 handgerollten Kartenkopien befreit, DialGauge/LiquidBar/Dashboard/
  Analysis auf Tokens, Leaflet-Tiles + Popup-Chrome am Theme.
  **Arbeitsliste steht** (Dateien mit fest verdrahteten Farben, Stand nach C1a —
  Animations-SVGs bewusst ausgeklammert, die sind eigene Kunst):
  `utils/ratingColor.ts` · `pages/Dashboard.tsx` · `pages/Analysis.tsx` ·
  `pages/Equipment.tsx` · `components/dashboard/{DialGauge,LiquidBar,EmbossedTile,
  CorrelationScatter}.tsx` · `components/RoasterMap.tsx` (Tiles) ·
  `components/PhotoUpload.tsx` · `marketing/components/Hero.tsx` (→ gehört zu C4).

  **Vorschau vor dem Bau:** `docs/mockups/2026-08-27-c1b-light-vorschau.html`.
  Zeigt Dashboard, Rating-Rampe und Intensitäts-Badges in Dark und Light nebeneinander.
  Drei Befunde daraus:

  1. **`ratingHex` fällt in Light bei 6 von 10 Stufen durch** (Grafik-Elemente brauchen
     3:1; Stufe 7 erreicht auf heller Karte nur 2.07). Lösung: **einheitlicher Faktor
     0.82 auf alle zehn Stufen**, keine Einzelkorrektur. Einzeln abgedunkelt verliert
     die Rampe ihre Form — Stufe 8 rückt an 9 heran, beide werden ununterscheidbar.
     Mit dem Faktor bleiben Farbton und relative Abstände erhalten, die Rampe rutscht
     nur gemeinsam ab. Werte: `#9d2f23 #ae4227 #b8652f #be8034 #b28635 #9a8f3c
     #7f9d4a #5b9157 #47864e #3d7b47` (schwächste Stufe 3.03).
  2. **`intensityFill`/`intensityBadge` fallen in Light komplett aus** — Creme-Alpha auf
     cremefarbenem Grund, unsichtbar und ohne Fehler. Lösung: Grundfarbe auf
     `rgba(58, 44, 30, α)` spiegeln, Alpha-Kurve unverändert. Schriftfarbe im Badge muss
     ab ~Mitte umschlagen.
  3. **Glows (`drop-shadow`) an DialGauge und Kennzahl** lesen auf hellem Grund als
     schmutziger Rand statt als Leuchten → in Light `none`.

  **Nebenbefund:** `EmbossedTile` ist eine fast wortgleiche Dublette von `cardClasses`
  (nur der Schatten weicht um 0.05 Alpha ab) und kann ersatzlos darauf gezogen werden.
  `ratingBadgeClasses` bleibt dagegen unverändert — dunkle Füllung mit heller Ziffer
  trägt auf beiden Gründen.

  #### Beim Bauen aufgefallen (C1b)
  - **`var()` löst in SVG-Präsentationsattributen sehr wohl auf** — in Chromium
    nachgemessen, inklusive `rgba(var(--x), α)`. Die gegenteilige Annahme war falsch.
    Trotzdem stehen die Chart-Farben jetzt als **literale Werte** in
    `src/utils/chartTheme.ts`: für Safari (das Hauptgerät ist ein iPhone) ist das
    Verhalten nicht verifiziert, und ein Ausfall wäre still — Achsentext würde schwarz
    statt gedämpft. Der Preis ist Doppelhaltung, abgesichert durch einen Test in
    `themeTokens.test.ts`, der `chartTheme.ts` gegen `index.css` vergleicht.
  - **Leaflet-Popups mussten mit ins Theme.** Leaflet liefert Popup, Zoom-Buttons und
    Attribution mit fest weißem Grund. Die Token-Umstellung des Popup-Textes allein
    hätte in Dark hellen Text auf Weiß ergeben — unlesbar. Überschreibungen dafür
    stehen am Ende von `src/index.css`.
  - **`Equipment.tsx` enthielt 20 wortgleiche Kopien von `cardClasses`**, alle auf
    Dark hartverdrahtet. Jetzt auf die Konstante gezogen.
  - **`intensityFill`/`intensityBadge` nehmen jetzt `theme` als Pflichtparameter.**
    Ein Default hätte den Wechsel vergessbar gemacht; so zeigt der Compiler jede
    betroffene Stelle.
  - **⚠ `components/dashboard/CorrelationScatter.tsx` ist toter Code** — seit dem
    Dashboard-Redesign nirgends mehr gerendert, nur der eigene Test hängt dran.
    Deshalb in C1b **nicht** auf Tokens gezogen. Löschen wäre eine eigene Entscheidung.
  - **Der Röster-Pin bleibt `#f97316`** in beiden Themes: Funktionsfarbe (Standort),
    keine Dekoration.

  **✅ Alle drei Fragen entschieden (User 2026-08-27):**
  a) **Eine Rampe in beiden Themes.** Dark verändert sich dadurch bewusst.
  b) **Glows in Light weg.** Dunkler Schein bleibt als spätere Ergänzung notiert.
  c) **Karten-Tiles folgen dem Theme.** Fest auf hell hätte Dark verändert, und ein
     weißes Kartenrechteck wäre dort das hellste Element auf dem Schirm. Das Flackern
     tritt nur beim bewussten Umschalten auf; falls es stört, bleibt der alte
     `TileLayer` montiert, bis der neue `load` feuert.

  #### ⚠ Korrektur zu (a): die abgesenkte Rampe kann „überall" nicht
  Nach der Entscheidung nachgerechnet — die Faktor-0.82-Rampe **fällt auf dunklem Grund
  bei Stufe 1 und 2 durch** (2.20 und 2.77 gegen `#25201b`). Eine für Hell optimierte
  Rampe ist auf Dunkel zwangsläufig zu dunkel. Echter Zielkonflikt, kein Feinschliff.

  **Auflösung über das Luminanz-Fenster:** 3:1 gegen die dunkle Karte verlangt
  L ≥ 0.145, 3:1 gegen die helle verlangt L ≤ 0.295. Jede Farbe in diesem Fenster trägt
  auf *beiden* Gründen. Die neue Rampe liegt komplett darin (3.05 bis 5.21 auf beiden):

  ```
  1 #d13025   2 #c64c20   3 #b5631b   4 #a1741a   5 #90801b
  6 #838a20   7 #6a942a   8 #4e9d31   9 #30a437  10 #2ca759
  ```

  **Nebengewinn:** die Luminanz steigt jetzt monoton von Stufe 1 zu 10 (0.158 → 0.289).
  Die heutige Skala tut das nicht — sie ist in der Mitte am hellsten. Damit ist die
  Bewertung erstmals auch ohne Farbunterscheidung ablesbar, was bei einer Rot-Grün-Skala
  für Rot-Grün-Blinde der entscheidende Punkt ist.
  **Preis:** Dark verändert sich sichtbar — direkte, gewollte Folge von (a).
- Grund für die Teilung: ein Big-Bang über 14 Seiten macht Regressionen unzuordenbar.
  Nach C1a ist jede Abweichung in Dark beweisbar ein Bug.
- Schalter sitzt in `Layout` — Sidebar (Desktop) und „⋯ More"-Panel (Mobile), dort wo
  auch Logout liegt. Eigene Settings-Seite gibt es nicht und braucht es dafür nicht.

### C2 · MacroFactor-Look übernehmen  — **M**
Was an MacroFactor optisch trägt (und was wir davon übernehmen): sehr ruhige,
flächige Karten mit viel Weißraum, kräftige Zahlen-Typo, klare Datenvisualisierung
statt Deko, dezente Akzentfarbe nur an Interaktion. Das kollidiert teilweise mit dem
heutigen „Embossed-Cockpit"-Look (Verläufe + Inset-Highlight, `cardClasses`).
→ ✅ **ENTSCHIEDEN (User 2026-08-26): Embossed bleibt — in beiden Themes.**
Der flache Gegenentwurf ist verworfen. `cardClasses` behält Verlauf + Inset-Highlight,
`docs/DESIGN.md` v3 schreibt die Embossed-Signatur für Light mit fest.

**Visualisierung:** `docs/mockups/2026-08-25-embossed-vs-flat.html` (im Browser öffnen).
Zeigt drei Varianten nebeneinander: Dark (heute live), Light naiv (Dark-Rezept 1:1 —
so *nicht*) und Light getunt (Zielpalette), dazu die Kartenrezepte im Ausschnitt und
die kontrastgeprüfte Token-Tabelle.

#### Die vier Eingriffe, die Light-Embossed tragfähig machen
Ein Emboss braucht eine Fläche, die **heller als ihre Umgebung** ist, und einen
Lichtsaum, der nach *Licht* aussieht statt nach *Farbe*. In Dark ist beides geschenkt,
in Light muss man es herstellen:
1. **Grund absenken statt Karte aufhellen** — `--coffee-bg` wird `#e6ddcf` (warmes,
   deutlich abgesenktes Beige). Der naive Fehler war Grund `#f7f4ef` + Karte `#ffffff`:
   die liegen fast aufeinander, die Wölbung hat nichts zum Abheben.
2. **Lichtsaum neutralisieren** — statt warmem Gold `rgba(233,201,135,…)` (= Gelbstich
   auf Weiß) eine harte weiße Oberkante: `inset 0 1px 0 rgba(255,255,255,.95)`.
3. **Verlauf zusammenziehen, Schatten strecken** — Helligkeitsdifferenz von ~20 % auf
   ~4 % (`#fffdfa → #f6f1e8`); Tiefe kommt aus `0 10px 20px -12px` (negativer Spread).
4. **Eingaben werden eingelassen** — Wochenleiste, Ratio-Bar, Formularfelder bekommen
   `inset 0 2px 4px` statt Abwurfschatten. Karten steigen, Eingaben sinken → der Emboss
   wird ein *System* statt Kartendekoration, und `--coffee-surface-2` ist damit definiert.

#### Farbentscheidung (User 2026-08-26): **Kontrast geht vor Gold**
`--coffee-accent` in Light ist **`#835526`** — verbindlich, keine Ausnahme für Labels.
Damit erfüllt die App in Light durchgängig WCAG AA (4.5:1) für kleinen Text. Das
Marken-Gold lebt in Light ausschließlich in `--coffee-accent-deco` (textfreie Flächen)
weiter; in Dark bleibt `#c9a35e` unverändert der Akzent.

#### Kontrast-Befund für C1 (gerechnet, nicht geschätzt)
Das Marken-Gold **überlebt Light nicht als Textfarbe**: `#c9a35e` auf Kartenfläche =
**2.33:1** (AA braucht 4.5:1 für kleinen Text wie Eyebrow und Button-Label). Auch mein
erster Vorschlag `#a8763a` fällt durch (3.89 auf Karte, 2.94 auf Grund).
→ **Zwei Akzent-Token statt einem — beschlossen:**
- `--coffee-accent` = `#835526` in Light — Text/Interaktion (6.28 auf Karte, 4.74 auf
  Grund, Button-Label `#fffaf2` darauf 6.14 — alle bestanden).
- `--coffee-accent-deco` = `#b4863c` in Light / `#c9a35e` in Dark — **nur Flächen ohne
  Text**: Balken, Ratio-Bar, Dial-Ringe. So bleiben Charts golden, nur Beschriftungen
  werden dunkler.

**Regel für C1:** Ein Token, das jemals Text oder ein Icon einfärbt, ist
`--coffee-accent`. `--coffee-accent-deco` darf **nie** auf Text landen — sonst ist die
AA-Zusage still wieder weg. Beim Reskin jede Verwendung von `coffee-accent` einmal
danach durchsehen, welche der beiden Rollen sie hat.

**Folge für `ratingHex`:** wenn Kontrast vor Farbtreue geht, gilt das auch für die
10-stufige Rating-Skala. Die hellen Gelbtöne der Mitte (`#d9a441`, `#bcae49`) sind auf
`#fffdfa` grenzwertig — Stufe 5/6 brauchen in Light eine abgedunkelte Variante, sobald
sie als Text/Zahl auftreten (Badge-Ziffern!), nicht nur als Chart-Fläche.

#### Light-Tokens (Zielwerte)
| Token | Dark (bleibt) | Light (neu) |
|---|---|---|
| `--coffee-bg` | `#1c1714` | `#e6ddcf` |
| `--coffee-surface` | `#25201b` | `#fffdfa` |
| `--coffee-surface-btm` *(neu)* | *= bg* | `#f6f1e8` |
| `--coffee-surface-2` | `#33291f` | `#dcd2c1` |
| `--coffee-accent` | `#c9a35e` | `#835526` |
| `--coffee-accent-deco` *(neu)* | `#c9a35e` | `#b4863c` |
| `--coffee-text` | `#f1e9df` | `#2a221b` |
| `--coffee-muted` | `#a89784` | `#665849` |
| `--coffee-line` | `rgba(246,239,228,.10)` | `rgba(42,34,27,.14)` |

`--coffee-surface-btm` ist neu, weil der Verlauf in Dark auf `bg` endet — in Light
braucht er einen eigenen Endpunkt, sonst ist die Differenz zu groß.
**In Light ist der 1px-Rand Pflicht**, nicht optional: die Flächenkontraste sind
niedriger, der Schatten allein trägt die Kartenkante nicht.

#### ~~Noch offen in C1~~ — ✅ mit C1b erledigt
`ratingHex` (eine Rampe im Luminanz-Fenster), `intensityFill`/`intensityBadge`
(theme-explizit) und die Leaflet-Tiles sind in C1b umgesetzt. Die vier
Animations-SVGs blieben bewusst draußen (eigene Kunst); Animate steht seit
2026-09-01 ohnehin nicht mehr in der Navigation.

### C3 · Anpassbares Dashboard  — ✅ **ERLEDIGT (2026-08-28)**
> Widget-Registry (`src/utils/dashboardWidgets.ts`), Hook mit Sync
> (`useDashboardLayout`), Bearbeitungsliste (`components/dashboard/LayoutEditor.tsx`),
> Zahnrad im Dashboard-Header. 247 Tests grün.
>
> Migration `docs/migrations/2026-08-28-dashboard-layout.sql` ✅ ausgeführt.
>
> **Der Sync erzwingt `reconcileLayout`:** ein anderes Gerät kann ein Layout einer
> älteren oder neueren App-Version geschrieben haben. Unbekannte IDs fliegen raus,
> fehlende Widgets kommen sichtbar ans Ende, doppelte behalten ihr erstes Vorkommen,
> kaputte Eingaben fallen auf den Default. Ohne das bräche das Dashboard nach jedem
> Release auf dem zweitgenutzten Gerät. 15 Tests decken genau diese Fälle ab.
>
> **Widget-IDs sind ein Datenvertrag** — sie stehen in der DB auf allen Geräten.
> Umbenennen lässt das Widget überall verschwinden; neue bekommen neue IDs.
MacroFactor-Feature: Nutzer stellt sich die Home-Kacheln selbst zusammen.
- Widget-Registry (Ø-Flavor-Dial, Shots/Tag, Ratio, Wochen-Shots, Top-Rezept,
  letzte Brews …), Reihenfolge + Sichtbarkeit pro User.

**✅ Umfang entschieden (2026-08-27): Stufe 1 — Ein/Aus + Hoch/Runter-Pfeile,
aber MIT Geräte-Sync.**
- **Persistenz in Supabase**, nicht `localStorage`: Tabelle `dashboard_layout`
  (`user_id` PK, `layout jsonb`, `updated_at`) + RLS wie alle anderen Tabellen.
  Mac und iPhone zeigen dasselbe Dashboard. *(Korrigiert die erste Festlegung auf
  `localStorage` — der Sync war ausdrücklich gewünscht.)*
- Kein Drag&Drop. Auf Mobile der teure Teil, Pfeile liefern hier dasselbe Ergebnis.
- Aufwand dadurch **S–M** statt S.
- **Zwei Dinge, die der Sync mitbringt:**
  1. *Unbekannte Widget-IDs tolerieren.* Ein altes iPhone-Layout kann Widgets
     nennen, die es nicht mehr gibt, oder neue nicht kennen. Renderer muss
     Unbekanntes überspringen und fehlende Widgets ans Ende hängen — sonst bricht
     das Dashboard nach jedem Release auf dem zweitgenutzten Gerät.
  2. *Offline.* Layout-Änderungen laufen **nicht** über die Write-Queue (die kann nur
     Creates). Ohne Verbindung also lokal anwenden und beim nächsten Load
     serverseitig überschreiben lassen — „last write wins", bewusst simpel.
- Widget-Registry bleibt serialisierbar, damit Drag&Drop später nur ein Austausch
  der Bedienung ist.

### C4 · Website auf denselben Look  *(Task 2)*  — ✅ **ERLEDIGT (2026-08-27)**
> Marketing folgt jetzt demselben Theme wie die App. Der Umschalter sitzt in der
> Website-Kopfzeile — Besucher haetten sonst keinen Zugang dazu, der App-Schalter
> steckt hinter dem Login.
>
> **Gefunden und behoben:** neun Buttons faerbten ihre Beschriftung mit
> `text-coffee-bg`. In Dark war das zufaellig richtig (dort ist `bg` == `on-accent`),
> in Light waere es hellbeige Schrift auf braunem Button geworden — unlesbar. Alle
> auf `--coffee-on-accent` umgestellt, ein Test haelt es fest.
>
> **Bewusst NICHT am Theme:** die beiden Overlays auf dem Hero-Foto (Gold-Glow oben,
> Vignette unten). Sie liegen auf dem Bild, und das Bild ist in jedem Theme dasselbe
> dunkle Foto — sie mitzudrehen haette die Badge-Lesbarkeit in Light zerstoert.
> Nur der Ambient-Schein *hinter* der Headline haengt am Theme.
`src/marketing/*` (Landing, Try, Auth) auf die neuen Tokens ziehen. Geringer Umfang,
**aber nur sinnvoll direkt nach C1/C2** — sonst driften App und Website auseinander.

---

## Paket D — Röstgrad-Feinskala + Bohnen-Visual *(Task 10)* — ✅ **ERLEDIGT (2026-08-30)**
*(Migration `docs/migrations/2026-08-30-roast-level-fine.sql` ausgeführt — Spalte in der DB, geprüft 2026-12-05)*

> `RoastSlider` mit lebender Bohne in beiden Kaffee-Formularen, Bohne in der
> Detailseite und als Foto-Ersatz in der Liste. 280 Tests grün.
>
> **Zwei Korrekturen nach dem ersten Rendern** (deshalb war die Vorschau nötig):
> Robusta sah bei 30×34 wie eine Kugel aus statt wie eine Bohne — jetzt 27×32,
> Arabica 25×37. Und der Schatten lag gleich groß hinter der Bohne und wirkte als
> Halo rundum; jetzt kleiner und nach unten rechts versetzt, damit sie aufliegt.
>
> **Ölglanz erst ab Stufe ~7** — eine glänzende helle Bohne wäre schlicht falsch.
> Ein Test hält das fest, ebenso die Monotonie (dunklerer Röstgrad ⇒ dunklere
> Bohne, ohne Ausreißer).
**Aufwand: M** · Migration nötig · Isoliert umsetzbar, **aber nach Paket C bauen**
(sonst wird die Bohnen-Grafik zweimal eingefärbt).

- **✅ Feinere Skala entschieden (2026-08-27): neue Spalte daneben.**
  `roast_level_fine numeric(4,2)` (1.00–10.00) kommt dazu, `roast_level int2` **bleibt**
  und wird beim Speichern aus dem feinen Wert gerundet. Nicht-destruktiv: Badges,
  Filter und die `RatingInput`-Eingabe laufen unverändert weiter, auch für Kaffees
  ohne feinen Wert. Schiebebalken schreibt `roast_level_fine`, das grobe Feld bleibt
  als schnelle Eingabe bestehen.
- **Bohnen-Animation im Bracket:** zwei Bohnen (Arabica / Robusta) nebeneinander;
  bei 100 % einer Sorte nur diese, bei Blend beide — Datenquelle ist
  `arabica_pct` / `robusta_pct`, die es schon gibt (`CoffeeManager.tsx:324-348`).
  Slider-Bewegung färbt die Bohne live (hell → dunkel entlang der Röstkurve) und
  schreibt gleichzeitig den feinen Röstwert.
**✅ Qualitätsanspruch (User 2026-08-27): die Bohne muss hochwertig aussehen, nicht
billig — Ziel ist ein 3D-Look.** 2D zuerst ist ausdrücklich erlaubt, wenn es der
einfachere Weg ist.
→ **Weg: 2D-SVG, aber plastisch gerendert** — Radial-Gradienten für die Wölbung,
gerichtetes Licht, weicher Kernschatten, die Bohnenfurche als eigene Ebene mit
Schattenkante. Das ist derselbe Werkzeugkasten wie bei den vier Animations-SVGs und
liefert den 3D-Eindruck ohne WebGL.
→ **Echtes 3D (three.js) bleibt bewusst draußen:** Bundle-Kosten für ein Bild, das
in Listen als 40-px-Thumbnail erscheint. Wenn 2D-plastisch nach dem ersten Bau nicht
überzeugt, ist das der Nachrüstweg — dann aber als eigene Entscheidung.
→ **Vorgehen wie bei den Animationen:** Brief nach `docs/animation-brief-template.md`
+ Referenz-Stills, dann bauen und per Screenshot selbst kritisieren, bevor du es siehst.

- **✅ Bohne als Fallback-Foto entschieden (2026-08-27): Laufzeit-SVG, kein Upload.**
  Die Bohne wird bei jedem Render aus `roast_level_fine` + Sortenmix gerechnet.
  Kein Storage, kein Upload, und das Bild kann nie zum gespeicherten Röstwert
  driften. `photo_url` bleibt unberührt — ein echtes Foto gewinnt weiterhin.
  Konsequenz: die Bohne ist **kein** exportierbares Bild. Falls das später gebraucht
  wird (Teilen, Export), ist PNG-in-Storage der Nachrüstweg — kostet dann Storage-RLS.
- **Verortung (Annahme, bestätigt durch Nicht-Widerspruch):** „Bracket" = der
  Röstgrad-Block im Kaffee-Formular; die Bohne(n) stehen direkt neben dem
  Schiebebalken und färben sich live mit.
- Passt technisch zur bestehenden Self-Computed-SVG-Engine (`animationEngine.ts`),
  ist aber eine eigenständige Grafik — Brief nach `docs/animation-brief-template.md`
  wäre hier sinnvoll.

---

## Paket E — Dial-in-Algorithmus *(Task 7)* — ✅ **ERLEDIGT (2026-08-31)**
> `src/utils/dialIn.ts` + Vorschlagsblock unter dem Mahlgrad-Feld in NewShot.
> Keine Migration nötig — rechnet auf den vorhandenen Shots. 294 Tests grün.
>
> **Die Aufteilung, die „neue Bohne, gleiche Mühle" löst:** die *Steigung*
> (Sekunden pro Klick) kommt aus allen Shots **dieser Mühle**, über Bohnen hinweg —
> sie ist die Mühlencharakteristik und stabil. Der *Offset* kommt aus dem letzten
> Shot **dieser Bohne**. Eine neue Tüte muss damit die Mühle nicht neu lernen, nur
> den Startpunkt verschieben.
>
> **Ehrlichkeit ist eingebaut:** ohne Shot dieser Bohne gibt es *keine Zahl*, nur
> den Hinweis, mit dem Rezept zu starten. Eine verrauschte, positive Steigung wird
> verworfen (sie würde in die falsche Richtung zeigen) und durch einen konservativen
> Erfahrungswert ersetzt. Die Konfidenz steht am Ergebnis und steigt mit der Zahl
> der Shots auf der Mühle.
>
> **Der Vorschlag füllt nichts aus** — er steht als „Use 13.4"-Knopf da. Konsistent
> zu Paket B: gerechnete Werte behaupten nichts über deine Mühle, bis du sie
> übernimmst.
>
> ### E2 · Startwert aus dem Röstgrad ✅ **ERLEDIGT (2026-09-01)**
> `src/utils/roastPrior.ts` — füllt genau die Lücke, in der E bisher „keine Zahl"
> sagte: die Bohne, mit der noch kein Shot gezogen wurde.
>
> **Richtungskonvention (vom User korrigiert, meine erste Annahme war falsch
> herum):** auf der Mühlenskala ist **kleiner = feiner**.
> - **Hell geröstet braucht feiner** — dichter, weniger löslich, man braucht die
>   größere Oberfläche zur Extraktion. Kleinere Zahl.
> - **Dunkel geröstet kommt gröber aus** — poröser, löslicher, ohnehin intensiver;
>   zu fein wird schnell bitter. Größere Zahl. Und meist kleinerer Yield (1:2 oder
>   darunter).
>
> Erwartete Steigung `grind ~ roast` ist damit **positiv**.
>
> **Die Regel steht nicht als Konstante im Code.** Sie gibt nur die *Richtung*
> vor; den *Betrag* — wie stark der Röstgrad bei dieser Mühle durchschlägt — lernt
> der Prior aus den eigenen Bohnen. Eine gelernte Steigung mit falschem Vorzeichen
> wird als Rauschen verworfen und fällt auf die Regel zurück.
>
> **Der eigentliche Gewinn ist die Ehrlichkeit über die Datenabdeckung.** Wer
> überwiegend dunkel und mittel trinkt, hat keine Erfahrung damit, wie sich die
> Mühle bei hellen Röstungen verhält. Der Prior meldet deshalb immer mit, welchen
> Röstbereich die eigenen Shots abdecken, und warnt sichtbar (bernsteinfarben statt
> golden), wenn die neue Bohne außerhalb liegt: *„your shots only cover roast
> 5.5–8.5, so this is a guess outside what your grinder has shown."*
>
> Anker ist die Bohne mit dem **nächstliegenden** Röstgrad, nicht der Mittelwert —
> das hält den Fehler klein, auch wenn die Steigung grob ist.
>
> **Noch nicht drin:** bayessches Update mit Mühlen-Prior, und die Störgrößen
> Bohnenalter (`roast_dates` gibt es!), Dosis-Schwankung und Puck-Prep. Der
> Yield-Zusammenhang (dunkel ⇒ eher 1:2 oder weniger) ist ebenfalls noch nicht
> modelliert — er wäre der nächste sinnvolle Schritt, weil er dasselbe Muster hat.
**Aufwand: L** · **Isoliert betrachten** · Setzt **Paket B** voraus (Rezept als Ziel)
und profitiert stark von **A1** (Mahlgrad-Historie pro Bohne).

Ziel: Neuer Kaffee → Mühle verhält sich anders. Der Algorithmus lernt aus den
aufgezeichneten Shots, wie *diese* Mühle auf Mahlgrad-Änderungen reagiert, und
schlägt den nächsten Mahlgrad vor, um schnellstmöglich das Ziel-Rezept zu treffen.

- **Modell (Stufe 1, ehrlich einfach):** pro `grinder_id` eine lineare Regression
  `brew_time_s ~ grind_setting` über alle Shots (ggf. je Kaffee normiert). Steigung =
  „Sekunden pro Mahlgrad-Klick" = das gesuchte Mühlenverhalten. Vorschlag =
  `aktueller Mahlgrad + (Zielzeit − Ist-Zeit) / Steigung`.
- **Stufe 2:** Bayes'sches Update — Mühlen-Prior aus allen Kaffees, pro-Kaffee-Offset
  wird mit jedem neuen Shot nachgezogen. Löst genau das „neue Bohne, gleiche Mühle"-Problem.
- **Ehrlichkeit ist Pflicht:** bei < ~3 Shots keine Zahl erfinden, sondern
  „noch zu wenig Daten — starte bei X (Röster-Rezept)". Konfidenz sichtbar machen.
- Rein clientseitig rechenbar (`src/utils/dialIn.ts`), kein Backend, gut testbar
  → TDD-Kandidat mit synthetischen Shot-Serien.
- Störgrößen dokumentieren, die das Modell *nicht* kennt: Bohnenalter (`roast_dates`
  gibt es!), Dosis-Schwankung, Puck-Prep (`used_wdt` etc.). Kandidaten für Stufe 3.

---

## Paket F — Bluetooth-Waage + Auto-Stop-Timer *(Task 6)* — ⏸️ **ZURÜCKGESTELLT (User 2026-09-01)**
> Die Logik ist gebaut und getestet (siehe unten) und bleibt liegen. Weiterbauen
> lohnt erst, wenn (a) die Bookoo-UUIDs am Gerät verifiziert sind und (b) Paket G
> läuft — auf dem iPhone ist Web Bluetooth nicht verfügbar, und das ist das
> Hauptgerät.

<details><summary>Stand der gebauten Teile</summary>

**Bisheriger Stand: 🟡 TEILWEISE (2026-08-31)**
> **Gebaut:** Adapter-Interface (`src/lib/scales/types.ts`), Bookoo-Adapter mit
> testbarem Frame-Parser, Mock-Waage mit aufgezeichneter Espresso-Kurve, Registry,
> und die Auto-Stopp-Erkennung. 322 Tests grün.
>
> **Die naive Regel „stoppe bei Stillstand" scheitert an zwei realen Stellen**,
> beide sind in der Erkennung berücksichtigt und durch Tests festgehalten:
> 1. *Vor* dem ersten Tropfen ändert sich auch nichts — wer nur auf Stillstand
>    prüft, stoppt sofort nach dem Start. Deshalb muss erst ein Mindestgewicht
>    (5 g) geflossen sein.
> 2. Die Waage rauscht um Zehntelgramm. Die Flussrate wird deshalb über ein
>    600-ms-Fenster gebildet, nicht aus zwei aufeinanderfolgenden Werten.
>
> Die Erkennung ist eine **reine Funktion über dem Gewichtsverlauf** — dadurch
> mit aufgezeichneten Kurven testbar, ohne Hardware und ohne Timer.
>
> **⚠ Noch nicht am Gerät verifiziert:** Service-UUIDs, Characteristic-UUIDs und
> Byte-Layout stammen aus der Protokollbeschreibung. Vor der ersten echten Nutzung
> mit Chrome auf Android gegenprüfen (`chrome://bluetooth-internals`). Der
> Frame-Parser selbst ist getestet, inklusive Ablehnung falscher Header und
> unplausibler Gewichte — ein fehlinterpretiertes Frame wäre ein Gewichtssprung
> und würde den Auto-Stopp auslösen.
>
> **Noch offen:** die UI (Verbinden-Knopf, Live-Gewicht im `BrewTimer`,
> Yield-Übernahme). Ohne verifizierte Hardware wäre das Bauen auf Sand — und auf
> dem iPhone ist es ohne Paket G ohnehin nicht nutzbar.

</details>
**Aufwand: L** · **Isoliert** · **Harte Abhängigkeit von Paket G für iPhone**

- **Web Bluetooth ist der Blocker:** Chrome/Edge auf Android + Desktop können es,
  **Safari (iOS *und* macOS) und Firefox nicht** — und Apple erlaubt keine fremden
  Browser-Engines in der Form, dass ein PWA-Workaround entstünde. Auf dem iPhone
  gibt es Web Bluetooth also faktisch nur über Fremdbrowser wie Bluefy.
  → Für die iPhone-Nutzung führt kein Weg an **Paket G (native App)** vorbei.
- **Zielhardware festgelegt (User 2026-08-25): zuerst nur Bookoo** (Themis),
  langfristig alle gängigen Hersteller. → Architektur von Anfang an als
  **Adapter-Pattern**, auch wenn erst ein Adapter existiert:
  ```
  src/lib/scales/
    types.ts          ScaleAdapter { id, name, matches(device), connect(), onWeight(cb), tare(), disconnect() }
    bookoo.ts         Bookoo Themis — GATT-Service + Frame-Parser
    mock.ts           aufgezeichnete Gewichtskurve für Tests/CI
    registry.ts       Adapter-Liste; UI fragt nie einen Hersteller direkt an
  ```
  Die App-Seite (`BrewTimer`, `NewShot`) kennt **nur** `ScaleAdapter` — ein zweiter
  Hersteller ist dann eine neue Datei, kein Umbau. Kandidaten für später:
  Acaia (Pearl/Lunar), Felicita, Timemore, Decent.
- **Protokolle sind herstellerspezifisch und teils undokumentiert** — Bookoo ist
  hier ein guter Startpunkt, weil das Frame-Format vergleichsweise offen
  dokumentiert ist. Vor dem Bau: GATT-Service/Characteristic-UUIDs und Byte-Layout
  am realen Gerät verifizieren (Chrome auf Android, `chrome://bluetooth-internals`).
- **Auto-Stop-Timer:** Gewichtsstrom glätten (gleitendes Mittel), Flow-Rate ableiten,
  bei Flow < Schwelle (z. B. < 0,2 g/s) für N ms → Timer stoppt und trägt `yield_g`
  automatisch ein. Muss `BrewTimer.tsx` (Pull-Arc-Ring) erweitern, ohne den
  manuellen Modus kaputtzumachen.
- Ohne Hardware kaum sinnvoll testbar → Mock-Adapter mit aufgezeichneter Gewichtskurve
  einplanen, sonst ist das Ding nicht CI-fähig.

---

## Paket G — Native Apps: iPhone, Mac, Android *(Task 3)* — ⏸️ **ZURÜCKGESTELLT (User 2026-09-01)**
> **Entscheidung: bleibt vorerst Webversion.** Grund: die Apple-Developer-
> Mitgliedschaft kostet **99 $/Jahr, laufend** — nicht einmalig. Für eine App, die
> im Wesentlichen eine Person nutzt, steht das in keinem Verhältnis. Die
> PWA-Installation („Zum Homebildschirm") liefert auf dem iPhone das meiste davon
> umsonst.
>
> **Was das mitentscheidet:** Paket F (Bluetooth-Waage) ist auf dem iPhone damit
> auf absehbare Zeit nicht nutzbar — Safari hat kein Web Bluetooth. Auf einem
> Android-Gerät oder am Mac in Chrome ginge es.
>
> **Falls es doch kommt:** Android/Play kostet **25 $ einmalig** und wäre der
> billige Testballon. Die Planung unten bleibt gültig.

**Aufwand: XL** · **Isoliert, eigener Meilenstein** · Website bleibt bestehen

Der bisherige Grundsatz „PWA statt native App" (`PROJECT_LOG.md`) wird damit bewusst
gekippt. Empfehlung: **kein Rewrite**, sondern die bestehende React-App verpacken.

- **Capacitor** (iOS + Android) um die vorhandene Vite-App: der React-Code bleibt
  wie er ist, native Plugins (u. a. **Bluetooth für Paket F**) werden dazugesteckt.
  Deutlich billiger als React Native/Expo, weil kein UI-Rewrite anfällt.
- **Mac:** Capacitor zielt nicht sauber auf macOS. Optionen: iPad-App via
  „Designed for iPad" auf Apple Silicon (fast gratis, wenn iOS steht), oder
  **Tauri/Electron**-Wrapper für eine echte Mac-App.
- **Laufende Kosten & Prozess** (das ist der eigentliche Aufwand, nicht der Code):
  Apple Developer Program **99 $/Jahr**, Google Play **25 $ einmalig**, App-Review,
  Store-Assets (Icons, Screenshots, Datenschutzerklärung, Account-Löschfunktion —
  Apple verlangt Letztere bei Login-Pflicht!), Signing/CI.
- **Vorarbeit, die sich lohnt:** Supabase-Auth-Redirects für native Deep Links,
  Storage-RLS (steht schon im Auth-Backlog), Offline-Queue prüfen (die gibt es).
- Website (`/`, `/try`, `/login`) läuft unverändert auf Vercel weiter.

---

## Paket H — Schönere Röster-Karte *(Task 8)* — 🟡 **TEILWEISE (2026-08-31)**
> **Nachtrag 2026-09-01:** die Tileset-Frage unten ist überholt. CARTO brachte ein
> eingebranntes „API KEY REQUIRED" ins Kachelbild; die App nutzt seitdem **Esri Gray
> Canvas** (keylos, hell und dunkel). Offen bleiben nur die Prüfung am Gerät und das
> optionale Marker-Clustering — siehe „Aktueller Stand" oben.
> **Gebaut, keylos:** Pins zeigen das Röster-Foto statt uniformer Punkte (bei
> mehreren Röstereien sind gleiche Punkte nicht zuzuordnen), Fallback ist der
> Anfangsbuchstabe; sanftes Fly-To beim Auswählen statt hartem Sprung
> (`prefers-reduced-motion` schaltet zurück); Auto-Fit auf alle Pins statt festem
> Zoom 6, der je nach Verteilung halb Europa zeigte oder Röstereien abschnitt.
> Tiles folgen seit C1b dem Theme.
>
> **Sicherheitsdetail:** Rösternamen sind Nutzereingabe und landen im
> `divIcon`-Markup. Ohne Escape würde ein Anführungszeichen das Attribut sprengen.
> `esc()` + Test dagegen.
>
> **Offen und von dir abhängig:** das Tileset.
> **Vergleich zum Selbstansehen: `docs/mockups/tile-vergleich.html`** — im Browser
> öffnen, lädt echte Kacheln (in der Entwicklungsumgebung sind die Tile-Server
> nicht erreichbar, deshalb kein Screenshot).
> - **CartoDB Positron / Dark Matter** — was die App heute nutzt. Bewusst
>   zurückgenommen, kaum POIs: die Karte ist Hintergrund, die Pins sind der Inhalt.
> - **CartoDB Voyager** — keyless, mehr Farbe, Grünflächen, POI-Beschriftung. Am
>   nächsten am Google-Look, ohne Key und ohne Kreditkarte. Wäre der Wechsel mit
>   dem besten Verhältnis.
> - **OpenStreetMap Standard** — keyless, sehr detailliert, aber optisch fremd zur
>   App (kräftiges Blau/Gelb).
> - **MapTiler / Stadia / Protomaps** — nur mit API-Key. Dafür frei gestaltbare
>   Stile, die exakt zur Palette passen.
>
> Marker-Clustering braucht `react-leaflet-cluster` als neue Abhängigkeit — bei
> deiner Zahl an Röstereien noch kein echtes Problem.
**Aufwand: S** · Vollständig isoliert · Guter Lückenfüller

**Frage „Geht Google Maps kostenfrei?" — kurze Antwort: für deine Größenordnung ja,
aber mit Kreditkarte und Kleingedrucktem.**
- Seit März 2025 gibt es **nicht mehr** das alte 200-$-Guthaben, sondern ein
  **Free-Tier pro SKU: 10.000 Aufrufe/Monat für „Essentials"** — und *Dynamic Maps*
  (die interaktive JS-Karte) fällt genau darunter. Darüber kostet es **7 $ pro 1.000
  Map Loads**. Eine private Tracker-App liegt weit unter 10.000 → **faktisch 0 €**.
- **Aber:** Billing-Account mit Kreditkarte ist Pflicht, der API-Key liegt im Frontend
  (zwingend HTTP-Referrer-Restriktionen setzen, sonst zahlt man fremden Traffic),
  und ohne Ausgabenlimit-Alarm ist ein Kostenrisiko da, das es heute *nicht* gibt.
  Leaflet + CartoDB läuft aktuell **ohne Key und ohne Account**.
- **Meine Empfehlung:** erst die billige Variante ausreizen — bei Leaflet bleiben und
  nur die Optik heben: hübscheres Tileset (MapTiler / Stadia / Protomaps, freie Tiers),
  Marker-Cluster, Custom-Pins mit Röster-Foto, sanftes Fly-To beim Auswählen,
  Light/Dark-Tiles passend zu **Paket C**. Das holt den Großteil des optischen Gewinns
  bei null Kosten und null Key-Verwaltung.
- Google Maps nur nehmen, wenn dir explizit der *Google-Look* mit POIs, Street View
  und Google-Bewertungen der Röstereien wichtig ist. Dann Paket H auf **M** hochstufen
  (Key-Handling, Migration weg von react-leaflet, `RoasterMap.tsx` neu).

---

## Empfohlene Reihenfolge

| # | Paket | Aufwand | Warum an dieser Stelle |
|---|---|---|---|
| ✅ | **A** — Dial-in Quick Wins (4, 9) | S | **Erledigt 2026-08-27** |
| ✅ | **B** — Rezepte pro Bohne (5) | M | **Erledigt 2026-08-29** |
| ✅ | **C** — Design Light/Dark + Website (1, 2) | L | **Erledigt 2026-08-27/28** |
| ✅ | **D** — Röstgrad-Skala + Bohnen-Visual (10) | M | **Erledigt 2026-08-30** |
| ✅ | **E** — Dial-in-Algorithmus (7) | L | **Erledigt 2026-08-31, E2 2026-09-01** |
| 🟡 | **H** — Schönere Karte (8) | S | Teilweise; Rest = Geräteprüfung + optional Clustering |
| ⏸️ | **G** — Native Apps (3) | XL | Zurückgestellt (User 2026-09-01) |
| ⏸️ | **F** — Bluetooth-Waage (6) | L | Zurückgestellt; auf dem iPhone erst *nach* G möglich |

**Stand 2026-12-11:** die Pakete sind abgearbeitet, Login und Konten sind im Code.
Als Nächstes: Storage-Migration und Dashboard-Einstellungen (braucht den User), danach
die Dial-in-Verbesserung. Details unter „Aktueller Stand" ganz oben.

---

## Fragen an den User

### Beantwortet (2026-08-25)
- ✅ **A2 — Grind Note:** wird durch das allgemeine Notizfeld *ersetzt*.
- ✅ **F — Waage:** zuerst **Bookoo**, langfristig alle gängigen Hersteller
  → Adapter-Pattern von Beginn an.
- ✅ **C2 — Embossed vs. flach:** **Embossed**, auch in Light. Flach verworfen.
  Getunte Light-Palette + Kontrastprüfung liegen in Paket C2 vor.
- ✅ **C1 — Akzentfarbe in Light:** **`#835526`**, Kontrast geht vor Gold.
  Marken-Gold nur noch auf textfreien Flächen (`--coffee-accent-deco`).
- ✅ **C1 — Rollout:** zweistufig (C1a Token-Umbau bei pixelgleichem Dark, dann
  C1b Light-Feinschliff pro Seite).
- ✅ **C3 — Dashboard:** Stufe 1, Ein/Aus + Pfeile, **mit Geräte-Sync** über
  Tabelle `dashboard_layout`. Kein Drag&Drop.
- ✅ **B — Datenmodell:** Röster-Rezept bleibt getrennt in `coffees.rec_*`, eigene
  Rezepte in `coffee_recipes` mit `matches_roaster`-Flag. Kein Backfill.
- ✅ **D — Bohne:** 3D-Look als Ziel, umgesetzt als plastisch gerendertes 2D-SVG.
- ✅ **D — Röstwert:** neue Spalte `roast_level_fine`, `roast_level` bleibt.
- ✅ **D — Bohnen-Bild:** Laufzeit-SVG, kein Storage.

### Noch offen
1. ~~**B:** „Diesen Shot als Rezept speichern"~~ — ✅ erledigt, mit dem Durchgang
   2026-09-01 gewünscht und gebaut.
2. **G:** Apple (99 $/Jahr) ist am 2026-09-01 verworfen. Offen bleibt: soll
   Android/Play (25 $ einmalig) als Testballon kommen?


---

## Bereits bekannter Alt-Backlog (unverändert offen, Stand 2026-12-05 geprüft)
Aus `CLAUDE.md` / `docs/DESIGN.md`, hier nur zur Vollständigkeit:
- **Auth-Rest:** Passwort-Reset, E-Mail-Bestätigung, Storage-RLS + per-User-Pfade,
  später geteilter Katalog-Split. *(Storage-RLS berührt Paket D Variante 2 und G.)*
  Am 2026-12-05 im Code nachgesehen: nichts davon gebaut (kein
  `resetPasswordForEmail`, keine Storage-Policy unter `docs/migrations/`).
- **Mobile-Visualisierung:** 390px-Audit ist gemacht, kein akuter Mangel offen —
  wartet auf gezielte Wünsche. *(Geht in Paket C auf.)*


---

## Durchgang 2026-09-01 (zehn Punkte aus der Nutzung)

| # | Wunsch | Status |
|---|--------|--------|
| 1 | Theme-Default auf `system` | ✅ erledigt |
| 2 | Rezepte: Mühle + Mahlgrad statt Freitext; Rezept aus Shot; Notizfeld bleibt (umbenannt) | ✅ erledigt (Migration ausgeführt) |
| 3 | „API KEY REQUIRED" über der Rösterkarte | ✅ erledigt — **auf dem Gerät gegenprüfen** |
| 4 | Reiter „Animate" raus | ✅ erledigt (Routen bleiben) |
| 5 | Dark kontrastreicher, Bohnenfarbe beißt sich | ✅ erledigt |
| 6 | i-Button abheben | ✅ erledigt |
| 7 | Mahlgrad-Vorschlag rechnet Unsinn | ✅ erledigt |
| 8 | Vorschlagsblock über volle Breite, dickerer Rand, Feldoptik | ✅ erledigt |
| 9 | Flavor-Bewertung nicht farbig | ✅ erledigt |
| 10 | Algorithmus in der Analyse, Sieb berücksichtigen | ✅ erledigt |

### Offene Punkte aus diesem Durchgang
1. ~~**Migration ausführen:** `docs/migrations/2026-09-01-recipe-grinder.sql`~~
   ✅ **ausgeführt am 2026-09-01.** `grind_hint` blieb stehen und wurde NICHT
   migriert — aus „2.5 on the Niche" ließe sich eine Zahl ziehen, aber nicht,
   welche Mühle gemeint ist.
2. **Kartenkacheln auf dem Gerät prüfen.** Der Wechsel von CARTO auf Esri Gray
   Canvas ist aus dieser Umgebung heraus **nicht verifizierbar** — der Proxy
   blockiert alle Kachel-Hosts (`curl` liefert Code 000). Die Auswahl beruht darauf,
   dass Esri schlüssellos mit Namensnennung nutzbar ist und beide Themes abdeckt.
   Falls die Kacheln nicht laden: der Kachelsatz steht als einzige Konstante
   `TILES` in `src/components/RoasterMap.tsx`, ein Wechsel ist eine Zeile.
   Keyloser Ersatz mit nur einem Stil: `https://tile.openstreetmap.org/{z}/{x}/{y}.png`.
3. **Alte `grind_hint`-Texte:** stehen weiter in der Rezept-Zeile und im Notizfeld.
   Wer will, überträgt sie von Hand in Mühle + Mahlgrad. Bewusst kein Automatismus.

### Was dabei NICHT gemacht wurde
- **Dark ist nicht mehr „pixelgleich".** Die Zusage aus Paket C1a ist bewusst
  aufgehoben (Punkt 5). `themeTokens.test.ts` prüft jetzt Eigenschaften statt nur
  Ziffern — Flächenabstand in L*, Textkontrast auf beiden Flächen.
- **Der Bohnen-Teller ist eine Design-Entscheidung**, keine reine Reparatur: die
  Bohne sitzt jetzt auf heller Fläche wie auf einem Produktfoto. Nötig, weil keine
  dunkle Karte 3:1 gegen eine fast schwarze Bohne erreichen kann (dafür müsste sie
  heller als `#696969` sein).
- **`CorrelationScatter.tsx` ist weiterhin toter Code** — nur gemeldet, nicht entfernt.


### Nachtrag 2: Steigung je Sieb (2026-09-01)
Gemeldet: „der Algorithmus muss es je Basket betrachten, da andere Baskets einen
anderen Flow haben und das die Regression verfälscht." Zutreffend, und der erste
Durchgang hatte es nur halb gelöst: das Sieb steckte im Gruppenschlüssel und
entfernte damit den **Offset**, die **Steigung** wurde aber weiter über alle Siebe
gepoolt. Nachgerechnet: wahre −1.6 (enger Korb) und −0.7 (offener) ergeben
gepoolt −1.15 — bei 4 s Lücke −3.5 Klicks statt korrekt −2.5 bzw. −5.7.

Jetzt schätzt `learnGrinder(shots, basketId)` nur aus dem gewählten Sieb und
fällt auf „alle Siebe gepoolt" nur zurück, wenn das Sieb allein zu wenig hergibt
— dann steht `scope: 'all-baskets'` im Modell und die Meldung sagt es dazu.
`learnPerBasket` listet die Steigung je Sieb im Analyse-Tab; zwei deutlich
verschiedene Werte sind der Beleg, dass die Körbe unterschiedlichen Durchfluss
haben. `compareBaskets` bereinigt den Mahlgrad ebenfalls mit der Steigung des
jeweiligen Siebs statt mit einer gemeinsamen.


---

## Durchgang 2026-09-03

| # | Wunsch | Status |
|---|--------|--------|
| 1 | Basket im Analyse-Tab filtern (Dial-in **und** Diagramm) | ✅ erledigt |
| 2 | Startwert-Vorschlag auch im Dial-in-Tab, nicht nur bei „Neuer Shot" | ✅ erledigt |
| 3 | iPhone: Seite schließt unten nicht ab | ✅ erledigt |
| 4 | Hero-Bild als „Live-Bild" (Video bei Hover) | ⚙️ Mechanik fertig — **Dateien fehlen** |
| 5 | Untere Leiste sortier- und anpassbar | ✅ erledigt (Migration ausgeführt 2026-12-05) |

### Offen aus diesem Durchgang
1. ~~**Migration ausführen:** `docs/migrations/2026-09-03-nav-layout.sql`~~ —
   ✅ **ausgeführt am 2026-12-05.** Die Annahme „bis dahin zeigt die App die
   Standard-Reihenfolge" stimmte nicht — siehe Durchgang 2026-12-05.
2. **Hero-Video liefern.** Zwei Dateien nach `public/` legen:
   `hero.mp4` (H.264, breite Kompatibilität) und optional `hero.webm` (VP9, deutlich
   kleiner — wird bevorzugt genommen). Empfehlung: 4:5 hochkant passend zum Standbild,
   6–10 s, Endlosschleife, **ohne Ton** (der Ton wird ohnehin nie abgespielt), unter
   ~3 MB. Solange die Dateien fehlen, bleibt das bisherige Standbild stehen und die App
   verspricht nichts — der Play-Hinweis erscheint erst, wenn das Video wirklich
   abspielbar ist. Ein anderes **Standbild** ersetzt man in
   `src/assets/hero-extraction.jpg`.

### Zum Basket-Filter
Im Dial-in gab es ihn bereits; neu ist er im **Diagramm** (Espresso-Tab). Dort werden
Shots jetzt nach Mühle *und* Sieb gefiltert, und der Hinweis erscheint nur noch, wenn
die angezeigten Shots wirklich mehrere Geräte mischen — eine Warnung, die immer steht,
liest nach kurzer Zeit niemand mehr.


---

## Durchgang 2026-12-05

| # | Wunsch | Status |
|---|--------|--------|
| 1 | Seitenleiste verschwindet nach dem ersten Klick (Desktop und Mobil) | ✅ erledigt |
| 2 | Migration `nav_layout` ausführen | ✅ erledigt |
| 3 | Backlog auf den echten Stand bringen | ✅ erledigt (Abschnitt „Aktueller Stand" oben) |

### Zur leeren Seitenleiste
Ursache war die fehlende Spalte `nav_layout`. Die Abfrage scheiterte, React Query
landete nach drei Wiederholungen (~7 s) in `status: 'error'` mit `data: undefined` —
und `placeholderData` deckt nur den Ladezustand ab, nicht den Fehler. Die Leiste
stand also zunächst korrekt da und war nach wenigen Sekunden leer; der Klick war
nur zufällig der Moment, in dem man es bemerkte.

`useNavLayout` liefert jetzt in jedem Zustand eine Reihenfolge, nach einem
Fehlschlag den Standard (`navLayoutFallback.test.tsx`). Die Migration ist zusätzlich
ausgeführt; der Fix bleibt trotzdem nötig, denn ein Netzwerkfehler beim ersten Laden
hätte denselben Effekt gehabt.

**Lehre für die Doku:** „bis zur Migration greift der Standard" war eine Annahme,
die nie gegen den Fehlerfall geprüft wurde. Bei Features, die von einer offenen
Migration abhängen, den Fehlerpfad testen, nicht nur den Erfolgsfall.


---

## Durchgang 2026-12-11

| # | Wunsch | Status |
|---|--------|--------|
| 1 | Analyse für Mahlgrad / Dial-in verbessern | 📝 aufgenommen (Offen — technisch, Punkt 5) |
| 2 | Login und Konten | ✅ im Code, Migration ausgeführt, URL-Konfiguration erledigt — **SMTP offen** |
| 3 | Vermerk globaler Katalog: Röstdatum privat; global sind Sorte, Röster-Rezept und Fotos; Röstgrad-Erkennung per Foto (Ansatz bestätigt) | 📝 aufgenommen (Offen — technisch, Punkte 2 und 7); Änderungsmodell beschlossen (Vorschlag angenommen), Meldefunktion mit Kategorien + Freitext aufgenommen |
| 4 | SMTP | Gmail zuerst, eigene Domain später — vom User gewählt |

### Ist-Stand vor dem Bau (gemessen, nur gelesen)
- **Alle 12 Tabellen** in `public` haben RLS mit `auth.uid() = user_id`. Keine
  brachliegenden permissiven Policies. Die alten Notizen „`brews`/`equipment_defaults`
  ohne RLS" in `CLAUDE.md` waren überholt.
- **Storage:** zwei öffentliche Buckets, RLS an, **keine einzige Policy** → jeder Upload
  wurde abgelehnt. Der Foto-Upload war für alle kaputt; entsprechend 0 Dateien und 0
  gesetzte `photo_url`. Nichts umzuziehen.
- **Konten:** 2, beide bestätigt. „Confirm email" einzuschalten sperrt niemanden aus.
- **E-Mail-Versand:** nur Supabases eingebauter Versand — stellt nur an Team-Mitglieder
  zu, max. 2 Mails/Stunde.

### Gebaut
- **Fotos:** Upload nach `{user_id}/…`, Löschen über den vollen Pfad, altes Foto erst nach
  erfolgreichem Upload entfernen, Typ-/Größenprüfung mit klarer Meldung. Migration mit
  Policies je Nutzerordner und Bucket-Limits — ausgeführt 2026-12-11. Geprüft, indem in
  einer zurückgerollten Transaktion ein angemeldeter Nutzer nachgestellt wurde: Upload in
  den eigenen Ordner geht, in einen fremden Ordner und ohne Anmeldung wird abgelehnt.
- **Passwort-Reset:** „Forgot password?" im Login, `/forgot-password`, `/reset-password`,
  Umleitung für Reset-Links, die auf der falschen Seite landen.
- **E-Mail-Bestätigung:** Registrierung zeigt „Check your inbox" + „Resend", Login erkennt
  unbestätigte Adressen. Funktioniert mit „Confirm email" an und aus.
- Tests: `PhotoUpload.test.tsx` (inkl. Abgleich App ↔ Migration), `authFlows.test.tsx`.

### Nebenbefund, nicht behoben
- **Foto entfernen/ersetzen wirkt sofort im Storage, gespeichert wird erst mit dem
  Formular.** Bricht man das Bearbeiten danach ab, zeigt der Datensatz auf eine gelöschte
  Datei. Vorher genauso; sauber wäre, erst beim Speichern zu löschen
  (`CoffeeManager.tsx`, `Roasters.tsx`). Aufwand S.

