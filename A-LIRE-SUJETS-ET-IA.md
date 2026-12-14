# Nouveautés : vidéos YouTube avec chapitres, Sujets payants, Espace IA

## À faire pour que tout fonctionne (une seule fois)
1. **Supabase → SQL Editor** : exécuter `supabase-sujets-v1.sql` (après les anciens fichiers `.sql`). Il peut être relancé sans danger.
2. **Vercel → Settings → Environment Variables** : ajouter `IA_API_KEY` (la clé de ton service d'IA), puis redéployer. L'ancien nom `GEMINI_API_KEY` fonctionne toujours.
   Facultatif : `IA_MODEL` (l'ancien `GEMINI_MODEL` fonctionne aussi).
3. **Administration → Sujets → Tarifs & IA** : régler les prix, écrire les instructions de paiement (ton numéro Orange Money / Moov Money) et garder « abonnement obligatoire » coché (ou le décocher pendant les tests).

## Vidéos YouTube dans les cours
Administration → Cours → une leçon → **Vidéo** : colle le lien YouTube (vidéo, short ou playlist), un titre, une description et, si tu veux, les **chapitres** (un par ligne : `02:15 Les équations`). La vidéo se lit dans l'application ; l'élève touche un chapitre pour y aller directement. Aucune modification de la base n'était nécessaire.

## Sujets et exercices (payant)
- Côté élève : menu → **Sujets et exercices** (filtres type / classe / matière), **Espace IA**, **Abonnement**.
- Côté admin : onglet **Sujets** → *Sujets* (création, PDF, photos, texte, corrigé séparé, publier, sujet gratuit d'essai), *Abonnés* (valider les paiements, annuler, offrir un abonnement), *Tarifs & IA*.
- Paiement : pour l'instant l'élève paie par Mobile Money et envoie sa référence ; tu actives son abonnement dans *Abonnés*. Quand tu construiras le paiement automatique, il suffira d'écrire dans la table `abonnements` (voir `src/lib/abonnement.ts`) : la fonction `acces_sujets` et toutes les pages suivront.

## Espace IA
L'élève envoie une photo, un PDF ou du texte ; IA ReviseBF l'aide pas à pas ou corrige sa réponse. La clé reste sur le serveur (`src/lib/gemini.server.ts`) et chaque élève a une limite de questions par jour (réglable). Réservé aux abonnés.
