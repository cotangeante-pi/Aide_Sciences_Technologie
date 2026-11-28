# API des mécanismes (C3)

Ordre de chargement : `dessin.js`, `base.js`, puis les fichiers de mécanismes (voir `tests/c3-galerie.html`). Aucune image, aucune bibliothèque.

## Créer
`var m = LM.meca.creer(type, options)`. Types : `levier`, `plan-incline`, `coin`, `vis`, `roue`, `poulie`, `cabestan`, `roues-friction`, `engrenages`, `chaine`, `courroie`, `cardan`, `pignon-cremaillere`, `vis-ecrou`, `bielle-manivelle`, `came`, `vis-sans-fin`, `tige`, `cable`, `ressort`, `poutre`, `boulon`, `glissiere`.
`LM.meca.types()` liste ce qui est enregistré ; `LM.meca.definition(type)`.

Options communes : `vitesse` (1 par défaut, multiplicateur du temps), `fond:false` (ne pas dessiner le quadrillage).
Options propres : `levier {genre:'inter-appui'|'inter-resistant'|'inter-moteur'}` ; `courroie {croisee:true, r1, r2}` ; `engrenages {z1, z2}` (dents) ; `chaine {z1, z2, pas}` ; `roues-friction {r1, r2}` ; `roue {R, r}` ; `vis-sans-fin {variante:'cremaillere'|'roue'}` ; `tige {mode:'traction'|'compression'}`.

