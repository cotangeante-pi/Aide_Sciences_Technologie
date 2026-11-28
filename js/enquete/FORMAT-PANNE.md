# FORMAT-PANNE : décrire une panne et un étage (C4)

Un étage = un fichier `js/etages/etageN.js` qui appelle `LM.etages.definir({...})`. Modèle complet et jouable : `js/etages/demo.js`.
Pour tester : ouvrir `tests/c4-demo.html` (la panne d'exemple), ou ajouter ton script dans le bloc `<!-- ETAGES -->` d'`index.html`.

```js
window.LM = window.LM || {};
(function () {
  LM.etages.definir({
    id: 'etage1',            // identifiant unique (sert à la sauvegarde : etages.<id>.pannes.<idPanne>)
    numero: 1, nom: 'Le quai de chargement', couleur: '#35e0ff', chapitres: [1, 2],
    pannes: [ PANNE, PANNE, … ]     // 3 à 4 pannes
  });
})();
```
L'écran `etage` s'ouvre par `LM.ecrans.aller('etage', { etage: 'etage1', panne: 0 })` (sans `panne` : première panne non réussie).
Fonctions : `LM.etages.obtenir(id)`, `LM.etages.liste()`. Hors écran : `LM.enquete.jouer(racine, idOuObjet, { local:true, surFin, surPanne, surQuitter, sansIndice })`.

## Une panne
```js
{
  id: 'tige-pliee',                       // unique dans l'étage
  titre: 'La tige du quai a plié',
  intro: 'Texte de l\'écran d\'intro.',   boulonIntro: 'Remarque de BOULON à l\'intro (facultatif)',
  scene:  { fond:'quai', sol:430, objets:[ OBJET, … ] },
  minimum: 3,                              // nombre d'indices à trouver pour ouvrir le tableau (défaut : tous les non-leurres)
  indices: [ INDICE, … ],
  diagnostic: { question:'pourquoi … ?', intro:'…', explications:[ EXPLICATION, … ], conclusion:'…' },
  reparation: REPARATION,                  // OU  reparations: [ REPARATION, REPARATION ]  (enchaînées)
  test:   { … },
  fiches: ['c3-flexion', 'c3-deformation-permanente'],   // fiches débloquées (ids de notions de LM.savoir)
  pieces: 0                                // bonus d'or (facultatif)
}
```

## La scène (canvas 960 x 540, style plan technique)
`fond` : `'quai'` ou `'plan'` (quadrillage). Ajouter un fond : `LM.enquete.fonds.monfond = function (c, W, H, t, scene) {…}`.
Objet : `{ id, dessin, x, y, w, h, nom?, remarque?, hit?, forces?, …options du dessin }`
- `nom` : étiquette au survol ; `remarque` : ce que dit BOULON quand on clique (objet décoratif) ; `forces` : flèches montrées par le **scanner** : `[{ x, y, dx, dy, nom, couleur }]` (x,y relatifs à l'objet ; dx,dy = vecteur).
- Dessins fournis (`LM.enquete.dessins`) : `caisse` (etiquette), `tige` (pliure 0..1 de h, epaisseur, couleur, etiquette), `tapis`, `bidon` (etiquette), `etabli`, `carnet`, `lampe`, `engrenage` (dents, vitesse, sens), `panneau` (texte avec \n, taille), `poteau`, `ressort`, `libre` (`dessiner(c, o, t)` à toi). Ajouter : `LM.enquete.dessins.mondessin = function (c, o, t, S) {…}`.

## Un indice
```js
{ id:'i-courbe', nom:'Tige du quai', titre:'Tige restée courbée',
  zone: { x:810, y:288, r:52 }            // cercle  OU  { x, y, w, h } rectangle (coordonnées de la scène)
  resume:'phrase courte (carte du dossier et du tableau)', texte:'texte complet (zoom)',
  type:'carnet',                           // facultatif : le texte s'affiche comme une page manuscrite
  notions:['c3-deformation-permanente'],   // ids LM.savoir : puces avec infobulle de définition
  appui:'e-perm',                          // id de l'explication que cet indice PROUVE (ou un tableau d'ids)
  scanner:true,                            // facultatif : invisible tant que le scanner n'est pas allumé
  leurre:true, pourquoiLeurre:'…',         // faux ami : ne prouve rien, ne doit pas être relié
  pourquoiPas:{ 'e-flexion':'…' },         // explication sur mesure si on le relie à telle explication
  boulon:'remarque quand on l\'ajoute' }
```
Les indices dont la zone se chevauche : le DERNIER du tableau gagne (mets l'indice du scanner en dernier).

## Une explication (tableau d'enquête)
`{ id, texte, notions:[ids], pourquoi }` : `pourquoi` = ce que dit BOULON quand on la relie à tort (+ la définition du cours ajoutée automatiquement via LM.savoir). Une explication est « vraie » si au moins un indice l'a dans son `appui` ; les autres sont des fausses pistes. Valider exige : aucun mauvais fil, chaque indice utile relié, chaque explication vraie appuyée. Chaque bon fil appelle `LM.savoir.reussi`, chaque mauvais `LM.savoir.rate`.

## Réparation (champ `type`)
Commun : `titre, consigne, notions:[ids], reussite:'texte', boulon, boutonValider`.
- **choisir** : `options:[{ id, titre, detail, couleur, stats:{Rigidité:90}, notions, bon:true, pourquoi, rigidite }]`, `nombre` (cartes à choisir, défaut 1). Pour matériau, liaison, guidage, mécanisme, machine simple.
- **ordre** (gamme de fabrication) : `elements:[{ id, texte, detail, indice }]` DANS LE BON ORDRE (le jeu les mélange).
- **relier** (intrant / procédé / extrant / commande…) : `paires:[{ gauche, droite, pourquoi, detailG, detailD }]`.
- **chaine** (chaîne d'énergie) : `depart, arrivee, elements:[{ id, texte, detail }]` dans le bon ordre.
- **trier** (bacs) : `bacs:[{id,titre,notion|detail,couleur}]`, `objets:[{id,texte,bac,pourquoi}]`, `colonnes` (nombre de bacs par rangée, défaut 3 ; 4 pour un tableau 2 x 2).
- **placer** (étage 3, défini dans `etage3-dessins.js`) : placer trois éléments sur les emplacements d'une planche (levier) : `elements:[{id:'appui'|'motrice'|'resistante', texte, detail}]`, `noms:['À gauche','Au milieu','À droite']`, `evaluer(place) -> {ok, pourquoi, notions}` où `place[i]` = id de l'élément posé à l'emplacement i. `LM.enquete.reparation.types` permet à un étage d'ajouter son propre type.
Glisser-déposer ET clic partout.

## Test au banc
`test: { type:'flexion' | 'generique', titre, charge:'80 kg', rigidite:0..100, reussite:'TEST RÉUSSI…', boulonReussite:'…', duree }`
- `type:'flexion'` : animation d'une tige sous charge (rigidité = `rigidite` du test, sinon celle de l'option choisie).
- `banc:{ pieces:[…] }` : si `LM.meca.banc` existe, il est appelé à la place : `LM.meca.banc(canvas, { pieces, duree, surFin })`.
- Puis la fiche (`LM.savoir.ficheDebloquee`), le bilan (étoiles selon erreurs et indices demandés, pièces d'or, chrono) et la sauvegarde `etages.<id>.pannes.<idPanne> = { etoiles, temps, erreurs }`.

## Définitions de secours
Si `LM.savoir` n'est pas chargé : `LM.enquete.repli['c3-flexion'] = { id, terme, definition, exemple }` (voir demo.js).
