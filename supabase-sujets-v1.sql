-- RéviseBF — SUJETS & EXERCICES (payant) + ABONNEMENTS + ESPACE IA (v1)
-- À exécuter UNE FOIS dans Supabase → SQL Editor → Run, APRÈS supabase-setup-v2.sql.
-- Peut être relancé sans danger.

-- ========== RÉGLAGES (prix, instructions de paiement…) : on réutilise la table app_textes ==========
insert into public.app_textes (cle, valeur) values
  ('abo_obligatoire', '1'),      -- 1 = abonnement obligatoire pour les sujets payants et l'Espace IA ; 0 = tout est ouvert
  ('abo_prix_mensuel', '1000'),  -- en FCFA (à modifier dans Administration → Sujets → Tarifs)
  ('abo_prix_annuel', '10000'),  -- en FCFA
  ('abo_instructions', 'Envoie le montant par Orange Money ou Moov Money au numéro communiqué par l''administrateur, puis entre ci-dessous la référence de la transaction. Ton abonnement est activé après vérification.'),
  ('ia_limite_jour', '30')       -- nombre de questions à l'IA par élève et par jour
on conflict (cle) do nothing;

-- ========== ABONNEMENTS ==========
create table if not exists public.abonnements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('mensuel', 'annuel')),
  statut text not null default 'en_attente' check (statut in ('en_attente', 'actif', 'refuse', 'annule')),
  reference text,                         -- référence de la transaction Mobile Money donnée par l'élève
  montant int,                            -- en FCFA
  debut timestamptz,
  fin timestamptz,
  source text not null default 'manuel',  -- 'manuel' (validé par l'admin), 'offert', puis 'paiement' quand le paiement automatique existera
  created_at timestamptz not null default now()
);
create index if not exists abonnements_user_idx on public.abonnements(user_id, statut);
-- Une seule demande en attente par élève (évite les doublons)
create unique index if not exists abonnements_une_attente on public.abonnements(user_id) where statut = 'en_attente';

