import { test } from "node:test";
import assert from "node:assert/strict";
import {
  normaliser, similarite, ressemblance, tropProche, choisirStyle, consigneAvisPrecedents, debut,
  AVIS_COMPLETS, SEUIL_SIMILARITE,
} from "@/lib/ai/variete";

const A = "Venue pour des extensions de cils en version cil à cil, je trouve le rendu vraiment très naturel. Pendant la pose, les gestes étaient très doux.";
const B = "Super moment au salon ! La technicienne a été d'une grande délicatesse et mes cils ont un effet bien naturel, exactement ce que je cherchais.";

test("normaliser retire accents, majuscules et ponctuation", () => {
  assert.deepEqual(normaliser("Très DOUX, l'accueil !"), ["tres", "doux", "l", "accueil"]);
});

test("deux avis identiques sont jugés trop proches, deux avis différents non", () => {
  assert.equal(similarite(A, A), 1);
  assert.ok(similarite(A, B) < SEUIL_SIMILARITE);
  assert.ok(tropProche(A, [B, A]));
  assert.ok(!tropProche(B, [A]));
});

test("un avis qui commence comme un précédent est refusé, même si la suite diffère", () => {
  const memeDebut = "Venue pour des soins du visage, ma peau est plus lumineuse et l'ambiance était calme.";
  assert.equal(ressemblance(memeDebut, [A]), 1);
  assert.ok(tropProche(memeDebut, [A]));
});

test("sans avis précédents, aucune contrainte n'est ajoutée", () => {
  assert.equal(ressemblance(A, []), 0);
  assert.equal(consigneAvisPrecedents([]), "");
});

test("le style tiré au sort varie et couvre longueur, départ et registre", () => {
  const styles = new Set(Array.from({ length: 50 }, () => choisirStyle()));
  assert.ok(styles.size > 5, "le style doit varier d'un avis à l'autre");
  assert.match(choisirStyle(() => 0), /très court.*commence par le résultat.*spontané/);
});

test("la consigne montre les avis récents en entier et les débuts de tous les autres", () => {
  const avis = Array.from({ length: 20 }, (_, i) => `Avis numéro ${i} avec un texte assez long pour la démonstration.`);
  const consigne = consigneAvisPrecedents(avis);
  assert.ok(consigne.includes(avis[0]) && consigne.includes(avis[AVIS_COMPLETS - 1]));
  assert.ok(!consigne.includes(avis[AVIS_COMPLETS]), "les plus anciens ne sont pas recopiés en entier");
  assert.ok(consigne.includes(debut(avis[19])), "le début des plus anciens reste interdit");
});