## Objet retourné
- `maj(dt)` : dt en secondes (plafonné à 0,1). Rien ne bouge en pause ou si cassé.
- `dessiner(ctx)` : dessine dans une zone logique de **400 x 300** (origine en haut à gauche) ; le canvas fait 400x300 ou on fait `ctx.scale`. Le dessin est recadré (clip).
- `casser(contrainte)` : `'traction'|'compression'|'flexion'|'torsion'|'cisaillement'` (sinon la contrainte par défaut du mécanisme). Le mouvement s'arrête, secousse, fissure, étincelles, bandeau « PANNE : … ». Tige, câble et poutre ont une vraie animation de rupture.
- `reparer()` : repart (flash vert). `estCasse()`, `contrainte()` (nom de la contrainte de la casse ou null).
- `pause(bool)`, `regler(options)`, `mesure()` (tableau de nombres décrivant l'état : sert aux tests).
- `info()` / propriétés : `type`, `nom`, `nature` (`'transmet'|'transforme'|'simple'|'piece'`), `transmet`, `transforme` (booléens), `entree` et `sortie` = `{mouvement:'rotation'|'translation'|'hélicoïdal'|'aucun', sens, texte}`, `reversible` (true / false / null), `resume`, `largeur`=400, `hauteur`=300.

Natures : `transmet` = même type de mouvement (engrenages, roues de friction, chaîne, courroie, cardan) ; `transforme` = change la nature du mouvement (pignon-crémaillère, vis-écrou, bielle-manivelle, came, vis sans fin et crémaillère) ; `simple` = machine simple (levier, plan incliné, coin, vis, roue, poulie, cabestan) ; `piece` = pièce simple.
Réversibles (cours) : pignon-crémaillère, bielle-manivelle. Non réversibles : vis-écrou, came, vis sans fin.

## Boucle type
```js
var m = LM.meca.creer('engrenages', {z1: 12, z2: 20});
function image(t){ m.maj(dt); m.dessiner(ctx); if (visible) requestAnimationFrame(image); }
```
Ne dessiner que si le canvas est visible (IntersectionObserver). Coût mesuré : environ 20 ms pour dessiner les 28 cartes de la galerie ensemble (moins d'1 ms par mécanisme).

## Ajouter un mécanisme
`LM.meca.definir(type, {nom, nature, entree, sortie, reversible, resume, defauts, contrainte, init(b), maj(b,dt), dessiner(ctx,b), dessinerCasse(ctx,b), mesure(b), pointFaible(b)})`. `b.t` = temps animé (s), `b.opts`, `b.etat`, `b.casse` (`{contrainte, age}`).

## Outils de dessin `LM.meca.dessin` (alias D)
Couleurs `D.C` ; `fond`, `ligne`, `chemin`, `rect`, `cercle`, `point`, `halo`, `lueur`, `engrenage(ctx,x,y,r,z,angle,opts)` (vraies dents ; deux roues s'emboîtent si angle2 = PI + PI/z2 - angle1*z1/z2), `roueLisse`, `cremaillere`, `fleche` (mouvement), `flecheForce` (jaune, épaisse), `flecheArc`, `sensRotation`, `hachures`, `sol`, `cote`, `etiquette` (avec `vise:[x,y]`), `arbre`, `ressort`, `charge`, `etincelles`, `titre`, `trajetCourroie` (chemin courroie/chaîne, droite ou croisée).

# Banc d'essai et replay (C3-2)

Fichiers : `banc.js` puis `replay.js` (après `pieces.js`). Tout se dessine dans un `<canvas>` (scène logique 960 x 540, mise à l'échelle et centrée ; un canvas 16/9 comme 1440x810 convient). Aucun DOM ajouté : les boutons sont dessinés dans le canvas.

## `var banc = LM.meca.banc(canvas, config)`
Lance le test (compte à rebours « 3, 2, 1, TEST ! » puis montée en charge) et retourne un contrôleur. Quand le bandeau de résultat apparaît, `config.surFin(r)` est appelé une fois avec `r = {reussi, resultat, contrainte, enregistrement}`.

### config, mode « pièces »
```js
{ titre: 'Tige en bois sous une charge',
  source: 'poids' | 'main' | 'moteur' | 'manivelle',        // icône + texte en haut à droite (défaut 'poids')
  charge: { n: 120, label: '12 kg' },                          // force maximale en newtons (ou { kg: 12 } = 12 x 9,8 N) ; label affiché (facultatif)
  pieces: [ { type:'tige', materiau:'bois', contrainte:'flexion', taille:1, nom:'Tige' }, … ],   // 1 à 3 pièces côte à côte, même force
  duree: 4,                                                    // secondes de montée en charge (défaut 4)
  attendu: 'tient' | 'elastique' | 'permanente' | 'rupture' | [ … ],   // facultatif : résultats qui comptent comme réussis
  vitesse: 1,                                                  // multiplicateur du temps (tests : 3)
  auto: true,                                                  // false : attend un clic « Clique pour lancer » (ou banc.demarrer())
  boutons: true,                                               // false : pas de boutons REVOIR / REFAIRE (C4 met les siens)
  surFin: function (r) {} }
```
- `type` : `tige`, `cable`, `ressort`, `poutre`, `boulon`, `glissiere` (influe sur l'épaisseur dessinée, la souplesse, certaines contraintes : un câble ne résiste pas à la compression).
- `materiau` : `bois`, `acier`, `aluminium`, `plastique`, `caoutchouc` (`LM.meca.banc.materiaux` : couleur, limite élastique `re` et résistance à la rupture `rm` en newtons pour une pièce de référence en traction, souplesse visuelle).
- `contrainte` : `traction`, `compression`, `flexion`, `torsion`, `cisaillement` (défaut selon le type : tige/câble traction, ressort compression, poutre/glissière flexion, boulon cisaillement).
- `taille` : multiplicateur de résistance (1 par défaut ; 0,1 pour un ressort fin, 0,5 pour un petit boulon).
- Modèle : capacité de la pièce = `re` et `rm` du matériau x coefficient de la contrainte (traction 1, compression 0,8, flexion 0,12, torsion 0,1, cisaillement 0,5, avec quelques exceptions par matériau) x `taille`. Force maximale F : `F >= rm` rupture ; `F >= re` déformation permanente ; `F >= seuil x re` déformation élastique (la pièce plie visiblement puis reprend sa forme) ; sinon la pièce tient. Avec plusieurs pièces le résultat est le pire des résultats ; si une pièce casse, la charge s'arrête.
- Valeurs de `resultat` : `'tient'`, `'elastique'`, `'permanente'`, `'rupture'`. `reussi` = tient ou élastique (sauf si `attendu` est donné). Mot affiché : « DÉFORMATION PERMANENTE », etc. avec la définition du cours mot pour mot.
- Pour retrouver quelle charge faire : `LM.meca.banc.capacites({type, materiau, contrainte, taille})` donne `{re, rm}` en newtons ; `LM.meca.banc.classer(cap, F)` donne le résultat.

### config, mode « mécanisme »
```js
{ titre: 'Rotation en translation', source: 'manivelle',
  mecanisme: { type: 'bielle-manivelle', options: {}, consigne: 'Il fallait transformer une rotation en translation.',
               attendu: { entree: 'rotation', sortie: 'translation', nature: 'transforme' } },   // chaque champ est facultatif
  duree: 6, vitesse: 1, surFin }
```
Le banc crée `LM.meca.creer(type, options)`, le fait tourner à puissance croissante et compare son `info()` à `attendu` (`entree`/`sortie` = `rotation | translation | hélicoïdal | aucun`, `nature` = `transmet | transforme`). Panneaux « IL FALLAIT » / « LA PIÈCE FAIT » avec coches. `resultat` = `'mouvement-conforme'` (reussi true, bandeau « TEST RÉUSSI : MOUVEMENT CONFORME ») ou `'mouvement-incorrect'` (« ÉCHEC : MOUVEMENT INCORRECT »), `contrainte` = null.

### Contrôleur
`demarrer()`, `arreter()` (retire les écouteurs, à appeler en quittant l'écran), `revoir()` (ouvre le replay dans le même canvas ; à sa fermeture le banc reprend la main), `replay()` (contrôleur du replay en cours ou null), `enregistrement()`, `resultat()`, `phase()` (`attente|compte|test|verdict`), `info()` (`{phase, t, tFin, resultat, reussi, rejoue}`). La boucle s'arrête seule si le canvas quitte le document.

## Enregistrement (`r.enregistrement`)
Objet de données pur (sérialisable en JSON), auto-suffisant pour `LM.meca.replay`.
```js
{ version: 1, titre, mode: 'pieces' | 'mecanisme', source, fps: 30, duree, tFin, resultat, contrainte, reussi,
  charge: { n, label },
  pieces: [ { type, materiau, contrainte, taille, nom, cap:{re, rm, souplesse, seuil}, resultat, tRupture /* s ou null */ } ],
  pieceCle: 0,                                       // index de la pièce au pire résultat
  chrono: { Dc, Fmax, Fpic, tStop, maintien, relache, rupture, tFin },   // montée de 0 à Fpic en tStop s, maintien, relâchement
  images: [ { t, F, u: [ déformation de chaque pièce ] } ],      // 30 images/s ; u = déformation affichée (0 = droite)
  evenements: [ { t, nom: 'limite-elastique' | 'rupture', piece } ],
  mecanisme: { type, options, nom, consigne, attendu, obtenu:{entree, sortie, nature, …}, details:[{quoi, attendu, obtenu, ok}], ok } }   // mode mécanisme seulement
```
`LM.meca.banc.etat(rec, t)` redonne `{t, F, mF, u:[…]}` à n'importe quel instant (courbe continue, sans interpolation) : utile pour tracer une courbe force/déformation.

## `LM.meca.replay(canvas, enregistrement, options)`
Rejoue au ralenti (x0,25 par défaut) : flèches de forces animées et colorées par contrainte (traction : flèches qui s'écartent ; compression : qui se rapprochent ; flexion : charge au centre et appuis ; torsion : flèches en rotation, vue de bout ; cisaillement : flèches parallèles opposées), étiquette de la contrainte, conséquence en direct (« LIMITE ÉLASTIQUE DÉPASSÉE », « DÉFORMATION PERMANENTE », « RUPTURE »…), jauge avec repères de limite élastique et de rupture, définition de la contrainte (cours). Barre de lecture : début, image précédente / suivante, lecture / pause (espace), piste cliquable et glissable avec repères des événements, vitesses x0,25 / x0,5 / x1, REVOIR, FERMER (si `options.surFermer`).
`options` : `{ vitesse: 0.25, auto: true, surFermer: fn }`. Contrôleur : `lire()`, `pause()`, `aller(t)`, `image(±n)`, `vitesse(v)`, `temps()`, `info()`, `fermer()`. Pour un enregistrement en mode mécanisme, le mécanisme est rejoué (même chronologie) avec les panneaux IL FALLAIT / LA PIÈCE FAIT.

## Pour C4 (test d'une panne) et les auteurs d'étages
```js
var banc = LM.meca.banc(canvas, { titre: 'Test de la tige', source: 'poids', charge: { kg: 12 },
  pieces: [{ type: 'tige', materiau: choix.materiau, contrainte: 'flexion' }], boutons: false,
  surFin: function (r) { if (r.reussi) … else LM.meca.replay(canvas, r.enregistrement, { surFermer: … }); } });
```
Démo : `tests/c3-banc.html` (9 scénarios, `?vitesse=3` pour accélérer). Test : `tests/c3-banc.py`.

# Bac à sable (C3-5)

Fichier `bac-a-sable.js` (après `replay.js`). Écran `bac-a-sable` : `LM.ecrans.aller('bac-a-sable', {retour:'hub'})`. Aucun CSS externe (le style est injecté par l'écran), aucune image.
- 20 pièces : sources (moteur, manivelle), transmission (engrenage, roue de friction, poulie à courroie, roue dentée à chaîne, cardan, roue de sortie), transformation (pignon et crémaillère, vis et écrou, bielle et manivelle, came et tige-poussoir, vis sans fin et roue dentée (crémaillère), poulie et corde), machines simples (levier, plan incliné, coin, vis, roue, cabestan). Infobulle = nom + définition du cours.
- Liaisons (règles dans `evaluer`) : engrenages dents contre dents (sens inverse, rapport z1/z2) ; roues de friction au contact ; poulies (courroie droite ou croisée) et roues à chaîne éloignées ; même arbre (centres superposés) ; arbre moteur / cardan (<= 320 px) ; pignon sur crémaillère ; rotation vers vis-écrou, bielle, came, vis sans fin, poulie-corde ; translation vers levier, plan incliné, coin (poussée). Un aimant colle les roues qui se frôlent et crée la liaison. Un circuit de roues qui se contredit = « machine bloquée ».
- Données sauvées : `meca.bac.actuel` (plan en cours), `meca.bac.slots.1..3` ({nom, date, data}), `meca.bac.defis.<id>` = true, `meca.bac.vu`. Format de `data` : `{v, vitesse, pieces:[{id,type,x,y,taille,rot,sens}], liens:[{id,a,b,croisee}]}`.
- 10 défis (`DEFIS`) validés tout seuls pendant que la machine tourne ; or par `LM.profil.ajouterOr(n,'bac:<id>')` une seule fois par défi ; `LM.succes.signaler('bac-defi'|'bac-complet'|'bac-ouvert')`.
- API de test : `LM.meca.bac.etat()`, `.pointEcran(x,y)` (plan 960 x 600 vers pixels client), `.defis()`, `.types()`.
