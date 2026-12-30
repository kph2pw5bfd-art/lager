-- TPC Lager App – Update: Push-Nachricht „Neuer Benutzer“ (ab App-Version 1.262)
-- In Supabase: SQL Editor -> New query -> alles einfügen -> Run. Nochmal ausführen schadet nicht.
-- Danach die Edge Function „push“ mit dem neuen Text ersetzen (sonst kommt noch keine Nachricht).
-- Meldet sich jemand neu an und wartet auf die Freigabe, bekommen alle mit „Benutzer freigeben/sperren“ eine Nachricht.
-- Ein Fehler beim Benachrichtigen verhindert NIE das Anmelden.

create or replace function public.push_neuer_benutzer() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  begin
    if not new.active then
      perform net.http_post(
        url := 'https://whfeipnyzffrejbakweb.supabase.co/functions/v1/push',
        body := jsonb_build_object('typ', 'nu', 'ziel', 'nu',
          'titel', 'Neuer Benutzer: ' || left(coalesce(nullif(trim(new.name), ''), 'ohne Namen'), 60),
          'text', concat_ws(' · ', 'wartet auf die Freigabe', nullif(left(new.email, 80), '')),
          'geheim', (select wert from push_cfg where k = 'geheim')),
        headers := jsonb_build_object('Content-Type', 'application/json',
          'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndoZmVpcG55emZmcmVqYmFrd2ViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMxNjE3MjUsImV4cCI6MjEwODczNzcyNX0.aUo3d2SyIzFX5-a4vQa37FxaBMBI10CzFfnF9roHl0U'));
    end if;
  exception when others then
    raise warning 'Push-Nachricht nicht ausgelöst: %', sqlerrm;   -- Anmelden geht trotzdem
  end;
  return new;
end $$;
revoke all on function public.push_neuer_benutzer() from public, anon, authenticated;
drop trigger if exists push_neuer_benutzer on public.profiles;
create trigger push_neuer_benutzer after insert on public.profiles for each row execute function public.push_neuer_benutzer();

select 'Fertig: Nachricht bei neuen Benutzern eingerichtet' as ergebnis;
