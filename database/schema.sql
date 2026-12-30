-- ============================================================================
-- Wereat — Schéma de base de données (Supabase / PostgreSQL)
-- Tables : profiles, partners, places, crowd_reports, visits,
--           points_ledger, rewards, redemptions,
--           group_sessions, group_locations, group_votes, push_tokens
-- ============================================================================

create extension if not exists "uuid-ossp";
-- Optionnel (géofencing avancé) : create extension if not exists postgis;

-- ---------------------------------------------------------------------------
-- 1. Profils utilisateurs (complète auth.users de Supabase)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nom text not null,
  prenoms text not null,
  date_naissance date not null,
  email text not null unique,
  telephone text not null unique,
  points integer not null default 0 check (points >= 0),
  has_onboarded boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 2. Partenaires (commerçants affiliés au programme de fidélité universel)
-- ---------------------------------------------------------------------------
create table if not exists public.partners (
  id uuid primary key default uuid_generate_v4 (),
  name text not null,
  category text not null, -- boulangerie, kebab, cafe, restaurant, fast_food, hotel…
  logo_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 3. Lieux (points d'intérêt affichés sur la carte)
-- ---------------------------------------------------------------------------
create table if not exists public.places (
  id uuid primary key default uuid_generate_v4 (),
  partner_id uuid not null references public.partners (id),
  name text not null,
  type text not null check (type in ('restaurant','fast_food','bakery','kebab','salad_bar','hotel','cafe')),
  description text default '',
  address text not null,
  latitude double precision not null,
  longitude double precision not null,
  price_range integer not null check (price_range between 1 and 3),
  rating double precision default 0,
  rating_count integer default 0,
  photos text[] default '{}',
  menu jsonb default '[]'::jsonb, -- [{id,name,description,price,category,photo,available}]
  diet_tags text[] default '{}', -- halal, casher, vegetarien, sans_gluten, vegan, sans_lactose, sans_arachides, sans_huile_de_palme (enrichis via Open Food Facts)
  phone text,
  website text,
  supports_reservation boolean default false,
  supports_pickup boolean default false,
  promo jsonb, -- bannière publicitaire gérée côté back-office
  opening_hours text default '',
  base_crowd text not null default 'moderate' check (base_crowd in ('low','moderate','high')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists places_geo_idx on public.places (latitude, longitude);
create index if not exists places_type_idx on public.places (type);
create index if not exists places_tags_idx on public.places using gin (diet_tags);

-- ---------------------------------------------------------------------------
-- 4. Signalements d'affluence (crowdsourcing, temps réel)
-- ---------------------------------------------------------------------------
create table if not exists public.crowd_reports (
  id uuid primary key default uuid_generate_v4 (),
  place_id uuid not null references public.places (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  level text not null check (level in ('low','moderate','high')),
  latitude double precision not null,
  longitude double precision not null,
  created_at timestamptz not null default now()
);

create index if not exists crowd_reports_place_time_idx
  on public.crowd_reports (place_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 5. Visites validées (géolocalisation + réponse au pop-up d'arrivée)
-- ---------------------------------------------------------------------------
create table if not exists public.visits (
  id uuid primary key default uuid_generate_v4 (),
  user_id uuid not null references public.profiles (id) on delete cascade,
  place_id uuid not null references public.places (id) on delete cascade,
  arrived_at timestamptz not null default now(),
  latitude double precision not null,
  longitude double precision not null,
  crowd_level text check (crowd_level in ('low','moderate','high')),
  points_earned integer not null default 0,
  validated boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists visits_user_time_idx on public.visits (user_id, arrived_at desc);
create index if not exists visits_place_idx on public.visits (place_id);

-- ---------------------------------------------------------------------------
-- 6. Grand livre des Wereat Points (fidélité universelle, pot commun)
-- ---------------------------------------------------------------------------
create table if not exists public.points_ledger (
  id uuid primary key default uuid_generate_v4 (),
  user_id uuid not null references public.profiles (id) on delete cascade,
  delta integer not null, -- +10 visite validée, +5 signalement d'affluence, - coût récompense
  reason text not null,
  place_id uuid references public.places (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists ledger_user_time_idx on public.points_ledger (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 7. Catalogue de récompenses + échanges
-- ---------------------------------------------------------------------------
create table if not exists public.rewards (
  id uuid primary key default uuid_generate_v4 (),
  partner_id uuid not null references public.partners (id),
  partner_name text not null,
  title text not null,
  description text default '',
  cost_points integer not null check (cost_points > 0),
  image_url text,
  stock integer,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.redemptions (
  id uuid primary key default uuid_generate_v4 (),
  user_id uuid not null references public.profiles (id) on delete cascade,
  reward_id uuid not null references public.rewards (id),
  reward_title text not null,
  partner_name text not null,
  code text not null unique, -- code à présenter en caisse
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 8. Mode Groupe : sessions, positions partagées, votes collectifs
-- ---------------------------------------------------------------------------
create table if not exists public.group_sessions (
  id uuid primary key default uuid_generate_v4 (),
  name text not null,
  host_id uuid not null references public.profiles (id) on delete cascade,
  member_ids uuid[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.group_locations (
  session_id uuid not null references public.group_sessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  display_name text not null,
  latitude double precision not null,
  longitude double precision not null,
  updated_at timestamptz not null default now(),
  primary key (session_id, user_id)
);

create table if not exists public.group_votes (
  session_id uuid not null references public.group_sessions (id) on delete cascade,
  voter_id uuid not null references public.profiles (id) on delete cascade,
  place_id uuid not null references public.places (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (session_id, voter_id)
);

-- ---------------------------------------------------------------------------
-- 9. Tokens push (Firebase Cloud Messaging via Expo / edge function)
-- ---------------------------------------------------------------------------
create table if not exists public.push_tokens (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  expo_push_token text not null,
  fcm_token text,
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- Fonctions RPC
-- ============================================================================

-- Attribution de points (atomique) + mise à jour du solde du profil.
create or replace function public.award_points(
  p_user_id uuid,
  p_delta integer,
  p_reason text,
  p_place_id uuid default null
) returns integer
language plpgsql
security definer
as $$
declare
  new_balance integer;
begin
  insert into public.points_ledger (user_id, delta, reason, place_id)
  values (p_user_id, p_delta, p_reason, p_place_id);

  update public.profiles
  set points = points + p_delta
  where id = p_user_id
  returning points into new_balance;

  if new_balance < 0 then
    raise exception 'Solde de points insuffisant';
  end if;

  return new_balance;
end;
$$;

-- Échange d'une récompense contre des points (atomique, avec code généré).
create or replace function public.redeem_reward(
  p_user_id uuid,
  p_reward_id uuid
) returns uuid
language plpgsql
security definer
as $$
declare
  r record;
  v_code text;
  v_id uuid;
begin
  select * into r from public.rewards where id = p_reward_id and is_active;
  if not found then
    raise exception 'Récompense introuvable';
  end if;
  if r.stock is not null and r.stock <= 0 then
    raise exception 'Récompense en rupture de stock';
  end if;

  perform public.award_points(p_user_id, -r.cost_points, 'Échange : ' || r.title);

  v_code := 'WRT-' || upper(substring(encode(gen_random_bytes(4), 'hex') from 1 for 6));

  insert into public.redemptions (user_id, reward_id, reward_title, partner_name, code)
  values (p_user_id, p_reward_id, r.title, r.partner_name, v_code)
  returning id into v_id;

  if r.stock is not null then
    update public.rewards set stock = stock - 1 where id = p_reward_id;
  end if;

  return v_id;
end;
$$;

-- ============================================================================
-- Realtime (affluence live) : publier les insertions de signalements
-- ============================================================================
alter publication supabase_realtime add table public.crowd_reports;
alter publication supabase_realtime add table public.group_locations;
alter publication supabase_realtime add table public.group_votes;
