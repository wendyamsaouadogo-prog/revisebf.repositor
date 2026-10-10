-- RéviseBF — COURS EN LIGNE (v1)
-- À exécuter UNE FOIS dans Supabase → SQL Editor → Run, APRÈS supabase-setup-v2.sql.
-- Peut être relancé sans danger.

-- ========== QUI A LE DROIT DE LIRE LES COURS ? ==========
-- Pour l'instant : toute personne connectée. Quand les cours deviendront payants,
-- on ne changera que cette fonction (rien d'autre à refaire).
create or replace function public.acces_cours(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select _user_id is not null
$$;
grant execute on function public.acces_cours(uuid) to authenticated;

-- ========== TABLES ==========
create table if not exists public.cours_chapitres (
  id uuid primary key default gen_random_uuid(),
  classe text not null,
  matiere text not null,
  titre text not null,
  ordre int not null default 0,
  publie boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists cours_chapitres_cm_idx on public.cours_chapitres(classe, matiere);

create table if not exists public.cours_lecons (
  id uuid primary key default gen_random_uuid(),
  chapitre_id uuid not null references public.cours_chapitres(id) on delete cascade,
  titre text not null,
  ordre int not null default 0,
  publie boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists cours_lecons_chapitre_idx on public.cours_lecons(chapitre_id);

create table if not exists public.cours_ressources (
  id uuid primary key default gen_random_uuid(),
  lecon_id uuid not null references public.cours_lecons(id) on delete cascade,
  type text not null check (type in ('video', 'pdf', 'image', 'texte')),
  titre text not null default '',
  url text,       -- lien d'une vidéo (YouTube, Vimeo…)
  chemin text,    -- fichier envoyé dans le stockage (bucket « cours »)
  contenu text,   -- texte du cours
  ordre int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists cours_ressources_lecon_idx on public.cours_ressources(lecon_id);

-- ========== DROITS ET RÈGLES (RLS) ==========
do $$ declare t text; begin
  foreach t in array array['cours_chapitres', 'cours_lecons', 'cours_ressources'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('drop policy if exists "cours: admin" on public.%I', t);
    execute format('create policy "cours: admin" on public.%I for all to authenticated using (public.has_role(auth.uid(), ''admin'')) with check (public.has_role(auth.uid(), ''admin''))', t);
    execute format('drop policy if exists "cours: lecture" on public.%I', t);
  end loop;
end $$;

-- Lecture : seulement ce qui est PUBLIÉ, et seulement pour une personne qui a l'accès.
create policy "cours: lecture" on public.cours_chapitres for select to authenticated
  using (publie and public.acces_cours(auth.uid()));

create policy "cours: lecture" on public.cours_lecons for select to authenticated
  using (
    publie and public.acces_cours(auth.uid())
    and exists (select 1 from public.cours_chapitres c where c.id = chapitre_id and c.publie)
  );

create policy "cours: lecture" on public.cours_ressources for select to authenticated
  using (
    public.acces_cours(auth.uid())
    and exists (select 1 from public.cours_lecons l where l.id = lecon_id and l.publie)
  );

-- ========== STOCKAGE DES FICHIERS (PDF, photos, vidéos) ==========
-- Dossier privé : on ne peut lire un fichier qu'avec un lien temporaire donné à une personne connectée.
insert into storage.buckets (id, name, public, file_size_limit)
values ('cours', 'cours', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = 52428800;

drop policy if exists "cours fichiers: lecture" on storage.objects;
drop policy if exists "cours fichiers: admin ajoute" on storage.objects;
drop policy if exists "cours fichiers: admin modifie" on storage.objects;
drop policy if exists "cours fichiers: admin supprime" on storage.objects;

create policy "cours fichiers: lecture" on storage.objects for select to authenticated
  using (bucket_id = 'cours' and (public.acces_cours(auth.uid()) or public.has_role(auth.uid(), 'admin')));
create policy "cours fichiers: admin ajoute" on storage.objects for insert to authenticated
  with check (bucket_id = 'cours' and public.has_role(auth.uid(), 'admin'));
create policy "cours fichiers: admin modifie" on storage.objects for update to authenticated
  using (bucket_id = 'cours' and public.has_role(auth.uid(), 'admin'));
create policy "cours fichiers: admin supprime" on storage.objects for delete to authenticated
  using (bucket_id = 'cours' and public.has_role(auth.uid(), 'admin'));
