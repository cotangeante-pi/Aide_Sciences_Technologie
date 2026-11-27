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
