# API du noyau (C1) — réelle, à jour au C1-2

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

## C1-2 : hub, intro, profil
- Écrans : `intro` (5 cartes, passable, demande le pseudo ; mène à `hub`), `hub` (La Machine), `profil` (params `{retour}`). Aide : si un écran `aide` existe (C1-3), le bouton « ? » y va, sinon fenêtre « Comment jouer ».
- Fichiers : `ecrans/profil.js` (LM.profil + écran), `ecrans/intro.js`, `ecrans/hub-dessin.js` (dessins canvas des 6 étages, LM.hubDessin), `ecrans/hub.js`.
- **Données lues par le hub** (écrites par C4) : `etages.etageN.pannes.<idPanne> = {etoiles, temps, erreurs}` ; `etages.etageN.termine = true` ; facultatif `etages.etageN.meilleur` (secondes, pour C1-3). Un étage est RÉPARÉ si `termine` ou si toutes ses pannes (nombre lu dans `LM.etages.obtenir('etageN').pannes`, sinon 4) sont enregistrées. Étage N débloqué quand N-1 est réparé (l'étage 1 est toujours ouvert). Les ids d'étage sont `etage1` … `etage6`.
- Clic sur un étage débloqué : `LM.ecrans.aller('etage', {etage:'etageN', numero:N})` si l'écran `etage` existe ET `LM.etages.obtenir('etageN')` est défini ; sinon fenêtre « encore en chantier ».
- Boutons du HUD : Carnet -> `carnet {retour:'hub'}`, Progrès -> `progres {retour:'hub'}`, Révision express -> `revision {retour:'hub'}` (toast « arrive bientôt » tant que C2 ne les a pas faits).
- **LM.profil** : `pseudo()`, `definirPseudo(t)`, `theme()`, `definirTheme(id)`, `appliquer()` (met `--cyan` et `--accent` à la couleur choisie ; thèmes cyan, orange, vert, violet, rose, jaune), `accent()`, `pieces()` (calculées : 20 + 15 par étoile pour chaque panne enregistrée + `profil.bonus`), `gagner(n)` (bonus en or, sauvé sous `profil.bonus`), `etage(n)` -> `{numero,id,nom,couleur,chapitres,sujet,debloque,repare,pannes,pannesTotal,etoiles,etoilesMax,temps,meilleur,disponible}`, `stats()`, `rang()` -> `{indice,nom,suivant,progres,besoin}` (Apprenti ; Technicien dès 1 étage réparé ; Ingénieur : 3 étages + 20 étoiles ; Ingénieur en chef : 6 étages + 50 étoiles), `avatar(px)`, `insigne(indiceRang, px)`, `duree(s)`.
- Clés sauvées : `profil.pseudo`, `profil.theme`, `profil.bonus`, `profil.introVue`, `profil.etagesAllumes` (étages déjà vus allumés : sert à l'animation « l'étage s'allume »), `profil.rangVu`.
- Caméra du hub : molette = zoom (en vue d'ensemble) ou défilement, Maj/Ctrl/Alt + molette = zoom, glisser = déplacer, touches 1 à 6 (aller à l'étage), 0 (vue d'ensemble), + / -, flèches, ? (aide). `LM.hubPoint(n)` (tests) = centre écran de l'étage n.
- Icônes ajoutées à `LM.ui.icone` : `plus`, `moins`, `ensemble`. Les toasts s'affichent maintenant sous le HUD (top 78 px).

## C1-3 : pièces d'or, succès, chronos, rangs, aide
Nouveaux fichiers : `recompenses.js` (LM.recompenses), `ecrans/succes.js` (LM.succes + écran `succes`), `ecrans/aide.js` (LM.aide + écran `aide`).

### Pièces d'or : UNE caisse, `profil.or`
- `LM.profil.or()` (= `pieces()`), `ajouterOr(n, source)` → montant crédité (×2 en mode sans indice si `source` commence par `etage`), `depenser(n)` → bool, `gagner(n)` (ancien nom = `ajouterOr(n,'bonus')`), `multiplicateurOr(source)`.
- Migration (une fois, `profil.orMigre`) : 20 + 15 par étoile des pannes déjà enregistrées + ancien `profil.bonus`. `savoir.or` (C2) n'est PAS migré par C1.
- Événements : `LM.sur('or', {n,total,source})` au crédit, `LM.sur('or-arrive', {n,total})` quand le « +n » arrive au compteur (le hub s'y met à jour). Tout élément avec l'attribut `data-lm-or` est la cible du vol ; à défaut, petit compteur flottant en haut à droite. `LM.recompenses.volerOr(n)`.
- `profil.orGagne` = total gagné depuis le début (pour les succès).

### Mode sans indice
Option `options.sansIndice` (écran Options, section « Défi »). `LM.profil.sansIndice()`, `definirSansIndice(bool)`. Badge « SANS INDICE ×2 » dans le HUD du hub. C4 le lit déjà (deroule.js).

### Chronos et records
- `LM.profil.chrono(etage, panne, ms)` → `{ms, meilleur, precedent, premier, record}` (record = a battu un chrono existant) ; sans `ms` renvoie le meilleur (ms) ou null. `chronos(etage)` → `{panne: ms}`, `formaterChrono(ms)` → « 1:05 ». Sauvé sous `profil.chronos.<etage>.<panne>`.
- Automatique : à chaque écriture de `etages.<id>.pannes.<panne>` (temps en secondes, déjà le minimum chez C4), C1 enregistre le chrono et montre « Nouveau record ! ».
- `LM.profil.etage(n)` : `meilleur` (secondes, total des meilleurs chronos si toutes les pannes en ont un), `chronoPanne` (record d'une seule panne), `chronos`. Affichés dans l'infobulle du hub et dans le profil (« Records de réparation »).

### Rangs
Apprenti ; Technicien (1 étage, 6 étoiles) ; Ingénieur (3 étages, 24 étoiles, 12 fiches) ; Ingénieur en chef (6 étages, 54 étoiles, 40 fiches). `LM.profil.verifierRang(surFin)` : si le rang a monté depuis `profil.rangVu`, joue l'écran animé (« TECHNICIEN ! », `LM.recompenses.montrerRang(indice, surFin)`). Appelé par le hub à l'ouverture.

### Succès (`LM.succes`)
- `liste()` → `[{id, nom, desc, categorie, niveau, debloque, date}]`, `nb()`, `total()`, `debloque(id)`, `date(id)`, `debloquer(id)` → true si NOUVEAU (notification animée + son), `verifier()` (juge les succès d'état, déjà appelé tout seul 300 ms après chaque changement de sauvegarde), `suivi(id)` → [courant, max] ou null, `badge(id, px)` → `<svg>`. Événement `LM.sur('succes', {id, nom})`. Sauvé : `profil.succes.<id>` = date (ms), `profil.compteurs.<evenement>`.
- `signaler(evenement, donnees)` : compte l'événement puis rejuge. Événements reconnus : `panne` {etoiles, erreurs, temps, sansIndice} (sansIndice -> « Sans filet » ; + 3 étoiles -> « Fouille complète sans indice »), `record`, `aide-complete`, `revision` {combo>=12 -> « Combo ×5 »}, `etage`, `theme`, `vitrine`. Tout autre nom est simplement compté.
- Ids : premiere-etincelle, premier-diagnostic, trois-etoiles, sans-filet, fouille-pure, eclair-de-genie, nouveau-record, marathon, un-etage, zero-rupture, etage-en-or, trois-etages, six-etages, etoiles-20, etoiles-50, fiches-10, notions-10, notions-40, transmission (fiches du chap. 10), transformation (chap. 11), carnet-complet, revision-1, combo-5, revision-parfaite, or-100, or-500, or-1500, rang-technicien, rang-ingenieur, rang-chef, pseudo, coup-de-peinture, lecteur-notice, vitrine, collectionneur.
- Écran `succes` (params `{retour}`) : grille de badges par catégorie, filtres, barres de suivi, dates. Bouton trophée dans le HUD du hub.

### Aide
Écran `aide` (params `{retour}`) : 8 pages illustrées. `LM.aide.ouvrir()` ouvre la même aide en FENÊTRE sur n'importe quel écran sans le quitter ; touche H ou ? partout (sauf dans un champ de texte ; le hub a la sienne qui ouvre l'écran).

## C1-5 : polissage
- Écran `credits` (params `{retour}`), ouvert par « Crédits » de l'accueil. Fichier `ecrans/credits.js`.
- Hub : boutons « RELANCER LA MACHINE » (si `LM.profil.relanceOuverte()`) -> `relance {retour:'hub'}` et « Bac à sable » (verrouillé tant que `LM.profil.bacOuvert()` est faux) -> `bac-a-sable {retour:'hub'}` ; fenêtre « bientôt » si l'écran n'existe pas.
- Mode démo (Options > Présentation) : `LM.profil.demo()`, `definirDemo(bool)`, état `options.demo` (la vraie progression n'est pas modifiée). En démo, `LM.profil.etage(n).debloque` est vrai pour tous les étages (`repare` reste le vrai état). Événement `LM.sur('demo', bool)`.
- Chargement : `#lm-chargement` (index.html) apparaît si le démarrage dépasse 0,5 s, retiré par `demarrage.js` (`window.LM_PRET`). Navigateur sans canvas : message « Navigateur trop ancien » (`window.LM_VIEUX`).