alter table public.abonnements enable row level security;
grant select, insert, update, delete on public.abonnements to authenticated;
grant all on public.abonnements to service_role;
drop policy if exists "abo: voir les siens ou admin" on public.abonnements;
drop policy if exists "abo: demande" on public.abonnements;
drop policy if exists "abo: admin gère" on public.abonnements;
create policy "abo: voir les siens ou admin" on public.abonnements for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));
-- Un élève peut seulement DEMANDER un abonnement (jamais s'en donner un lui-même)
create policy "abo: demande" on public.abonnements for insert to authenticated
  with check (user_id = auth.uid() and statut = 'en_attente' and debut is null and fin is null and source = 'manuel');
create policy "abo: admin gère" on public.abonnements for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- ========== QUI A LE DROIT D'ACCÉDER AUX SUJETS PAYANTS ET À L'ESPACE IA ? ==========
-- Administrateur, abonnement actif non expiré, ou abonnement non obligatoire (réglage « abo_obligatoire » = 0).
-- Quand le paiement automatique sera branché, il n'y aura rien à changer ici : il suffira d'écrire dans « abonnements ».
create or replace function public.acces_sujets(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select _user_id is not null and (
    public.has_role(_user_id, 'admin')
    or coalesce((select valeur from public.app_textes where cle = 'abo_obligatoire'), '1') <> '1'
    or exists (
      select 1 from public.abonnements a
      where a.user_id = _user_id and a.statut = 'actif' and a.fin is not null and a.fin > now()
    )
  )
$$;
grant execute on function public.acces_sujets(uuid) to authenticated;

-- ========== SUJETS ET EXERCICES ==========
create table if not exists public.sujets (
  id uuid primary key default gen_random_uuid(),
  titre text not null,
  type text not null default 'exercices' check (type in ('bepc', 'bac', 'exercices', 'devoirs', 'autre')),
  classe text not null,
  matiere text not null,
  annee int,
  description text not null default '',
  gratuit boolean not null default false,   -- sujet d'essai : lisible sans abonnement
  publie boolean not null default false,
  ordre int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists sujets_filtre_idx on public.sujets(type, classe, matiere);

create table if not exists public.sujets_fichiers (
  id uuid primary key default gen_random_uuid(),
  sujet_id uuid not null references public.sujets(id) on delete cascade,
  role text not null default 'sujet' check (role in ('sujet', 'corrige')),
  type text not null check (type in ('pdf', 'image', 'texte')),
  titre text not null default '',
  chemin text,      -- fichier envoyé dans le stockage (bucket « sujets »)
  contenu text,     -- texte saisi
  ordre int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists sujets_fichiers_sujet_idx on public.sujets_fichiers(sujet_id);

do $$ declare t text; begin
  foreach t in array array['sujets', 'sujets_fichiers'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('drop policy if exists "sujets: admin" on public.%I', t);
    execute format('create policy "sujets: admin" on public.%I for all to authenticated using (public.has_role(auth.uid(), ''admin'')) with check (public.has_role(auth.uid(), ''admin''))', t);
    execute format('drop policy if exists "sujets: lecture" on public.%I', t);
  end loop;
end $$;

-- Le catalogue (titres) est visible par toute personne connectée, pour donner envie de s'abonner.
create policy "sujets: lecture" on public.sujets for select to authenticated using (publie);
-- Le CONTENU (fichiers) n'est lisible que pour un sujet gratuit ou par un abonné.
create policy "sujets: lecture" on public.sujets_fichiers for select to authenticated
  using (exists (
    select 1 from public.sujets s
    where s.id = sujet_id and s.publie and (s.gratuit or public.acces_sujets(auth.uid()))
  ));

-- ========== STOCKAGE DES FICHIERS (PDF, photos) ==========
insert into storage.buckets (id, name, public, file_size_limit)
values ('sujets', 'sujets', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = 52428800;

drop policy if exists "sujets fichiers: lecture" on storage.objects;
drop policy if exists "sujets fichiers: admin ajoute" on storage.objects;
drop policy if exists "sujets fichiers: admin modifie" on storage.objects;
drop policy if exists "sujets fichiers: admin supprime" on storage.objects;

create policy "sujets fichiers: lecture" on storage.objects for select to authenticated
  using (
    bucket_id = 'sujets' and (
      public.acces_sujets(auth.uid())
      or exists (
        select 1 from public.sujets s
        where s.id::text = (storage.foldername(name))[1] and s.gratuit and s.publie
      )
    )
  );
create policy "sujets fichiers: admin ajoute" on storage.objects for insert to authenticated
  with check (bucket_id = 'sujets' and public.has_role(auth.uid(), 'admin'));
create policy "sujets fichiers: admin modifie" on storage.objects for update to authenticated
  using (bucket_id = 'sujets' and public.has_role(auth.uid(), 'admin'));
create policy "sujets fichiers: admin supprime" on storage.objects for delete to authenticated
  using (bucket_id = 'sujets' and public.has_role(auth.uid(), 'admin'));

-- ========== ESPACE IA : limite de questions par jour ==========
create table if not exists public.ia_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  jour date not null default current_date,
  n int not null default 0,
  primary key (user_id, jour)
);
alter table public.ia_usage enable row level security;
grant select on public.ia_usage to authenticated;
grant all on public.ia_usage to service_role;
drop policy if exists "ia: les siens" on public.ia_usage;
create policy "ia: les siens" on public.ia_usage for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));

-- Compte une question. Renvoie le nombre de questions restantes aujourd'hui, ou -1 si la limite est atteinte.
create or replace function public.ia_consommer(_limite int)
returns int language plpgsql security definer set search_path = public as $$
declare v int;
begin
  if auth.uid() is null then return -1; end if;
  insert into public.ia_usage (user_id, jour, n) values (auth.uid(), current_date, 1)
  on conflict (user_id, jour) do update set n = public.ia_usage.n + 1 where public.ia_usage.n < _limite
  returning n into v;
  if v is null then return -1; end if;
  return _limite - v;
end $$;
grant execute on function public.ia_consommer(int) to authenticated;

-- Rend une question si l'IA n'a pas pu répondre (panne, clé manquante…).
create or replace function public.ia_rembourser()
returns void language sql security definer set search_path = public as $$
  update public.ia_usage set n = greatest(n - 1, 0) where user_id = auth.uid() and jour = current_date
$$;
grant execute on function public.ia_rembourser() to authenticated;

-- Nombre de questions encore possibles aujourd'hui (sans en consommer).
create or replace function public.ia_restant(_limite int)
returns int language sql stable security definer set search_path = public as $$
  select greatest(_limite - coalesce((select n from public.ia_usage where user_id = auth.uid() and jour = current_date), 0), 0)
$$;
grant execute on function public.ia_restant(int) to authenticated;
