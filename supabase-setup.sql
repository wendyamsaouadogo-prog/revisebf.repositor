create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nom text not null default 'Élève',
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
drop policy if exists "profiles lisibles" on public.profiles;
drop policy if exists "profil insert soi" on public.profiles;
drop policy if exists "profil update soi" on public.profiles;
create policy "profiles lisibles" on public.profiles for select to authenticated using (true);
create policy "profil insert soi" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "profil update soi" on public.profiles for update to authenticated using (auth.uid() = id);

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, nom) values (new.id, coalesce(nullif(new.raw_user_meta_data->>'nom',''), 'Élève')) on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create table if not exists public.duels (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  host_id uuid not null,
  classe text not null,
  matiere text not null,
  questions jsonb not null,
  statut text not null default 'attente',
  created_at timestamptz not null default now()
);
grant select, insert, update on public.duels to authenticated;
grant all on public.duels to service_role;
alter table public.duels enable row level security;
drop policy if exists "duels lisibles" on public.duels;
drop policy if exists "duel cree par hote" on public.duels;
drop policy if exists "duel modifie par hote" on public.duels;
create policy "duels lisibles" on public.duels for select to authenticated using (true);
create policy "duel cree par hote" on public.duels for insert to authenticated with check (auth.uid() = host_id);
create policy "duel modifie par hote" on public.duels for update to authenticated using (auth.uid() = host_id);

create table if not exists public.duel_joueurs (
  id uuid primary key default gen_random_uuid(),
  duel_id uuid not null references public.duels(id) on delete cascade,
  user_id uuid not null,
  nom text not null,
  score int not null default 0,
  repondu int not null default 0,
  fini boolean not null default false,
  fini_at timestamptz,
  unique (duel_id, user_id)
);
alter table public.duel_joueurs add column if not exists temps_ms int not null default 0;
grant select, insert, update, delete on public.duel_joueurs to authenticated;
grant all on public.duel_joueurs to service_role;
alter table public.duel_joueurs enable row level security;
drop policy if exists "joueurs lisibles" on public.duel_joueurs;
drop policy if exists "joueur rejoint" on public.duel_joueurs;
drop policy if exists "joueur maj soi" on public.duel_joueurs;
drop policy if exists "joueur quitte" on public.duel_joueurs;
create policy "joueurs lisibles" on public.duel_joueurs for select to authenticated using (true);
create policy "joueur rejoint" on public.duel_joueurs for insert to authenticated with check (auth.uid() = user_id);
create policy "joueur maj soi" on public.duel_joueurs for update to authenticated using (auth.uid() = user_id);
create policy "joueur quitte" on public.duel_joueurs for delete to authenticated using (auth.uid() = user_id);

do $$ begin
  begin alter publication supabase_realtime add table public.duels; exception when others then null; end;
  begin alter publication supabase_realtime add table public.duel_joueurs; exception when others then null; end;
end $$;