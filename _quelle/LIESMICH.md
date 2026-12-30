# TPC Lager App – Quellcode (für Claude)

Die Datei `index.html` im Hauptordner wird aus diesen Dateien gebaut. **Nie direkt an index.html arbeiten.**

## Einrichten in einer neuen Sitzung
```
git clone https://github.com/kph2pw5bfd-art/lager /home/claude/lager
mkdir -p /home/claude/gh && cp /home/claude/lager/_quelle/* /home/claude/gh/ 2>/dev/null
cp /home/claude/lager/_quelle/basis.html /home/claude/lager_app.html
```
(build.py und die Patches erwarten genau diese Pfade.)

## Bauen + prüfen
```
cd /home/claude/gh && python3 build.py && python3 -c "import re;s=open('index.html').read();sc=re.findall(r'<script>(.*?)</script>',s,re.S);open('a.js','w').write(sc[-2]);open('b.js','w').write(sc[-1])" && node --check a.js && node --check b.js
```
## Veröffentlichen
Version in shim.js erhöhen (`const APPV="1.32 (28.10.)"` → 1.33 …, zwei Stellen nach dem Punkt),
dann index.html nach /home/claude/lager kopieren, die geänderten Quelldateien nach `_quelle/`, committen, `git push origin main`.

## Aufbau
- `basis.html` – ursprüngliche Artifact-App (unverändert lassen)
- `build.py` – wendet die Patches in fester Reihenfolge an, fügt shim.js ein, schreibt index.html
- `shim.js` – Supabase-Anbindung (ersetzt window.claude.use), Login, OCR, Retourschein-Helfer, Einstellungen, Licht usw.
- `*patch.py` – gezielte Änderungen an basis.html (Funktion `rep(alt,neu)`)
- `datenbank.sql` – Supabase-Schema mit Berechtigungen
- `tests/` – Playwright-Tests mit Fake-Supabase (`fakesb.js`); Kamera-Tests mit `--use-fake-device-for-media-stream`

Supabase: https://whfeipnyzffrejbakweb.supabase.co (anon key steht in shim.js; service_role-Key NIE verwenden/anfragen).

## Jarvis-Stimme (ab 1.53)
- Standard-Motor „Thorsten“: Piper-Stimme `de_DE-thorsten-medium` über `@diffusionstudio/vits-web` (dynamischer Import von jsDelivr/esm.sh, Modell ~60 MB einmalig im Gerät gespeichert, Satz für Satz berechnet, Wiedergabe über ein gemeinsames `Audio`-Element, im Tipp entsperrt).
- Klappt Laden/Berechnen nicht → Hinweis und automatisch Gerätestimme (`jvSpeakDevice`). Umschalten im Stimmen-Dialog (`localStorage tpc_jv_engine` = thorsten/device).
- Lizenz: Thorsten-Daten CC0, das Medium-Modell ist aber evtl. nur nicht-kommerziell (Feintuning auf „lessac“) → vor Firmeneinsatz prüfen. Vorerst nur Admin.
- Test `tests/jvth_t.js` nutzt ein Stub-Modul (echte Bibliothek ist aus der Testumgebung nicht erreichbar).

## Jarvis-Sprechart (ab 1.54)
- `jvText` wählt nach `localStorage tpc_jv_style`: „frech“ (Standard, `jvTextFrech` + `jvHiFrech`, pro Lage mehrere Sätze per Zufall) oder „sachlich“ (`jvTextSachlich`, frühere Sätze).
- Begrüßung frech: mal „Servus <Name>“, mal „Guten Morgen/Tag/Abend, <Name>“ + Spruch (morgens Kaffee, abends „Noch so spät da?“).
- Umschalter „Art zu sprechen: Frech / Sachlich“ im Stimmen-Dialog; „Auf Standard zurücksetzen“ setzt auf frech zurück.
- Test `tests/jvfr_t.js` (Pfad zur fakesb.js über Umgebungsvariable SP).

## Jarvis-Freigabe (ab 1.55)
- Recht `jv_s` („Jarvis – Sehen“) in RK, erste Zeile im Rechte-Raster (Titel + Extra-Rechte). Karte und Ansicht nur mit `can("jv_s")`. Datenbank braucht dafür nichts (Rechte als jsonb, Jarvis liest nur, was can_read erlaubt).
- Ohne `ret_s`: keine Retourschein-Felder/-Sätze in Jarvis. Ohne `def_s`: Feld heißt „Deine offenen Defekte“.
- Thorsten nur für den Admin (`jvEngine()` gibt sonst immer "device"; Umschalter im Dialog ausgeblendet). Sprechart-Standard: Admin frech, alle anderen sachlich.
- Test `tests/jvrecht_t.js` (SP-Umgebungsvariable).

## Packlisten (ab 1.57)
- PDF (epirent-Packliste) wird in der App hochgeladen und **im Gerät** gelesen: `pack.js` lädt pdf.js (`pdfjs-dist@4.10.38` legacy, jsDelivr, Rückfall unpkg), `pkparse.js` holt aus den Textstücken Kopfdaten + Positionen (auch über Seitenumbruch). Kein automatisches Abrufen aus dem Postfach (IT-Freigabe offen).
- Gespeichert in docs `pack` (id = Packscheinnummer): ord, ps, ev, pl, db/de/pk/an/eb/ee (ms), sa, pos[{p,n,u,t,a,f}], by, t. **Keine Kundendaten, kein PDF.** Gleiche Packscheinnummer nochmal → „Ersetzen“.
- Status: Herrichten heute = Dispo-Beginn heute; Heute zurück = Dispo-Ende heute; Überfällig = Dispo-Ende vor heute und kein abgeschlossener Retourschein mit gleicher Auftragsnummer (nur Ziffern verglichen: 2601114-01 = 260111401). Materialgenauer Abgleich kommt später.
- Recht „Packlisten“: pk_s Sehen, pk_b Hochladen, pk_l Löschen (Rechte-Raster, `rLv` benennt Bearbeiten → Hochladen). Datenbank: `packliste.sql` (definiert can_read/can_write/can_delete vollständig neu – ab jetzt die letzte Version).
- Jarvis: Panel „Packlisten“ (Herrichten heute / Heute zurück / Überfällig + Liste, Tipp öffnet Packliste), Briefing-Sätze frech/sachlich in `jvPkText`. Der alte Platzhalter-Satz „sobald ich die Packlisten lesen darf“ ist raus; frech endet jetzt mit „Das war's von mir …“ / „So, genug geredet …“.
- Tests: `tests/pack_t.js` (braucht in $SP `fakesb.js`, `pk_beispiel.pdf` = echte Packliste, `kaputt.pdf`; pdf.js lokal aus /opt/npm-tools/node_modules/pdfjs-dist 6.x), `tests/pg/sql_packliste_test.py`. Die Beispiel-PDF NICHT ins Repo (Kundenadresse, Repo ist öffentlich) – Jürgen schickt sie bei Bedarf neu.
- Test-Postgres neu aufsetzen: `useradd -m postgres; mkdir -p /home/postgres/pgt; cp tests/pg/mock.sql /home/postgres/pgt/`, als postgres `initdb -D /home/postgres/pgt/data -A trust -U postgres` und `pg_ctl -D … -o '-p 5499 -k /home/postgres/pgt -c listen_addresses=' start`, dann `create role anon nologin; create role authenticated nologin;`.
- npm ist in der Sitzung ggf. gesperrt (403) – pdf.js liegt lokal unter /opt/npm-tools.

## Herrichten (ab 1.58)
- Packliste öffnen = Herricht-Ansicht (`packOpenView` in pack.js): Fortschritt „x von y Positionen“ + Balken, Filter Alle / Noch offen, keine Positionsnummern.
- Kreis antippen: offen → komplett (✓ grün); nochmal → wieder offen. Fremdmiete ungeklärt → zuerst Dialog „Aus dem Lager“ (zählt voll) / „Wird zugemietet“ (Soll = Anzahl − Fremd).
- Text antippen → `pkEdit`: Vorhanden (−/+/Alles da), Alternativen (Anzahl + Artikel aus `rkat`-Suche oder freier Text), Fremdmiete umstellen, Zurücksetzen. Weniger als Soll → orange „!“ „15 von 16 da – fehlen 1“.
- Stand in docs `packh` (id = Packlisten-id), pro Position eigenes Feld `h_<Pos>` ({ok,q,alt,fm,by,t}), dazu `fin` {by,t} und `info` {by,t}. doc_update führt Felder zusammen → mehrere Kollegen gleichzeitig. Ersetzen der PDF behält den Stand (Schlüssel = Pos.-Nr.).
- Herrichten darf, wer Packlisten sehen darf (Jürgens Wahl). `packh` hat noch keine eigene Datenbank-Regel → Standard „jeder freigegebene Benutzer“ (lesen/schreiben); die App zeigt es nur mit pk_s. Optional später SQL: packh an app_see('pk') binden.
- Abschließen: bei offenen Positionen Rückfrage; bei Abweichungen (Fehlmenge, Alternative, offen, „aus dem Lager statt Fremdmiete“) Frage „Info an <PL>?“ → `pkMail`: fertiger Text, Mail öffnen (mailto ohne Adresse) / Teilen / Kopieren, setzt `info`. Danach gesperrt, „Wieder öffnen“ und „Info an Projektleiter“.
- Status/Jarvis: heute herzurichtende zeigen „Herrichten 4/24“ bzw. „Hergerichtet“; Jarvis zählt nur nicht abgeschlossene, Briefing nennt Fortschritt bzw. „Heute ist alles hergerichtet“.
- Test `tests/herr_t.js`.
- Ab 1.59: Artikelname in der Packliste = Name aus der Artikelliste (`pkName`: Artikelnummer über `artCode` mit `rkat` verglichen), sonst Bezeichnung aus dem Packschein. Im Bearbeiten-Dialog steht darunter „Im Packschein: …“, wenn es abweicht. Die Info-Mail an den Projektleiter nutzt bewusst die Packschein-Bezeichnung (wie in epirent) + Artikelnummer.
- Ab 1.60: Positionen in der Herricht-Ansicht in Reihenfolge der Artikelliste (`pkRanks`/`pkSortIdx`: gleiche Sortierung wie `alBody` – nach `alRow`, Gruppen/Untergruppen in Reihenfolge des ersten Auftretens); Artikel ohne Treffer danach in Packschein-Reihenfolge. Schlüssel `h_<Pos>` und `data-pc`/`data-pe` bleiben der Original-Index. Info-Mail bleibt in Packschein-Reihenfolge.
- Ab 1.61: Gruppen-Überschriften in der Herricht-Ansicht (`pkGrp`: „Gruppe · Untergruppe“ aus der Artikelliste, sonst „Nicht in der Artikelliste“), Stil `.pkg` in packpatch.py. Gilt auch im Filter „Noch offen“.
- Ab 1.63: Herrichten verschieben. Herricht-Tag = Dispo-Beginn oder `packh.hd` = {d:"JJJJ-MM-TT", why, by, t} (`pkHDay`, `pkShifted`, Dialog `pkMove`: Datum, Heute/Morgen/Übermorgen, Grund optional, „Zurück auf Dispo-Beginn“; gleicher Tag wie Dispo-Beginn = hd null). Status: neuer Zustand `late` („Nicht hergerichtet“, eigene Gruppe „Noch nicht hergerichtet“) = Herricht-Tag vor heute und nicht abgeschlossen; „Heute herrichten“ und Jarvis nutzen den Herricht-Tag; verschoben in die Zukunft = „Verschoben“ unter „Kommt noch“. Hinweise `pkHint` (rot: nicht hergerichtet, blau: verschoben mit Grund + wer) in Liste und Detail. Test `tests/move_t.js`.
- Ab 1.64: Zusatz-Packscheine. Beim Hochladen sucht `pkMainFor` eine Packliste mit gleicher Auftragsnummer (nur Ziffern, anderer Packschein; älteste zuerst; schon angehängter Zusatz mit gleicher Nummer → ersetzen). Dialog „Zusatz-Packschein erkannt“: „Als Zusatz anhängen“ (Standard) oder „Als eigene Packliste“. Zusatz liegt im Haupt-Datensatz `pack.zus = [{ps, ev, t, by, pos}]`, Dispo-Zeiten bleiben die des ersten Packscheins. War die Packliste hergerichtet: `packh.fin = null`, `packh.reo = {by,t,why}` (Hinweis „↺ Wieder geöffnet …“; Abschließen setzt reo null). Positionen über `pkItems`/`pkPosAll` (Zusatz-Schlüssel `h_z<ps>_<Pos>`), Anzeige unten mit orangem Balken „Zusatz-Packschein <Nr> · Datum“ + „Entfernen“ (Recht pk_l), Mail markiert „[Zusatz <Nr>]“. Haupt-Packschein ersetzen behält `zus`. Test `tests/zus_t.js` (ersetzt `pkRead` per Stub).
- Ab 1.65: Übersicht (`packOverView`, Ansicht `pack`) kommt zuerst beim Tippen auf „Packlisten“; die bisherige Liste heißt „Alle Packlisten“ (Ansicht `packall`, `packView`). Wie die Wand im Lager: Diese Woche / Nächste Woche (je Mo–Fr) / Später (KW +2 bis +5, „Danach“). Fach = Herricht-Tag (`pkSlot`: Dispo-Beginn oder verschoben; Sa/So → Freitag davor, Abzeichen „Samstag“/„Sonntag“). Packlisten mit abgeschlossener Retoure fehlen. Oben „Nicht hergerichtet“: Herricht-Tag vorbei, nicht abgeschlossen; pro Packliste „Nicht hergerichtet“ (0 abgehakt, rot) oder „Teilweise hergerichtet“ (orange + Fortschritt) – gleiche Bezeichnungen in „Alle Packlisten“ (Status `late`, Klasse `part`). Vergangene Tage zusammengeklappt (antippen klappt auf). Schmal (< 900 px): Umschalter + Fächer mit Karten (Vorschlag A); breit: zweispaltige Tagesliste (Vorschlag C), `body.pkovw` hebt die 640-px-Grenze von `main` auf (1180 px), Wechsel beim Drehen/Ändern der Fenstergröße. Test `tests/ov_t.js`.

## Lager-Tablet (ab 1.66)
- `tablet.js` (von build.py an shim angehängt). Konto mit `rolle.tab = true` („Gemeinsames Gerät (Lager-Tablet)“ in der Benutzerverwaltung) fragt beim Start und nach 30 Min. ohne Bedienung „Wer arbeitet gerade?“: Namenskacheln = alle mit `rolle.tl = true` („am Lager-Tablet“, auch Admins möglich, außer das Tablet-Konto selbst) + „Anderer Name …“ (Helfer, in localStorage `tpc_tab_helpers` bis Sonntag 23:59 gemerkt). Gewählt: localStorage `tpc_tab_act` {id?, name, helper?, t}. Kopfzeile: Name + „Wechseln“ (`tabHead`, ersetzt `$("#who").textContent=names[me]`).
- Rechte = die des Tablet-Kontos (kein PIN). `by` usw. bleiben die Konto-ID (Datenbank-Regeln!), zusätzlich `<feld>_as` = gewählter Name: build.py ersetzt am Ende per Regex jedes `by:|mod:|readBy:|closedBy:|doneBy:|chkBy:me` in Objekten durch `…:me,...tabAs("…")` (33 Stellen) und jedes `nm(x.by)` usw. durch `nmA(x,"by")` (28 Stellen) → Anzeige „Max Muster (Tablet)“. Neue Schreibstellen mit `by:me` werden automatisch erfasst. Protokoll-Excel „Bearbeitet von“ nutzt `by_as`. Jarvis-Begrüßung, Retourschein-Mail-Gruß und Packlisten-Info-Mail nutzen `meName()`.
- Nicht umgestellt: Mitarbeit-Hinweis im Retourschein („X arbeitet gerade auch …“, Anteile `pa_<uid>`/`ed_<uid>`) zeigt weiter das Tablet-Konto.
- Test `tests/tab_t.js`.
- Ab 1.67: Namen überall kurz „Vorname N.“ (`shortName` in tablet.js; `namepatch.py` ändert `nm()`; auch `nmA`, Kopfzeile, Tablet-Kacheln, Projektleiter in den Packlisten, Mails, Protokoll-Excel). Ausnahme: Benutzerverwaltung zeigt den vollen Namen (zum Unterscheiden). Mitarbeit-Hinweis im Retourschein am Tablet: Herzschlag schreibt zusätzlich `edn_<uid>` = gewählter Name, `rWhoL` zeigt „Max M. (Tablet)“.

## Frag Jarvis (ab 1.68)
- `jvask.js` (an shim angehängt): im Jarvis-Bildschirm unter „Briefing vorlesen“ Mikrofon-Knopf (Spracherkennung des Browsers, `de-AT`; nur wenn vorhanden) + Eingabefeld + „Fragen“. Feste Fragen per Stichwort (`jvAnswer`), keine KI: Hilfe, Briefing, Herrichten heute/morgen/übermorgen/diese/nächste Woche, nicht hergerichtet, heute/morgen zurück, überfällig, Defekte offen/dringend/repariert, „Wo ist Artikel …“ (Nummer oder Name; zählt hergerichtete Menge ohne Fremdmiete + Alternativen in Packlisten ohne abgeschlossene Retoure, nicht hergerichtete getrennt als „geplant“), „Was ist mit Auftrag …/Veranstaltung …“ (Stand + Knöpfe), „Zeig mir …“ (öffnet), Neuer Retourschein / Defekt melden / Info an das Lager / Übersicht. Antwort als Text + Zeilen zum Antippen + gesprochen (Stimme/Sprechart wie eingestellt), `jvMode` → Knopf „Antwort stoppen“. Rechte werden beachtet.
- Test `tests/ask_t.js` (Achtung: Test-Chromium hat eigenes `SpeechRecognition` → Attrappe auf beide Namen setzen).
- Ab 1.69: Mikrofon für mehrere Fragen hintereinander (iPhone gab die Erkennung nach der ersten Frage nicht frei): alte Erkennung immer per `abort()` beenden (`jvRecKill`), nach Endergebnis selbst `stop()`, Frage erst bei `onend` oder spätestens nach 1,2 s (`jvRecDone`), bei Fehler beim Start einmal nach 0,4 s neu versuchen, Sicherheits-Aus nach 12 s ohne Ergebnis. Test `tests/mic_t.js` (Attrappe wie iPhone, auch Variante „stop() endet nie“).
- Ab 1.70: iPhone – zweite Mikrofon-Frage startete nicht. Vor jedem Start Ton freigeben (`jvFreeAudio`: speechSynthesis.cancel, Audio-Element pausieren + src entfernen + load, `navigator.audioSession.type="play-and-record"`, danach `"auto"`), `start()` nur noch direkt im Antippen (zweiter Versuch sofort, nicht verzögert). Statuszeile `#jvms` unter dem Eingabefeld zeigt, was das Mikrofon meldet (Fehlercode) – zur Fehlersuche.
- Ab 1.71: iPhone: zweite Mikrofon-Sitzung startet, bekommt aber keinen Ton (vermutlich WebKit-Grenze in Web-Apps, evtl. durch Vorlesen ausgelöst). Erkennung: nach einer erfolgreichen Sitzung endet eine weitere ohne Ergebnis → `jvMicDead`; danach macht der Mikrofon-Knopf am iPhone das Eingabefeld aktiv (Tastatur geht auf) + Hinweis aufs Tastatur-Mikrofon (`jvKbdMic`). Schalter „Vorlesen an/aus“ oben im Jarvis-Bildschirm (localStorage `tpc_jv_askread`, nur für Antworten, Briefing wird immer vorgelesen) – auch zum Eingrenzen, ob das Vorlesen das Mikrofon blockiert. Test `tests/mic2_t.js`.

## Version 1.72 – Lager Assistent im App-Stil
- Jarvis heißt jetzt „Lager Assistent“, die Kachel auf der Hauptseite „Lager Übersicht“ (immer ganz oben, Zähler = Überfälliges + dringende Defekte).
- Seite im Stil der App: kleine Kreise, große Uhrzeit, darunter Wochentag und Datum, Knopf „Briefing“ (beim Sprechen „Stopp“), Frage-Zeile, darunter klein „Stimme · Vorlesen“.
- Hell/Dunkel-Schalter entfernt; Recht in der Benutzerverwaltung heißt „Lager Übersicht“.

## Version 1.73 – alle Fragen aus dem Konzept + Hilfe-Bildschirm
- Neue Datei `jvfrag.js` (von build.py nach jvask.js angehängt). jvask.js enthält nur noch Mikrofon, Eingabe und die alten Grundantworten (jvOrder, jvHerr, jvBack, jvOver, jvDef); `jvShow`, `jvAnswer`, `jvAsk`, `jvHot` stehen jetzt in jvfrag.js.
- 52 Fragen in 8 Gruppen (Liste `JV_FRAGEN` = Hilfe-Bildschirm): Rücklauf & Dispo, Herrichten, Material, Werkstatt, Retourschein, Infos, Rückblick, Aktionen. Erkennung per Stichwort in `jvAnswer` (Reihenfolge wichtig: Aktionen → IDs/Materiallisten/Nachrichten → Werkstatt → Rückblick → Retourschein → Herrichten → Rücklauf → Material → alte Fragen → nur Artikel genannt).
- Artikel-Erkennung `jvArtFind`: Einheiten zusammengezogen (50 m → 50m, 32 A → 32a, 3-fach → 3fach), Zahl+Einheit muss genau passen, Wörter, die in der Artikelliste nirgends vorkommen (z. B. „CEE“), werden ignoriert. Mehrere Treffer → Rückfrage mit Zeilen (`fn`-Zeilen, zeigen „x Stück draußen“). Nicht in der Artikelliste → Bezeichnungen in den Packlisten.
- Menge draußen `jvArtCnt`: hergerichtet (bei laufender/überfälliger Dispo auch nicht abgehakte Positionen laut Packschein), ohne Fremdmiete, + Alternativen, − was schon im Retourschein der Auftragsnummer steht. Antwort „Auf welcher Baustelle …“ (`jvWhereA`): Überfällige zuerst, dann nach Dispo-Ende, Zeile „Summe auf Baustellen“, darunter „Geplant, noch nicht hergerichtet“.
- Abgleich Packliste ↔ Retourschein `jvBal` (nach Artikelnummer, sonst Name; Zubehör ausgenommen; Mehr zurück wird Fremdmiete zugerechnet) für „Was fehlt bei Auftrag …“, „War … alles zurück“, Rückblick-Fragen.
- Aktionen: „Füge 3 Stück … zu Retourschein … hinzu“ (Bestätigung, dann `rAdd` im Retourschein), „Markiere Auftrag … als geklärt“ (`packh.klar` → Status „Mit Projektleiter geklärt“ = erledigt, zählt nicht mehr als überfällig; „… nicht mehr geklärt“ nimmt zurück), „Notiere zu Auftrag …: …“ (`packh.n_<id>` {txt,by,t}, Anzeige in Packliste + Antwort), „Erinnere mich … um … an …“ (docs `jverin` {by,due,txt,pk,done}, nur eigene; Feld „Erinnerungen“ im Assistenten, Briefing, Kachel-Zähler; keine Push-Nachricht bei geschlossener App), „Melde Defekt: …“ (füllt Formular vor), „… schreib Retoure an …“ (öffnet Retourschein-Mail, warnt bei Fehlmaterial), „Nachfrage an Projektleiter“ (Mail-Text zum Öffnen/Teilen/Kopieren).
- Hilfe-Bildschirm `jvHelpOpen` (Link „Was kann ich fragen?“ oder Frage „Hilfe“): Suche, Gruppen nach Rechten, Antippen stellt die Frage; Fragen mit X/Y/A kommen ins Eingabefeld mit markiertem Platzhalter.
- Sprachausgabe: `jvGen` verhindert, dass ein abgebrochenes Briefing weiterläuft, wenn gleich eine neue Antwort gesprochen wird.
- Tests: `tests/frag_t.js` (alle Fragen + Aktionen + Hilfe). ask_t/mic_t/mic2_t schließen den Hilfe-Bildschirm automatisch.

## Version 1.74
- Kachel auf der Hauptseite heißt „Material vor Ort erfassen“ statt „Materialliste erstellen“ (Jürgens Wahl, Variante 1: nur der Knopf). Der Begriff „Materialliste“ bleibt überall sonst (Überschriften, Recht, Meldungen, Assistent). Umsetzung als `rep` am Ende von build.py.

## Version 1.75 – Hauptseite sortieren
- `home.js` (von build.py nach jvfrag.js angehängt). Reihenfolge der Kacheln: eigene (docs `hord`, id = Benutzer-ID, {o:[…],t}) → Vorgabe vom Titel (`titel.ho`) → Vorschlag nach Titelname (`hoDefFor`: „Werkstatt“ → W, „Monteur“/„Projektleiter“ → M, sonst Lager L). Kachel-Schlüssel: jarvis, pack, ret, infonew, defnew, new.
- `homeSort()` sortiert nach dem Aufbau von startView die Kinder von `.hgrid` (rep in build.py). Rechte blenden wie bisher aus; „Lager Übersicht“ ist jetzt auch sortierbar.
- Titel: in „Titel und ihre Rechte“ unter den Häkchen „Reihenfolge auf der Hauptseite“ mit ↑/↓ (`hoTitleBlock`/`hoTitleBind`), „Vorschlag wiederherstellen“ setzt `ho` auf null.
- Einstellungen: Abschnitt „Hauptseite“ (`hoMineBlock`/`hoMineBind`), „Zurück zur Reihenfolge vom Titel“ löscht `hord/<id>`. Lager-Tablet: gilt für das Tablet-Konto.
- Kein SQL nötig (`hord` fällt unter die Standardregel). Test `tests/home_t.js`.

