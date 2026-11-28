# API du savoir (C2)

## LM.savoir.poserQuestion(conteneur, question, surReponse, options)
Affiche UNE question (QCM, vrai/faux, compléter, associer, intrus…) dans `conteneur` (un élément DOM). `question` = objet de `LM.savoir.questions(idNotion)` (`{id, notion, type, enonce, choix, bonne, explication}`).
- `surReponse({juste, choix, question, notion})` est appelé une seule fois, quand le joueur répond (clic).
- `options` : `memoriser` (défaut true : appelle `LM.savoir.reussi/rate`), `explication` (défaut true : après une erreur, affiche la bonne réponse, l'explication et la définition du cours), `cacherTitre` (défaut false).
- Retourne `{element, boutons, repondre(i), termine(), desactiver(), retirer()}`. `repondre(i)` simule un clic (touches 1-4 : à brancher par l'appelant).
- Styles : `css/savoir.css` (classes `pq-*`). Son : ok / erreur via LM.audio.
- `LM.savoir.blocExplication(question)` : le bloc « bonne réponse + cours » seul.

## Écrans
- `progres` : params `{retour}`. Tableau de bord (anneau de maîtrise, 11 jauges, À revoir, maîtrisées, historique, conseil de BOULON).
- `revision` : params `{retour, chapitres:[1..11], duree:3|5|10}`. Révision express.
- Raccourcis : `LM.savoir.ouvrirProgres(params)`, `LM.savoir.ouvrirRevision(params)`, `LM.savoir.chapitresFaibles(k)`.

## Sauvegarde (préfixe `savoir.`)
`savoir.or` (pièces d'or de révision, nombre : C1 peut le lire pour le total), `savoir.sessions` (tableau `{t, duree, score, precision, n, combo, chapitres}`, 40 max), `savoir.records.d3|d5|d10` (meilleur score), `savoir.revisions` (nombre de séances), plus `savoir.memoire` et `savoir.fiches`.
