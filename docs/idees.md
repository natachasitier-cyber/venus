# Idées à développer

Idées notées pour plus tard. Rien ici n'est développé : chaque idée doit être validée par la
propriétaire avant d'être codée. Ajouter les nouvelles idées en bas, avec la date.

## 1. Remerciement pour les clients qui répondent au questionnaire

*Notée le 8 décembre 2026. Statut : en attente, à faire valider par un juriste avant développement.*

**Pourquoi :** une carte NFC seule ne suffit pas. Les clientes repoussent l'avis à plus tard et ne
le font jamais. Un remerciement les motive à répondre tout de suite, et l'avis est déjà rédigé.

**Principe :** on récompense la **réponse au questionnaire**, jamais l'avis Google.

**Règles de conformité, à intégrer dans le code :**
- avantage affiché à la fin du questionnaire, **avant** le bouton Google ;
- donné **que la cliente publie ou non** sur Google, sans aucune vérification de publication ;
- **même avantage quelle que soit la note** ;
- textes neutres et non modifiables : « Merci pour votre retour », jamais « pour votre avis Google » ;
- publication sur Google présentée comme un choix libre (« Si vous le souhaitez… »).

**Côté institut (Apparence et réglages) :** interrupteur d'activation, texte de l'avantage
(ex. « −10 % sur votre prochaine visite »), durée de validité, conditions.

**Côté cliente :** écran « Merci pour votre retour », avec l'avantage, un **code unique**
(ex. LUM-7K3F) et sa date de validité.

**Suivi :** liste des codes dans l'espace institut avec « Marquer comme utilisé » ; statistiques
« codes distribués / codes utilisés ».

**Technique :** migration `003_remerciement.sql` (réglages par établissement, code par réponse),
bloc de réglages, écran du questionnaire, traductions FR/EN, tests (code donné quelle que soit la
note et sans condition de publication).

## 2. Facture envoyée avant l'encaissement

*Notée le 8 décembre 2026, lors de la recette en mode test.*

La première facture de test (CRXTWF4L-0001) indiquait « 200,00 € à régler » et « Montant dû »,
alors que le paiement était passé. À vérifier : le statut dans Stripe, puis envoyer la facture
une fois l'encaissement confirmé (événement `invoice.paid`), pour qu'elle apparaisse comme payée.

## 3. Champ « nom commercial » dans les réglages vendeur

*Notée le 8 décembre 2026.*

Administration → Réglages n'a pas de champ dédié au nom commercial. Aujourd'hui, il faut l'ajouter
dans « Nom ou raison sociale » (ex. « Natacha SITIER EI – Starnote »). Un champ séparé serait
plus clair sur les factures.