## Version 1.76 – Übersicht neu (Entwurf „Variante A“ mit blauen Rahmen, von Jürgen freigegeben)
- `jvPanels` in shim.js neu: fällige Erinnerungen als roter Streifen (`.jverb`), eine Karte mit Reitern (`jvTabs`: Überfällig, Heute herrichten, Heute zurück, Defekte dringend; ohne Packlisten-Recht: Defekte dringend, Defekte offen, ggf. Retourscheine offen) und darunter die Liste zum gewählten Reiter (`jvTabList`, Zeilen `jvLine` mit Unterzeile). Gewählter Reiter in `jvTab` (startet beim ersten Reiter mit Einträgen), „Mehr anzeigen“ (`#jvmore`, Zustand in `jvMoreOpen`) mit spätere Erinnerungen, Offene Retourscheine, weitere Defekte, Wieder einsatzbereit, Letzte Retouren – nur was es gibt.
- Rechte Spalte gibt es nicht mehr (`right:""`, `#jvr:empty` ausgeblendet). `jvPkPanel`/`jvErinPanel` sind ungenutzt (stehen noch drin).
- Antwort des Assistenten hat ein „×“ (`.jvax`): stoppt das Vorlesen und leert die Antwort.
- Blaue Rahmen: `.jvhead`, `.jvcard`, `.jvtab`, `.jvlist`. Entwurf: Artboard „Variante A“ in https://claude.ai/artifact/4w3L6yTj57wKfFwGc4gSLZ. Test `tests/uebs_t.js`; jv_t.js klappt „Mehr anzeigen“ vor dem Retourschein-Tipp auf.

## Version 1.77 – Abgleich Ausgang ↔ Eingang (Entwurf https://claude.ai/artifact/8rxVvGF99snA5TgHus8viP, von Jürgen freigegeben)
- `abg.js` (von build.py nach home.js angehängt). Konto pro Auftrag `abgBal(p, ov)`: raus = Packliste + Zusatz-Packscheine (hergerichtet; nicht hergerichtet = laut Packschein), ohne Fremdmiete, mit Alternativen; zurück = alle Retourscheine mit gleicher Auftragsnummer (ohne Zubehör) ± bestätigte Zuordnungen. Schlüssel pro Artikel `abgKey` (Artikelnummer, sonst Name). `ov` = beim Zählen der noch nicht gespeicherte eigene Retourschein. `jvBal` (Assistent) = `abgBal`.
- **Die App ordnet NIE selbst zu** (Jürgen): bei „zu viel“ nur Vorschläge `abgCands` (Menge passt genau, Dispo zur selben Zeit, gleicher Projektleiter, Materialliste „geht weiter“); gebucht wird erst mit „Zu … zuordnen“ → docs `abzu` {k,code,name,q,from,to,by,t}, „Rückgängig“ löscht. Notizen docs `abno` (id = packId|key).
- Retourschein abschließen → `rCloseDlg`: Teilretoure / Endretoure (`retour.art` = "teil"/"end") + Vorschau des Abgleichs. `pkState` „erledigt“ nur bei geschlossenem Schein, der keine Teilretoure ist (alte ohne `art` zählen als erledigt).
- Zeile im Retourschein `rAbgInject` („Mit Packliste: x von y zurück · z offen ›“, beim Zählen live), eingehängt per setTimeout in retEdit/retOpen. Karte „Abgleich mit Retouren“ in der Packliste (`abgPkCard`). Ansichten: `pkabg` (Auftragskonto: Prüf-Streifen, Zahlen, Verlauf, Artikel mit Vorschlägen, Excel, Nachfrage, geklärt), `abgzv` (Zu viel zurück), `abgpr` (Zu prüfen).
- Lager Übersicht: Reiter „Fehlt noch“ (`abgMissing`: Aufträge mit Endretoure oder überfällig, nicht geklärt; pro Artikel summiert; Hinweis „Vielleicht …“ nur als Vorschlag) + Link „Zu viel zurück: n offen“; blauer Streifen „n Aufträge zu prüfen“ (`abgPrStrip`).
- Prüfen: neues Recht `abg_p` (Zeile „Abgleich · Prüfen“ im Rechte-Raster). Jede Endretoure mit `art:"end"` landet in „Zu prüfen“ bis „Geprüft“ → docs `abpr` (id = packId oder "r_"+retId für Retourscheine ohne Packliste) {by,t,end}. Zählt in jvHot und Briefing; Frage „Was muss ich prüfen?“.
- Excel `abgXlMake`/`abgXl` (Blätter Übersicht / Verlauf / Zu viel – Zuordnungen), Knopf im Auftragskonto (Recht Retourscheine-Sehen). Retoure-Mail: Häkchen „Abgleich mit Packliste (Excel)“ (`abgMailOpt`), `retXl` teilt beide Dateien + Text „Fehlt noch / Mehr zurück“ (`abgXlFile`).
- Kein SQL nötig (abzu/abno/abpr fallen unter die Standardregel). Test `tests/abg_t.js` (eigene ExcelJS-Attrappe im Test). herr_t/tab_t gehen über „Alle Packlisten“ (am Wochenende liegt „heute“ im zugeklappten Freitag-Fach) und wählen in der Übersicht den Reiter.

## Version 1.78 – Lager 55
- Artikel, die der LKW-Fahrer oder Monteur selbst vom anderen Lagerplatz („Lager 55“, ca. 300 m entfernt) mitnimmt. Häkchen „Lager 55“ in der Artikelliste (`rkat.l55`, Kennzeichen „L55“ in der Liste), pro Position umstellbar: `packh.h_<Pos>.l55 = true/false` (`pkL55(x,h)` in pack.js; ohne Eintrag gilt die Artikelliste).
- Herrichten: Lager-55-Positionen als graue Gruppe „Lager 55“ am Ende (nur Filter „Alle“), ohne Kreis, Text „holt Fahrer/Monteur“; zählen nicht im Fortschritt (`pkProg` liefert n ohne sie + `l55`), blockieren Abschließen nicht, keine Abweichung in der Info-Mail. Antippen → „Packe ich doch selbst“; im normalen Bearbeiten-Dialog Knopf „Holt Fahrer/Monteur – Lager 55“.
- Abgleich: zählen nicht als „raus“ (`e.l55`), kommen meist zum Lager 55 zurück; kommt doch etwas bei uns zurück → kein „zu viel“, Hinweis „kam über uns statt Lager 55 zurück“ (`e.via55`). Excel-Bemerkung entsprechend.
- Assistent „Wo ist …“: zählt Lager-55-Mengen bei laufenden Aufträgen mit, Zusatz „über Lager 55“. „Was fehlt beim Packschein“ ohne Lager 55.
- Test `tests/l55_t.js`.

## Version 1.79 – Artikel aus dem Packschein in die Artikelliste übernehmen
- Bearbeiten-Dialog einer Position ohne Artikelliste-Eintrag (`!pkKat(x)`): oranger Kasten „Nicht in der Artikelliste“. Mit Recht `v_app`: „Zur Artikelliste hinzufügen“ → `alEdit(null,{nr,name,g,hint,done})` (Name/Nummer aus dem Packschein, Hauptgruppe per `alGuessG` vorgeschlagen, alles änderbar). Ohne Nummer im Packschein: Hinweis, dass die Position nicht zugeordnet werden kann. Nach dem Speichern wird ein passender Eintrag in `fehlartikel` gelöscht; die Packliste ordnet die Position über `rkat`-Snapshot sofort ein.
- Ohne `v_app`: „Fehlt in der Artikelliste – melden“ (`pkKatMeld`) → docs `fehlartikel` (wie manuelle Retourschein-Artikel, zusätzlich `src:"Packliste"`, ev/ord der Packliste).
- App-Verwaltung → „Fehlende Artikel“: Knopf „Übernehmen“ öffnet `alEdit` vorbelegt und löscht danach den Eintrag.
- `alEdit(a, pre)` hat jetzt einen zweiten Parameter für die Vorbelegung. Test `tests/kat_t.js`.

## Version 1.80
- `jvAgo` (Lager Assistent: „gemeldet heute/gestern/vor n Tagen“, Retourscheine „… · heute“ usw.) rechnet nach Kalendertagen statt 24-Stunden-Blöcken (Fehler: gestern Abend gemeldet zeigte „heute“).

## Version 1.81 – Wochenbericht (Entwurf https://claude.ai/artifact/1Fc7wBfpfFUf522RQGg47N)
- `wb.js` (von build.py nach abg.js angehängt), Ansicht `wb` (Recht `jv_s`), Karte „Wochenbericht“ unten in der Lager Übersicht, Frage „Wochenbericht“ im Assistenten.
- Besprechung = Montag dieser Woche, am Sa/So der nächste Montag (`wbMeet`, Pfeile ±1 Woche über `wbOff`). Block 1 letzte Woche (Mo–So davor): Hergerichtet (`packh.fin.t` in der Woche), Zurückgekommen (abgeschlossene Retourscheine, `closedT`), Überfällig (aktuell, `pkGroups().over`), Dispodaten stimmten nicht (Herrichten verschoben `packh.hd` mit Grund; Endretoure ≠ Dispo-Ende-Tag) + „Noch offen insgesamt“ aus `abgMissing` (ohne Defekte). Block 2 diese Woche: Tabelle Mo–Fr (Herrichten nach `pkSlot`, Sa/So beim Freitag; Rücklauf nach Dispo-Ende, ohne erledigte) + „Achtung“ (offene Defekte, die eine Packliste der Woche braucht; Zu prüfen nur mit `abg_p`). Block 3 „Sonstiges“: docs `wbnote` {txt,by,t,done} – jeder mit Lager Übersicht trägt ein, abhaken = done, nicht Erledigtes bleibt stehen („noch offen“, wenn älter als die letzte Woche), löschen: eigene oder Admin.
- Alle betroffenen Aufträge werden angeführt (Jürgen) – zu lang → zweite Seite. Druck: `#wbprintbox` (eigene Kopie des Berichts) + `body.wbprinting` + `@media print` (A4, 11/12 mm Rand), `window.print()`; „Als PDF speichern“ über das Druckfenster. Papier-Stile `.wbpaper` immer hell. Wichtig: im Bericht keine `<header>`/`<footer>`-Elemente (App-CSS färbt `header` blau).
- Test `tests/wb_t.js` (erzeugt eine PDF zum Prüfen).

## Version 1.82
- Retourscheine, Filter „Alle“: oben Überschrift „Offen“ (mit Anzahl), dann blauer Trennstrich, unten „Abgeschlossen“ (`rGroupList` in shim.js, rep am Ende von build.py). Filter „Offen“/„Abgeschlossen“ unverändert. Test `tests/rgrp_t.js`.

## Version 1.83
- Fehler behoben: Zwei Defektmeldungen zum selben Artikel erschienen im Wochenbericht („Achtung“) und beim Assistenten doppelt, jeweils „wird gebraucht“. Jetzt `wbDefNeed(von,bis)` in wb.js: pro Artikel (Artikelnummer aus `anr` vor dem Bindestrich, sonst Name) eine Zeile „x Stück defekt (davon y dringend) – gebraucht Mo für … (n Stück)“ mit der Menge aus der Packliste. `jvDefNeed` nutzt dieselbe Funktion.

## Version 1.84
- Fehler behoben: „Drucken“ im Wochenbericht tat am iPhone (Web-App vom Home-Bildschirm) nichts – `window.print()` wird dort ignoriert. Jetzt am Handy/Tablet (`wbMobile()`: iPhone/iPad/Android, Touch-Mac oder Standalone-Modus): `wbPdf(D)` zeichnet den Bericht mit pdf-lib 1.17.1 (dynamisch von jsDelivr, Ausweich unpkg, `wbLoadPdf`, beim Öffnen vorgeladen) als A4-PDF – Kopf, blaue Abschnittsrahmen, alle Aufträge, Tabelle, Achtung, Besprechungspunkte mit Kästchen, Fußzeile „Seite x von n“, automatischer Seitenumbruch – und öffnet das Teilen-Menü (`navigator.share` mit Datei → „Drucken“ / „In Dateien sichern“). Geht Teilen nicht: Download. Knopf heißt am Handy „Drucken / Teilen (PDF)“.
- Am PC bleibt „Drucken“ (`window.print`), daneben neu „Als PDF speichern“ (gleiche pdf-lib-PDF, Download).
- PDF-Schrift Helvetica (WinAnsi): `wbTx` ersetzt „→“ durch „->“, unbekannte Zeichen durch „?“.
- Test `tests/wb_t.js`: normal = PC-Druck; `MOB=1` = iPhone (Teilen abgefangen, schreibt wb_mob.pdf und eine lange Probe wb_lang.pdf über 3 Seiten). pdf-lib wird im Test auf /opt/npm-tools/node_modules/pdf-lib/dist/pdf-lib.min.js umgeleitet.

## Version 1.85 – Meine Aufträge (Entwurf https://claude.ai/artifact/PBCjZTLHdDe9uS6UiEE1MV, von Jürgen freigegeben)
- `au.js` (von build.py nach wb.js angehängt). Neues Recht „Aufträge“: `au_s` Sehen, `au_b` Antworten (Zeile im Rechte-Raster nach „Lager Übersicht“; `au_b` schließt `au_s` ein). Kachel „Meine Aufträge“ (`view="au"`), Detail `auopen`, Lager-Seite `plin`.
- Liste: Filter Laufend / Erledigt / Alle + Suche. Oben „Meine Aufträge“ (Projektleiter in der Packliste = eigener Name, `auIsMine`: alle Namensteile des Profilnamens kommen im PL-Namen vor, Reihenfolge/Groß-Klein/Akzente egal; am Lager-Tablet der gewählte Name), blauer Trennstrich, dann „Alle anderen Aufträge“. In jedem Block zuerst Rotes, dann nach Herricht-Tag. Erledigt = geklärt oder Endretoure ohne Fehlmaterial.
- Pro Auftrag 5 Schritte (Packliste · Herrichten · Draußen · Retouren · Erledigt, `auInfo`), Detail mit Zeitleiste inkl. Abweichungen beim Herrichten (`auDevLines`), „Fehlt noch“ (nur nach Endretoure oder überfällig, wie im Abgleich), „Noch draußen“ bei Teilretoure, „Mehr zurück als geplant“, Material eingeklappt (nur lesen).
- Antworten nur bei eigenen Aufträgen mit `au_b`: pro fehlendem Artikel (anders = andere Baustelle mit Auftragswahl über `abgPickPack`, bau = noch auf der Baustelle + Datum, kunde, zur, weiss) + Notiz; „Nachricht ans Lager“ (typ msg). docs `plaw` {pk, ord, ev, k (abgKey), name, n, typ, to, toEv, toOrd, bis, txt, by, t, read}. Die App ändert nichts selbst.
- Lager (Recht `pk_s`): blauer Streifen „n Antworten von Projektleitern“ in der Lager Übersicht → Liste mit „Ansehen“/„Gelesen“; zählt im Kachel-Zähler (`jvHot`) und im Briefing. Im Auftragskonto steht die Antwort beim Artikel (`plAbgLine`) und Nachrichten oben (`plAbgMsgs`). „anders“ → bei „Zu viel zurück“ des genannten Auftrags Vorschlag „Projektleiter sagt: ist dort“, ganz oben (`plSays` in `abgCands`).
- Hauptseite: Vorschlag Monteur/Projektleiter „Meine Aufträge“ zuerst; `hoFix` setzt fehlende Kacheln an ihre Stelle in HO_ALL (statt ans Ende).
- Datenbank: `auftraege.sql` (definiert can_read/can_write/can_delete vollständig neu – ab jetzt die letzte Version): pack + retour lesen auch mit au; plaw lesen mit au/pk/jv_s, schreiben eigene mit au_b oder Lager (pk), löschen nur Admin; Titel „projektleiter“ bekommt au_s+au_b. Tests `tests/au_t.js`, `tests/pg/sql_auftraege_test.py`.

## Version 1.86
- Fehler behoben (Meine Aufträge): Bei verschobenem Herrichten stand „Draußen ab <Dispo-Beginn>“. Jetzt `auOutDay(p)` = späterer von Dispo-Beginn und Herricht-Tag (`pkHDay`) – für „Draußen ab …“ und dafür, ab wann der Schritt „Draußen“ als erledigt gilt. Herrichten-Schritt zeigt „verschoben auf <Tag> (Dispo-Beginn …) – Grund“, Karten-Etikett „Herrichten <Tag>“ statt „Kommt …“. Test in `tests/au_t.js` (Auftrag G).

## Version 1.87
- Meine Aufträge: alle Mengen mit Einheit (Jürgen: „Bitte immer die Einheit dazu schreiben“). `auUnit(p,k)` holt die Einheit aus der Packliste (Position mit gleichem Artikel-Schlüssel), sonst „Stk“; `auQ(n,u)` schreibt „4 Stk“. Gilt für Material, Fehlt noch, Noch draußen, Mehr zurück, Antwort-Dialog, Antworten-Liste beim Lager (Einheit wird in `plaw.u` mitgespeichert), Abweichungen beim Herrichten und Fremdmiete.

## Version 1.88 – Zusatz-Packscheine mit eigenem Herricht-Tag
- Hintergrund (Jürgen): epirent gibt jedem Zusatz den Dispo-Beginn des ersten Packscheins. Darum fragt die App beim Anhängen „Wann wird der Zusatz hergerichtet?“ (`pkZAskDay`: Heute/Morgen/Übermorgen/Datum) und speichert `packh.zd_<ps>` = {d, why, by, t}. Rücklauf bleibt gemeinsam (Dispo-Ende).
- Eigener Abschluss: `packh.zf_<ps>` = {by,t} (`{t:0}` = offen/wieder geöffnet). Anhängen öffnet die Haupt-Packliste NICHT mehr. Neue Zusätze haben `v:2` in `pack.zus[]`.
- Alte Zusätze (ohne `v`): Tag = Hochlade-Tag (`z.t`), hergerichtet = Haupt-`fin.t` ≥ `z.t` (`pkZFin`). In der Info-Mail der Haupt-Packliste bleiben sie enthalten.
- `pkProg(P)` zählt nur noch den Haupt-Packschein (`pkProgOf(P,null)`); `pkZProg(P,ps)` den Zusatz. `pkRowFin(P,i)` sperrt pro Zeile (Tippen/Bearbeiten).
- Zusatz als eigener Eintrag: `pkZPseudo(P,z)` (id = Packliste, `_z`, ev „Zusatz <ps> zu <Veranstaltung>“) – `pkHDay/pkHd/pkShifted/pkProg` kennen `_z`. `pkZTasks()` = alle Zusätze nicht erledigter Aufträge. Eingebunden in: Wand-Übersicht (Fach + „Nicht hergerichtet“, Abzeichen „Zusatz“), `pkJarvis` (Heute herrichten, Briefing, Kachel-Untertitel `pkSub`), Assistent `jvHerr` (heute/morgen/Woche, nicht hergerichtet), Wochenbericht (Tabelle + „Hergerichtet“ letzte Woche).
- Herricht-Ansicht: pro Zusatz Kasten „Zusatz herrichten: <Tag>“ + Verschieben (`pkZMove`, mit Grund) + Fortschritt; unten „Zusatz abschließen“ bzw. „Info an Projektleiter“ (`pkMail(P,ps)`, nur Zusatz-Positionen, `packh.zi_<ps>`) / „Zusatz wieder öffnen“. `pkHint` zeigt pro Zusatz „herrichten <Tag>“ / „⚠ noch nicht hergerichtet“ / „hergerichtet“.
- Meine Aufträge: Zeitleiste mit „Nachlieferung (Zusatz <ps>)“, Karte mit Hinweis „Nachlieferung herrichten <Tag>“ (rot, wenn überfällig). Test `tests/zus_t.js`.

## Version 1.89 – Geänderte Packscheine (pkchg.js, von build.py nach au.js angehängt)
- epirent vergibt bei einer Änderung eine NEUE Packscheinnummer, „Neu“ steht nur (manchmal) im Mail-Betreff, nicht in der PDF. Darum Inhaltsvergleich beim Hochladen (`pkMatch`, Artikel-Schlüssel = `abgKey`): ≥ 60 % der Artikel des Haupt-Packscheins im neuen (mind. 2 Artikel) → Vorschlag „Ersetzt Packschein X (geändert)“; Zusatz mit ≥ 2 Artikeln, ≥ 60 % Überdeckung in beide Richtungen und wenig Überdeckung mit dem Haupt → „Ersetzt Zusatz X“; sonst „Als Zusatz anhängen“. Nur vorausgewählt – Dialog `pkChgDlg` mit allen Möglichkeiten + Vorschau „Was sich ändert“ (`pkDiff`, mit Einheit).
- Zusätze, die im neuen Packschein stecken (alle Artikel da, Menge ≥ 80 % von Haupt+Zusatz), sind als „im neuen Packschein enthalten“ angehakt (abwählbar) und gehen beim Ersetzen auf.
- `pkReplace(M,P,inc)`: Packliste behält id (Herricht-Tag, Notizen, Abgleich, Retourscheine bleiben), übernimmt ps/pos/Zeiten der neuen PDF, `pack.chg` = Verlauf {t,by,from[],to,kind,diff}, `pack.mod`. Herricht-Stand pro Artikel (`pkCarry`): mehr → Teilmenge, weniger/entfällt → `packh.zr` „Zurücklegen“ (abhakbar), neu → offen; Alternativen, Fremdmiete-Wahl und Lager-55-Umstellung wandern mit. Abgeschlossen + Änderungen (oder offene eingeschlossene Zusätze) → `fin` = null. `pkReplaceZ` analog für einen Zusatz (Tag `zd_` wandert zur neuen Nummer).
- Gleiche Packscheinnummer nochmal (auch, wenn die Packliste inzwischen eine andere id hat) → Dialog nur mit „Ersetzen“, ebenfalls mit Übernahme pro Artikel (vorher nach Positionsnummer – konnte bei neu nummerierten Positionen falsch landen).
- Anzeige: Karte `pkChgCard` in der Packliste (letzte Änderung, Änderungen, Zurücklegen, frühere Änderungen), `pkHint` „↻ Packschein geändert – Änderungen prüfen“ / „↩ Zurücklegen: …“, „Meine Aufträge“ Zeitleiste „Packschein geändert“ mit Änderungen. Projektleiter bekommt keine Info (Änderung kommt von ihm). Test `tests/pkchg_t.js`.

## Version 1.90 – Packliste drucken / an den Monteur schicken (Entwurf https://claude.ai/artifact/SRjNAEuY4JxYtuujsvu9dT, von Jürgen freigegeben)
- `pkdruck.js` (von build.py nach pkchg.js angehängt). Knopf „Drucken / Teilen (PDF)“ in jeder Packliste (`#pkprint`, auch während des Herrichtens; lädt pdf-lib vor) → Dialog `pkDrDlg`: „Drucken“ (Handy: Teilen-Menü nur mit PDF; PC: PDF in neuem Tab), „Als PDF speichern“ (nur PC), „An den Monteur schicken“ mit fertigem Text (änderbar) → „Teilen (PDF + Text)“, „Mail öffnen“ (nur Text, mailto), „Text kopieren“. PDF wird beim Öffnen des Dialogs schon erzeugt (Teilen am iPhone braucht die Tipp-Geste).
- Zweck (Jürgen): damit den Lieferschein in epirent erstellen – sehen, was sich geändert hat und was alles dabei ist.
- `pkDrRows(P)`: Zeilen in **epirent-Reihenfolge** (`P.pos` wie gelesen, Positionsnummer). Zusätze eingerechnet: gleicher Artikel (`pkAK`) → zur Haupt-Position („inkl. … aus Zusatz …“), neuer Artikel → am Ende („Z <pos>“). Spalten Laut Packschein (inkl. Fremdmiete) / Mitgegeben (aus dem Lager). Ersatzartikel als eigene Zeile direkt darunter („Ersatz für Pos. …“). Fremdmiete: `fm==="miete"` → „davon … Fremdmiete – kommt nicht vom Lager“, `"lager"` → Abweichung „aus dem Lager statt Fremdmiete“, ungeklärt → „(noch nicht geklärt)“. Lager 55 grau an seiner Stelle. Offen + abgeschlossen = „nicht mitgegeben“ (Abweichung), offen + nicht abgeschlossen = „noch nicht hergerichtet“.
- PDF `pkDrPdf(P)` (A4, Helvetica/WinAnsi über `wbTx`): Kopf, Stand (Haupt + jeder Zusatz), Kasten „Abweichungen zum Packschein (n)“ (zeilenweise, darf über Seiten gehen), Kasten „Noch nicht hergerichtet“, Tabelle mit Kopf auf jeder Seite, „Seite x von n“. Dateiname `Packliste_<Veranstaltung>.pdf`.
- Mail-Text `pkDrMail(P)`: Stand, „Anders als im Packschein“, „Noch nicht hergerichtet“, **ganze Liste** „Du bekommst:“ (pro Artikel zusammengezählt, inkl. Ersatz / davon Fremdmiete), „Lager 55 (bitte selbst mitnehmen)“. Test `tests/druck_t.js` (PC + iPhone, lange Liste über mehrere Seiten → `druck_lang.pdf`).

