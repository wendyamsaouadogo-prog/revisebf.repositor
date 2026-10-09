# Mise en ligne sur Vercel + Supabase

## 1. Préparer la base Supabase (une seule fois)
1. Ouvre ton projet sur https://supabase.com/dashboard
2. Menu **SQL Editor** → **New query**
3. Colle tout le contenu du fichier `supabase-setup.sql` → **Run**
   (crée les tables du duel, les droits et le temps réel ; sans danger si relancé)
4. Menu **Authentication → Sign In / Providers → Email** : désactive « Confirm email » si tu veux que les élèves jouent tout de suite.
5. Menu **Authentication → URL Configuration** : mets l'adresse Vercel (ex. https://ton-app.vercel.app) dans « Site URL ».

## 2. Brancher Vercel sur cette base
Vercel → ton projet → **Settings → Environment Variables**, ajoute :
- `VITE_SUPABASE_URL` = Project URL (Supabase → Project Settings → API)
- `VITE_SUPABASE_PUBLISHABLE_KEY` = clé publique « anon / publishable »
- `SUPABASE_URL` = même valeur que VITE_SUPABASE_URL
- `SUPABASE_PUBLISHABLE_KEY` = même valeur que la clé publique

Puis **Deployments → Redeploy**.

## 3. Rendre l'application publique
Vercel → Settings → **Deployment Protection** → désactive « Vercel Authentication ».
