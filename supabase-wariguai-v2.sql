-- ReviseBF : nettoyage des réglages de l'ancien paiement manuel.
-- A exécuter dans Supabase > SQL Editor APRES la mise en ligne. Ne touche ni aux prix ni aux abonnements.
delete from public.app_textes
where cle in ('abo_instructions', 'abo_orange_numero', 'abo_moov_numero', 'abo_titulaire');