## Version 1.91 – Bemerkungen zu Besprechungspunkten (Entwurf https://claude.ai/artifact/KQuozRzp9KeLJrEhAMrgFk, von Jürgen freigegeben)
- wb.js: pro Punkt (docs `wbnote`) beliebig viele Bemerkungen als eigene Felder `b_<id>` = {txt, by, t, mod:{by,t}} (null = gelöscht; ein Feld pro Bemerkung, damit doc_update zusammenführt). `wbBems(n)` sortiert nach Zeit.
- Ansicht: unter jedem offenen und erledigten Punkt die Bemerkungen (Name, Datum, „(geändert)“) + „+ Bemerkung“ (Eingabefeld direkt darunter, Enter speichert, Esc bricht ab). „Ändern · Löschen“ bei eigenen, mit `v_app` bei allen. Schreiben darf jeder mit Lager Übersicht (Ansicht `wb` braucht `jv_s`; wbnote hat keine eigene DB-Regel). Erledigt-Liste bleibt beim Bearbeiten aufgeklappt.
- Bericht/Druck (`wbPaper`) und PDF (`wbPdf`): Bemerkungen klein unter dem Punkt („Name, T.M.: Text“). Erledigte Punkte weiterhin nicht im Ausdruck. Test `tests/wbbem_t.js`.

## Version 1.92
- Fehler behoben (Jürgen: „Ich kann das PDF nur teilen aber nicht runterladen“): „Als PDF speichern“ gibt es jetzt auch am Handy/Tablet – in „Packliste als PDF“ (`#pkdrs`) und im Wochenbericht (`#wbpdf`). Download über `<a download>` (Blob-URL 60 s gültig) bzw. `claude.use("downloads")`, danach Hinweis „PDF gespeichert: …“.

## Version 1.93 – Zusätzlich mitgegebenes Material (Entwurf https://claude.ai/artifact/Cm8BUsohJ4nP2aHYugFpi3, von Jürgen freigegeben)
- `pkextra.js` (nach pkdruck.js). Beim Herrichten „+ Material hinzufügen“ (`#pkxadd`, nur solange die Haupt-Packliste nicht abgeschlossen ist; jeder mit pk_s): Artikel aus der Artikelliste suchen oder frei eintippen, Menge, Einheit, Grund. Gespeichert als `packh.x_<id>` = {n,u,nm,a,why,by,ts,mod} (null = gelöscht). Grüne Gruppe „Zusätzlich (nicht im Packschein)“, antippen = ändern/löschen (`pkXDlg`).
- Zählt als Abweichung (`pkProgOf` dev → Frage „Info an PL?“), in der Info-Mail an den PL („Zusätzlich mitgegeben (nicht im Packschein): …“), im Abgleich als raus (`abgBal`), bei „Wo ist …“ (`jvArtCnt`), in „Meine Aufträge“ (Zeitleiste Abweichungen), im PDF (Kasten „Zusätzlich mitgegeben: …“ + grüne Zeilen am Ende, Laut Packschein „–“) und in der Mail an den Monteur („Du bekommst … (zusätzlich, nicht im Packschein)“).
- Verrechnung (`pkXApply(P,H,items)`): beim Anhängen eines Zusatzes (pack.js) und beim Ersetzen von Packschein/Zusatz (pkchg.js, nach `pkCarry`) wird zusätzliches Material gleichen Artikels (`pkXKey` = `pkAK`) auf offene Mengen der neuen Positionen übertragen (h.q/ok, `xf:true`) und `x_` gekürzt bzw. gelöscht – nichts wird doppelt hergerichtet oder doppelt im Abgleich gezählt. Test `tests/extra_t.js`.

## Version 1.94
- „Soll <PL> eine Info bekommen?“ (nach Herrichten/Zusatz abschließen) hat jetzt „Ja / Nein“ statt „Ja / Abbrechen“ (Jürgen). `ask(t,fn,nl)` hat einen optionalen dritten Parameter für den Nein-Text (rep am Ende von build.py); alle anderen Fragen bleiben „Ja / Abbrechen“.

## 1.95 – Werkstatt: Reparatur + Ersatzteile, Ersatzteile-Bericht
- Neu: `ersatz.js` (in build.py nach pkextra.js eingebunden), Styles `.et*` in jarvis.css.
- Offener Defekt: Knopf „Repariert“ (statt „Als erledigt markieren“) öffnet das Fenster „Reparatur“: Beschreibung, Ersatzteile (Menge + Einheit, Artikelname Pflicht, TPC-Nr. / Hersteller-Nr. optional), Fotos → „Speichern und erledigt“.
- Erledigter Defekt: Karte „Reparatur“ + Knopf „Reparatur ändern“ (bzw. „Reparatur / Ersatzteile eintragen“).
- Vorschläge beim Tippen aus allen bisher eingetragenen Teilen (mit beiden Nummern und „n× verwendet“).
- Daten im Defekt: `rep`, `et` [{n,u,nm,tnr,hnr}], `rfn` (Fotos `fotos/<id>r-<k>`), `repBy`, `repT`. Kein SQL nötig.
- Ersatzteile-Bericht (PDF): Knopf in der Defekte-Liste; Zeitraum nach Reparaturdatum (doneT): Dieser Monat / Letzter Monat / Dieses Jahr / Von–bis. Keine Preise.
- Recht: „Defekte – Bearbeiten“ (def_b) für Eintragen und Bericht.
- Defekte-Liste: offene oben (dringende zuerst), erledigte unten, jeweils neueste zuerst. Nach „Defekt melden“ öffnet sich der Reiter „Alle“.
- Test: tests/ersatz_t.js

## 1.96 – Kachel „Defekt melden“ öffnet die Defekte-Liste
- Hauptseite: Kachel „Defekt melden“ führt jetzt zur Defekte-Liste mit Reiter „Alle“ (Reihenfolge wie 1.95). Melden über den Reiter „Defekt melden“. Standard-Reiter der Liste ist „Alle“.
- Sprachbefehl „Defekt melden“ im Lager Assistent öffnet weiterhin direkt das Formular.
- Test: tests/defkachel_t.js

## 1.97 – Kachel heißt „Defekte“
- Hauptseite und Einstellungen (Reihenfolge der Kacheln): „Defekt melden“ → „Defekte“. Der Reiter in der Liste heißt weiterhin „Defekt melden“.

## 1.98 – Zu prüfen hervorheben, Geprüft mit Notiz, Übersicht „Geprüft“ (abg.js)
- Lager Übersicht: Feld „Aufträge zu prüfen“ ist orange mit Anzahl – nur wenn wirklich etwas zu prüfen ist. Sonst neutral „Nichts zu prüfen · Geprüfte Aufträge ansehen“ (nur mit Recht abg_p).
- „Geprüft“ öffnet abgCheckDlg: freiwillige Notiz, Knöpfe ABG_NOTES („Retoure per Mail an Projektleiter gesendet“, „Fehlmaterial mit Projektleiter geklärt“, „Alles vollständig“). Gespeichert in docs abpr: note. Anzeige im Abgleich bei „✓ Geprüft von …“.
- Ansicht „Zu prüfen“: Reiter „Zu prüfen (n)“ | „Geprüft“. Zu prüfen mit „wartet seit …“. Geprüft = alle geprüften Aufträge nach Monat, Suche (Veranstaltung, Auftrag, PL, Notiz, wer), Tipp öffnet Abgleich. „Zuletzt geprüft“ (nur diese Woche) entfällt.
- Test: tests/pruef_t.js

## 1.99 – Abweichungen oben + Artikel scannen beim Herrichten (Entwurf https://claude.ai/artifact/Q6cgjYw5BLqLqFREdoviEL, Jürgen: „Passt so“)
- Abweichung = zu wenig (`part`), zu viel (`pkOver`: h.q > Soll, vorher grüner ✓) oder Alternative (`pkDevRow`). Diese Zeilen stehen in der Herricht-Ansicht ganz oben in der orangen Gruppe „Abweichungen (n)“ (`.pkgdev`), mit oranger Kreis „!“ und Unterzeile Gruppe (+ Zusatz). Zählen im Fortschritt bei „mit Abweichung“ (auch zu viel). Kreis antippen bei zu viel öffnet Bearbeiten. Zeilen-HTML jetzt in `pkRowHtml`/`pkRowsHtml` (pack.js). Zusatz-Abschnitt ohne übrige Zeilen zeigt „Alle Positionen stehen oben …“ + Fußzeile.
- Info-Mail, PDF und Abgleich behandeln „zu viel“ unverändert (PDF: Mitgegeben max. Soll).
- `pkscan.js` (build.py nach pkextra.js): Knopf „Artikel scannen“ über der Liste (weg, wenn alle Zeilen abgeschlossen). `rScanCam` → `pkScanHit`: Nummer wie Retourschein (`rScanNr`, `artCode`), IDs werden NICHT gespeichert. Treffer → `pkScanHl` (blaue Zeile `.pkhl`), scrollen, `pkEdit(P,i,{msg})` mit grünem Hinweis (bzw. „Schon komplett hergerichtet“). Mehrere Treffer (Packschein + Zusatz) → Auswahl. Nicht in der Packliste → Fehler-Ton + Auswahl: Alternative für offene Position (gleiche Gruppe zuerst, `pkEdit(...,{alt:{t,a}})` belegt Artikel vor), „+ Zusätzlich mitgeben“ (`pkXDlg(P,null,{t,a,msg})`, nur wenn Haupt-Packliste offen), „Verwerfen“. Unbekannte Nummer: nur Zusätzlich/Verwerfen.
- Test `tests/pkscan_t.js` (SP). Hinweis: `ov_t.js` scheitert montags (kein vergangener Wochentag) – schon vor 1.99.

## 1.100 – „Zu viel“ überall als Abweichung (Jürgen: „Zu viel ist auch eine Abweichung! Jede Art von Abweichung soll angezeigt werden.“)
- Versionsnummer 1.99 → 1.100 (nach dem Punkt weiterzählen, nicht 2.0).
- `pkDevRow` zählt jetzt auch „aus dem Lager statt Fremdmiete“ → steht ebenfalls oben bei „Abweichungen“. Kreis antippen bei jeder Abweichung öffnet Bearbeiten.
- „Zu viel“ (`pkOver`) zählt als mitgegeben: Abgleich raus (abg.js, 3 Stellen), Assistent „Wo ist …“ (jvArtCnt), geänderter Packschein (pkchg), Zusatzmaterial-Verrechnung (pkextra). Info-Mail: Zeile „x von y – z mehr als im Packschein“. PDF: Mitgegeben = tatsächliche Menge, „!“, Hinweis und Zeile im Kasten „Abweichungen“; „!“ jetzt auch bei Ersatz. Meine Aufträge: Abweichungen beim Herrichten + Material-Liste zeigen zu viel.
- Einheiten ergänzt: „15 von 16 Stk da – fehlen 1 Stk“ (Herricht-Ansicht und Info-Mail).
- Test `tests/pkscan_t.js` prüft Mail, PDF und Abgleich mit zu viel.

## 1.101 – Herrichten ohne Netz (Fehler gemeldet von Jürgen: Tablet außerhalb des WLAN → „Speichern fehlgeschlagen“)
- `pkHSet` (alle Schreibstellen für `packh`: Abhaken, Mengen, Alternativen, Verschieben, Abschließen, Zusatzmaterial, geklärt, Notizen) schreibt zuerst in localStorage `tpc_packh_queue` ({<packliste-id>: {u, p:Patch, n, t}}, feldweise zusammengeführt) und zeigt es sofort an (`db.local` im DBX = put). Hochladen in `pkQFlush`: `update`, bei „Eintrag nicht gefunden“ `set({c,...p})` (statt vorher immer zuerst set). Netzfehler (`pkNetErr`) → bleibt in der Warteschlange, Toast „Kein Netz – wird im Gerät gemerkt …“ + Hinweis oben in der Packliste (`pkOffHint`). Anderer Fehler (Recht) → Eintrag verworfen, errBox, neu laden.
- Nachladen: online-Ereignis (+1,2 s), alle 20 s solange etwas wartet, 4 s nach dem Start. Danach Toast „Wieder Netz – alles vom Herrichten ist gespeichert“.
- `window.dbOverlay`/`dbOverlayIds` (shim.js, DBX `load`/`put`): wartende Änderungen bleiben sichtbar, auch wenn die Daten neu geladen werden.
- Nur Herrichten. Packliste hochladen/löschen, Materialliste, Defekte usw. brauchen weiter Netz (Retourschein hatte schon eigene Offline-Sicherung, autosave.js).
- Test `tests/offline_t.js` (fakesb: `window.__offline=true` → rpc „Failed to fetch“).

## 1.102 – Papierkorb + Datensicherung (Jürgen: „So wie von dir vorgeschlagen bitte“ = automatische Sicherung + Papierkorb + Knopf)
- **sicherung.sql** (Jürgen führt aus; nochmal Ausführen schadet nicht; can_read/can_write/can_delete NICHT verändert – letzte Version bleibt auftraege.sql):
  - Tabelle `papierkorb` (nr, col, doc_id, data, deleted_by, deleted_at). Trigger `papierkorb_fang` (BEFORE DELETE auf docs) kopiert JEDES Löschen hinein (außer `hord`), löscht Einträge > 30 Tage. Lesen nur Admin (Policy), schreiben nur Trigger/Funktionen.
  - `papierkorb_liste()` (Admin; ohne große Daten, `info` mit ev/ord/ps/name/nr/art/nm/txt/t/title/by/g), `papierkorb_zurueck(nr)` (Admin; stellt den Eintrag + im selben Zug (±10 min) Gelöschtes mit gleicher id bzw. Fotos `<id>-…`/`<id>r-…` wieder her; vorhandene Einträge werden NICHT überschrieben → `schon`).
  - Tabelle `sicherung` (k, wert, t): `schluessel` = sha256 des Sicherungs-Schlüssels (Schlüssel wird nur beim ersten Ausführen angezeigt), `zuletzt` = Anzahl + Zeit der letzten nächtlichen Sicherung. Funktionen `sicherung_docs(key, ab, n)` (seitenweise, max 500), `sicherung_profile(key)`, `sicherung_fertig(key, n)` – für anon mit Schlüssel; `sicherung_stand()` nur Admin.
  - Test `tests/pg/sql_sicherung_test.py`.
- **App** `sicher.js` (build.py nach pkscan.js; Hooks in build.py: `bkBlock()` am Ende von appView, `bkHint()` nach homeSort): nur `realOwner`. App-Verwaltung → „Datensicherung“ (Stand der nächtlichen Sicherung, rot ab 2 Tagen bzw. wenn jetzt < 80 % der gesicherten Anzahl; Knopf „Datensicherung herunterladen“ = alle docs + Profile als JSON, am Handy Teilen, sonst Download; localStorage `tpc_bk_last`) und „Papierkorb“ (Liste gruppiert: Fotos/Herricht-Stand hängen am Haupteintrag, Suche, Wiederherstellen). Hauptseite: einmal am Tag Toast, wenn nächtliche Sicherung ≥ 2 Tage alt oder manuelle ≥ 7 Tage. Test `tests/sicher_t.js`; `tests/fakesb.js` kann jetzt Papierkorb (Löschen → `T.papierkorb`, rpc papierkorb_liste/_zurueck, sicherung_stand mit `T.bk/bkT/bkN`).
- **Nächtliche Sicherung** `_quelle/sicherung/`: `sichern.mjs` (Node 20, holt alles über `sicherung_docs`, schreibt `daten/<col>.json`, `daten/fotos/<id>.json`, `daten/_profile.json`, `stand.json`; < 50 % der letzten Anzahl → trotzdem sichern, Exit 2 = Mail), `sicherung.yml` (GitHub Actions, täglich 01:17 UTC + „Run workflow“, Secret `SB_BACKUP_KEY`, anon-Key steht drin). Gehört ins **private** Repo `kph2pw5bfd-art/lager-sicherung` (Jürgen legt es an) als `sichern.mjs` + `.github/workflows/sicherung.yml`. `ANLEITUNG.md` = Schritte für Jürgen.
- Wiederherstellen aus der nächtlichen Sicherung: Stand aus lager-sicherung holen (git log/checkout des Tages), daraus SQL `insert … on conflict (col,id) do update` in Teilen erzeugen, Jürgen führt aus. (Noch kein fertiges Werkzeug.)
- Eingerichtet 2.11.: privates Repo heißt **kph2pw5bfd-art/lager-sicherung-** (Bindestrich am Ende). Erste Sicherung erfolgreich (328 Einträge). Von Hand starten: `gh api -X POST repos/kph2pw5bfd-art/lager-sicherung-/actions/workflows/404967831/dispatches -f ref=main` (GraphQL/„gh workflow run“ geht aus der Sitzung nicht).

## 1.103 – Artikelliste als Excel herunterladen (Jürgen: „Ja, und nimm die leere Vorlage raus“)
- `artxl.js` (build.py nach sicher.js). App-Verwaltung → Artikelliste: Knopf „Artikelliste als Excel herunterladen“ statt „Excel-Vorlage herunterladen“ (Datei `Artikelliste_Vorlage.xlsx` aus dem Repo entfernt). Export `artXlExport`: Blatt „Artikel“ (Spalten wie der frühere Vordruck + „Lager 55“, Reihenfolge wie `alBody`, ✔ für ID/Zubehör/A/B/C/Lager 55, Nummer leer bei Artikeln ohne Nummer, Kopfzeile fixiert, ✔-Auswahlliste E2:J3000), „Zubehör“, „Anleitung“.
- Import (Änderungen per rep in build.py): liest Spalte „Lager 55“ (fehlt sie → bisheriges Häkchen bleiben, `artXlL55`); Artikel ohne Nummer behalten ihren Schlüssel bei gleicher Gruppe + Name (`artXlKeep`); vor dem Speichern `artImpPreview`: x neu · y geändert · z fallen weg (mit Namen und was sich ändert, Zubehör), „Abbrechen“ / „Importieren“. Weggefallene Artikel landen im Papierkorb.
- Test `tests/artxl_t.js` (ExcelJS-Attrappe im Test, schreibt JSON statt xlsx – echtes ExcelJS kommt vom CDN, mit echter Datei noch nicht probiert).

## 1.104 – Begriffe in der Lager Übersicht (Jürgen)
- Reiter „Überfällig“ heißt „Dispo abgelaufen“, Reiter „Fehlt noch“ heißt „Fehlmaterial“ (jvTabs/jvTabList in shim.js, abgMissTab in abg.js, Hinweistext unten, Rückfrage „Mit Projektleiter geklärt“). Nur die Lager Übersicht – Packlisten-Gruppe „Überfällig“, Wochenbericht, Briefing, Assistenten-Fragen und „Meine Aufträge“ („Fehlt noch“) unverändert (Jürgen gefragt).

## 1.105 – „Dispo abgelaufen“ und „Fehlmaterial“ überall (Jürgen: „Ja bitte“) + Reiter-Layout
- Alle sichtbaren „Überfällig/überfällig“ → „Dispo abgelaufen“, Sätze umformuliert („Bei X ist die Dispo abgelaufen“, „Bei n Aufträgen …“, „mit abgelaufener Dispo“): Packlisten (Status-Etikett, Gruppe, Kachel), Lager-Übersicht-Kachel, Briefing frech/sachlich, Assistent (jvask/jvfrag inkl. Hilfe: „Wo ist die Dispo seit mehr als 3 Tagen abgelaufen?“, „Wo ist die Dispo am längsten abgelaufen?“), Wochenbericht, Meine Aufträge, Abgleich. „Fehlt noch“ → „Fehlmaterial“ (Meine Aufträge, Retoure-Mail, Nachfrage-Mail „Fehlmaterial laut Retourschein:“); in „Was kommt diese Woche zurück“ „noch nicht zurück“. Intern heißen Zustände weiter `over`.
- Erkennung im Assistenten: „überfällig“ UND „Dispo (ist) abgelaufen“, „abgelaufene Dispo“ usw. (jvfrag.js, Abschnitt Rücklauf & Dispo).
- Lager Übersicht: Reiter „Fehl-<br>material“ (Feld `lh` in jvTabs), Reiter oben ausgerichtet (`.jvtab{justify-content:flex-start}`) → Zahlen auf gleicher Höhe.
- Kleinigkeit: doppelter Punkt nach dem Datum in „Dispo-Ende Mi 28.10.“ entfernt.

## 1.106 – Retourschein-Excel: Differenz richtig (Fehler gemeldet von Jürgen)
- Spalte „Differenz“ = Retour − Ausgang (vorher Ausgang − Retour): 4 raus, 2 zurück → −2; zu viel → +1. Zahlenformat `+0;-0;0`, fett; bedingte Formatierung: < 0 rot (FFC0392B), > 0 orange (FFE67E22). Umsetzung per rep in build.py (basis.html bleibt unverändert, Funktion `retXl`).
- Abgleich-Excel (abg.js): Differenz bekommt ebenfalls `+0;-0;0` (Farben hatte es schon).
- Test `tests/retxl_t.js` (ExcelJS-Attrappe; mit echtem Excel noch nicht geöffnet).

## 1.107 – Push-Nachrichten aufs Handy (Entwurf https://claude.ai/artifact/J45vHSeumHWjGnqd9o4Q8f, Jürgen: „Ja das passt“)
- Arten: `pr` Endretoure abgeschlossen → „Zu prüfen“ (Standard Titel lagerleiter), `def` dringender Defekt (neu dringend oder auf dringend gestellt, nicht erledigt) → werkstatt, `pk` neue Packliste (nur echtes INSERT, Ersetzen/Upsert nicht) → lagerarbeiter – auch an den, der hochlädt (Jürgen: Tablet soll sie anzeigen). Sofort, keine Ruhezeiten.
- **push.sql** (Jürgen führt aus): `pg_net`, Tabelle `push_abos` (endpoint, user_id, sub, typen, geraet, t; jeder nur eigene Zeilen), `push_cfg` (Geheimnis Datenbank↔Funktion, VAPID-Schlüssel; nicht lesbar), Trigger `push_ausloesen` (AFTER INSERT/UPDATE auf docs) → `net.http_post` an `/functions/v1/push` mit anon-Key + Geheimnis; Fehler werden nur als Warnung geloggt (Speichern geht immer). Texte: „Zu prüfen: <ev>“ / „Endretoure von <Name> · Auftrag …“, „Dringender Defekt: <art>“ / „gemeldet von … · <ev> · „<desc>““, „Neue Packliste: <ev>“ / „Auftrag … · herrichten Fr. 06.11. · n Positionen“. Test `tests/pg/sql_push_test.py` (pg_net-Attrappe).
- **Edge Function** `_quelle/push/index.ts` (Jürgen legt sie im Dashboard „Via Editor“ an, Name `push`, JWT-Prüfung an lassen): `npm:web-push@3.6.7`, erzeugt VAPID beim ersten Aufruf in push_cfg. GET → {key}; POST {geheim,typ,…} → an Abos mit `typen[typ]===true` von aktiven Benutzern, deren Titel es erlaubt (`titel.push`, sonst Standard) oder Admin; 404/410 → Abo löschen. POST {test:true} mit Benutzer-Token → Test an eigene Geräte. Test `tests/pushfn_t.mjs` (Attrappen). **Mit echtem Supabase/Push-Dienst noch nicht getestet.**
- **sw.js** (Repo-Wurzel, neben index.html): nur push + notificationclick (öffnet `./?go=pr|def:<id>|pk:<id>` bzw. schickt `{go}` an die offene App). KEIN fetch-Handler/Cache.
- **App** `push.js` (build.py nach artxl.js): `pushStart` 1,5 s nach dem Login (sw.js anmelden, `?go=` auswerten, Nachrichten der offenen App), Einstellungen → „Benachrichtigungen“ (`pushBlock`/`pushBind` per rep in build.py): erlauben (Notification.requestPermission, subscribe mit Schlüssel aus GET), Schalter pro Art (nur erlaubte; Admin vorab aus, andere nach Titel), Test-Nachricht, ausschalten; iPhone im Browser → Hinweis Home-Bildschirm. Titel und ihre Rechte: „Benachrichtigungen aufs Handy“ (`pushTitleBlock`/`pushTitleBind`, in shim.js eingehängt) → `titel.push`. localStorage `tpc_push_ep`. Test `tests/push_t.js`; fakesb.js kann jetzt `update()` und Tabelle `push_abos`.
- Anleitung für Jürgen: `_quelle/push/ANLEITUNG.md`.

## Version 1.111 – manuell eingetragene Artikel umbenennen (Jürgen, 3.11.)
- Retourschein → „Manuell eingetragene Artikel“ → Artikel antippen → im Zahlenfeld Link „✎ Name / Nummer ändern“ (`rManEdBtn`) → Dialog `rManEdit` (Name Pflicht, Nummer optional). Nur solange der Schein bearbeitet wird (abgeschlossen = keine Zahlenfelder).
- Gespeichert als Feld `mn_<Schlüssel>` = {nr,name,by,t} am Retourschein (über `rSnap`, also auch offline gesichert; `rs.mn` hält es, bis der Stand aus der Datenbank es bestätigt). `rMnApply` setzt Name/Nummer nach dem Zusammenzählen in `rView` und `rRemote` – gilt damit auch über die Anteile `pa_<id>` der Kollegen, die noch den alten Namen tragen. Schlüssel (`M:…`) bleibt gleich.
- Neuer Name/Nummer gehört zu einem Artikel der Artikelliste → Frage „Ja, als „X“ zählen“ (Menge wird per `rAdd` verschoben, geht mit Anteilen) / „Nur umbenennen“. Gleich wie ein anderer manueller Artikel im Schein → zusammengelegt. `rManDlg` nimmt bei gleichem Namen/gleicher Nummer den vorhandenen manuellen Artikel (`rManFind`).
- „Fehlende Artikel“ (`rFehlMove`): alter Eintrag −1 Mal/−Menge (gelöscht, wenn nichts übrig), neuer +1/+Menge; beim Verschieben in die Artikelliste nur abziehen. Das Protokoll (rlog) behält bei alten Einträgen den alten Namen.
- Kein SQL nötig. Test `tests/mned_t.js` (SP-Umgebungsvariable).

