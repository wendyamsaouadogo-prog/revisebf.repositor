import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type D = { offre: "sujets" | "pro"; plan: "mensuel" | "annuel" };

export const creerPaiement = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: D) => {
    if (!["sujets", "pro"].includes(d?.offre) || !["mensuel", "annuel"].includes(d?.plan)) throw new Error("Formule invalide.");
    return d;
  })
  .handler(async ({ data, context }) => {
    const { admin, cle, wariguai } = await import("@/lib/wariguai.server");
    // En mode test, seuls les administrateurs peuvent payer (sinon : Premium gratuit pour tous).
    if (cle().startsWith("sk_test_")) {
      const { data: ok } = await admin().rpc("has_role", { _user_id: context.userId, _role: "admin" });
      if (ok !== true) throw new Error("Le paiement en ligne arrive bientôt.");
    }
    // Le prix vient toujours de la base, jamais du navigateur.
    let montant: number;
    if (data.offre === "sujets") {
      const { lireTarifs } = await import("@/lib/abonnement");
      const t = await lireTarifs();
      montant = data.plan === "annuel" ? t.prixAnnuel : t.prixMensuel;
    } else {
      const { lireTarifsPro } = await import("@/lib/services");
      const t = await lireTarifsPro();
      montant = data.plan === "annuel" ? t.prixAnnuel : t.prixMensuel;
    }
    if (!(montant > 0)) throw new Error("Le prix de cette formule n'est pas encore défini.");
    const { data: ligne, error } = await admin().from("paiements_wariguai")
      .insert({ user_id: context.userId, offre: data.offre, plan: data.plan, montant }).select("id").single();
    if (error) throw new Error("Impossible de préparer le paiement.");
    const site = process.env["APP_URL"] || new URL(getRequest().url).origin;
    const w = await wariguai("/payments", { amount: montant, reference: ligne.id, return_url: `${site}/abonnement?paiement=${ligne.id}${data.offre === "pro" ? "&offre=pro#pro" : ""}` }, ligne.id);
    await admin().from("paiements_wariguai").update({ wariguai_id: w.id }).eq("id", ligne.id);
    if (!String(w.checkout_url).startsWith("https://")) throw new Error("Lien de paiement indisponible.");
    return { url: String(w.checkout_url) };
  });

export const verifierPaiement = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => ({ id: String(d?.id) }))
  .handler(async ({ data, context }) => {
    // La règle RLS limite la lecture au propriétaire et aux administrateurs.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: p } = await (context.supabase as any).from("paiements_wariguai").select("id").eq("id", data.id).maybeSingle();
    if (!p) throw new Error("Paiement introuvable.");
    const { confirmer } = await import("@/lib/wariguai.server");
    return { statut: await confirmer(data.id) };
  });
