
## 1.254 – Suche, „Nicht im Packschein“, alle Defekte im Retourschein, Blatt „Defekte“
- **Artikelsuche überall gleich** (`suche.js`: `aqScore`, `aqFind`): Wörter in beliebiger Reihenfolge, Zahlen ohne Einheit und genau („63 25“ → 63A Kabel 25m, 25 ≠ 125), Artikelnummer ab Anfang. Artikelliste, Retourschein, Herrichten, Defekt, Ersatzteile, Meine Aufträge, Jarvis.
- **Block „Nicht im Packschein“** (`nip.js`): orange unter allen Packscheinen, eigener Knopf, kein Abschließen, jederzeit änderbar (`pkXFin` sperrt nicht mehr). Daten unverändert `packh.x_*`; `z` nur noch bei Alteinträgen (Hinweis). Abgleich-Excel (Spalte Bemerkung) und Mail an den PL mit Vermerk.
- **Defekte im Retourschein** (`dxRetFor`, `dxRetExtra`, `dxRetAll`): auch über „Defekt melden“ gemeldete, nur bei dem Retourschein, der beim Melden offen war (war keiner offen: beim nächsten danach). Zuordnung über Auftragsnummer, ohne Nummer über exakt gleichen, eindeutigen Veranstaltungsnamen. + und − im Zahlenfeld betreffen weiter nur die beim Zählen gemeldeten.
- **Blatt „Defekte“** kommt immer, Offene als „Noch in Reparatur“; Fotos im Blatt, nicht einzeln in der Mail.
- Test: `such_t.js`; angepasst: extra_t, zx_t, pv_t, defx_t, defauf_t.