## Version 1.112 – Fehler behoben: „Letzte Änderung“ beim bloßen Öffnen (Jürgen, 3.11.)
- Ursache: `rPersist` schreibt bei jedem Aufruf (auch ohne Änderung, z. B. `retEdit`, Verlassen der App) die lokale Sicherung `tpc_retour_backup`. Kam nichts Neues dazu, kehrte `rWrite` früh zurück, ohne diese Sicherung zu löschen → beim nächsten App-Start schrieb `rSyncLocal` sie mit `mod`/`modT` = jetzt hoch.
- Jetzt: `rSame(sn, gespeichert)` vergleicht den Anteil/Kopfdaten mit dem gespeicherten Stand – gleich → nicht schreiben, Sicherung löschen (in `rWrite` und `rSyncLocal`, dort auch kein „… wurde gespeichert“-Hinweis). `rBkDrop` löscht die Sicherung auch beim frühen Rücksprung. Echte Änderungen setzen `modT` wie bisher.
- Test `tests/modt_t.js` (Schein anlegen, Zeiten 1 Std. zurückdrehen, App neu öffnen + Schein öffnen → modT bleibt; echte Änderung → neu).
- Prüf-Test `tests/audit_t.js` (3.11.): geht alle Bildschirme durch (Hauptseite, Lager Übersicht, Wochenbericht, Zu prüfen, Zu viel zurück, Packlisten inkl. Abgleich, Meine Aufträge, Retourscheine ansehen/bearbeiten, Defekte, Infos, Materiallisten, Verwaltung), öffnet die App neu (`reopen` behält die Test-Daten) und meldet jede Datenbank-Änderung beim bloßen Ansehen. Ergebnis nach 1.112: nur `users/<id>.t` beim Start (Anmelde-Zeitstempel, gewollt) und Herzschlag `ed_…`; echte Änderungen werden nach dem Neu-Öffnen nicht nochmal geschrieben. Nach größeren Umbauten wieder laufen lassen.

## Version 1.113 – „In Arbeit“ nur, solange jemand den Schein offen hat (Jürgen, 3.11.)
- Bisher: gelbes „In Arbeit“ = `draft` (automatisch angelegt, noch nie „Retourschein speichern“) – blieb ewig stehen.
- Jetzt `rWorkTag(r)` (shim.js, rep am Ende von build.py): „In Arbeit · Jürgen H.“ (mehrere mit Komma, Tablet „Karl K. (Tablet)“), solange ein Herzschlag `ed_<id>` jünger als 90 s ist (`rWorkers`, wie `rWhoL`, aber inkl. eigenem Konto). Herzschlag kommt nur im Bearbeiten (`retedit`, sichtbar), alle 30 s; beim Verlassen wird er auf 0 gesetzt. Fällt ein Gerät weg (App zu, kein Netz), verschwindet die Markierung nach spätestens ~1,5–2 Min (Liste zeichnet sich alle 20 s neu).
- `draft` wird weiter gespeichert, aber nicht mehr angezeigt. Test `tests/inarb_t.js`.

## Version 1.114 – „Richtet her · Name“ beim Herrichten (Jürgen, 3.11.; gewählt: Wand, Alle Packlisten, in der Packliste; gilt, solange die Packliste offen ist)
- Herzschlag in eigenen docs `pked` (id = Packliste) {ed_<id>: Zeit, edn_<id>: Tablet-Name} – bewusst nicht in `packh` (dessen Vorhandensein/Felder zählen beim Herrichten). `pkHb` alle 4 s prüfen, alle 30 s schreiben, solange `view==="packopen"`, sichtbar und noch nicht alles abgeschlossen (inkl. Zusätze); beim Verlassen/Wechseln/pagehide 0. Ohne Netz kein Herzschlag (geht nicht in die Herricht-Warteschlange). Gültig 90 s (`pkWorkers`).
- Anzeige `pkWorkTag`: gelbes Schild „Richtet her · Max M.“ (Tablet „Karl K. (Tablet)“) in `pkRow` (Alle Packlisten), `pkCard`/`pkLine` (Wand schmal/breit) und „Nicht hergerichtet“; in der Packliste `pkWhoHint` „Max M. richtet gerade auch diese Packliste her.“ (ohne eigenes Konto). Übersicht/Alle Packlisten zeichnen sich alle 20 s neu (Ablauf). CSS `.pkwork` in build.py.
- Kein SQL (pked fällt unter die Standardregel). Test `tests/pkwork_t.js`; `audit_t.js` ignoriert neue Dokumente, die nur Herzschlag-Felder haben.
- Bekannt (schon vor 1.114): `offline_t`/`pkscan_t` melden nur „Version 1.110“ (fest im Test), `ov_t` hängt vom Datum ab.

## Version 1.115 – Info zum Herrichten (Jürgen, 4.11.; gewählt: beim Hochladen + später, großer Kasten oben, Schild „ℹ Info“ in den Listen, auch im PDF und an den Monteur)
- Feld „Info zum Herrichten (optional)“ in `pkConfirm` (neue Packliste) und `pkChgDlg` (Zusatz / geänderter Packschein / eigene); Text in `pkUpHi` (überlebt das Neuzeichnen des Dialogs), nach dem Speichern `pkHiUp(Ziel, Zusatz-Nr)`. Neu → eigene Packliste, Zusatz/Zusatz-Ersatz → Haupt-Packliste mit `z`, Ersetzen → Haupt-Packliste.
- Gespeichert in `packh` (bleibt beim Ersetzen): `hi_<key>` = {txt,by,t,z?,mod?,modT?}, gelöscht = null; über `pkHSet` (Warteschlange, auch ohne Netz). Mehrere Einträge möglich.
- Anzeige: `pkHiBox` als erstes Element in der Packliste (oranger Kasten, Text 19 px fett, Zeilenumbrüche, Name + Datum, „Zusatz <Nr>“-Abzeichen; dunkel eigene Farben, CSS in build.py). Mit Recht `pk_b`: „Ändern“ (Dialog `pkHiDlg` mit Löschen), „+ Weitere Info“, ohne Info „+ Info zum Herrichten eintragen“ (`pkHiAddLink`) – Klicks per document-Listener. Ohne pk_b nur lesen.
- `pkWorkTag` zeigt zusätzlich das Schild „ℹ Info“ (Wand schmal/breit, Nicht hergerichtet, Alle Packlisten).
- PDF (`pkDrPdf`): Kasten „Info zum Herrichten“ vor „Abweichungen“; Monteur-Text (`pkDrMail`): Block „Info:“ nach der Einleitung.
- Kein SQL. Test `tests/pkhi_t.js` (pdf-lib lokal, pdftotext prüft den Kasten).

## Version 1.116 – Defekt: „Fremdverschulden“ (Jürgen, 4.11.; gewählt: Häkchen + optional „Wer / wie?“, Anzeige Liste/Detail/Ersatzteile-Bericht, nachträglich änderbar)
- Felder am Defekt: `fv` (true/false), `fvw` (Wer / wie?), beim Nachtragen zusätzlich `fvBy`/`fvT`. Patches am Ende von build.py (Formulare „Defekt melden“ `dnfv`/`dnfvw` und „Bearbeiten“ `defv`/`defvw` unter „Dringend“; Feld erscheint erst nach dem Anhaken), Funktionen in ersatz.js (`defFvGet`, `defFvSet`, `defFvTag`, `defFvLine`, `defFvDlg`).
- Anzeige: rotes Schild „FREMDVERSCHULDEN“ in der Defekte-Liste und im Kopf des Defekts (auch erledigt), Kasten „Fremdverschulden: …“ im Defekt. Wer den Defekt gemeldet hat, ändert über „Bearbeiten“; alle anderen mit Recht Defekte-Bearbeiten (Werkstatt) über „+ Fremdverschulden eintragen“ / „Ändern“ (eigener Dialog, ändert nur fv/fvw).
- Ersatzteile-Bericht: Zeile „Fremdversch.  Ja – …“ (rot, fett) bei der Reparatur, Kachel „Reparaturen (davon n Fremdverschulden)“.
- Kein SQL. Test `tests/fv_t.js`.

## Version 1.117 – Knopf „Fertig“ beim Zählen (Jürgen, 4.11.: „kein Knopf zum Speichern, ich muss über die Pfeiltasten zurück“; gewählt: „Fertig“ neben „Schein ansehen“, springt zum Retourschein)
- Leiste unten (`rBar`): „Schein ansehen“ (jetzt ghost) + „Fertig“ (`#rfin`). Gebunden in retEdit neben `#rsum` (rep am Ende von build.py).
- Neue Funktion `rFinish(btn)` (autosave.js) – auch „Retourschein speichern“ in der Zusammenfassung ruft sie (der alte Handler wird in build.py herausgeschnitten). Ohne Änderung (`rSame`) wird nichts geschrieben (bei Entwurf nur `draft:false`) → „Letzte Änderung“ bleibt (vorher setzte „Retourschein speichern“ immer mod/modT). Danach Ansicht `retopen`. Leer → Hinweis „Bitte zuerst Artikel erfassen.“
- Test `tests/fertig_t.js` (360 + 390 px).

## Version 1.118 – Packscheine ohne Herrichten: „Von Baustelle“ und „Verlängerung“ (Jürgen, 4.11.; Entwurf https://claude.ai/artifact/3MeYzoAU44M8WS4vgNyAEE; gewählt: Quell-Baustelle freiwillig, einstellen nur mit pk_b, PL sieht es in „Meine Aufträge“)
- Felder am pack-Dokument: `art` = "bst" | "verl" | "" (normal), `von` = Quell-Auftrag (bst, freiwillig) bzw. verlängerter Auftrag (verl, Pflicht), `artBy`/`artT`. Kein SQL (pack-Schreibrecht = pk_b, Datenbank prüft das schon).
- Hochladen (`pkConfirm`, nur neue Aufträge – nicht beim Zusatz/geänderten Packschein): Block „Was ist das?“ (`pkArtInit` → `pkUpArt`). Vorschlag Verlängerung (`pkVerlSug`): gleiche Veranstaltung (Pflicht), beginnt −1…+2 Tage ums Dispo-Ende, ≥ 60 % gleiche Artikel – dann vorausgewählt mit blauem Hinweis. Quell-Vorschläge (`pkBstSug`): Dispo-Ende −2…+1 Tage um den Dispo-Beginn, gleiche Artikel; Suche über alle laufenden Aufträge; „Weiß ich nicht“.
- `pkNoH(p)`: kein Herricht-Tag (`pkHDay` 0), `pkState` eigene Zweige („Von Baustelle“ / „Verlängerung“ – Klassen `pkbst`/`pkverl`; bst kann „Dispo abgelaufen“ werden, verl nie – das zählt beim Original). Wand: `pkSlot` = Dispo-Beginn, gestrichelte Karte (`pkNoHCard`), nie „Nicht hergerichtet“, `pkOpenN`/`pkPastSum` zählen sie nicht. Packliste öffnen → `pkNoHView` (Kasten, Material nur zur Info, Vergleich mit dem Original, Art ändern, „Doch selbst herrichten“, Löschen). Kein „Richtet her“-Herzschlag. Wochenbericht-Herrichten ohne sie.
- Verlängerung: `pkRoot` (Kette über `von`), `pkArtFix` beim Laden: Original bekommt `de` = spätestes Dispo-Ende der Verlängerungen (`_de0` = ursprünglich, `_verl` = Kinder) – wirkt überall (Status, Lager Übersicht, Assistent, Abgleich). `pkRets` = Retourscheine aller Auftragsnummern von Original + Verlängerungen; `abgPackOf` → Original; `abgBal(verl)` leer, `abgPkCard(verl)` → Karte des Originals; `jvArtCnt` zählt die Verlängerung nicht (sonst doppelt). Mehr Material als im Original → `pkVerlExtra`: Frage, dann Zusatz am Original (`zus[].verl` = Verlängerungs-Packschein, Herricht-Tag per `pkZAskDay`). Weniger → nur Hinweis.
- Von Baustelle: zählt im eigenen Abgleich als draußen (laut Packschein); beim Quell-Auftrag zählt dieselbe Menge (ohne Fremdmiete) als zurück (`abgBal`, Feld `weit`), Hinweis „➜ Material geht direkt weiter an …“ (`pkArtHints`, auch „↻ Verlängert bis … (ursprünglich …)“).
- Meine Aufträge (au.js): Schritt Herrichten = „Kein Herrichten – kommt von einer Baustelle“ / „Verlängerung – kein Herrichten“; beim Original „Verlängert bis …“ und „Material geht weiter …“ in der Zeitleiste.
- „Art ändern“ (`pkArtDlg`, Link in jeder Packliste, nur pk_b); nachträglich auf Verlängerung → `pkVerlExtra` fragt ebenfalls nach dem Mehr.
- Offen: Push „Neue Packliste“ (Datenbank-Trigger) kommt auch bei diesen Packscheinen.
- Test `tests/pkart_t.js`.

## Version 1.119 – Fehlmaterial bis zum Austragen (Jürgen, 4.11.; Entwurf https://claude.ai/artifact/1uD7zopKBVgFtRFccSLWo3; gewählt: austragen nur Sonja + Jürgen, PL darf „verrechnet“ setzen, rot ab 7 Tagen, „Mit PL geklärt“ bleibt)
- Neue Datei `fm.js` (von build.py nach abg.js angehängt), docs `fmx` {pk,k,code,name,u,q,was,bis?,ziel?,zielEv?,txt,by,t,aus,pl?}. was: zur (kommt noch zurück, bleibt offen) / bau (andere Baustelle) / verr (dem Kunden verrechnet) / weg (verloren/gestohlen/kaputt) / nicht (Zählfehler). Kein SQL.
- Offene Menge pro Auftrag × Artikel = (soll − zurück) − Summe der Einträge außer „zur“ (`fmOpenQ`). `abgMissing` (Reiter Fehlmaterial, Wochenbericht „Noch offen insgesamt“) zählt nur noch die offene Menge; `abgBal` selbst bleibt unverändert (Zahlen „Fehlt“, Mails, Excel = physisch fehlend).
- Auftragskonto (`pkAbgView`): unter jedem fehlenden Artikel `fmArtLine` (Einträge mit Chip Offen/Noch auszutragen/Ausgetragen/Erledigt, „Rückgängig“, mit fm_a „In epirent ausgetragen ✓“) + Knopf „Was ist mit … ?“ (`fmDlg`, Lager = abgOk; Teilmenge mit −/+; bei verr/weg mit fm_a Häkchen „Schon in epirent ausgetragen“). Tag beim Artikel: „fehlt n“ (offen) / „auszutragen“ / „geklärt ✓“. Kopf: Chips (`fmHead`).
- Recht `fm_a` (RK, Zeile „Abgleich“ im Rechte-Raster „Fehlmaterial austragen“; Admin immer) → oranger Streifen in der Lager Übersicht (`fmStrip`, vor „Zu prüfen“), Ansicht `fmaus` (Offen/Ausgetragen, nach Auftrag, „Ausgetragen ✓“ → aus {by,t}, „Zurücknehmen“, Excel `fmXl`), Kachel-Zähler (`jvHot`), Briefing-Satz. Rot ab 7 Tagen (`fmOld`).
- Projektleiter (au.js `auAnsDlg`): neue Antwort „Dem Kunden verrechnet“ → zusätzlich fmx was=verr (pl:true, offene Menge) → landet bei „Noch auszutragen“.
- Wochenbericht: Liste „Fehlmaterial noch in epirent auszutragen“ in Block 1 (Bildschirm/Druck und Handy-PDF), Zeilen aus `fmWbRows`.
- „Mit Projektleiter geklärt“ bleibt (Auftrag fällt aus „Fehlmaterial“), die Liste „Noch auszutragen“ gilt unabhängig davon.
- Test `tests/fm_t.js`.

## Version 1.120 – Retourschein-Excel ohne Uhrzeiten (Jürgen, 5.11.)
- In `retXl` stehen bei „Erstellt“ und „Letzte Änderung“ nur noch Name + Datum (`fmt(..).slice(0,10)`), rep am Ende von build.py. Test-Zeile in `tests/retxl_t.js`.

## Version 1.121 – Gitterbox-Etiketten mit QR + Druckstation; PDF drucken am PC (Jürgen, 5.11.)
- Neue Datei `etik.js` (in build.py nach fm.js, Logo `etik-logo.png` als `__ETLOGO__` eingesetzt). Eigener QR-Encoder (Byte-Modus, ECC M, Version 1–6), Inhalt `TPC:<Auftragsnummer>`.
- Zwei Etiketten 100×100 mm wie in GoLabel: „Projektlabel“ und „Projektlabel mit Inhalt“ (Gewicht bleibt leer, kg wird händisch geschrieben). Keine Boxanzahl.
- Packliste → „Gitterbox-Etikett drucken“ (`#pketik`): Art, Anzahl, Inhalt (Chips aus der Packliste). „An die Druckstation“ legt einen Auftrag in docs `druck` an, „Hier drucken“ druckt direkt.
- Druckstation (Einstellungen → Etiketten-Druckstation, View `druckst`): Laptop im Lager mit Godex G530 (USB), Chrome mit `--kiosk-printing`. Häkchen „Dieses Gerät ist die Druckstation“ (localStorage `tpc_druckst`), Herzschlag in docs `druckst/main` alle 20 s, Aufträge neu → druckt → ok/fehler. Anleitung: `druck/ANLEITUNG.md`.
- Retourscheine: QR-Knopf `#rqr` scannt Etikett → öffnet den Retourschein zur Auftragsnummer; alter Homepage-QR → Hinweis.
- `wbMobile` in wb.js: installierte App am PC galt als Handy → Teilen-Fenster statt Drucken. Jetzt nur iPhone/iPad/Android.
- Test: `tests/etik_t.js`.

## Version 1.122 – Defekte schneller melden (Jürgen, 5.11.; Entwurf https://claude.ai/artifact/CfJLc8YRezZnoUsn9DmLYR; gewählt: Veranstaltung nach oben, EINE Meldung mit Stückzahl, „davon defekt“ darf jeder, der zählen darf, auf 0 → löschen mit Rückfrage)
- Anlass: 6 nicht gemeldete defekte Artikel von einer Veranstaltung – 6× Etikett fotografieren, kein Vorschlag beim Artikel, Nummer unbekannt.
- Neue Datei `defx.js` (von build.py nach ersatz.js angehängt, CSS darin). Patches am Ende von build.py (Abschnitt 1.122). Kein SQL.
- Formular „Defekt melden“ / „Bearbeiten“ (`dxForm(p,d)`, p = dn/de): Karte VERANSTALTUNG vor ARTIKEL; Knopf „QR scannen“ (rScanCam → `dxQrHit`, `gbParse` aus etik.js; alter Homepage-QR → Hinweis); Packlisten-Knöpfe (`dxPackFor` über abgPackOf bzw. Veranstaltungsname, `dxPackArts`: Packschein + Zusätze, ohne Fremdmiete, Artikellisten-Reihenfolge, „· n gemeldet“ = offene Meldungen gleicher Auftrag/Artikel); Vorschläge beim Tippen (`dxSuggest`: alle Wörter müssen in Name+Nummer vorkommen, Packliste zuerst, max. 10), Antippen füllt Name + Nummer; Feld „Stückzahl“ (`#dnn`/`#den`, `dxQty`). Etikett-Foto setzt Werte ohne Ereignis → kleiner Intervall prüft, solange das Formular offen ist.
- Nach dem Absenden `dxDone`: grüner Kasten, „+ Nächster Defekt von dieser Veranstaltung“ (dxKeep → Kasten mit „Ändern“), „Fertig“ → Defekte-Liste Reiter Alle, Liste „heute gemeldet“. Ein verstecktes `#dnart` hält draw() vom Neuzeichnen ab.
- Defekt-Feld `n` (Stückzahl, fehlt = 1, `dxQ`). Anzeige „2 × …“ in Liste und Detail, „Stückzahl“ im Detail; wbDefNeed zählt Stück.
- Retourschein: im Zahlenfeld (`rPad`) rote Zeile „davon defekt − n +“ (`dxPadRow`/`dxPadBind`). Pro Schein + Artikel eine Meldung (`ret`=Schein-ID, `rnr`=Artikel-Schlüssel), + öffnet beim ersten Mal das Fenster (Beschreibung, Dringend, Fremdverschulden, Fotos; „Defekt melden“ / „Später beschreiben“ / „Abbrechen“), danach n+1; − bis 1, dann Rückfrage „löschen?“. Löschen mit Recht Defekte-Löschen echt, sonst `del:true` (+delBy/delT) – Defekte mit del werden beim Laden ausgefiltert. Ändern fremder Meldungen nur mit def_b (Datenbank-Regel).
- Kacheln beim Zählen: Schild „n defekt“ (`dxRetTiles`), Retourschein ansehen: roter Streifen „n Stk defekt gemeldet“ mit „Ansehen ›“ (`dxRetOpen`), Mail-Text „Defekt zurückgekommen: …“ (`dxRetMail`), Excel-Spalte „davon defekt“ nur wenn es Meldungen gibt. Im Defekt: „Gemeldet beim Zählen – Retourschein öffnen“.
- Test `tests/defx_t.js`; `tests/ersatz_t.js` angepasst (nach Melden erst „Fertig“). Mit echtem Handy/QR noch nicht ausprobiert.

## Version 1.123 – Veranstaltung / Auftragsnummer vorschlagen (Jürgen, 5.11.: „Wenn ich kein Etikett habe auf der Box“; gewählt: laufende Aufträge zuerst, auch im Retourschein)
- In `defx.js` (Abschnitt 1.123): `dxEvSug(fe,fo,cb)` macht aus zwei Feldern (Veranstaltung, Auftragsnummer) Suchfelder mit Liste darunter (ersetzt die Browser-datalist). Tippen ab 2 Zeichen; Veranstaltung: alle Wörter im Namen/Nummer, Auftragsnummer: Ziffern-Teilfolge. Antippen füllt BEIDE Felder und löst input/change aus (Packlisten-Knöpfe, rHi im Retourschein).
- Quellen `dxOrders()`: Packlisten (ohne Zusatz-Einträge, Status `pkState`, Dispo, PL), Retourscheine, Defekte; Schlüssel = Auftragsnummer (nur Ziffern), sonst Veranstaltungsname. „Laufende Aufträge“ = Packliste nicht erledigt bzw. (ohne Packliste) offener Retourschein, sortiert nach Dispo-Ende; darunter „Erledigt / älter“ nach Datum, zusammen max. 8–11 Zeilen. Zeile: Veranstaltung, Status-Schild, Auftragsnummer · Dispo TT.MM.–TT.MM. · PL.
- Eingebaut in „Defekt melden“/„Bearbeiten“ (dxForm) und beim neuen/zu bearbeitenden Retourschein (Kopf, `#rev`/`#rord`, Patch in build.py).
- Test `tests/evsug_t.js`.

## Version 1.124 – Defekte-Liste: Suche, Scan, Erledigte eingeklappt (Jürgen, 5.11.: Norbert muss lange scrollen; gewählt: Scan ja, Erledigte einklappen)
- In `defx.js` (Abschnitt 1.124), Patches in build.py auf defView: Suchfeld `#dxdq` + Scan-Knopf `#dxdsc` unter den Reitern. Suche (`dxDQ`, `dxDefMatch`) über Artikel, Nummer, Veranstaltung, Auftrag, Beschreibung, Fremdverschulden, Reparatur, Rückmeldung, gemeldet von; alle Wörter müssen vorkommen. Reine Nummer passt auch über den Artikelnamen (Defekte ohne Nummer). Suchtext bleibt beim Neuzeichnen, Fokus/Cursor werden wiederhergestellt.
- Scan (`dxDefScanHit`): Nummer (ID wird abgeschnitten) als Suche; genau ein offener Defekt → öffnet ihn, sonst gefilterte Liste + Hinweis.
- Reiter „Alle“ (`dxDefRows`): offene oben, Erledigte nur über „Erledigte anzeigen (n)“ (`dxDoneOpen`); bei aktiver Suche werden Erledigte immer gezeigt (Überschrift „Erledigt (n)“). Zeile „n Treffer · Suche löschen“.
- Test `tests/defsuch_t.js`; `ersatz_t.js` und `defkachel_t.js` an das Einklappen angepasst.

