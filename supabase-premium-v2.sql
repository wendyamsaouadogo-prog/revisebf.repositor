-- =====================================================================
-- RéviseBF — Premium v2 : capture d'écran du paiement
-- À exécuter UNE FOIS dans Supabase → SQL Editor (après supabase-sujets-v1.sql). Sans danger si relancé.
-- =====================================================================

-- 1) Une colonne pour garder le chemin de la capture envoyée avec la demande d'abonnement
alter table public.abonnements add column if not exists capture text;

-- 2) Un espace de stockage PRIVÉ pour les captures (5 Mo max, images seulement)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('paiements', 'paiements', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'])
on conflict (id) do update set public = false, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];

drop policy if exists "paiements: l'élève envoie la sienne" on storage.objects;
drop policy if exists "paiements: lecture élève ou équipe" on storage.objects;
drop policy if exists "paiements: équipe supprime" on storage.objects;

-- Un élève ne peut ajouter un fichier que dans SON dossier (dossier = son identifiant)
create policy "paiements: l'élève envoie la sienne" on storage.objects for insert to authenticated
  with check (bucket_id = 'paiements' and (storage.foldername(name))[1] = auth.uid()::text);
-- Lecture : l'élève voit les siennes, l'équipe ReviseBF voit toutes les captures
create policy "paiements: lecture élève ou équipe" on storage.objects for select to authenticated
  using (bucket_id = 'paiements' and ((storage.foldername(name))[1] = auth.uid()::text or public.has_role(auth.uid(), 'admin')));
create policy "paiements: équipe supprime" on storage.objects for delete to authenticated
  using (bucket_id = 'paiements' and public.has_role(auth.uid(), 'admin'));

-- 3) Le texte d'aide du paiement ne parle plus d'« administrateur »
update public.app_textes
set valeur = 'Envoie le montant exact au numéro indiqué. Ensuite, recopie la référence de la transaction (dans le SMS de confirmation) ou envoie une capture d''écran de ton paiement. Ton abonnement est activé après vérification par l''équipe ReviseBF.'
where cle = 'abo_instructions' and valeur ilike '%administrateur%';
