import { NextResponse } from "next/server";
import { z } from "zod";
import { generateReview } from "@/lib/ai/generateReview";
import { createAdminClient } from "@/lib/supabase/admin";
import { demo } from "@/lib/demos";
import { chargerEtablissementPublic } from "@/lib/etablissement-public";
import { lireNote, transcription } from "@/lib/parcours/moteur";
import { tropDeRequetes } from "@/lib/limite";
import { MEMOIRE_AVIS } from "@/lib/ai/variete";

// Le navigateur n'envoie que des réponses : les questions et le nom de
// l'établissement sont relus côté serveur, l'IA ne peut donc pas être détournée.
const bodySchema = z.object({
  slug: z.string().max(80).optional(),
  demo: z.string().max(40).optional(),
  langue: z.enum(["fr", "en"]),
  reponses: z
    .record(
      z.string().max(80),
      z.object({
        ids: z.array(z.string().max(80)).max(20).optional(),
        autre: z.string().max(300).optional(),
        texte: z.string().max(1000).optional(),
      })
    )
    .refine((r) => Object.keys(r).length <= 60),
});

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalidRequest" }, { status: 400 });
  const { slug, langue, reponses } = parsed.data;

  const estDemo = Boolean(parsed.data.demo);
  if (tropDeRequetes(request, estDemo ? "demo" : `avis:${slug}`, estDemo ? 40 : 60)) {
    return NextResponse.json({ error: "rateLimit" }, { status: 429 });
  }

  const reel = estDemo ? null : await chargerEtablissementPublic(slug ?? "");
  const etablissement = estDemo ? demo(parsed.data.demo!) : reel;
  const note = lireNote(reponses);
  if (!etablissement || note === null) {
    return NextResponse.json({ error: "invalidRequest" }, { status: 400 });
  }

  const avis = await generateReview({
    entrepriseNom: etablissement.nom[langue],
    lignes: transcription(etablissement.parcours, reponses, langue),
    note,
    langue,
    avisPrecedents: reel ? await avisPrecedents(reel.id) : [],
  });

  let sessionId: string | null = null;
  if (reel) {
    const { data, error } = await createAdminClient()
      .from("avis_sessions")
      .insert({
        entreprise_id: reel.id,
        langue,
        reponses: { chemin: transcription(reel.parcours, reponses, langue), brut: reponses },
        note_interne: note,
        avis_genere: avis,
        statut: "avis_genere",
      })
      .select("id")
      .single();
    if (error) console.error("avis/generate: insertion session échouée", error.message);
    sessionId = data?.id ?? null;
  }

  return NextResponse.json({ sessionId, avis });
}

/** Les derniers avis de l'établissement (texte final du client s'il l'a modifié), du plus récent au plus ancien. */
async function avisPrecedents(entrepriseId: string): Promise<string[]> {
  const { data, error } = await createAdminClient()
    .from("avis_sessions")
    .select("avis_final, avis_genere")
    .eq("entreprise_id", entrepriseId)
    .not("avis_genere", "is", null)
    .order("created_at", { ascending: false })
    .limit(MEMOIRE_AVIS);
  if (error) {
    console.error("avis/generate: lecture des avis précédents échouée", error.message);
    return [];
  }
  return (data ?? []).map((a) => (a.avis_final || a.avis_genere) as string).filter(Boolean);
}
