# API du noyau (C1) — réelle, à jour au C1-1

Tout est sur `window.LM`. Ordre de chargement : jeu, etat, audio, ui, robot, écrans, … , demarrage (en dernier).

## LM.ecrans (jeu.js)
- `enregistrer(nom, { ouvrir(racine, params), fermer() })` : `racine` = `<div class="lm-ecran">` plein écran, vide. Mets-y ton interface ; fais `LM.ui.fond(racine)` pour le quadrillage de plan technique.
- `aller(nom, params, {sansTransition})` : transition animée (balayage néon + fondu). Écran inconnu → toast « arrive bientôt », renvoie false.
- `courant()`, `precedent()`, `racine()`, `existe(nom)`, `retour()` (revient à l'écran précédent ou `accueil`).
- `fermer()` est appelé avant le retrait de la racine : arrête tes `requestAnimationFrame`, minuteurs et écouteurs `window`/`document`.
- Écrans déjà là : `accueil`, `options` (params `{retour:'hub'}`), `hub` (provisoire, C1-2). `#nom` dans l'URL ouvre cet écran au démarrage (tests).

## LM.etat (etat.js)
- `lire(chemin, defaut)` → COPIE de la valeur ; `ecrire(chemin, valeur)` (undefined = supprimer) ; `ajouter(chemin, n)` → nouvelle valeur.
- `effacer()` tout, `effacer(null, true)` tout sauf `options`, `effacer('savoir')` un préfixe.
- `surChangement(fn(chemin, valeur))`, `sauvegarderMaintenant()`, `stockageDisponible()`, `exporter()`, `importer(texte)`.
- Clé `reveil-machine-v1`, écriture différée de 250 ms. Clés C1 : `profil.commence`, `options.volume` (0-1), `options.sons`, `options.animationsReduites`, `options.tailleTexte` (`normal|grand|tres-grand`).

## LM.ui (ui.js)
- `bouton(texte, action, {style:'principal'|'danger'|'vert'|'discret', grand, icone, iconeSeule, titre, desactive, son})` → `<button class="lm-btn …">`.
- `fenetre({titre, contenu (texte ou Node), boutons:[{texte, action, style, icone, garder}], large, danger, fermable, surFermer})` → `{element, corps, fermer()}` (Échap ferme, focus piégé, un bouton ferme sauf `garder:true`).
- `confirmer({titre, texte, oui, non, danger}, surOui, surNon)`.
- `toast(texte, 'info'|'ok'|'erreur'|'succes', dureeMs)` (joue un son adapté).
- `infobulle(element, texte|fonction)` ; `robot(texte, opt)` = `LM.robot.dire`.
- `interrupteur(bool, fn)`, `curseur(0..1, fnInput, fnRelache)`, `choix([{valeur,texte}], actuel, fn)`, `ligneReglage(titre, aide, controle)`.
- `barre(0..1, {orange})` → élément avec `.regler(x)` ; `panneau(titre, contenu)`.
- `ecrire(element, texte, {vitesse, surFin})` → `{terminer()}` (texte qui s'écrit, tics sonores ; instantané si animations réduites).
- `secousse(element)`, `fond(racine)`, `icone(nom)` → `<svg>` : jouer, continuer, reglages, info, retour, corbeille, son, muet, ok, livre, etoile, piece, aide, fermer, cadenas, alerte, engrenage, maison.
- `fenetresOuvertes()` → nombre.

## LM.robot (robot.js) — BOULON
- `dire(texte, {humeur:'neutre|content|surpris|ennuye|triste|malin', duree (ms, 0 = jusqu'au clic), position:'gauche'|'droite'|'haut', surFin})` → `{fermer()}`. Un seul à la fois ; clic sur la bulle = finir le texte puis fermer.
- `taire()`, `svg(humeur, largeurPx)` → `<svg>` pour l'intégrer dans un écran.

## LM.audio (audio.js)
- `jouer(nom)` : `clic, survol, tic, ok, erreur, casse, vrrr, dzing, victoire, page, allume, zap`. Respecte `options.sons` et `options.volume`. Aucun son avant le premier geste du joueur (normal).
- `volume(v?)`, `actif(b?)`, `reveiller()`.

## Divers (jeu.js, options.js)
- `LM.el(tag, classe, texte|Node)`, `LM.animReduites()`, `LM.alea(a,b)`, `LM.piocher(tableau)`.
- `LM.sur(nom, fn)`, `LM.hors`, `LM.emettre(nom, donnees)` ; événements : `ecran` (nom), `pret`.
- `LM.appliquerOptions()` : à rappeler après un changement d'option. Si `animationsReduites`, la classe `lm-reduit` est mise sur `<html>` : les animations CSS sautent à leur état final ; teste `LM.animReduites()` dans tes boucles canvas.
- Touche M = son on/off. Textes en `rem` (la taille du texte change `--echelle`).

## CSS (noyau.css)
Variables : voir INSTRUCTIONS §4. Classes : `lm-btn` (+`-principal -danger -vert -discret -grand -icone`), `lm-panneau`, `lm-fenetre`, `lm-titre` (+`lm-orange`), `lm-etiquette`, `lm-mono`, `lm-texte2`, `lm-carte` (+`lm-verrouillee`), `lm-barre` (+`lm-orange`, `<span>` dedans), `lm-pastille`, `lm-sep`, `lm-secousse`, `lm-pulse`, `lm-cache`, `lm-selectable`. Animations utiles : `lm-surgit`, `lm-fondu`.
