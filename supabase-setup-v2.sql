-- RéviseBF — mise à jour v2 (hors ligne, notifications, guide, administration)
-- À exécuter UNE FOIS dans Supabase → SQL Editor → Run (après supabase-setup.sql).

-- ========== RÔLES ==========
do $$ begin create type public.app_role as enum ('admin', 'user'); exception when duplicate_object then null; end $$;

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
alter table public.user_roles enable row level security;
grant select, insert, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
grant execute on function public.has_role(uuid, public.app_role) to authenticated;

drop policy if exists "roles: voir les siens ou admin" on public.user_roles;
drop policy if exists "roles: admin ajoute" on public.user_roles;
drop policy if exists "roles: admin retire" on public.user_roles;
create policy "roles: voir les siens ou admin" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));
create policy "roles: admin ajoute" on public.user_roles for insert to authenticated
  with check (public.has_role(auth.uid(), 'admin'));
create policy "roles: admin retire" on public.user_roles for delete to authenticated
  using (public.has_role(auth.uid(), 'admin'));

-- ========== PROFILS : activité, guide, rappels ==========
alter table public.profiles add column if not exists last_seen timestamptz;
alter table public.profiles add column if not exists heure_habituelle int not null default 18;
alter table public.profiles add column if not exists last_reminder_at timestamptz;
alter table public.profiles add column if not exists guide_vu boolean not null default false;
alter table public.profiles add column if not exists classe text;
alter table public.profiles add column if not exists suspendu boolean not null default false;
drop policy if exists "profil admin modifie" on public.profiles;
create policy "profil admin modifie" on public.profiles for update to authenticated using (public.has_role(auth.uid(), 'admin'));

-- ========== JETONS DE NOTIFICATION ==========
create table if not exists public.push_tokens (
  token text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.push_tokens enable row level security;
grant select, insert, update, delete on public.push_tokens to authenticated;
grant all on public.push_tokens to service_role;
drop policy if exists "jetons: les siens" on public.push_tokens;
create policy "jetons: les siens" on public.push_tokens for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ========== HISTORIQUE DES NOTIFICATIONS ==========
create table if not exists public.notifications_log (
  id uuid primary key default gen_random_uuid(),
  titre text not null,
  message text not null,
  lien text,
  cible text not null,
  envoyes int not null default 0,
  auteur uuid,
  created_at timestamptz not null default now()
);
alter table public.notifications_log enable row level security;
grant select on public.notifications_log to authenticated;
grant all on public.notifications_log to service_role;
drop policy if exists "notifs: admin lit" on public.notifications_log;
create policy "notifs: admin lit" on public.notifications_log for select to authenticated using (public.has_role(auth.uid(), 'admin'));

-- ========== RÉSULTATS (synchronisés depuis le téléphone) ==========
create table if not exists public.resultats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  classe text not null,
  matiere text not null,
  score int not null,
  total int not null,
  mode text not null,
  temps_ms int,
  joue_le timestamptz not null default now(),
  unique (user_id, joue_le)
);
alter table public.resultats enable row level security;
grant select, insert on public.resultats to authenticated;
grant all on public.resultats to service_role;
drop policy if exists "resultats: les siens" on public.resultats;
drop policy if exists "resultats: ajoute les siens" on public.resultats;
create policy "resultats: les siens" on public.resultats for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));
create policy "resultats: ajoute les siens" on public.resultats for insert to authenticated with check (user_id = auth.uid());

-- ========== TEXTES DE L'APPLICATION ==========
create table if not exists public.app_textes (
  cle text primary key,
  valeur text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.app_textes enable row level security;
grant select on public.app_textes to anon, authenticated;
grant insert, update, delete on public.app_textes to authenticated;
grant all on public.app_textes to service_role;
drop policy if exists "textes: lecture publique" on public.app_textes;
drop policy if exists "textes: admin écrit" on public.app_textes;
create policy "textes: lecture publique" on public.app_textes for select to anon, authenticated using (true);
create policy "textes: admin écrit" on public.app_textes for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- ========== CONTENU : MATIÈRES, LEÇONS, QUESTIONS ==========
create table if not exists public.matieres (
  id uuid primary key default gen_random_uuid(),
  classe text not null,
  slug text not null,
  nom text not null,
  emoji text not null default '📘',
  ordre int not null default 0,
  unique (classe, slug)
);
create table if not exists public.lecons (
  id uuid primary key default gen_random_uuid(),
  matiere_id uuid not null references public.matieres(id) on delete cascade,
  slug text not null,
  titre text not null,
  ordre int not null default 0
);
create index if not exists lecons_matiere_idx on public.lecons(matiere_id);
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  lecon_id uuid not null references public.lecons(id) on delete cascade,
  type text not null check (type in ('qcm', 'vf')),
  enonce text not null,
  choix jsonb,
  bonne int,
  vrai boolean,
  explication text,
  ordre int not null default 0
);
create index if not exists questions_lecon_idx on public.questions(lecon_id);

do $$ declare t text; begin
  foreach t in array array['matieres','lecons','questions'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('drop policy if exists "contenu: lecture" on public.%I', t);
    execute format('drop policy if exists "contenu: admin" on public.%I', t);
    execute format('create policy "contenu: lecture" on public.%I for select to anon, authenticated using (true)', t);
    execute format('create policy "contenu: admin" on public.%I for all to authenticated using (public.has_role(auth.uid(), ''admin'')) with check (public.has_role(auth.uid(), ''admin''))', t);
  end loop;
end $$;

-- Version du contenu : change à chaque modification → les téléphones mettent leur copie hors ligne à jour.
create or replace function public.bump_content_version() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.app_textes (cle, valeur, updated_at) values ('content_version', extract(epoch from clock_timestamp())::text, now())
  on conflict (cle) do update set valeur = excluded.valeur, updated_at = now();
  return null;
end $$;
drop trigger if exists bump_matieres on public.matieres;
drop trigger if exists bump_lecons on public.lecons;
drop trigger if exists bump_questions on public.questions;
create trigger bump_matieres after insert or update or delete on public.matieres for each statement execute function public.bump_content_version();
create trigger bump_lecons after insert or update or delete on public.lecons for each statement execute function public.bump_content_version();
create trigger bump_questions after insert or update or delete on public.questions for each statement execute function public.bump_content_version();

-- ========== PREMIER ADMINISTRATEUR ==========
-- Crée d'abord ton compte dans l'application avec enocksaouadogo@gmail.com, puis exécute :
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = 'enocksaouadogo@gmail.com'
on conflict do nothing;
