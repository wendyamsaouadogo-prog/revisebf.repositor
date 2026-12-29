-- ReviseBF : paiement automatique Wariguai. À exécuter une fois dans Supabase > SQL Editor.
create table if not exists public.paiements_wariguai (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  offre text not null check (offre in ('sujets','pro')),
  plan text not null check (plan in ('mensuel','annuel')),
  montant int not null,
  wariguai_id text,
  statut text not null default 'en_attente' check (statut in ('en_attente','paye','echoue')),
  created_at timestamptz not null default now()
);
alter table public.paiements_wariguai enable row level security;
grant select on public.paiements_wariguai to authenticated;
grant all on public.paiements_wariguai to service_role;
drop policy if exists "wg: lecture" on public.paiements_wariguai;
create policy "wg: lecture" on public.paiements_wariguai for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));

-- Active l'abonnement une seule fois (webhook et page de retour peuvent arriver ensemble).
create or replace function public.activer_paiement_wariguai(_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare p paiements_wariguai; t text; base timestamptz; jours int;
begin
  update paiements_wariguai set statut='paye' where id=_id and statut<>'paye' returning * into p;
  if not found then return; end if;
  t := case when p.offre='pro' then 'abonnements_pro' else 'abonnements' end;
  jours := case when p.plan='annuel' then 365 else 30 end;
  execute format('select greatest(now(), coalesce(max(fin), now())) from %I where user_id=$1 and statut=''actif''', t) into base using p.user_id;
  execute format('insert into %I (user_id,plan,statut,reference,montant,debut,fin,source) values ($1,$2,''actif'',$3,$4,now(),$5,''paiement'')', t)
    using p.user_id, p.plan, p.id::text, p.montant, base + make_interval(days => jours);
end $$;
revoke all on function public.activer_paiement_wariguai(uuid) from public, anon, authenticated;
grant execute on function public.activer_paiement_wariguai(uuid) to service_role;

-- Fin des demandes manuelles : un élève ne peut plus insérer lui-même.
drop policy if exists "abo: demande" on public.abonnements;
drop policy if exists "abo pro: demande" on public.abonnements_pro;
