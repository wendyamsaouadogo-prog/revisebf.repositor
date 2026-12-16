-- RéviseBF — SERVICES ÉDUCATIFS (v2) : IMAGE DE L'ANNONCE
-- À exécuter UNE FOIS dans Supabase → SQL Editor → Run, APRÈS supabase-services-v1.sql. Peut être relancé sans danger.

-- 1) Colonne qui garde le chemin de l'image de chaque annonce
alter table public.services_prestataires add column if not exists image text;

-- 2) Espace de stockage des images (lisible par tous : ce sont des images d'annonces, pas des documents privés)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('services-images', 'services-images', true, 3145728, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set public = true, file_size_limit = 3145728,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

drop policy if exists "services images: pro ou équipe envoie" on storage.objects;
drop policy if exists "services images: pro ou équipe modifie" on storage.objects;
drop policy if exists "services images: pro ou équipe supprime" on storage.objects;

-- Un professionnel (Premium professionnel actif) dépose ses images dans SON dossier ; l'équipe ReviseBF peut tout gérer.
create policy "services images: pro ou équipe envoie" on storage.objects for insert to authenticated
  with check (bucket_id = 'services-images' and (
    public.has_role(auth.uid(), 'admin')
    or ((storage.foldername(name))[1] = auth.uid()::text and public.acces_pro(auth.uid()))
  ));
create policy "services images: pro ou équipe modifie" on storage.objects for update to authenticated
  using (bucket_id = 'services-images' and (public.has_role(auth.uid(), 'admin') or (storage.foldername(name))[1] = auth.uid()::text));
create policy "services images: pro ou équipe supprime" on storage.objects for delete to authenticated
  using (bucket_id = 'services-images' and (public.has_role(auth.uid(), 'admin') or (storage.foldername(name))[1] = auth.uid()::text));
