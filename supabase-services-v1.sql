-- RéviseBF — SERVICES ÉDUCATIFS (v1) : professeurs à domicile, librairies, lieux de cours d'appui
-- + PREMIUM PROFESSIONNEL (abonnement séparé de celui des élèves).
-- À exécuter UNE FOIS dans Supabase → SQL Editor → Run, APRÈS supabase-sujets-v1.sql et supabase-premium-v2.sql.
-- Peut être relancé sans danger.

-- ========== RÉGLAGES DU PREMIUM PROFESSIONNEL (modifiables dans Administration → Services → Tarifs pro) ==========
insert into public.app_textes (cle, valeur) values
  ('pro_prix_mensuel', '5000'),   -- FCFA
  ('pro_prix_annuel', '50000')    -- FCFA
on conflict (cle) do nothing;

-- ========== ABONNEMENTS PREMIUM PROFESSIONNEL (même fonctionnement que « abonnements », mais séparé) ==========
create table if not exists public.abonnements_pro (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('mensuel', 'annuel')),
  statut text not null default 'en_attente' check (statut in ('en_attente', 'actif', 'refuse', 'annule')),
  reference text,
  capture text,
  montant int,
  debut timestamptz,
  fin timestamptz,
  source text not null default 'manuel',
  created_at timestamptz not null default now()
);
create index if not exists abonnements_pro_user_idx on public.abonnements_pro(user_id, statut);
create unique index if not exists abonnements_pro_une_attente on public.abonnements_pro(user_id) where statut = 'en_attente';

alter table public.abonnements_pro enable row level security;
grant select, insert, update, delete on public.abonnements_pro to authenticated;
grant all on public.abonnements_pro to service_role;
drop policy if exists "abo pro: voir les siens ou admin" on public.abonnements_pro;
drop policy if exists "abo pro: demande" on public.abonnements_pro;
drop policy if exists "abo pro: admin gère" on public.abonnements_pro;
create policy "abo pro: voir les siens ou admin" on public.abonnements_pro for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));
create policy "abo pro: demande" on public.abonnements_pro for insert to authenticated
  with check (user_id = auth.uid() and statut = 'en_attente' and debut is null and fin is null and source = 'manuel');
create policy "abo pro: admin gère" on public.abonnements_pro for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- Qui a le Premium professionnel ? Administrateur, ou abonnement pro actif non expiré.
create or replace function public.acces_pro(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select _user_id is not null and (
    public.has_role(_user_id, 'admin')
    or exists (
      select 1 from public.abonnements_pro a
      where a.user_id = _user_id and a.statut = 'actif' and a.fin is not null and a.fin > now()
    )
  )
$$;
grant execute on function public.acces_pro(uuid) to authenticated;

-- ========== FICHES DES PROFESSIONNELS (présentations) ==========
create table if not exists public.services_prestataires (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,   -- propriétaire (vide = fiche créée par l'équipe ReviseBF)
  type text not null check (type in ('tuteur', 'librairie', 'cours_appui')),
  nom text not null,
  description text not null default '',
  ville text not null default '',
  quartier text not null default '',
  matieres text not null default '',
  niveaux text not null default '',
  tarif text not null default '',
  publie boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists services_prestataires_filtre_idx on public.services_prestataires(type, publie);

-- Le numéro du professionnel est gardé À PART : les élèves ne le voient jamais (les demandes passent par l'équipe ReviseBF).
create table if not exists public.services_contacts (
  prestataire_id uuid primary key references public.services_prestataires(id) on delete cascade,
  telephone text not null default ''
);

alter table public.services_prestataires enable row level security;
alter table public.services_contacts enable row level security;
grant select, insert, update, delete on public.services_prestataires to authenticated;
grant select, insert, update, delete on public.services_contacts to authenticated;
grant all on public.services_prestataires to service_role;
grant all on public.services_contacts to service_role;

drop policy if exists "services: lecture" on public.services_prestataires;
drop policy if exists "services: pro ajoute" on public.services_prestataires;
drop policy if exists "services: pro modifie" on public.services_prestataires;
drop policy if exists "services: pro supprime" on public.services_prestataires;
drop policy if exists "services: admin" on public.services_prestataires;
-- Les élèves abonnés voient les fiches publiées dont le professionnel est à jour de son Premium professionnel.
create policy "services: lecture" on public.services_prestataires for select to authenticated
  using (
    public.has_role(auth.uid(), 'admin') or user_id = auth.uid()
    or (publie and public.acces_sujets(auth.uid()) and (user_id is null or public.acces_pro(user_id)))
  );
-- Un professionnel abonné crée ou modifie SA fiche ; elle repart en « à valider » : seule l'équipe ReviseBF publie.
create policy "services: pro ajoute" on public.services_prestataires for insert to authenticated
  with check (user_id = auth.uid() and publie = false and public.acces_pro(auth.uid()));
create policy "services: pro modifie" on public.services_prestataires for update to authenticated
  using (user_id = auth.uid() and public.acces_pro(auth.uid()))
  with check (user_id = auth.uid() and publie = false);
create policy "services: pro supprime" on public.services_prestataires for delete to authenticated
  using (user_id = auth.uid());
create policy "services: admin" on public.services_prestataires for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

drop policy if exists "contacts: pro" on public.services_contacts;
drop policy if exists "contacts: admin" on public.services_contacts;
create policy "contacts: pro" on public.services_contacts for all to authenticated
  using (exists (select 1 from public.services_prestataires p where p.id = prestataire_id and p.user_id = auth.uid()))
  with check (exists (select 1 from public.services_prestataires p where p.id = prestataire_id and p.user_id = auth.uid()));
create policy "contacts: admin" on public.services_contacts for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- ========== DEMANDES DES ÉLÈVES (elles arrivent chez l'équipe ReviseBF, qui les transmet) ==========
create table if not exists public.services_demandes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  prestataire_id uuid not null references public.services_prestataires(id) on delete cascade,
  prestataire_nom text not null default '',
  nom_eleve text not null,
  telephone text not null,
  classe text not null default '',
  message text not null default '',
  statut text not null default 'nouvelle' check (statut in ('nouvelle', 'transmise', 'validee', 'refusee')),
  created_at timestamptz not null default now()
);
create index if not exists services_demandes_user_idx on public.services_demandes(user_id, created_at desc);
create index if not exists services_demandes_statut_idx on public.services_demandes(statut, created_at desc);

alter table public.services_demandes enable row level security;
grant select, insert, update, delete on public.services_demandes to authenticated;
grant all on public.services_demandes to service_role;
drop policy if exists "demandes: voir les siennes ou admin" on public.services_demandes;
drop policy if exists "demandes: envoyer" on public.services_demandes;
drop policy if exists "demandes: admin gère" on public.services_demandes;
create policy "demandes: voir les siennes ou admin" on public.services_demandes for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));
create policy "demandes: envoyer" on public.services_demandes for insert to authenticated
  with check (user_id = auth.uid() and statut = 'nouvelle' and public.acces_sujets(auth.uid()));
create policy "demandes: admin gère" on public.services_demandes for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
