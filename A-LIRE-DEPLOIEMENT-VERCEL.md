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

## 4. Notifications (Firebase) — à faire une seule fois

### A. Réglages « navigateur » (visibles dans l'application)
Dans la console Firebase (https://console.firebase.google.com) → ton projet → **Paramètres du projet** (roue dentée).

1. Onglet **Général** → section « Vos applications » → ton application **Web** → copie :
   - `apiKey` → variable Vercel `VITE_FIREBASE_API_KEY`
   - `projectId` → `VITE_FIREBASE_PROJECT_ID`
   - `appId` (ressemble à `1:123456789:web:abcdef`) → `VITE_FIREBASE_APP_ID`
2. Onglet **Cloud Messaging** → section « Configuration Web » → **Certificats Push Web** → génère (ou copie) la **paire de clés** → la clé publique → `VITE_FIREBASE_VAPID_KEY`

### B. Réglage « serveur » (secret, jamais visible dans l'application)
1. Firebase → Paramètres du projet → onglet **Comptes de service** → **Générer une nouvelle clé privée** → un fichier `.json` est téléchargé.
2. Ouvre ce fichier, copie **tout son contenu** (de `{` à `}`) → variable Vercel `FIREBASE_SERVICE_ACCOUNT`.
3. Dans Google Cloud (ou Firebase), l'API « Firebase Cloud Messaging API (V1) » doit être activée (elle l'est par défaut pour un projet récent).

### C. Ajouter les variables dans Vercel
Vercel → ton projet → **Settings → Environment Variables** → ajoute les 5 variables ci-dessus (coche Production, Preview et Development).
Puis **Deployments → Redeploy** : les variables `VITE_…` ne sont prises en compte qu'à la construction de l'application.

### D. Base de données
SQL Editor → exécute `supabase-notifications-v1.sql` (après `supabase-setup-v2.sql` et `supabase-appareils-v1.sql`).

### E. Vérifier
Espace admin → onglet **Notifs** → « État du système » : les 3 lignes doivent être vertes.
