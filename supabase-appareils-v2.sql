-- RéviseBF — COMPTAGE DES UTILISATEURS (v2) : un compte réel = une seule ligne.
-- À exécuter UNE FOIS dans Supabase → SQL Editor → Run. Peut être relancé sans danger.
--
-- Pourquoi : l'ancien compteur (table « appareils ») créait une ligne pour chaque navigateur qui ouvrait le site,
-- y compris les robots, les aperçus de liens et les visiteurs dont les données du navigateur sont effacées à chaque fois.
-- Le chiffre gonflait donc tout seul. Ici : seules les personnes CONNECTÉES sont comptées, et chaque compte une seule fois.

create table if not exists public.appareils_comptes (
  user_id uuid primary key references auth.users(id) on delete cascade,   -- clé = le compte : impossible de le compter deux fois
  appareil_id text not null default '',        -- dernier téléphone utilisé (information seulement)
  installe boolean not null default false,     -- true dès que ce compte a utilisé l'application installée
  plateforme text not null default 'autre',
  premiere_vue timestamptz not null default now(),
  derniere_vue timestamptz not null default now()
);
create index if not exists appareils_comptes_vue_idx on public.appareils_comptes(derniere_vue);

alter table public.appareils_comptes enable row level security;
revoke all on public.appareils_comptes from anon, authenticated;
grant select on public.appareils_comptes to authenticated;      -- lecture filtrée ci-dessous : équipe seulement
grant all on public.appareils_comptes to service_role;
drop policy if exists "appareils_comptes: équipe lit" on public.appareils_comptes;
create policy "appareils_comptes: équipe lit" on public.appareils_comptes for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));

-- Appelée par l'application : enregistre (ou met à jour) la ligne du compte connecté. Un visiteur sans compte est ignoré.
create or replace function public.signaler_utilisateur(_appareil text, _installe boolean, _plateforme text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return; end if;
  insert into public.appareils_comptes (user_id, appareil_id, installe, plateforme)
  values (auth.uid(), left(coalesce(_appareil, ''), 64), coalesce(_installe, false),
          case when _plateforme in ('android', 'ios', 'autre') then _plateforme else 'autre' end)
  on conflict (user_id) do update set
    appareil_id = excluded.appareil_id,
    installe = public.appareils_comptes.installe or excluded.installe,
    plateforme = excluded.plateforme,
    derniere_vue = now();
end $$;
revoke all on function public.signaler_utilisateur(text, boolean, text) from public, anon;
grant execute on function public.signaler_utilisateur(text, boolean, text) to authenticated;

-- Reprise de l'existant : on récupère, une seule fois par compte, les personnes déjà connues dans l'ancienne table « appareils »
-- (les lignes sans compte, souvent des robots, ne sont PAS reprises). Sans effet si l'ancienne table n'existe pas.
do $$
begin
  if to_regclass('public.appareils') is not null then
    insert into public.appareils_comptes (user_id, installe, plateforme, premiere_vue, derniere_vue)
    select a.user_id, bool_or(coalesce(a.installe, false)), coalesce(max(a.plateforme), 'autre'),
           coalesce(min(a.derniere_vue), now()), coalesce(max(a.derniere_vue), now())
    from public.appareils a
    join auth.users u on u.id = a.user_id
    where a.user_id is not null
    group by a.user_id
    on conflict (user_id) do nothing;
  end if;
exception when others then
  raise notice 'Reprise de l''ancienne table ignorée : %', sqlerrm;
end $$;
