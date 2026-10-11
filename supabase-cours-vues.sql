-- Lecteurs des cours : à exécuter UNE FOIS dans SQL Editor → Run
create table if not exists public.cours_vues (
  lecon_id uuid not null references public.cours_lecons(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  vu_le timestamptz not null default now(),
  primary key (lecon_id, user_id)
);
grant select, insert on public.cours_vues to authenticated;
grant all on public.cours_vues to service_role;
alter table public.cours_vues enable row level security;
drop policy if exists "vue insert soi" on public.cours_vues;
drop policy if exists "vue lecture soi ou admin" on public.cours_vues;
create policy "vue insert soi" on public.cours_vues for insert to authenticated with check (auth.uid() = user_id);
create policy "vue lecture soi ou admin" on public.cours_vues for select to authenticated
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));

-- Nombre de partages de l'application par élève
alter table public.profiles add column if not exists partages int not null default 0;