## Version 1.125 – Werkstatt Übersicht (Jürgen, 5.11.; Entwurf https://claude.ai/artifact/9fRKHYxduFBgmCML6zbGA9; gewählt: Kachel „Lager Übersicht“ heißt nur für die Werkstatt „Werkstatt Übersicht“, KEIN Stand In Arbeit/Wartet auf Teil, KEIN Reiter „Gebraucht“ (App kennt den Lagerstand nicht), Teil-Reparatur: Rest bleibt offen)
- Neue Datei `ws.js` (nach defx.js angehängt). Werkstatt = Titelname enthält „Werkstatt“ (`wsIs`, über hoTit/hoMyTitle). Braucht wie bisher das Recht „Lager Übersicht“ (jv_s). Admin: Link „Werkstatt Übersicht ansehen ›“ unten in der Lager Übersicht (`wsForce`, „‹ Zurück zur Lager Übersicht“).
- draw: `view==="jarvis"` → `wsIs()?wsView():jarvisView()`; Kachel-Name/-Text/-Zähler (`wsHot` = offene dringende Meldungen); `HO_NAME.jarvis` als Getter (Einstellungen/Titel-Reihenfolge zeigen den passenden Namen). Container-ID `wsv` (nicht `jv`, sonst greift das Teil-Neuzeichnen von jarvisView).
- Ansicht: Kopf wie Lager Assistent (Uhr/Datum über jvClock, Begrüßung), Knöpfe „Repariert melden“ (Scan → `wsScanHit`: offene Meldungen zum Artikel über dxDefMatch; eine → Defekt + Reparatur-Fenster, mehrere → Auswahl, keine → Hinweis) und „Defekt erfassen“. Reiter Dringend · Neu (seit letztem Besuch: localStorage `tpc_ws_seen`, geschrieben erst auf der Hauptseite oder wenn die App in den Hintergrund geht – Defekt öffnen und zurück zählt nicht als neuer Besuch; ohne Wert 24 Std.) · Alle offen. Karte „Diese Woche“ (repariert/neu in Stück ab Montag), „Zuletzt repariert“ (4), Ersatzteile-Bericht (def_b), Alle Defekte.
- Teil-Reparatur: „Repariert“ (#dd) ruft `wsRepair(d)` – bei Stückzahl > 1 Fenster „Wie viele sind repariert? k von n“, dann `etDlg(d,true,k)`. Erst beim Speichern der Reparatur legt `wsSplit` den Rest als neue offene Meldung an (alle Felder außer Reparatur/Erledigt, n = Rest, `teilVon`, Meldungs-Fotos kopiert) und das Original bekommt n = k und wird erledigt. Abbrechen ändert nichts.
- Nebenbei: Uhrzeit im Lager Assistenten im Dunkelmodus jetzt hellblau (war Dunkelblau auf Dunkel).
- Test `tests/ws_t.js`.

## Version 1.126 – Meine Aufträge: „Hergerichtet“ sobald alle Positionen fertig sind (Jürgen, 5.11.)
- Gemeldet: Bei einer Nachlieferung stand „wird hergerichtet: 4 von 4 Positionen“, weil der Zusatz nicht über „Zusatz abschließen“ beendet wurde; Datum und Name fehlten.
- `auHerrAll(p,zps)` in au.js: alle Positionen (ohne Lager 55) abgehakt → Zeitleiste zeigt „hergerichtet TT.MM. von <alle, die hergerichtet haben>“ (Datum = letzte Position, Namen wie gespeichert inkl. „(Tablet)“). Gilt für Zusätze und die Packliste selbst; Abweichungen darunter wie beim Abschluss. Das Schild „Nachlieferung …“ in der Liste verschwindet dann ebenfalls.
- Test `tests/auzus_t.js`.

## Version 1.127 – Wortlaut Schild in „Meine Aufträge“ (Jürgen, 5.11.)
- „Herrichten: 1 Abweichung“ → „1 Abweichung zum Packschein“ / „n Abweichungen zum Packschein“ (au.js, Kartenschilder).

## Version 1.128 – „Material“ in Meine Aufträge als Übersicht für Projektleiter (Jürgen, 5.11.; Entwurf https://claude.ai/artifact/8LeMr5yo3ZJW4Rh8PP97NL; gewählt: Spalten SOLL · RAUS · REIN, nach der ersten Retoure RAUS · REIN · DIFF; Gruppen; Filter inkl. „Schon zurück“; kein PDF)
- Neue Datei `aumat.js` (nach ws.js angehängt); au.js ruft `auMat(p,B,I)` statt der alten Liste.
- `amRows`: pro Artikel (abgKey) zusammengefasst – Packschein + Zusätze („inkl. … aus Zusatz …“), Ersatz als eigene Zeile („Ersatz für …“), zusätzlich Mitgegebenes (pkX), Abweichungstexte aus `auDevLines` (dem Artikel über „Name: “ zugeordnet), Fremdmiete, Lager 55 (eigene graue Gruppe am Ende, „kam über uns statt Lager 55 zurück“), letzte PL-Antwort (auAns). Zahlen aus `abgBal`: RAUS = .soll, REIN = .back, DIFF = REIN − RAUS (negativ = fehlt; zu viel nur über Fremdmiete/Lager 55 hinaus), SOLL = Summe laut Packschein(en). Gruppen nach `pkGrp`, Reihenfolge Artikelliste, „Nicht in der Artikelliste“ vor Lager 55.
- Oben 4 Zahlen: vor Retoure Soll · raus · Abweichungen · Fremdmiete, danach raus · rein · noch draußen/Fehlmaterial · zu viel. Filter (nur mit Inhalt): Alle · Abweichungen · Fremdmiete · Lager 55 · (nach Retoure) Noch draußen bzw. Fehlmaterial (Endretoure oder Dispo abgelaufen) · Schon zurück. Suche. Auf/zu-Zustand pro Auftrag gemerkt (Sitzung).
- Test `tests/amat_t.js`; `au_t.js` angepasst.

## Version 1.129 – Meine Aufträge: Abweichungen kurz, Soll ohne Lager 55/Fremdmiete, feste Reihenfolge (Jürgen, 5.11.)
- Zeitleiste „Hergerichtet“ / Nachlieferung: statt „Name: 8 von 9 Stk – fehlen 1 Stk“ + „Name: stattdessen …“ jetzt „Abweichungen:“ und pro Artikel saldiert „Zähler-VT … −1 Stk“, „Zähler VT 63A +1 Stk“ (`auDevNet` in au.js; zusätzlich Mitgegebenes „+2 Stk (zusätzlich mitgegeben – Grund)“, „aus dem Lager statt Fremdmiete“ als Text). `auDevLines` bleibt für die Material-Tabelle.
- Material: SOLL = vom Lager laut Packschein (Packschein − Fremdmiete − Lager 55, Feld `sl`); vorher zählte Soll Lager 55 mit (Jürgen: 582 Soll / 572 raus, obwohl nichts fehlte). Fremdmiete-Zeile: „laut Packschein 20 Stk, davon 6 Stk Fremdmiete …“.
- Reihenfolge: rkat kommt ungeordnet aus der Datenbank (Snapshot), darum wechselte die Reihenfolge. Jetzt `pkRanks()` (wie beim Herrichten), sonst erste Packschein-Position – in aumat.js (`amRows`) und defx.js (Packlisten-Knöpfe, Vorschläge).
- Tests: `amat_t.js` erweitert, `au_t.js` angepasst.

## Version 1.130 – Material: Zusätze unten zusätzlich einzeln (Jürgen, 5.11.; gewählt: „Zusätzlich unten“ – oben bleibt alles zusammengerechnet)
- `amZus(p)` in aumat.js: pro Zusatz ein Block „Zusatz <Nr>“ mit Stand (hergerichtet TT.MM. von … / wird hergerichtet x von y / herrichten <Tag>), Spalten Soll · Raus pro Position (Ersatz „stattdessen …“, Fremdmiete, Lager 55). Nur bei Filter „Alle“, Suche wirkt mit. Kein Rein/Diff (Retoure kommt gemeinsam).

## Version 1.131 – Abweichungen: Zahl vor dem Artikel (Jürgen, 5.11.)
- `auDevNet`: „−1 Stk Zähler-VT Wiener Netze 125A“ / „+1 Stk Zähler VT 63A“ statt Name vorne.

## Version 1.132 – Gitterbox-Etikett beim Drucken drehen (Jürgen, 6.11., Einrichtung Druckstation: Etikett muss um 90° im Uhrzeigersinn gedreht werden)
- etik.js: `gbRot()` = localStorage `tpc_et_rot` (0/90/180/270), **Standard 90** (im Uhrzeigersinn). `gbDoc` legt jede Seite in `.pp` (Seitenkasten 100 × 100 mm, Seitenumbruch) und dreht `.pg` per `transform:rotate()`. Auswahl „Etikett drehen beim Drucken (dieses Gerät)“ in der Ansicht Druckstation. Vorschau im Dialog bleibt ungedreht.
- Schneiden: Einstellung im Godex-Treiber („Aktion nach dem Druck: Schneiden“, „am Ende des Auftrags“) – jeder Druckauftrag (alle Kopien) ist EIN Windows-Druckauftrag.

## Version 1.133 – Druckstation: hängende Aufträge (Jürgen, 6.11.: Auftrag vom Handy blieb auf „druckt …“, nichts in der Windows-Warteschlange)
- Ursache wahrscheinlich: Chrome lief nicht mit `--kiosk-printing` (Chrome war schon offen) → Druckfenster wartet am Laptop, `w.print()` blockiert.
- `gbStuck()` (vor jedem gbRun): Aufträge mit st „druckt“, deren Start (`dt`, neu) > 2 Min. her ist, gehen zurück auf „neu“. In der Liste „Nochmal“ auch bei „druckt …“ ab 1 Min.

## Version 1.134 – Druckstation minimiert (Jürgen, 6.11.: minimiert druckt Chrome nicht)
- etik.js: `gbRun` druckt nicht, solange `document.visibilityState==="hidden"` (Auftrag bleibt „wartet“, kein falsches „gedruckt“). `visibilitychange` → Herzschlag + sofort drucken, wenn wieder sichtbar. Herzschlag enthält `hid`; Tablet/Handy zeigen dann „Druckstation ist minimiert · am Laptop das Fenster wieder öffnen“. Hinweis „Fenster nicht minimieren“ in der Druckstation-Ansicht.
- Empfehlung für die Verknüpfung: zusätzlich `--disable-backgrounding-occluded-windows` (verdeckt/gesperrt zählt nicht als unsichtbar) und `--start-fullscreen` (Vollbild, F11 zum Verlassen).

## Version 1.135 – Wand: Zusatz am selben Herricht-Tag als eine Karte (Jürgen, 6.11.: „Warum habe ich jetzt 2 Packscheine vom selben Auftrag?“)
- pack.js `pkOvData`: Zusatz-Pseudo-Eintrag wird mit der Packliste zusammengelegt, wenn gleicher Auftrag, gleicher Herricht-Tag (pkHDay, nicht nur gleiches Fach) und beide gleich fertig/offen. Fortschritt addiert (0/6), Schild „+ Zusatz <Nr>“ (`o.zm`). Anderer Tag → wie bisher eigene Karte. Nur die Wand; Briefing/Assistent/Wochenbericht unverändert.
- Test `tests/zmerge_t.js`.

## Version 1.136 – Projektleiter Übersicht + Fragen für Projektleiter (Jürgen, 6.11.; Entwurf 2 https://claude.ai/artifact/PcSVpxgpZZaZLDP1xFSGY8; gewählt: Block „Zu erledigen“, Inhalt Fehlmaterial-Fragen · Dispo abgelaufen · Fremdverschulden · Abweichungen beim Herrichten, Kachel „Projektleiter Übersicht“, Push später; Nachtrag: PL sollen fragen können, wo welches Material ist)
- Neue Datei `pl.js` (nach aumat.js). `plIs()` = Titelname enthält „Projektleiter“ (oder Admin-Vorschau `plForce` über Link „Projektleiter Übersicht ansehen ›“ in der Lager Übersicht, mit Auswahl „Ansicht als <PL-Name>“ → `plAs`). draw: `wsIs()?wsView():plIs()?plView():jarvisView()`; Kachel-Name/Zähler `plHot()` (= Anzahl „Zu erledigen“); `HO_NAME.jarvis` Getter jetzt configurable (ws.js) und in pl.js erweitert.
- Nur eigene Aufträge (`plMine` = auIsMine bzw. plAs). „Zu erledigen“ (`plTodo`): Fehlmaterial nach Endretoure ohne PL-Antwort („Lager wartet auf Antwort“), Dispo abgelaufen mit Material draußen ohne Antwort (beide Knopf „Antworten“ → auAnsDlg bei 1 Artikel, sonst Auftrag), Defekte mit Fremdverschulden auf eigenen Aufträgen (Auftragsnummer/Veranstaltung; nur sichtbar, wenn der PL Defekte lesen darf – Recht „Defekte – Sehen“), Abweichungen beim Herrichten (auDevNet, Packliste und Zusätze). „Gesehen“ speichert docs `plseen` {k,by,t} (Schlüssel dev_<pk>_<zusatz>_<hash der Abweichungen> bzw. fv_<defekt>) – neue Abweichungen erscheinen wieder. Nichts offen → grün „Nichts zu erledigen“.
- Darunter: Knöpfe Meine Aufträge / Nachricht ans Lager, „Frag mich“ (jvAskHtml/jvAskBind, Vorlesen an/aus, „Was kann ich fragen?“), Heute, Diese Woche / Nächste Woche (Herrichten · Zusatz · Raus · Zurück; Wochenende beim Freitag), Draußen (Stk draußen; Dispo abgelaufen / Endretoure mit Fehlmaterial rot, zuerst), Neu seit letztem Besuch (hergerichtet + Abweichungen, Zusatz hergerichtet, Retouren; localStorage `tpc_pl_seen`, geschrieben auf der Hauptseite/im Hintergrund).
- Fragen: in jvfrag.js/jvask.js `can("pk_s")` → `jvPkOk()` = pk_s ODER (plIs() und au_s) – Projektleiter können ohne Packlisten-Recht nach Material/Aufträgen fragen (Datenbank erlaubt pack lesen mit „Aufträge“). Antwortzeile mit Packliste öffnet ohne pk_s den Auftrag in Meine Aufträge.
- Test `tests/pl_t.js`.

## Version 1.137 – Projektleiter Übersicht: eine Zeile pro Auftrag und Tag (Jürgen, 6.11.: „ein wenig zu viel Info“)
- `plEvents`: Ereignisse pro Auftrag zusammengefasst – Herrichten + Raus am selben Tag → nur „Raus“ (✓ = hergerichtet, sonst bei Heute „noch nicht hergerichtet“ bzw. „x/y hergerichtet“), Zusatz am selben Tag steckt im Herrichten/Raus. In der Woche Zusatztext nur bei „Zurück · Fehlmaterial“.

## Version 1.138 – Projektleiter Übersicht: nur „Herrichten“ / „Hergerichtet“ (Jürgen, 6.11.)
- `plEvents`: pro Auftrag und Tag ein Eintrag „Herrichten“ (noch nicht fertig, blau) bzw. „Hergerichtet“ (fertig, grün, Pille `.plpill.d`) – kein „Raus“ mehr. „Zurück“ bleibt als eigener Eintrag.

## Version 1.139 – Projektleiter Übersicht: „Kommt zurück“ / „Zurückgekommen“ statt „Zurück“ (Jürgen, 6.11.)

## Version 1.140 – Projektleiter Übersicht: Kopf wie im Lager Assistenten (Jürgen, 6.11.: „das gleiche wie am Bild, immer ganz oben“)
- Ganz oben `jvhead` (Symbol, Uhr/Datum über jvClock, Knopf „Briefing“, Begrüßung, Frag-Feld mit Mikrofon, Stimme · Vorlesen · Was kann ich fragen?) statt eigener Kopfzeile und eigener „Frag mich“-Karte.
- Briefing für Projektleiter `plBriefLines()`/`plSpeak()`: Begrüßung, Zu erledigen (bis 5, als Sätze), heute herzurichten/hergerichtet, kommt zurück, Anzahl draußen.

## Version 1.141 – Gitterbox-Etikett: Wörter nicht mehr trennen (Jürgen, 9.11.: „Weihnachtsde / ko 2026-2027“)
- etik.js: `.pj`/`.inh` mit `overflow-wrap:normal;word-break:normal;hyphens:manual` (vorher break-word) – ein zu langes Wort ragt rechts hinaus, das fit-Skript verkleinert die Schrift, bis es passt (prüft scrollWidth). Nur wenn ein Wort selbst bei kleinster Schrift nicht passt, wird ausnahmsweise getrennt (`overflowWrap="anywhere"`).

## Version 1.142 – Druckstation & alle Geräte: Herricht-Fortschritt live (Jürgen, 9.11.: „muss immer aktualisieren“)
- shim.js: Realtime-Liste `LIVE` um pack, packh, pked, druck, druckst, plaw, plseen, fmx, abzu, abpr, abno, wbnote, jverin, hord erweitert (vorher kamen Änderungen daran nur beim Wechsel in den Vordergrund an – der Druckstation-Laptop wechselt nie)
- Kanal bricht ab (CHANNEL_ERROR/TIMED_OUT/CLOSED) → nach 5 s automatisch neu verbinden
- Sicherheitsnetz: alle 5 Min. `reload()`, solange die App sichtbar ist

## Projektleiter ändern (ab 1.143)
- In der Packliste beim Namen „Ändern“ (Herricht-Ansicht) bzw. „Projektleiter ändern“ (Von Baustelle/Verlängerung), Recht pk_b, nicht bei Zusatz-Ansicht. `pkPlDlg` in pack.js: Vorschläge = Benutzer mit Titel „Projektleiter“ (nur für wen `rolle` lesbar ist) + alle Namen aus Packlisten, freies Tippen möglich.
- `pack.pl` = aktueller Name, `pack.plo` = Name laut Packschein (string nur solange von Hand geändert, sonst null/fehlt). `pkReplace`: bei plo bleibt pl, plo wird aktualisiert; Hinweis im Dialog. Keine Nachricht, kein Verlauf (Jürgen, 9.11.). Test `tests/plch_t.js`.

## QR mit Veranstaltung (ab 1.144)
- Gitterbox-Etikett: QR = `TPC:<Auftragsnummer> | <Veranstaltung>` (`gbQr`, Veranstaltung auf 60 Byte gekürzt, UTF-8). `gbParse` liefert {ord, ev}, alte Etiketten nur mit Nummer gehen weiter. Beim Scannen hat die Packliste Vorrang (voller Name), der QR-Text ist Rückfall: Defekt melden (`dxQrHit`) und neuer Retourschein (`rOpenByNr(on,qev)`). Test `tests/etqr_t.js` (liest den QR bei 203 dpi mit OpenCV).

## Suche in „Alle Packlisten“ (ab 1.149)
- Feld `#pkq` über `#pklist` (`pkListHtml`, `pkHay` in pack.js): Veranstaltung, Auftrag, Packschein inkl. Zusatz, Projektleiter; Wörter beliebig, sucht immer in allen Packlisten unabhängig vom Filter. Bei Live-Update mit Cursor im Feld wird nur die Liste neu gezeichnet. Test `tests/pkq_t.js`.

## Alle Packlisten kurz (ab 1.150)
- Filter nur noch Offen (intern `aktuell`) / Erledigt, „Alle“ entfällt. Karte `pkRow`: Veranstaltung, Auftrag · PL, Dispo kurz, rechts nur Stand (`pkRowStand`: Hergerichtet, x/y, Art bei Von Baustelle/Verlängerung, „Mit Projektleiter geklärt“). Hinweise (`pkHint`) stehen nur noch in der Packliste. Datenschutz-Hinweistext entfernt.

## Wird nicht gebraucht (ab 1.152)
- packh `h_<Pos>.nb = {n, w (wer, frei), why, by, t, pl}` – `pkNbN` zieht die Menge in `pkNeed` ab (Lager-Anteil), alles „nicht gebraucht“ → Stand ok. Abweichung (`pkDevRow`), Zeile grau (`pk-nb`) wenn sonst nichts abweicht. Bearbeiten-Fenster: Abschnitt „Wird nicht gebraucht“ (Anzahl/Alle, Wer optional mit Vorschlägen, Grund optional). Info-Mail, PDF (`r.nb`), Abgleich/Assistent/aumat (own − nb), Meine Aufträge (`auDevNet`/`auDevLines`).
- Projektleiter: Meine Aufträge (eigener Auftrag, Recht au_b) → „Material wird nicht gebraucht“ (`auNbDlg`), nur Positionen ohne Herricht-Stand, nicht abgeschlossen; `pl:true`, w = eigener Kurzname. Schreibt packh (Standardregel, kein SQL).
- Geänderter Packschein (`pkCarry`): nb wird nur übernommen, wenn die Menge des Artikels gleich bleibt. Test `tests/nb_t.js`.

## Material hinzufügen beim Zusatz (ab 1.153)
- `packh.x_<id>.z` = Zusatz-Packscheinnummer (fehlt = Haupt-Packschein). `pkXz(P,zps)` filtert, `pkXHtml(P,fin,zps)` im Zusatz-Rahmen vor „Zusatz abschließen“, Knöpfe `[data-pkxadd]` (Haupt behält `#pkxadd`). Sperre pro Teil (`pkXFin`). Abweichung/Info-Mail/Meine Aufträge pro Zusatz, Abgleich zählt alles. Test `tests/zx_t.js`.

## Retourschein aus der Packliste (ab 1.154)
- Packliste: Knopf `#pknewr` „+ Retourschein anlegen“ (Recht ret_b, auch vor dem Herrichten). `pkNewRet`: neuer Schein mit Veranstaltung + Auftragsnummer, Ebene Gruppen; offener Schein vorhanden → Auswahl öffnen / trotzdem neu.
- Retourschein (Ebene Gruppen, ohne Suche): `rPkSec` in abg.js (aus `rAbgInject`) setzt „Aus der Packliste“ unter die Gruppen (seit 1.155) – Artikel mit raus > 0 aus `abgBal` (ohne Lager 55/Fremdmiete), nur mit Treffer in der Artikelliste, „x von y zurück“ über alle Scheine, grün wenn vollständig. Test `tests/rnew_t.js`.

## Grund gut sichtbar (ab 1.156)
- `pkGrund(w)` (pack.js) → oranger Kasten „Grund: …“ (`.pkgrund`) bei „nicht gebraucht“ und „Zusätzlich mitgegeben“. Info-Mail, Meine Aufträge: „– Grund: …“. PDF: eigene fette orange Zeile (Hinweis-Art "r") + Kasten „Abweichungen“ mit „– Grund: …“. Andere Abweichungen haben kein Grund-Feld (Jürgen: nur sichtbar machen).

## Abgleich-Excel wie Retourschein (ab 1.157)
- `abgXlMake` Blatt „Übersicht“: Logo, Titel, Kopf (Veranstaltung, Auftrag, PL, Dispo, Stand, Retourscheine, Erstellt), Spalten Artikelnr. · Artikel · Ausgang (= soll, ohne Fremdmiete/Lager 55) · Retour · Differenz (Retour − Ausgang, +0;-0;0, rot/orange wie Retourschein-Excel) · Bemerkung; Gesamt-Zeile. Blätter Verlauf und Zu viel – Zuordnungen unverändert.

## Wochenbericht „Diese Woche“ pro Auftrag (ab 1.158)
- `wbDayList` (wb.js): eine Zeile pro Auftrag (`.wbli`), Zusätze desselben Auftrags am selben Tag zusammengefasst („+ Zusatz“ / „+ n Zusätze“, nur Zusatz → „(Zusatz)“), ✓ wenn alles hergerichtet. PDF: „• …“ pro Zeile.

## Neue Packlisten-Ansicht (ab 1.159)
- `packOpenView` neu (pack.js, Abschnitt 1.159): Kopf (`.pkhead`, „Alle Angaben“ `pkFS.aa`, Zahnrad `#pkhg` → `pkHeadMenu`), Knöpfe `#pketik` / `#pkret` (`pkRetBtn`) / `#pkprint`, `pkHiBox`, pro Packschein ein Feld `pkField` (`.pkf.main` / `.pkf.zus`, Kacheln `.pkft-ok/part/bad/neu`, Zahnrad `[data-pkfg]` → `pkFieldMenu`), `abgPkCard`, `pkChgCard`. Felder immer zugeklappt (`pkFS.open`, gilt solange dieselbe Packliste offen ist), Filter pro Feld `pkFS.filt`.
- Menü `pkMenu(title,items)`; Einträge tragen die alten IDs/Attribute (`#pkfin`, `#pkreo`, `#pkxadd`, `#pkmv`, `#pkinfo`, `#pkdel`, `#pkplch`, `#pkmhi`, `data-pkzf/zr/zmv/zi/zx/xadd`).
- Tests: `window.PK_FOPEN=true` nach `goto` klappt alle Felder auf (in den Tests eingebaut); Zahnrad vor Menü-Klicks öffnen. Test `tests/pv_t.js`.

## 1.160
- Von Baustelle / Verlängerung (`pkNoHView`) im neuen Aufbau: `pkHeadHtml`, `pkActsHtml`, `pkHeadBind` gemeinsam mit `packOpenView`; Feld `.pkfnoh` mit Hinweis statt Kacheln, aufklappbar (Artikel nur zur Info). Kopf-Menü bei nicht herrichten: PL ändern, Kunde (aus), Art ändern, Doch selbst herrichten, Info zum Herrichten, Löschen.
- Alle Rahmen eine Stufe dicker (Kurzform `border:` in CSS und Inline-Stilen: 1→2, 1,5→2,5, 2→3 px; Wochenbericht-Tabelle und Druck ausgenommen).

## Meine Aufträge (1.161)
- Kachel: Veranstaltung groß, darunter Auftrag · PL (immer), Dispo; Schild „Teilweise zurück · zurück/raus“ statt „Retoure läuft“/„Teilretoure“; erledigt: „Geprüft ✓“ bzw. „Zurück – vollständig“ / „Geklärt“. Leiste 10 px; Herrichten blau, wenn Haupt + alle Zusätze abgeschlossen (auch mit Abweichungen); letzter Schritt „Geprüft“ (docs `abpr`, `I.chk`). Filter „Erledigt“ unverändert (Endretoure ohne Fehlmaterial / geklärt).
- Detail: „Noch draußen“ entfällt; Material (`auMat`) immer offen (section statt details), ohne „inkl. … aus Zusatz“ und ohne eigene Zusatz-Blöcke (`amZus` nicht mehr aufgerufen). Zeitleiste letzter Schritt „Geprüft“.
- 1.162: „Draußen“ → „Auf Baustelle“ (Leiste „Baustelle“, Schild, Zeitleiste, Material „Noch auf Baustelle“, Projektleiter Übersicht, Assistent, Hinweise bei Verlängerung). Die Erkennung im Assistenten versteht „draußen“ weiter.
- 1.163: „Unterwegs“ statt „Auf Baustelle“ (Jürgen) – alle Stellen aus 1.162.
- 1.164: Herrichten – Stück und Artikelname dunkel, 16 px, nicht mehr verblasst (auch bei erledigten Zeilen); Feld-Titel dunkel.
- 1.165: Zubehör-Artikel (z. B. Kette inkl. Zahlenschloss) zählen im Abgleich/„Aus der Packliste“/Assistent als zurück, wenn sie in der Packliste stehen (auch als Alternative); sonst wie bisher ignoriert (`abgInPk`). Vollständige Kachel „Aus der Packliste“ kräftig grün mit weißer Schrift (Dunkelmodus). Test `tests/zub_t.js`.

## Wer ist online? (1.171, Jürgen 11.11.; gewählt: Anzeige in der Benutzerverwaltung, am Tablet der gewählte Name, mit Gerät und Bereich)
- `onl.js` (in build.py nach pl.js). Jedes Gerät schreibt, solange die App sichtbar ist, alle 60 s einen Herzschlag in docs `online`, id = `<Benutzer-ID>_<Geräte-ID>` (localStorage `tpc_devid`): {u, dev (iPhone/iPad/Android-Handy/Android-Tablet/PC/Mac bzw. „Lager-Tablet“), b (Bereich = Text von `#t`), t, vis, v (APPV)}. Lager-Tablet zusätzlich `tn`/`tid` (gewählter Name/Person) und `p_<Person-ID>` = letzte Zeit dieser Person am Tablet. Bereichswechsel über MutationObserver auf `#t`, höchstens alle 10 s (sonst nachgereicht), beim Ausblenden/`pagehide` vis:false.
- Online = vis und Herzschlag < 2,5 Min. Benutzerverwaltung (nur `owner`): Zeile `onlLine(id)` unter „Freigegeben“ – grüner Punkt „Online · Gerät · Bereich“ (mehrere Geräte untereinander; Person am Tablet „am Lager-Tablet“; Tablet-Konto „Lager-Tablet · Max M. arbeitet · …“), sonst „Zuletzt online: vor x Min. / heute / gestern / Mo 9.11. hh:mm · Gerät · Bereich“, sonst „Noch nicht online gewesen“. Online-Personen oben (`onlRank` in der Sortierung von userBlock). `onlUsers()` am Ende von usersView: lädt `online` direkt per SB (nicht in LIVE), alle 30 s nach, tauscht nur die Zeilen.
- Datenbank: `online.sql` (definiert can_read/can_write/can_delete vollständig neu – ab jetzt die letzte Version): lesen Admin + eigener Eintrag (fürs Aktualisieren nötig), schreiben nur eigener Eintrag (`u` und id-Anfang = eigene ID), löschen nur Admin. Vor dem Ausführen gilt die Standardregel (alle lesen).
- Tests `tests/onl_t.js`, `tests/pg/sql_online_test.py`. `audit_t.js` blendet `online` aus (Herzschlag gewollt).

## 1.172 (Jürgen, 12.11.): Retourschein – „Artikel scannen“ und „Manuell eintragen“ oben
- Standen am Ende von #rbody, seit 1.155 unter „Aus der Packliste“ ganz unten. Jetzt in `<div class="rmtop">` direkt unter dem Suchfeld, auf allen Ebenen und bei der Suche (manpatch.py). CSS `.rmtop .mbtn.sbtn{margin-top:4px}`.

## 1.173 (Jürgen, 13.11.): Packliste „Storniert“
- Anlass: Packschein fertig hergerichtet, dann sagt der PL, der Job ist storniert. Gewählt: als „Storniert“ behalten (nicht löschen), KEINE Zurückräum-Liste, stornieren darf wer hochladen darf (`pk_b`).
- `sto.js` (in build.py nach onl.js): Zahnrad der Packliste → „Auftrag storniert“ (Fenster mit Grund optional, Hinweis „bitte zurückräumen“, wenn schon etwas hergerichtet ist) bzw. „Storno zurücknehmen“. Gespeichert `packh.sto = {by,t,why}` (+ Tablet-Name über tabAs).
- pack.js: `pkSto(p)`; `pkState` → {k:"done", l:"Storniert", c:"sto"} vor allem anderen; `pkHDay` = 0 (→ nicht bei Heute herrichten, Wand, Woche, Briefing, Assistent); `pkShifted` falsch; Packschein-Feld zeigt den Dispo-Beginn und nicht rot; grauer Hinweis „✕ Storniert – Grund · wer, Datum“; Schild `.tag.pksto` in „Alle Packlisten“ (Erledigt).
- Ausgenommen auch: Fehlmaterial-Liste und Vorschläge „Zu viel zurück“ (abg.js), „Kommt heute zurück“ (jvfrag), PL „Zu erledigen“ und Heute/Woche (pl.js). Meine Aufträge: Schild „Storniert“ grau, gilt als erledigt, Zeitleiste „Storniert“. Assistent sagt „Der Auftrag wurde storniert …“.
- Aufräumen: `pkStoClean` löscht 3 Monate nach dem Storno Packliste + packh + Material-Fotos (einmal am Tag auf einem Gerät mit `pk_l`, Papierkorb 30 Tage); Material-Fotos sonst auch über `mfDoneT`.
- Test `tests/sto_t.js`. `onl_t.js` prüft die Version jetzt nur noch als Muster.

## 1.174 (Jürgen, 13.11.): Erledigte Defekte nach Wochen
- Gewählt: nach Meldedatum (`d.t`), NUR bei den erledigten (offene unverändert), ältere nach Monaten. `dxWeeks(E,fn)` in defx.js: „Diese Woche (n)“, „Letzte Woche (n)“ (Woche ab Montag; ohne Suche immer gezeigt, leer = „Keine.“), dann „Oktober 2026 (n)“ … nur mit Inhalt; bei Suche nur Gruppen mit Treffern. Gilt im Reiter Erledigt und bei „Erledigte anzeigen“ unter Alle. Überschrift `.dxwk`. Test `tests/dxwk_t.js`.

## 1.175 (Jürgen, 13.11.): Übersicht (breit) – Anzahl neben der Überschrift
- „Diese Woche · 17 Packlisten“, ebenso „Nächste Woche“ und „Später“ (Zahl der Karten inkl. erledigter und Zusätze mit eigener Karte, Wochenende beim Freitag). `pkCnt` in packOverView (pack.js), CSS `.pkwh .pkwn`. Handy-Ansicht (Reiter) unverändert. Test `tests/pkwn_t.js`.

## 1.176 (Jürgen, 13.11.): Anzahl auch am Handy
- Unter den Reitern blauer Balken wie am PC: „Diese Woche · n Packlisten · KW“, „Nächste Woche · n“, „Später · n“ (`.pkwh.pkwhm`, `pkCnt` jetzt vor der Verzweigung). Zahl im Reiter bleibt = offene. Test `tests/pkwn_t.js` erweitert.

## 1.177 (Jürgen, 15.11.): Weihnachten & Silvester
- Vorschau: https://claude.ai/artifact/NBpeBYbpz2MgLiagX9nPwF (Jürgen: „Passt!“). Dezent, nichts bunt: Weihnachten (1. Advent – 26.12.) 10 blasse Schneeflocken + warm-weiße, langsam glimmende Lichterkette unten im blauen Kopfbalken; Silvester (27.12. – 6.1.) 3 aufsteigende weiße Striche mit hellem Funkenstern im Kopfbalken. Startbild unverändert (Logo-Zoom, Original-Hexe) + 14 Flocken bzw. 4 Striche (splashpatch.py, Klasse `.xs`).
- `xmas.js` (in build.py nach sto.js): `tpcSeason(d)` → "w"/"s"/"" (1. Advent = 4. Advent − 21 Tage; steht auch im Startbild-Skript), `xmApply` setzt `header .xdeco` (absolut, overflow hidden, z-index 0; Header-Kinder z-index 1), stündlich und bei Größenänderung neu. Schalter in den Einstellungen `prefRow("xmas")` (localStorage `tpc_pref_xmas`, Standard an), sofort wirksam. Druckstation (`tpc_druckst=1`) und „Bewegung reduzieren“ ohne Animation. PDFs/Etiketten unberührt.
- Test `tests/xmas_t.js` (Playwright `page.clock`).

## 1.178 (Jürgen, 16.11.): Retourschein flackert / springt nach oben
- Ursache: jedes `draw()` baute im Zählen (`retedit`) und in der Ansicht (`retopen`) den ganzen Schein neu auf – ausgelöst vom eigenen „In Arbeit“-Herzschlag (`ed_<id>` alle 30 s, `rHb`), Herzschlägen beim Herrichten (`pked`), Druckstation, Änderungen anderer, 5-Min-Nachladen. „Mit Packliste“/„Aus der Packliste“ kommen erst danach dazu → Flackern und Sprung nach oben.
- `retfix.js` (nach xmas.js): `retDrawSafe` statt `retDraw` in draw() (rep am Ende von build.py). Neu gezeichnet wird nur, wenn sich die Signatur ändert: Schein ohne `ed_*`/`edn_*`/`draft`, wer sonst gerade mitzählt (ohne Uhrzeit), Packliste + packh desselben Auftrags, Defekte des Scheins, Anzahl Artikelliste. Merker: unsichtbares `<i id="rsigm">` in #app (verschwindet bei jedem echten Neuaufbau); `retEdit`/`retOpen` werden nach dem Laden umhüllt (`rWrap`, stehen in einem späteren <script>). Bei echtem Neuaufbau derselben Stelle bleibt die Scroll-Position (`rKeepY`).
- Test `tests/retfix_t.js`.

## 1.179 (Jürgen, 16.11., Video): nach dem Eintippen springt es nach oben
- `retEdit` endet mit `window.scrollTo(0,0)` (für Gruppenwechsel gedacht). Seit „Aus der Packliste“ ganz unten (1.155) sprang man beim Zählen dort nach jedem ✓ nach oben. retfix.js: die retEdit-Hülle merkt sich die Scroll-Position und stellt sie wieder her, wenn man auf derselben Ebene bleibt (gleiche `rCtxNow`: id/lvl/g/u/q). Gruppenwechsel springt weiter nach oben. Test in `tests/retfix_t.js`.

## 1.180 (Jürgen, 16.11., Notiz aus dem Sprachanruf https://claude.ai/artifact/WFYfyMqxEhg29MsYjcELxc)
- Projektleiter Übersicht: eingeklappter Bereich „Gesehen (n)“ unter „Zu erledigen“ (neueste zuerst, „Gesehen TT.MM.“, „Wieder anzeigen“ löscht den plseen-Eintrag, Auftrag/Defekt öffnen). `plTodo(M,all)` liefert mit all auch Gesehenes (`seenT`), `plUnSeen`, `plSeenOpen`.
- Fehler: Auftrag kam vor dem Dispo-Ende zurück (Endretoure + geprüft), PL-Übersicht zeigte am Dispo-Ende weiter „Kommt zurück“. `plEvents`: mit Endretoure steht „Zurückgekommen“ am Tag der Endretoure (`endR.closedT`), sonst „Kommt zurück“ am Dispo-Ende. Assistent „Was kommt heute zurück“ ohne Aufträge mit Endretoure. Wochenbericht war schon richtig (pkState erledigt).
- Test `tests/pl180_t.js`.

## 1.181 (Jürgen, 16.11., Notiz): manuelle Artikel aus der Packliste im Retourschein
- Anlass: frei mitgegebener Artikel wurde beim Zurückschreiben leicht anders geschrieben → „zu viel“. abg.js: `abgFree(B)` = Konto-Einträge mit soll>0 ohne Artikel aus der Artikelliste (frei mitgegeben, freie Alternativen, Positionen ohne Nummer). `rPkSec` zeigt sie in „Aus der Packliste“ (Kachel `.rpkm`, „· manuell“, data-rmp); Zählen legt sie mit genau dem Packlisten-Namen an (Schlüssel `rManFind` bzw. `M:`+Name).
- `rManDlg` (shim.js): Vorschläge „Aus der Packliste (manuell mitgegeben)“ als Knöpfe (`.mpkc`), antippen füllt den Namen. Beim Hinzufügen: ähnlicher Name (`abgSimilar`: gleiche Zahlen, kleine Tippfehler/Leerzeichen, ≥60 % gleiche Wörter) → „Ist „…“ derselbe Artikel wie „…“ aus der Packliste?“ Ja = Packlisten-Name, Nein = eigener Name. Ein Packlisten-Name wird nicht mehr als „fehlender Artikel“ gemeldet.
- Test `tests/rman181_t.js`.

## 1.182 (Jürgen, 16.11., Notiz): zweite Wand „Retouren“
- `rwall.js` (nach retfix.js), eingehängt am Ende von `packOverView` (pack.js: `pkRetWall(wide)` + `pkRBind`). Unter der Herricht-Wand Überschrift „Retouren“, gleich aufgebaut, Fach = Dispo-Ende (Wochenende → Freitag; bei Verlängerung das verlängerte `p.de`). Nicht dabei: storniert, `art==="verl"`, Zusätze; alte erledigte werden gar nicht gerechnet.
- Status `pkRInfo`: Endretoure → grün „✓ zurück“ (mit Fehlmaterial „zurück · Fehlmaterial“), „Mit PL geklärt“ → grün „geklärt“, Dispo-Ende vorbei ohne Endretoure → rot „Dispo abgelaufen“ (ggf. „· teilweise x/y“), Teilretoure vor Dispo-Ende → orange „teilweise zurück · x/y“, sonst normal. Ältere (vor dieser Woche) abgelaufene ohne Endretoure im roten Kasten „Dispo abgelaufen – noch nicht zurück“. Vergangene Tage eingeklappt mit Zusammenfassung (`pkROpen`). Handy: dieselbe Woche wie der gewählte Reiter. Überschrift „· n Retouren“.
- Test `tests/rwall_t.js`; `pkwn_t` zählt nur noch die Herricht-Überschriften.

## 1.183 (Jürgen, 17.11.): Meine Aufträge – eigene abgehoben
- Gewählt: zwei Bereiche mit Überschrift, beide offen. „MEINE AUFTRÄGE (n)“ (blaue Zahl) mit Karten `.aucard.mine` 3 px dunkelblau (Dunkelmodus #6f9be6), darunter mit Abstand „ANDERE PROJEKTLEITER (n)“ (grau) mit schlichteren Karten `.aucard.other` (1,5 px, Titel 16 px, rot ohne Innenschatten). Trennstrich `.audiv` entfällt. au.js `auView`/`auCard`, CSS in build.py Zeile 17. `au_t.js` angepasst.

## 1.184 (Jürgen, 23.11.): Kein Material (z. B. „Übernachtungskosten“)
- PL schreiben Kosten/Leistungen als freie Position in den Packschein (keine Artikelnummer, Namen verschieden). Packliste: Position antippen → „Kein Material – rausnehmen (z. B. Kosten)“ (nur bei Positionen, die nicht in der Artikelliste stehen). `packh h_<Pos>.km=true`, Name in docs `kmat` (id = Name normalisiert, `kmId`) → in allen Packlisten automatisch raus (Jürgens Wahl „Merken, automatisch raus“). Antippen einer rausgenommenen Position → „Doch Material“: km=false + Name vergessen.
- `kmat.js` (nach rwall.js): `pkKM(x,h)`; `pkL55` liefert auch für Kein Material true → wie Lager 55 nicht im Fortschritt, keine Abweichung, nicht in Info-Mail/Monteur/Scan. Eigene graue Gruppe „Kein Material – nicht herrichten“; nicht im Abgleich (abg.js), nicht im PDF (pkdruck.js), nicht in Meine Aufträge → Material (aumat.js), nicht im Assistenten (jvfrag.js).
- Test `tests/kmat_t.js`.

## 1.185 (Jürgen, 24.11., Notiz aus dem Sprachanruf): Defekt nicht reparierbar – ausmustern
- Defekt öffnen → roter Knopf „Nicht reparierbar – ausmustern“ (`#dausm`, alle mit Recht Defekte – Bearbeiten). Bei mehreren Stück zuerst „Wie viele sind nicht reparierbar?“ (Rest bleibt offen, `wsSplit`). Dialog: Grund (Pflicht), Fotos (Kamera/Galerie, `fotos/<id>-a<i>`).
- Speichern: Defekt erledigt mit `aus:{by,t,why,n,fn}`; Eintrag `fmx/ausg_<id>` (pk "ausg", was "ausg") → erscheint in Fehlmaterial „Noch in epirent auszutragen“ unter „Ausgemustert (Werkstatt)“, Sonja tippt „Ausgetragen“. Roter Kasten im Defekt (Grund, wer/wann, epirent-Status), Etikett „Ausgemustert“. „Wieder auf offen setzen“ nimmt das Ausmustern zurück (Warnung, wenn schon ausgetragen) und löscht den fmx-Eintrag.
- Push an Lagerleiter: `ausmustern.sql` (push_ausloesen neu, typ pr, Ziel "fma" → Noch auszutragen). Läuft über die Einstellung „Aufträge zu prüfen“. Wochenbericht „repariert“ zählt Ausgemusterte nicht.
- `aus.js` (nach kmat.js), fm.js, push.js, ws.js. Tests `tests/aus_t.js`, `tests/pg/sql_push_test.py`.

## 1.186 (Jürgen, 24.11., Foto): Ausgemustert – Artikelnummer und ID fehlen
- Sonja braucht Artikelnummer UND ID, um das richtige Stück in epirent auszutragen. Ausmustern-Dialog hat jetzt die Felder „Artikelnummer“ (Pflicht) und „ID“ (vorausgefüllt aus dem Defekt, Scan-Format „1062–56“, `ausNrId`). Ohne ID Nachfrage „Ohne ID ausmustern?“. Gespeichert im Defekt (`anr`) und im fmx-Eintrag (`code`, `nr`, `sid`).
- „Noch auszutragen“: unter dem Artikel „Art.-Nr. 1062 · ID 56“ (`fmNrHtml`, bei Ausgemustert live aus dem Defekt – nachträglich im Defekt korrigierbar), ohne ID roter Hinweis „keine ID angegeben“, Link „Defekt öffnen ›“. Roter Kasten im Defekt zeigt Nr./ID. Excel mit eigener Spalte „ID“.
- Tests `tests/aus_t.js`, `tests/fm_t.js` (Spalte verschoben).

## 1.187 (Jürgen, 24.11., Sprachanruf): Weg zu „Noch auszutragen“ ohne orangen Streifen
- Bisher kam man nur über den orangen Streifen (`fmStrip`, nur wenn etwas offen ist) oder die Push-Nachricht zur Liste – war nichts offen, konnte Sonja nicht nachsehen, was schon ausgetragen ist. Neu: Karte „Austragen in epirent“ (`fmLink`, fm.js) unten in der Lager Übersicht unter dem Wochenbericht, immer da für Recht „Fehlmaterial austragen“ (fm_a). Zeigt „n noch auszutragen / Nichts offen · n ausgetragen“; öffnet „Offen“, wenn etwas offen ist, sonst „Ausgetragen“ (Bind in `abgJvBind`).
- Test in `tests/aus_t.js`.

## 1.188 (Jürgen, 24.11., Sprachanruf): Wochenbericht – was ausgetragen wurde
- Abschnitt 1 „Letzte Woche“: neue Liste „Letzte Woche in epirent ausgetragen“ (nur wenn es Einträge gibt; `fmWbDone(L0,L1)` nach `aus.t`): Auftrag bzw. „Ausgemustert“, Menge + Einheit, Artikel, Art.-Nr., ID, Art (verrechnet / verloren/kaputt / nicht reparierbar mit Grund), rechts grün Tag + wer. Auch im PDF/Ausdruck (wb.js `list`).
- „Fehlmaterial noch in epirent auszutragen“ hat jetzt auch Art.-Nr./ID (`fmWbNr`).
- Test `tests/wbaus_t.js`; `fm_t` Regex angepasst.

## 1.189 (Jürgen/Chef, 24.11.): Reparaturzeit für die Werkstatt
- Wunsch vom Chef: Norbert gibt an, wie lange eine Reparatur gedauert hat. Gewählt: Drehräder wie beim Apple-Timer (Stunden 0–12, Minuten 0–59, minutengenau), **Pflicht** beim Speichern der Reparatur.
- Fenster „Reparatur“ (`etDlg`, ersatz.js): Kasten „Reparaturzeit“ ganz oben (`rzHtml`/`rzBind`, Scroll-Snap-Räder, Antippen einer Zahl dreht hin, Pfeiltasten am PC). 0 Min → roter Rahmen „Bitte Reparaturzeit einstellen.“, nichts gespeichert. Feld `rz` (Minuten) im Defekt; „Reparatur ändern“ ist vorausgefüllt. Teil-Reparatur: Zeit gilt für die reparierten Stück, der Rest (`wsSplit`) hat keine Zeit.
- Anzeige: Karte „Reparatur“ im Defekt; Ersatzteile-Bericht (Kasten „Reparaturzeit“ als 2. von 4, „(n ohne Zeit)“, Zeile „Reparaturzeit“ pro Reparatur, Zeitraum-Info im Dialog); Werkstatt Übersicht „Diese Woche“ Zeile Reparaturzeit + Zeit bei „Zuletzt repariert“; Wochenbericht Abschnitt 1 Liste „Werkstatt – repariert · Reparaturzeit …“ (nur wenn es Reparaturen gab, ohne Ausgemusterte, „ohne Zeit“ rot), auch im PDF.
- Alte Reparaturen ohne Zeit: „–“ bzw. „ohne Zeit“, zählen in Summen nicht. Kein SQL.
- Test `tests/rz_t.js`; `ersatz_t`/`ws_t` stellen vor dem Speichern eine Zeit ein (`.ov.rz.set(75)`).

## 1.190 (Jürgen, 25.11.): Berichte-Karte, offene Defekte beim Prüfen, Defekte im Excel
- **Lager Übersicht unten** (`ber.js`, `berCard` statt Wochenbericht-Karte + `fmLink`; Entwurf https://claude.ai/artifact/EzeWgZHMvLimBhadpMgmko, gewählt Variante A): Überschrift „Berichte und Listen“, eine Karte mit Zeilen Wochenbericht (`#jvwb`, Schild „n Punkte“), Austragen in epirent (`#jvfm`, Recht fm_a, Schild „n offen“ orange / „✓ Nichts offen“ grün), Ersatzteile-Bericht (`#jvet`, Defekte – Bearbeiten, Schild „Nov: n Rep.“). Am Handy (≤ 520 px) steht das Schild unter dem Text.
- Ersatzteile-Bericht nicht mehr in der Defekte-Liste (build.py, Abschnitt 1.95); Link in der Werkstatt Übersicht bleibt (Jürgens Wahl).
- **Zu prüfen** (`defauf.js`): Defekte zum Auftrag = gleiche Auftragsnummer (Ziffern, inkl. Verlängerungen) oder beim Zählen in einem Retourschein des Auftrags gemeldet (`d.ret`), ohne gelöschte. Offene → rotes Schild „n Defekte offen“ in der Liste, roter Hinweis im Auftragskonto unter „Wartet auf Prüfung“, im Geprüft-Fenster roter Kasten mit den Defekten („Öffnen ›“) und Knopf „Trotzdem geprüft“ (gewählt: Hinweis + Rückfrage, nicht sperren). Umgesetzt als Hüllen um `abgPrView`, `pkAbgView`, `abgCheckDlg`.
- **Excel** (gewählt: beide): sind alle Defekte des Auftrags erledigt (repariert oder ausgemustert), bekommen Abgleich-Excel (`abgXlMake`, vor writeBuffer) und Retourschein-Excel der **Endretoure** (Hülle um `rXlPhotos`) ein Blatt „Defekte“: Kopf mit Anzahl + Reparaturzeit gesamt, Übersichtstabelle (Artikel, Defekt, Ergebnis, Ersatzteile, Reparaturzeit, Erledigt), danach pro Defekt ein Block (Art.-Nr., Veranstaltung, Defekt, Gemeldet, Fremdverschulden, Reparatur/Ersatzteile/Reparaturzeit bzw. Ausgemustert + Grund) mit Fotos (Defekt `<id>-k`/`<id>`, Reparatur `<id>r-k`, Ausmustern `<id>-ak`), zwei nebeneinander. Mit offenem Defekt kein Blatt.
- Tests `tests/defauf_t.js`; `ersatz_t` öffnet den Bericht jetzt über `#jvet`. Mit echtem Excel noch nicht geöffnet (Test mit ExcelJS-Attrappe).

## 1.191 (Jürgen, 25.11.): Auftrag suchen + Auftrags-Seite
- Entwurf https://claude.ai/artifact/LbUgFe36XFcDPg4Z6FCYpm („bauen“). Datei `auf.js` (nach defauf.js), Route in build.py (`view==="auftr"` → `auftrView`), `curAuf` = "o:<Ziffern>" bzw. "e:<Veranstaltung>".
- Suchfeld „Auftrag suchen“ in der Kopfkarte der Lager Übersicht unter Stimme/Vorlesen (Hülle um `jarvisView`, nur `#jv`, nicht Werkstatt/PL). Ab 2 Zeichen Treffer (`aufIndex`/`aufFind`): Veranstaltung, Auftrags-Nr., Packschein-Nr. (inkl. Zusätze, Verlängerungs-Nr.), Projektleiter (voll und kurz); Ziffern ab 3 auch teilweise. Quellen: Packlisten (pk_s, Verlängerung → Original), Retourscheine (ret_s), Defekte (vdefs; beim Zählen gemeldete → Auftrag des Retourscheins); Einträge nur mit Veranstaltung werden dem Auftrag mit gleicher Veranstaltung zugeschlagen. Laufend (nach Dispo-Ende) / Erledigt-älter, Schild aus `auInfo` bzw. „Zu prüfen“, Suchwort gelb.
- Auftrags-Seite (`aufData`, `auftrView`): Kopf (Veranstaltung, Auftrag, PL, Dispo, Herrichten, 5-Schritte-Leiste aus `auInfo`, Schilder Defekt offen / Zu prüfen / Fehlmaterial / Dispo abgelaufen / Storniert), Zahlen (raus, zurück, Fehlmaterial, Defekte), Sprungknöpfe, Bereiche Packschein und Herrichten (Packschein, Zusätze, Verlängerungen, Abweichungen `auDevNet`, Info zum Herrichten, Fremdmiete, Gitterbox-Etiketten aus `GBJ`, Storno, geklärt), Retourscheine und Abgleich (Retourscheine, Abgleich, Fehlmaterial mit Ausgang aus `FMX` + ausgetragen, Geprüft), Defekte (offen zuerst, Reparatur/Ersatzteile/Reparaturzeit, ausgemustert), Material vor Ort (`lists` mit ord1/ord2 bzw. ev), Nachrichten und Notizen (PLAW, packh `n_…`, Infos an das Lager, deren Text Auftragsnr. ≥ 5 Ziffern oder Veranstaltung enthält), Verlauf (alles nach Datum). Zeilen öffnen packopen / retopen / pkabg / defopen / scan / infoopen.
- Test `tests/auftr_t.js`.

## 1.192 (Jürgen, 25.11.): Auftrag suchen auch in der Projektleiter Übersicht, „Keine Berechtigung“
- Suchfeld auch in der Projektleiter Übersicht (Hülle um `plView`, das bei jedem draw() alles neu baut → Fokus, Cursor und offene Trefferliste werden wiederhergestellt). Gleiche Auftrags-Seite wie in der Lager Übersicht.
- Packlisten-Daten für Suche/Seite mit `pk_s` ODER `au_s` (`afPK`). Bereiche ohne Recht zeigen „Keine Berechtigung“ (Jürgen): Packschein und Herrichten ohne `pk_s`, Retourscheine und Abgleich ohne `ret_s`, Defekte ohne `def_s`/Werkstatt und ohne eigene (mit eigenen: Hinweis „Nur deine eigenen Defekte“). Ohne `ret_s`: „zurück“/„Fehlmaterial“ = „–“, Retouren/Geprüft in der Leiste grau, kein Fehlmaterial-Schild.
- Kopf: „In „Meine Aufträge“ öffnen ›“ (Recht Aufträge) → auopen.
- Test `tests/auftr_t.js` (Teil Projektleiter).

## 1.193 (Jürgen, 25.11.): „Inhalt pro Box erfassen“ beim Herrichten
- Entwurf https://claude.ai/artifact/MxTUj6mDhgHrBvmm1qF2qx (Ablauf am 25.11. per Sprache besprochen, Doc https://claude.ai/artifact/BQGLsRsqHZBrDj9L5yvZ3t), Name gewählt „Inhalt pro Box erfassen“ („Mit Boxen herrichten“ passte nicht – er richtet immer mit Boxen her). Normal herrichten bleibt Standard, keine Frage beim Öffnen.
- Datei `bx.js` (nach auf.js), Hülle um `packOpenView`: unter den Knöpfen Etikett/Retourschein/Drucken Knopf „Inhalt pro Box erfassen“ bzw. Box-Leiste (offene Box mit Inhalt + grünem „Box fertig“, Schilder aller Boxen, „Boxen ansehen ›“, ohne offene Box „Nächste Box starten“).
- Art: Große Box / Kleine Box / Palette / Runge / Sonstiges (Name frei). Nummern über alles durchgehend. packh `bx_<n>` = {n,typ,nm,it:{h_<Pos>:Menge},by,t,done,et}. Geht ohne Netz (pkHSet).
- Offene Box: Kreis → „Wie viele in <Box>?“ (Vorschlag = offener Rest = max(Soll, hergerichtet) − schon in Boxen; „herausnehmen“). `bxPut`: Herricht-Stand = max(bisher, Summe in Boxen) → teilweise/komplett/zu viel wie gewohnt. Fremdmiete fragt vorher wie immer. Lager-55-Zeilen und abgeschlossene Zeilen wie bisher. Zeilen zeigen „10 in Große Box 1 · 20 in Palette 2“. Ohne offene Box normales Abhaken.
- „Box fertig“: Inhalt (× nimmt heraus), Etikett „Mit Inhalt“ (vorgewählt) oder „Normales Etikett“ (vorgewählt bei Sonstiges mit höchstens 1 Artikel), Anzahl, „Etikett an die Druckstation“ / „Hier drucken“ / „Ohne Etikett“ / „Zurück in die Box“ → „Nächste Box?“ (Box n+1 starten / Fertig). „Boxen ansehen“: alle Boxen mit Inhalt, „Etikett nochmal“, „Wieder öffnen“ (wenn keine andere offen).
- Etikett (etik.js): Druckauftrag mit `box` („PALETTE 2“) → schwarzes Schild rechts neben „Inhalt:“; mehr als 11 Zeilen → mehrere Etiketten „Inhalt 1 von 2“ (`gbParts`). Etiketten ohne `box` unverändert.
- Test `tests/bx_t.js`. Am Tablet und mit echtem Godex noch nicht ausprobiert.

## 1.194 (Jürgen, 26.11.): zu zweit „Inhalt pro Box erfassen“ auf 2 Tablets
- Gemeldet: es war nur eine Box pro Packliste offen → zu zweit ging nicht. Jetzt hat jedes Gerät seine eigene offene Box: Gerätekennung `tpc_dev_id` (localStorage), Box-Feld `dev`, Schlüssel `bx_<n>_<Gerät><Zeit>` (damit zwei Tablets nie dasselbe Feld überschreiben; Nummer = höchste + 1, bei gleichzeitigem Start ohne Netz theoretisch doppelt). Alte `bx_<n>` ohne `dev` gelten als eigene, wenn `by` = ich.
- Leiste: eigene offene Box oben mit „Box fertig“; fremde offene Boxen als Schild „Kleine Box 3 · offen bei <Name>“. Kreis tippen fragt nur für die eigene Box; ohne eigene offene Box normales Abhaken. „Wieder öffnen“ übernimmt die Box auf dieses Gerät. Die Leiste wird bei jedem Neuzeichnen ersetzt.
- Test `tests/bx_t.js` (Teil zwei Tablets).

## 1.195 (Jürgen, 26.11.): „Boxen ansehen“ ließ sich nicht scrollen
- Alle Fenster aus bx.js (`bxOv`) höchstens Bildschirmhöhe − 40 px und scrollbar (dvh, overscroll contain); in „Boxen ansehen“ bleibt „Schließen“ unten stehen (sticky). Test in `tests/bx_t.js`.

## 1.196 (Jürgen, 26.11.): Box-Etikett neu, Nummer zuerst, Alternativen in der Box
- Namen: „Nr. 2 · Kleine Box“ statt „Kleine Box 2“ (klang wie die zweite kleine Box) – `bxName`, Start „Nr. 3 – was ist es?“, Knöpfe „Nr. 3 · Palette starten“ / „Nr. 3 starten“, Etikett „NR. 2 · KLEINE BOX“.
- Alternativen: Mengen-Fenster „Was kommt in Nr. n · …?“ mit Auswahl Packschein-Artikel / jede Alternative (vorgewählt die Alternative, wenn vom Original nichts da ist bzw. das Original schon ganz in Boxen ist). Alternative im Box-Inhalt als Schlüssel `h_<Pos>~<i>` (`bxAltOf`, `bxPutKey` – ändert nur die Box, der Herricht-Stand steht schon in der Position). Etikett, Box-fertig-Liste, Boxen ansehen und Zeilen-Hinweis zeigen den Namen der Alternative.
- Etikett mit Box (etik.js, nur wenn `j.box`): Kopfzeile 12 mm (Logo klein, www, QR 10 mm), darunter Veranstaltung groß (10 mm, schrumpft auf eine Zeile) und „Auftrags-Nr.“ groß (9 mm), Inhalt, unten „Gewicht: ____ kg“ + „Inhalt 1 von 2“; Box-Nummer senkrecht in schwarzem 12-mm-Streifen ganz rechts (`.bxs`, writing-mode vertical-rl, von unten nach oben lesbar). Andere Etiketten unverändert.
- Test `tests/bx_t.js` angepasst + Alternative.

## 1.197 (Jürgen, 26.11.): Box-Inhalt = was wirklich drin ist
- „Auf dem Etikett soll immer das stehen, was drin ist. Auch wenn es eine Alternative ist!“ – `bxReconcile(P)`: ist vom Packschein-Artikel mehr in Boxen als hergerichtet (z. B. nachträglich Alternative über Bearbeiten/Scan, Menge verringert), wandert der Überschuss zur Alternative derselben Position (offene/neueste Box zuerst); Alternativen, die es nicht mehr gibt oder zu viel sind, fallen weg. Läuft beim Anzeigen der Packliste (schreibt nur bei Änderung, nicht während ein Fenster offen ist), vor „Box fertig“, vor dem Druckauftrag und in „Boxen ansehen“.
- Test `tests/bx_t.js` (Teil 1.197).

## 1.198 (Jürgen, 26.11.): Alternative automatisch in die offene Box
- `bxAutoAlt` + Hülle um `pkHSet` (nur Patches ohne bx_-Felder): wird bei einer Position über Bearbeiten/Scan eine Alternative neu eingetragen oder erhöht und hat dieses Gerät eine offene Box, kommt die zusätzliche Menge der Alternative gleich in diese Box (Hinweis „3 Stk … → Nr. 2 · Palette“). Lag der Packschein-Artikel schon in einer Box und wird dafür verringert (Weg B: erst 10 einlegen, dann 7 + 3 Alternative), tauscht `bxReconcile` in derselben Box – diese Menge wird nicht doppelt dazugelegt. Ohne eigene offene Box passiert nichts.
- Test `tests/bx_t.js` (Teil 1.198).

## 1.199 (Jürgen, 27.11., Foto vom Testdruck): Box-Etikett nachgebessert
- Kopfzeile wieder mit allen Angaben wie früher (`gbHead`, Klasse `hd3`: 19 mm hoch, Logo 25 mm, Adresse 1,5 mm, QR 18 mm statt 10 mm).
- Veranstaltung bis 2 Zeilen (8 mm, Feld 16 mm hoch, schrumpft erst wenn nötig), Auftrags-Nr. 9,5 mm fett (schrumpft nicht mehr).
- Box-Streifen 16 mm breit: „NR. 1“ groß (12 mm) und „KLEINE BOX“ (8 mm) getrennt, über die ganze schwarze Fläche verteilt (vertical-rl, space-evenly, je eigenes fit1). Druckauftrag unverändert (`box` = „NR. 1 · KLEINE BOX“, wird beim Zeichnen an „ · “ geteilt).

## 1.200 (Jürgen, 27.11., 2. Testdruck): Box-Etikett
- Auftrags-Nr. kleiner als der Veranstaltungsname (6,5 mm statt 9,5 mm; Veranstaltung bleibt 8 mm, 2 Zeilen).
- Box-Streifen: an der Druckstation schrumpfte das automatische Verkleinern („NR. 1“ / „KLEINE BOX“ winzig). Jetzt feste Größe aus der Textlänge (`gbBxFs(text, verfügbare mm, max)`: ≈ 0,7 em pro Zeichen; NR. max 12 mm auf 32 mm, Art max 8,5 mm auf 44 mm) – kein fit1 mehr im Streifen.

## 1.201
- Box-Etikett: Im schwarzen Streifen wurde Text abgeschnitten („GROSSE BOX“). Die Schriftgröße wird jetzt aus der echten Buchstabenbreite (Arial fett) berechnet. Nummer und Box-Art teilen sich zusammen max. 68 mm der etwa 76 mm Streifenlänge, dadurch bleibt immer Reserve.

## 1.202
- Zurück-Taste oben links (#bk in basis.html) größer: Tippfläche 64×56 px reicht bis an den linken Rand, Pfeil etwas größer, hellerer Aufblitz beim Antippen.

## 1.203
- Herrichten: Beim Abhaken sprang die Seite. Grund: Der Hinweis „⏳ Kein Netz – eine Packliste wartet aufs Speichern“ (pkOffHint) erschien kurz oben, solange der Haken noch in der Warteschlange lag (normalerweise unter 1 s). Er erscheint jetzt nur noch, wenn wirklich kein Netz da ist (pkQWarned / offline) oder etwas länger als 8 s wartet.

## 1.204
- Weihnachts-Lichterkette (xmas.js) neu: eine durchgehende Linie in Bögen über die ganze Breite des Kopfbalkens (Breite in Pixeln, ca. alle 52 px ein Bogen). Warmweiße Lämpchen mit Fassung und Lichtschein hängen jeweils unten im Bogen. Jedes zweite Lämpchen dimmt abwechselnd sanft (4 s, bis 50 %).

## 1.205
- Christbaumkugeln im Kopfbalken (xmas.js): bis zu 5 Kugeln (gold, silber, dunkelrot) hängen an dünnen Fäden in verschiedenen Längen von oben und schaukeln leicht. `xmKbPos()` setzt sie nur in die freie Fläche zwischen Titel/Name und Logo (eine Kugel pro 38 px). Beim Wechsel des Titels (MutationObserver auf #t/#who) und bei Größenänderung werden sie neu verteilt.

## 1.206
- Jarvis-Antwortzeilen (jarvis.css .jvrow): Ein langer rechter Text („20 Stück · Dispo abgelaufen, Mo. 30.11.“) quetschte den Namen links auf einzelne Buchstaben zusammen. Rechts jetzt höchstens 50 % Breite (bricht dann um), links nimmt sich den Rest. Wörter werden nur noch an Leerstellen umgebrochen.

## 1.207 – Dispo-Ende von Hand ändern (dx.js, nach bx.js)
- Anlass (Jürgen, 1.12.): PL meldet „verlängert, Dispo-Ende in epirent geändert“, ohne neue PDF.
- Knopf „✎ Dispo-Ende ändern“: in der Packliste (Kopf unter „Dispo …“), in der Lager Übersicht unter jeder Zeile „Dispo abgelaufen“ und auf der Auftrags-Seite (Kopf). Dialog: Datum (nicht vor dem Dispo-Beginn), Grund ist Pflicht (Schnellwahl: Laut PL verlängert / Kunde verlängert / Früher zurück / Dispo in epirent korrigiert).
- Dürfen: Lager (pk_b) und der Projektleiter des Auftrags (au_s + auIsMine). packh ist für alle beschreibbar, darum kein SQL nötig.
- Speicher: packh[Haupt-Packliste].dx_<t> = {d, old, why, by, t} über pkHSet (geht auch ohne Netz). `dxFix()` nach pkArtFix und vor jedem draw (Hülle wird nach dem Laden gesetzt, weil draw in einem späteren Skript steht): die neueste Änderung setzt p.de (Original in p._deB). Wird danach ein neuer oder geänderter Packschein hochgeladen (p.t / p.mod.t / Verlängerung), gilt wieder die PDF.
- Anzeige wer/wann/warum: Packliste (gelber Kasten + „Frühere Änderungen“), Auftrags-Seite (Kasten + Verlauf), Meine Aufträge (Zeitleiste „Dispo-Ende geändert“). Test `tests/dx_t.js`.

## 1.208 – Abgleich als Excel in „Meine Aufträge“
- Knopf „Abgleich als Excel“ im geöffneten Auftrag (au.js `auOpenView`, über „Nachricht ans Lager“) für den eigenen Auftrag (`auIsMine`) oder mit pk_s + ret_s. Ruft `abgXl(p)` auf, gleiche Datei wie im Auftragskonto. PL dürfen pack/retour lesen (app_see('au')), darum kein SQL nötig. Test `tests/auxl_t.js`.

## Sicherung 5.12. (keine App-Version)
- Nächtliche Sicherung schlug am 1., 2. und 5.12. fehl: `sicherung_docs` → 500 „statement timeout“ (57014), weil 200 Einträge pro Abruf mit Fotos/OCR-Bildern zu groß wurden. `sicherung/sichern.mjs`: holt jetzt 100 pro Abruf, bei Zeitgrenze an derselben Stelle halb so viele (bis 1), danach wieder mehr. Im Repo lager-sicherung- eingespielt, von Hand gestartet: 1663 Einträge, 9 Benutzer, erfolgreich.

## 1.209 – Packscheinnummer 0
- Fall (14.12.): PL schickte einen Packschein mit Nr. 0. Die App fand eine andere Packliste mit Nr. 0 (Packlisten-ID „0“) und wollte sie ersetzen („Packschein schon da“), obwohl der Auftrag ein anderer war.
- pkUpload: Nr. ohne Ziffer 1–9 (0, 00, leer) = keine Nummer → `P.ps=""`, ID `A<Auftrag>` (wenn schon vergeben: `A<Auftrag>-<Zeit>`, über `P._id` an pkConfirm, beim Speichern entfernt). Vergleich mit gleicher Nummer und pkMainFor nur mit echter Nummer; gleicher Auftrag → normaler Vergleich (Ersetzen / Zusatz / eigene). Zusatz ohne Nummer heißt „ohne Nr. 1“, „ohne Nr. 2“ … Test `tests/ps0_t.js`.

## 1.210 – Statistik (nur Admins) – stat.js, nach dx.js
- Entwurf https://claude.ai/artifact/BdrpkYpnNcaev32FRygqVg (Jürgen: „Der Durchschnitt … weglassen. Sonst super. Baue es ein.“). Einstieg: Karte „Berichte und Listen“, Zeile „Statistik“ nur bei `owner`; view "stat" (Route in build.py).
- Woche/Monat/Jahr + ‹ ›, eine Kennzahl per Auswahlliste (in localStorage `tpc_stat` gemerkt): Aufträge (Artikel gesamt in Stück – nur Einheit Stk –, Positionen, mit Zusatz, Verlängerungen), Packscheine (Haupt/Zusatz/geändert), Aufträge pro Projektleiter (Rangliste), Hergerichtet, Pünktlich (fin am/vor pkHDay), Abweichungen (pkDevRow), Retourscheine (+ Stück zurück), Dispo abgelaufen (Endretoure nach Dispo-Ende), Reparaturen (rz, Fremdverschulden), Defekte, Ersatzteile (etData), Fehlmaterial ausgetragen, Ausgemustert.
- Zählt: Aufträge/Packscheine/PL nach Dispo-Beginn; Rest nach Ereignis-Datum (Hinweis unter der Karte). Vergleich zum Zeitraum davor. PDF (pdf-lib, A4) mit Zahl, Vergleich, Balken, Details. Test `tests/stat_t.js`.

## 1.211
- Statistik „Hergerichtet – Stück gesamt“ war viel zu hoch (60.460 statt ~8.000): Bei Alternativen wurde die Artikelnummer (alt.a) statt der Menge (alt.n) addiert. Behoben, Test mit Alternative ergänzt.

## 1.212 – Nachfrage an PL merken (ask.js, nach stat.js)
- Im Nachfrage-Fenster (jvAskPlP/jvMailDlg) zählen Mail öffnen, Teilen und Text kopieren als „nachgefragt“ → docs `abask` {pk,ord,pl,by,t,how} (Standardregel, kein SQL).
- Anzeige: Auftragskonto grüner Vermerk unter „Nachfrage an …“ („Nachgefragt am …“ / „2× nachgefragt, zuletzt …“), Verlauf (Auftragskonto + Auftrags-Seite), Reiter „Fehlmaterial“ Schild „✉ nachgefragt TT.MM.“, „Zu viel zurück“ unter „Nachfrage an PL“ (`data-zaskp`). Test `tests/ask_t.js`.

## 1.213 – Nachfrage auch ohne Retourschein
- Jürgen: Nachfrage nur im Abgleich, bei abgelaufener Dispo braucht man erst einen Retourschein. Neu (ask.js): Lager Übersicht „Dispo abgelaufen“ → Knopf „✉ Nachfrage an <PL>“ unter jeder Zeile (neben „Dispo-Ende ändern“) + Schild „✉ nachgefragt TT.MM.“ in der Zeile; Packliste-Kopf: Vermerk + Knopf, wenn Dispo abgelaufen, nach Endretoure etwas fehlt oder schon nachgefragt wurde. Gleicher Mailtext (jvAskPlP: „Das Material ist bei uns noch nicht zurück …“), wird gleich gemerkt.

## 1.214 – Beim Prüfen: Mail an PL mit Abgleich + Fotos
- Auftragskonto, unter der Karte „Wartet auf Prüfung“: Knopf „✉ Mail an <PL> · Abgleich + Fotos“ (ask.js `askMailPr`) → bekanntes Fenster „Per Mail senden“ der Endretoure (rMailAsk), Empfänger = PL, „Abgleich mit Packliste“ angehakt. Neu im Fenster (abgMailOpt-Hülle): „Fotos einzeln anhängen (n)“ – Retourschein-Fotos als JPG (`rFotoFiles`), zusätzlich zu den Fotos in der Excel. retXl(share.fo) hängt sie beim Teilen an; geht Teilen nicht, werden sie mit gespeichert (build.py-Ersetzung).
- defauf_t: Karte „Berichte und Listen“ hat bei Admins jetzt zusätzlich „Statistik“.

## 1.215 – Teilen robust + Knopf blau
- Am PC kam beim Knopf „Mail an … · Abgleich + Fotos“ „Excel konnte nicht erstellt werden“: navigator.share scheiterte (Antipp-Erlaubnis nach dem Erstellen abgelaufen bzw. Excel-Dateien am PC nicht teilbar) und landete im allgemeinen Fehler von retXl.
- Neu `rShareFiles` (ask.js, in retXl über build.py): direkt teilen, wenn erlaubt; sonst Fenster „Dateien sind fertig“ mit „Jetzt teilen“ (frisches Antippen) bzw. „Dateien speichern + Mail öffnen“ (mailto mit Betreff/Text, Dateien aus Downloads anhängen). Gilt auch für „Per Mail senden“ am Retourschein. Knopf „Mail an …“ jetzt blau hinterlegt.

## 1.216 – Mail mit Anhängen am PC (.eml für Outlook)
- 1.215 am PC: „Jetzt teilen“ ging nicht (klassisches Outlook ist kein Teilen-Ziel), mailto kann keine Anhänge. Neu im Fenster „Dateien sind fertig“: „Mail mit Anhängen erstellen (Outlook)“ → `rEmlFile` baut eine .eml (X-Unsent: 1, Betreff/Text UTF-8, Anhänge base64, Dateinamen ohne Umlaute). Gespeicherte Datei öffnen → Outlook zeigt den fertigen Entwurf mit allen Anhängen. „Nur Dateien speichern + Mail öffnen“ bleibt als Ausweg. Test in `tests/ask_t.js`.

## 1.217 – Am PC: Anhänge herunterladen + normale Mailvorlage
- Jürgen: „Nein, so will ich das nicht. Mach bitte eine normale Mailvorlage dafür und lade die Anhänge in der App herunter. Ich zieh sie mir dann in die Mail hinein.“ → .eml-Weg entfernt (Knopf weg; `rEmlFile` bleibt ungenutzt im Code). rShareFiles: am PC (kein iPhone/iPad/Android) ohne Zwischenfenster alle Anhänge speichern und mailto mit Betreff, Text und Liste „Anhänge:“ öffnen. Handy/Tablet: Teilen wie bisher, sonst Fenster mit „Jetzt teilen“ / „Anhänge herunterladen + Mail öffnen“.

## 1.218 – „Mail an … · Abgleich + Fotos“ = sofort Outlook-Mail
- Jürgen: „Den Retourschein lass weg. Nur den Abgleich und die Fotos … immer mit ‚Mail mit Anhängen erstellen (Outlook)‘, automatisch.“ → askMailPr: Klick erstellt Abgleich-Excel (abgXlFile) + Retourschein-Fotos (rFotoFiles) und lädt sofort eine .eml (rEmlFile, X-Unsent) herunter. Kein Fenster, kein Retourschein-Excel. Betreff „Abgleich Auftrag … – …“, Text mit Abgleich-Zusammenfassung, Fotoanzahl, Bemerkungen. Vermerk „per Mail gesendet“ am Retourschein. „Per Mail senden“ am Retourschein selbst unverändert (1.217).

## 1.219 – Mailtext beim Prüfen nach Jürgens Vorlage
- Betreff „Retourschein <Veranstaltung> – Auftragsnummer <Nr>“. Text: „Hallo, / anbei der Abgleich für folgende Veranstaltung: / Veranstaltung / Auftragsnummer / Status (Alles Zurück | Fehlmaterial (n Stück) | n Stück zu viel zurück) / Positionen: n (Stück raus)“, bei Abweichungen Liste Fehlmaterial / Zu viel zurück, „Bemerkungen: …“ (vom Retourschein), „Die vollständige Liste ist als Excel-Datei im Anhang.“, Gruß + Name.

## 1.220 – Mail beim Prüfen als HTML (fett/farbig)
- rEmlFile(…, html): multipart/alternative (Text + HTML). Veranstaltung und Auftragsnummer fett, Status fett in Grün (Alles Zurück) / Rot (Fehlmaterial) / Orange (zu viel), Listen „Fehlmaterial“/„Zu viel zurück“ mit fetter Menge, „Bemerkungen:“ fett, Calibri 11 pt wie Outlook.

## 1.221 – Veranstaltung umbenennen (ren.js, nach ask.js)
- Anlass (17.12., per Sprache): „Silvesterpfad Materialdispo nicht verrechnen“ stand überall, auch auf Etiketten. Packliste-Kopf: „✎ Umbenennen“ (nur pk_b). pack.ev = neu, pack.ev0 = Name aus epirent, pack.evR = [{old,neu,by,t}]; alle Retourscheine des Auftrags (pkRets) bekommen ev = neu. pkReplace behält den eigenen Namen (ev0 = Name der neuen PDF). Kopf zeigt „In epirent: …“, Dialog hat „Name aus epirent“. Verlauf: Auftragskonto (über askEv), Auftrags-Seite. Test `tests/ren_t.js`.

## 1.222 – Recht „Zuordnen“ (abg_z)
- Anlass (17.12., per Sprache): eine Kollegin am Lager-Tablet konnte „Zu viel zurück“ anderen Baustellen zuordnen. Neues Recht „Zuordnen“ in Benutzerverwaltung → Abgleich (RK + rMx). Ohne Recht (Admin darf immer): in „Zu viel zurück“ (abgZvView) keine Knöpfe „Zu … zuordnen“, „Anderer Auftrag …“, „Rückgängig“ + gelber Hinweis; zuo/zundo prüfen zusätzlich. Vorschläge ansehen, Notiz, Nachfrage gehen weiter. Nur in der App geprüft (abzu-Tabelle unverändert, wie abg_p). Recht gilt für das angemeldete Konto – am Lager-Tablet also für dessen Titel (Lagerarbeiter), egal welcher Name gewählt ist. Test `tests/abgz_t.js`.

## 1.223 (17.12., per Sprache)
- Nach „Herrichten abgeschlossen“ / „Zusatz hergerichtet“ mit Abweichungen keine Frage „Soll … eine Info bekommen?“ mehr – die PL sehen die Abweichungen in der App. (pkMail bleibt über das Menü erreichbar.)
- Zuordnung „Rückgängig“ löscht nicht mehr, sondern setzt abzu.undone={by,t}: zählt nicht mehr (abgBal, „Bestätigt“), bleibt aber im Verlauf durchgestrichen mit „rückgängig gemacht von …, TT.MM.“; Excel-Verlauf/Zuordnungen mit Vermerk. Früher gelöschte Zuordnungen sind weg (nichts mehr zum Anzeigen). Test in `tests/abgz_t.js`.

## 1.224 – Packliste mit Zusätzen: „Eine Liste für alles“ (pkc.js, nach ren.js)
- Vorschlag C (Entwurf https://claude.ai/artifact/EPn2LhAo7nR3mMM7x74FAu, „C ausgearbeitet“), Jürgen: „Ja Bau es so.“ Nur bei Packlisten MIT Zusatz. Hülle um packOpenView: alle Abschnitte offen, gemeinsamer Filter (pkFS.filt aller Abschnitte, Standard „Noch offen“), danach DOM: Kacheln je Packschein/Zusatz (3 pro Reihe, Fortschritt, Herricht-Tag; Antippen = nur dieser), Filter „Alle (n) / Noch offen (n)“, EIN Scan-Knopf (erster .pkfscan verschoben). In den Abschnitten ausgeblendet: Kacheln/Balken/Chips/Scan/Zuklappen. Abgeschlossene: bei „Noch offen“ ganz weg, bei „Alle“ klein und grau. Komplett aber offen → „Abschließen“ in der Kopfzeile (pkFinish/pkZFinish).
- Rückgängig: Zeile pkc.js in build.py entfernen (oder window.PKC_OFF=true). Alte Tests (mfoto_t, pkscan_t, pv_t, zus_t, zx_t) setzen PKC_OFF, neuer Test `tests/pkc_t.js`.

## 1.225 – Packliste mit Zusätzen: zurück zur alten Ansicht
- Jürgen (17.12.): „Mach es rückgängig.“ pkc.js aus build.py genommen (Datei bleibt in _quelle, Test als tests/_aus_pkc_t.js.txt). Ansicht wie vor 1.224; alle anderen Änderungen bleiben.

## 1.226 – Manuelle Artikel aus der Packliste zählen im Abgleich
- Fall 21.12.: „Halbschelle Alu“ (Retourschein-Kachel „Aus der Packliste · manuell“) gezählt 2, Kachel blieb „0 von 2“. Ursache: In der Packliste hat der Artikel eine epirent-Nummer, die nicht in der App-Artikelliste steht → Abgleich-Schlüssel = Nummer; der manuell gezählte Eintrag hatte keine Nummer → Schlüssel = Name → keine Übereinstimmung (der Rollwagen ohne Nummer ging).
- Neu: Zählen gibt die Nummer aus der Packliste mit (base.nr = e.code). abgBal ordnet gezählte Einträge ohne Nummer per gleichem Namen dem Packlisten-Eintrag mit Nummer zu – bereits gezählte Retourscheine stimmen damit sofort. Test `tests/hs_t.js`.

## 1.227 – Info zum Herrichten nachträglich pro Zusatz
- Zahnrad eines Zusatzes → „Info zum Herrichten hinzufügen · nur dieser Zusatz“ (Recht pk_b) → pkHiDlg(p,null,ps) speichert hi_… mit z=Zusatz-Nr. Anzeige wie bisher im orangen Info-Kasten oben mit Schild „Zusatz <Nr>“, im PDF und an den Monteur. Test `tests/pkzhi_t.js`. (pkhi_t „Kasten ganz oben“ schlug schon vorher fehl.)

## 1.228 – Info zum Herrichten beim jeweiligen Zusatz
- pkHiBox(P,zps): oben nur Infos ohne Zusatz (oder zu einem entfernten Zusatz); Infos mit z stehen im Block des Zusatzes direkt unter der Kopfzeile (Hülle um packOpenView in ren.js, Klasse .pkhiin), dort „+ Weitere Info“ mit data-hiz → neue Info für diesen Zusatz. PDF/Monteur unverändert. Test `tests/pkzhi_t.js`.

## 1.229 – Statistik: Tag + Personen
- Neuer Zeitraum „Tag“ (2-Stunden-Balken 6–20 Uhr, Vergleich Vortag).
- Gruppe „Personen“: „Hergerichtet nach Person (Stück)“ (`stHerP`: pro abgehakter Position h.t, Name aus h.by_as bzw. h.by, Menge inkl. Alternativen, nur Stück) und „Weggeräumt nach Person (Stück)“ (`stWegP`: aus dem Zählprotokoll `rlog`, jede Zählung mit Zeit und Menge d, Korrekturen negativ). Rangliste „Nach Person“ in Ansicht und PDF.
- `rLogPush` schreibt jetzt auch `by_as` (Tablet-Name) ins Protokoll. Ältere Tablet-Zählungen laufen unter dem Tablet-Konto.

## 1.230 – Statistik: Datum unter den Balken
- Monat: unter „KW nn“ klein der Zeitraum (z. B. 14.12.–20.12., am Monatsrand gekürzt); Woche: unter Mo–So das Datum. Auch im PDF.

## 1.231 – Tempo Lager Übersicht
- `abgBal` wird pro Auftrag innerhalb eines Durchlaufs zwischengespeichert (Wrapper in ren.js, gilt bis setTimeout 0). Vorher rief `abgMoreElse` für jeden fehlenden Artikel alle Aufträge neu ab (Test mit 20 Aufträgen: 6540 Aufrufe, 800 ms → 9 ms; 120 Aufträge: Minuten → 40 ms).

## 1.232 – Abgleich-Excel ohne Vorschläge in der Bemerkung
- In der Spalte „Bemerkung“ stehen keine „Vorschlag: … zu viel bei …“ / „fehlen bei …“ / „kein Vorschlag“ mehr. Blatt „Zu viel – Zuordnungen“ unverändert.

## 1.233 – Abgleich-Excel ohne Blatt „Zu viel – Zuordnungen“
- Das zweite Blatt (mit Vorschlägen und Zuordnungen) wird nicht mehr erzeugt.

## 1.234 – Retourschein „Aus der Packliste“ sortiert wie beim Herrichten
- `rPkSec` sortiert die Artikel nach `pkRanks()` (Gruppen/Untergruppen der Artikelliste), ohne Treffer in Packschein-Reihenfolge; manuelle Artikel bleiben am Ende. Test rsort_t.

## 1.235 – Mail-Vorlage (.eml) mit Absender Lager
- `rEmlFile` schreibt „From: Lager <lager@thepowercompany.at>“ (Konstante R_FROM in ask.js).
- 1.236: Adresse korrigiert auf lager@thepowercompany.at; 1.235 hatte einen Syntaxfehler (async vor dem Kommentar) – App startete nicht.

## 1.237 – Projektleiter: „Kann nicht geklärt werden“
- Neue Antwort `nk` im PL-Dialog (au.js). Speichert plaw mit read.auto (kommt nicht als ungelesen ans Lager) und fmx was:"nk" (kein Austragen, zählt als erledigt; fmHead „erledigt“). Anzeige im Auftragskonto/Abgleich mit Name, Datum, Begründung.

## 1.238 – Auftrag erledigt, wenn jedes Fehlmaterial einen Ausgang hat; Art.-Nr. beim Austragen
- `auInfo`: fmOk = Endretoure da und fmOpenQ<=0 für alle fehlenden Artikel → done, Label „Geklärt“, Fehlmaterial-Karte grün „geklärt ✓“ (ohne Antworten-Knopf).
- `ausFmNr`: fehlt code → aus k („c:…“) oder eindeutiger Name in rkat.

## 1.239 – Zu prüfen: nur „Ansehen“
- In der Liste „Zu prüfen“ gibt es keinen „Geprüft“-Knopf mehr, nur „Ansehen“ (Abgleich, dort „Geprüft“). Ausnahme: Retourschein ohne Packliste behält „Geprüft“.

## 1.240 – Jahresbericht als PDF
- Statistik: Knopf „Jahresbericht <Jahr> als PDF (alle Statistiken)“ (`stJbPdf`): Seite 1 Übersicht aller Kennzahlen nach Gruppen (Jahr, Vorjahr, Veränderung, Spitze der Ranglisten), danach je Kennzahl eine Seite wie „Als PDF speichern“ (Jahr, Verlauf nach Monat). Jahr = in der Jahresansicht gewähltes Jahr, sonst aktuelles. `stPdf(C,per)`, `stHint(key)`.

## 1.241 – Jahresbericht angepasst + Fehlmaterial verrechnet/nicht geklärt
- Jahresbericht ohne Gruppe „Personen“ (keine Ranglisten nach Person). Lager: Hergerichtet (Positionen), Hergerichtet (Stück), Weggeräumt (Stück) – Summen ohne Namen.
- Neue Kennzahl `fma` „Fehlmaterial verrechnet / nicht geklärt“: fmx was verr/weg/nk nach Eintragstag, Summen je Art und Liste pro Auftrag mit Artikeln, Nr., Notiz. stPdf bricht Details auf Folgeseiten um.

## 1.242 – Pünktlich hergerichtet korrigiert; Jahresbericht ohne Namen
- `stPue`: Plantag = max(pkHDay, Tag an dem der Packschein in die App kam). Analyse Sicherung 22.12.: 34 von 65 Packscheinen kamen erst am/nach Dispo-Beginn; 10 davon am selben Tag hergerichtet, wurden aber als zu spät gezählt. Neue Zeile „davon Packschein kam erst nach dem Plantag“.
- Jahresbericht Übersicht: keine „Spitze bei …“-Zeilen.

## 1.243 – Weggeräumt ohne gelöschte Retourscheine
- `stWegP` ignoriert rlog-Einträge, deren Retourschein gelöscht ist (Sicherung 22.12.: 7 gelöschte Scheine mit 751 Stk wurden doppelt gezählt).

## 1.244 – Pünktlich hergerichtet: letzter Haken + Nachfrist bei spätem Packschein
- `stPue`: fertig = Tag des letzten Hakens (falls vor dem Fertig-Knopf); kam Packschein am/nach Plantag → bis nächster Werktag. Echte Daten 2026: 57 von 65 (88 %) statt 41 (63 %).

## 1.245 – Fehler-Melder, Tempo, Tests aufgeräumt
- Fehler-Melder: shim.js fängt error/unhandledrejection (max. 15/Sitzung, dedupliziert) → docs „errlog“. err.js: Liste „Fehler-Melder“ in Berichte und Listen (nur owner), gruppiert, löschbar. Test err_t.
- Tempo: artCode gemerkt (Map), pkRets über Index nach Auftragsnummer (ren.js). Belastungstest mit 6× echten Daten: Startseite 660 → 140 ms, Lager Übersicht 600 → 200 ms.
- Tests: feste Versionsprüfungen auf APPV aus shim.js umgestellt, alte Scratchpad-Pfade → $SP, herr_t ohne PL-Info-Frage, defauf_t mit neuen Zeilen. pack_t braucht pk_beispiel.pdf (fehlt).

## 1.246 – Warnung bei langsamem Start
- err.js: misst Zeit vom Öffnen bis Aufträge geladen (bzw. 2 s nach Anmeldung ohne Aufträge); über 3 s → errlog „Langsames Laden: x s … (n Aufträge, m Retourscheine · Netz)“. Nicht, wenn das Anmeldefenster kam.

## 1.247 – Fehlmaterial: „Zuordnen“-Fenster, Lager kann „Kann nicht geklärt werden“
- Lager Übersicht Reiter Fehlmaterial: je Artikel nur Name, Menge und Knopf „Zuordnen“ (`fmZuDlg`): alle Baustellen, wo er fehlt (Auftrag, PL, Endretoure/Dispo, Nachfrage), je „Was ist mit …?“ (fmDlg) und „Abgleich“; Vorschläge „x kamen bei Y zu viel zurück – hier zuordnen“ (abzu, Recht abg_z).
- fmDlg: neue Option „nk“ (Kann nicht geklärt werden) – erledigt, nichts austragen.

## 1.248 – Packschein mit zweizeiliger Tabellen-Kopfzeile
- pkparse: Tabelle beginnt auch, wenn „Pos.“ und „Anzahl“ in einer Zeile und „Bezeichnung“ in der nächsten stehen (Packschein 20270053 Nachtslalom Flachau wurde abgelehnt: „Keine Positionen gefunden“). Test-Skript tests/pkhead2_t.js.txt (PDF liegt nicht im Repo).

## 1.249 – Schnellerer Start
- Anlass: errlog 23.–26.12.: 8× „Langsames Laden“ 3,6–5,6 s bei nur 68 Aufträgen. Ursache nicht Datenmenge, sondern Startablauf.
- `libpatch.py` (letzter Patch in build.py): exceljs, zxing, barcode-detector nicht mehr im Kopf. `libXl()`/`libScan()` (shim.js) laden bei Bedarf, `libBg()` 2 s nach den Aufträgen im Hintergrund. Neue Stellen mit ExcelJS/ZXing/BarcodeDetector müssen vorher `await libXl()` bzw. `await libScan()` aufrufen.
- DBX: beim ersten SUBSCRIBED kein komplettes `reload()` mehr, sondern `catchUp()` (nur docs mit updated_at seit Öffnen −10 Min.); Wiederverbinden und 5-Min.-Netz laden weiter alles.
- `afterLogin`: eigenes Profil, alle Profile und die wichtigsten Sammlungen (`DBX.prefetch`) gleichzeitig.
- Fehler-Melder: „Langsames Laden“ in einer Karte, mit Dauer je Schritt (`TM`/`tmark`). Zählt nicht, wenn die App beim Start im Hintergrund war.
- Test `tests/start_t.js` (ALT=/pfad/alte index.html zum Vergleich). fakesb.js kann jetzt `.gt`.

## 1.250 – Fehlmaterial erst mit abgeschlossener Endretoure
- Wunsch Jürgen 27.12.: nicht mehr schon bei abgelaufener Dispo. `abgMissing()` (Reiter, Zuordnen, Wochenbericht „Noch offen“) und `auInfo().missShow` nur noch mit `B.hasEnd`.
- Dispo abgelaufen ohne Endretoure: neues `auInfo().outShow` → „noch unterwegs“ (Meine Aufträge, PL „Zu erledigen“; PL kann weiter pro Artikel antworten). Auftrags-Seite, Material-Filter und Nachfrage-Text sprechen dann nicht mehr von Fehlmaterial.
- Test `tests/fehl_t.js`.

## 1.251 – Aufträge nach Projektleiter (Chef-Wunsch)
- `aupl.js`, View „aupl“: Karte je Projektleiter (Anzahl, Dispo abgelaufen, Fehlmaterial, nicht hergerichtet, kommt noch), aufklappbar, Klick öffnet den Auftrag. PDF `aplPdf()` (Übersicht + Liste je Projektleiter). Recht au_s.
- „Laufend“ = `auInfo().done===false`, gleiche Zahl wie „Meine Aufträge – Laufend“.
- Einstieg: Knopf in „Meine Aufträge“ (#aplgo) und Zeile in „Berichte und Listen“ (#jvapl). Test `tests/aupl_t.js` (SEED= für echte Daten).

## 1.252 – Startbild ohne Hexe
- splashpatch.py: Silhouette und Flug-Animation entfernt; Logo-Zoom und Schnee/Silvester bleiben.

## 1.253 – ID beim Defekt-Melden im Retourschein
- `dxDefDlg`: Feld „ID“ mit Scannen (prüft, ob das Etikett zum Artikel passt). Bei Artikeln „Mit ID“ offen, sonst über „+ ID angeben“. Gespeichert wie im normalen Formular: anr „1048–36“. Direkt vorher gescannte ID (`dxScanNote`) ist vorausgefüllt. Rückfrage, wenn die ID schon offen gemeldet ist.
- Artikel „Mit ID“: „+“ legt pro Stück eine eigene Meldung an (vorher n+1). „−“ nimmt die letzte eigene Meldung. Test `tests/defid_t.js`.

## 1.254 – Suche, „Nicht im Packschein“, alle Defekte im Retourschein, Blatt „Defekte“
- **Artikelsuche überall gleich** (`suche.js`: `aqScore`, `aqFind`): Wörter in beliebiger Reihenfolge, Zahlen ohne Einheit und genau („63 25“ → 63A Kabel 25m, 25 ≠ 125), Artikelnummer ab Anfang. Artikelliste, Retourschein, Herrichten, Defekt, Ersatzteile, Meine Aufträge, Jarvis.
- **Block „Nicht im Packschein“** (`nip.js`): orange unter allen Packscheinen, eigener Knopf, kein Abschließen, jederzeit änderbar (`pkXFin` sperrt nicht mehr). Daten unverändert `packh.x_*`; `z` nur noch bei Alteinträgen (Hinweis). Abgleich-Excel (Spalte Bemerkung) und Mail an den PL mit Vermerk.
- **Defekte im Retourschein** (`dxRetFor`, `dxRetExtra`, `dxRetAll`): auch über „Defekt melden“ gemeldete, nur bei dem Retourschein, der beim Melden offen war (war keiner offen: beim nächsten danach). Zuordnung über Auftragsnummer, ohne Nummer über exakt gleichen, eindeutigen Veranstaltungsnamen. + und − im Zahlenfeld betreffen weiter nur die beim Zählen gemeldeten.
- **Blatt „Defekte“** kommt immer, Offene als „Noch in Reparatur“; Fotos im Blatt, nicht einzeln in der Mail.
- Test: `such_t.js`; angepasst: extra_t, zx_t, pv_t, defx_t, defauf_t.

## 1.255 – Meine Aufträge: Neueste oben
- `auList`: zuerst rote (Fehlmaterial, Dispo abgelaufen, verspätet; ältester Herrichttag oben), danach laufende nach Anlegedatum `p.t`, neuester oben; Erledigte nach Dispo-Ende, neuester oben.

## 1.256 – Mail beim Prüfen ohne Packliste, Hinweis „Defekte“ auf der Excel-Hauptseite
- „Zu prüfen“: Endretoure ohne Packliste hat jetzt „✉ Mail an Projektleiter · Retourschein + Fotos“ (`askMailBtnR`, `askMailRet` in ask.js): .eml mit Retourschein-Excel (`retXl(r,{mk:1})` gibt die Datei zurück, ohne Herunterladen) und Fotos. Projektleiter ist ohne Packliste nicht bekannt, Empfänger trägt man in Outlook ein.
- Gibt es das Blatt „Defekte“, steht oben auf der Hauptseite (Abgleich und Retourschein) eine Zeile „Defekte“ mit Anzahl, Stand und Link aufs Blatt (`dfaXlInfo`, `dfaXlLink`, `dfaSum` in defauf.js; `xlhpatch.py`).
- „Geprüft“-Fenster: veralteter Satz („erst ins Excel, wenn alle erledigt sind“) berichtigt.
- Test `tests/rxmail_t.js` (echtes ExcelJS, EX=Pfad).

## 1.257 – Fehler-Melder: „Can't find variable: $“ (30.12.)
- Seite kam langsam an; `jvClock` (jede Sekunde) lief, bevor der letzte Script-Teil mit `$` da war. Harmlos, jetzt abgefangen.
- Test `tests/langsam_t.js` (DELAY= ms Pause vor dem letzten Script).

## 1.258 – Mail-Vorlage ohne festen Absender (30.12.)
- Senden über lager@thepowercompany.at wurde von Exchange abgelehnt (SendAsDenied, fehlendes Recht „Senden als“). `rEmlFile` schreibt keine From-Zeile mehr; `R_FROM` entfernt. Jürgen trägt den Absender in Outlook selbst ein.

## 1.259 – Blatt „Defekte“: Gesamt-Zeile
- Unter der Übersichtstabelle steht „Gesamt“ mit Stück, offen/erledigt und ganzer Reparaturzeit („bisher“, solange etwas offen ist). Erfasste Zeit bei Ausgemusterten wird jetzt angezeigt (vorher „–“, aber in der Summe enthalten).

## 1.260 – Chef = Projektleiter Übersicht, Rechte für die Statistik
- `plTitle(id,t)` (pl.js): Titel mit „Projektleiter“ oder Titel „Chef“ (id chef) → Projektleiter Übersicht statt Lager Übersicht (Jürgen: Chef ist auch Projektleiter, Lager Übersicht braucht er nicht). Auch in der Namensliste der Projektleiter (pack.js).
- Neue Rechte `st_s` (Statistik sehen) und `st_p` (mit Personen: herp, wegp), pro Titel und Person; Admins immer. `stMay`, `stMayP`, `stGroups`. Zeile „Statistik“ auch unten in Projektleiter und Werkstatt Übersicht (`stAddCard`).
- **statistik.sql** (Jürgen führt aus): eigene Lese-Regel `docs_read_statistik` für col rlog mit st_p (can_read NICHT verändert) und beide Häkchen beim Titel Chef. Ohne SQL zeigt „Weggeräumt“ „noch nicht freigegeben“, der Rest geht mit Häkchen von Hand.
- Tests `tests/strecht_t.js`, `tests/pg/sql_statistik_test.py`.

## 1.261 – Benutzerverwaltung: „Ehemalige“
- Gesperrte stehen eingeklappt ganz unten (`uEx`, `exOpen`, Umbau in `userBlock`; Verschieben in xlhpatch.py), Knopf „Wieder freigeben“. Ehemalig = nicht aktiv UND war schon angemeldet (docs `users`) oder hat einen Titel; ganz neue Konten bleiben oben zum Freigeben.
- Komplettes Löschen bewusst nicht gebaut (Jürgen: „nur 1“): sonst fehlen die Namen in alten Einträgen („…“).
- Test `tests/exus_t.js`.

## 1.262 – Push „Neue Benutzer“
- Neue Art `nu` (push.js `PUSH_T`, nicht im Titel-Raster: `PUSH_TT`): darf, wer Recht `v_user` hat (Titel oder Extra) oder Admin ist; Schalter in Einstellungen → Benachrichtigungen. Ziel `nu` öffnet die Benutzerverwaltung.
- **neubenutzer.sql** (Jürgen führt aus): Auslöser `push_neuer_benutzer` auf profiles (insert, nicht aktiv). **Edge Function `push/index.ts` muss ersetzt werden** (neue Art erlaubt).
- Tests: sql_push_test.py, pushfn_t.mjs, push_t.js.
