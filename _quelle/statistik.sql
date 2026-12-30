-- TPC Lager App – Update: Statistik-Rechte (ab App-Version 1.260)
-- In Supabase: SQL Editor -> New query -> alles einfügen -> Run
-- Einmal ausführen genügt. Nochmal ausführen schadet nicht.

-- 1) Wer „Statistik – Mit Personen“ hat, darf das Zählprotokoll lesen (nur lesen).
drop policy if exists docs_read_statistik on public.docs;
create policy docs_read_statistik on public.docs for select to authenticated
  using (col = 'rlog' and (select app_right('st_p')));

-- 2) Titel „Chef“ bekommt beide Häkchen.
update public.docs
   set data = jsonb_set(data, '{r}', coalesce(data->'r', '{}'::jsonb) || '{"st_s":true,"st_p":true}'::jsonb)
 where col = 'titel' and id = 'chef';

select data->>'name' as titel, data->'r'->>'st_s' as statistik, data->'r'->>'st_p' as mit_personen
  from public.docs where col = 'titel' and id = 'chef';
