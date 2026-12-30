-- ============================================================================
-- Wereat — Row Level Security (RLS) + policies
-- ============================================================================

alter table public.profiles        enable row level security;
alter table public.partners        enable row level security;
alter table public.places          enable row level security;
alter table public.crowd_reports   enable row level security;
alter table public.visits          enable row level security;
alter table public.points_ledger   enable row level security;
alter table public.rewards         enable row level security;
alter table public.redemptions     enable row level security;
alter table public.group_sessions  enable row level security;
alter table public.group_locations enable row level security;
alter table public.group_votes     enable row level security;
alter table public.push_tokens     enable row level security;

-- Trigger : créer le profil à l'inscription (auth.users -> public.profiles)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, nom, prenoms, date_naissance, email, telephone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nom', ''),
    coalesce(new.raw_user_meta_data->>'prenoms', ''),
    coalesce((new.raw_user_meta_data->>'date_naissance')::date, '2000-01-01'),
    coalesce(new.email, new.phone),
    coalesce(new.raw_user_meta_data->>'telephone', new.phone)
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Policies
-- ---------------------------------------------------------------------------

-- profiles : chacun lit/modifie son propre profil
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- partners & places & rewards : lecture publique, écriture back-office (service_role)
create policy "partners_read_all" on public.partners for select using (true);
create policy "places_read_all" on public.places for select using (is_active);
create policy "rewards_read_all" on public.rewards for select using (is_active);

-- crowd_reports : tout utilisateur authentifié peut signaler, tout le monde lit
create policy "crowd_insert_auth" on public.crowd_reports
  for insert with check (auth.uid() = user_id);
create policy "crowd_read_all" on public.crowd_reports
  for select using (true);

-- visits : chacun gère ses propres visites
create policy "visits_own" on public.visits
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- points_ledger : lecture seule pour le propriétaire (écriture via RPC security definer)
create policy "ledger_own" on public.points_ledger
  for select using (auth.uid() = user_id);

-- redemptions : chacun voit ses propres codes
create policy "redemptions_own" on public.redemptions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- groupe : membres d'une session voient la session, ses positions et ses votes
create policy "group_sessions_member" on public.group_sessions
  for all using (auth.uid() = host_id or auth.uid() = any (member_ids));
create policy "group_locations_member" on public.group_locations
  for all using (
    exists (select 1 from public.group_sessions g
            where g.id = session_id and (auth.uid() = g.host_id or auth.uid() = any (g.member_ids)))
  );
create policy "group_votes_member" on public.group_votes
  for all using (
    exists (select 1 from public.group_sessions g
            where g.id = session_id and (auth.uid() = g.host_id or auth.uid() = any (g.member_ids)))
  );

-- push_tokens : propriétaire uniquement
create policy "push_own" on public.push_tokens
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
