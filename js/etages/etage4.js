/* etage4.js : ÉTAGE 4 « La chaîne de montage » (chapitres 5, 6 et 7 du cours). C2-4.
   4 pannes : la salle dans le noir (système d'éclairage : fonction globale, intrant, procédé, extrant, commande),
   le robot perceur sans commande (trouver ce qui manque à un système), le tablier raté (gamme de fabrication),
   l'entrepôt en désordre (composantes et sous-systèmes), puis le test de fin d'étage (la chaîne produit une série de pièces).
   Les définitions affichées viennent de LM.savoir (mot pour mot). Dessins : etage4-dessins.js. Format : js/enquete/FORMAT-PANNE.md */
window.LM = window.LM || {};
(function () {
  var E = LM.enquete, TS = E.tests4;

  /* ============================================================
     PANNE 1 : LA SALLE DANS LE NOIR  (le système d'éclairage du cours)
     ============================================================ */
  var noir = {
    id: 'salle-noire', titre: 'La salle dans le noir',
    intro: 'Les lampes de la chaîne de montage se sont éteintes pendant la nuit. Les ouvriers-robots avancent à tâtons, le convoyeur a failli ranger une tasse dans une caisse. Pour réparer le système d’éclairage, il faut d’abord le comprendre : quelle caractéristique du système est en cause ?',
    boulonIntro: 'Pas de lumière, donc pas de spectacle. Je vois dans le noir, mais je préfère que tu me croies sur parole. Allume ta lampe : le scanner sert aussi de lampe de poche.',
    remarqueDebut: 'Regarde chaque élément du système d’éclairage : ce qui entre, ce qui commande, ce qui transforme, ce qui sort. Le scanner montre l’intérieur de l’ampoule.',
    minimum: 5,
    scene: {
      fond: 'usine', sol: 440, noir: true, titreFond: 'ATELIER',
      objets: [
        { id: 'affiche', dessin: 'panneau', x: 40, y: 80, w: 250, h: 70, texte: 'RÈGLE DE L’ATELIER\nLA CHAÎNE DOIT ÊTRE ÉCLAIRÉE', taille: 14 },
        { id: 'convoyeur', dessin: 'convoyeur4', x: 60, y: 392, w: 520, h: 36, planches: 2, nom: 'Convoyeur à l’arrêt', remarque: 'Le convoyeur est à l’arrêt : il ne voit rien, alors il ne bouge plus. Un convoyeur prudent, c’est rare.' },
        { id: 'robot', dessin: 'robotBras', x: 640, y: 190, w: 250, h: 250, eteint: true, nom: 'Robot de la chaîne', remarque: 'Le robot est éteint, dans le noir, les bras croisés. Enfin, le bras plié. Il attend qu’on rallume.' },
        { id: 'cable', dessin: 'cable4', pts: [[910, 440], [910, 146], [480, 146]] },
        { id: 'ampoule', dessin: 'ampoule', x: 480, y: 190, r: 26, allume: false, grille: true },
        { id: 'inter', dessin: 'interrupteur', x: 120, y: 230, w: 50, h: 76, on: false },
        { id: 'volt', dessin: 'voltmetre', x: 240, y: 250, w: 112, h: 76, valeur: '230 V' },
        { id: 'lux', dessin: 'luxmetre', x: 372, y: 250, w: 112, h: 76, valeur: '0 lux' },
        { id: 'mug', dessin: 'mug', x: 520, y: 354, w: 50, h: 38 }
      ]
    },
    indices: [
      { id: 'i-mug', nom: 'Tasse sur le tapis', titre: 'Une tasse oubliée', zone: { x: 516, y: 350, w: 58, h: 44 }, leurre: true,
        resume: 'Une tasse froide posée sur le tapis.', texte: 'Une tasse « DÉJÀ FROID » est posée sur le tapis roulant. Son propriétaire n’est pas là. Elle n’a aucun lien avec les lampes.',
        pourquoiLeurre: 'Une tasse sur le tapis ne dit rien du système d’éclairage : c’est un faux ami.', boulon: 'Une tasse. Le mystère le plus froid de la chaîne.' },
      { id: 'i-affiche', nom: 'Règle de l’atelier', titre: 'La règle de l’atelier', zone: { x: 40, y: 80, w: 250, h: 70 }, notions: ['c5-fonction-globale'],
        resume: 'La chaîne doit être éclairée, dit l’affiche.',
        texte: 'L’affiche de l’atelier dit : « La chaîne doit être éclairée. » Et en ce moment, la chaîne est dans le noir.',
        appui: 'e-fg', boulon: 'Éclairer : tout le métier du système tient sur une affiche.' },
      { id: 'i-volt', nom: 'Voltmètre', titre: 'Voltmètre : 230 V', zone: { x: 240, y: 250, w: 112, h: 76 }, notions: ['c5-intrant'],
        resume: 'L’électricité arrive bien jusqu’à l’atelier.',
        texte: 'Le voltmètre indique 230 V. L’électricité arrive bien jusqu’à l’atelier.',
        appui: 'e-intrant', boulon: '230 volts. L’électricité est là, elle attend juste qu’on en fasse quelque chose.' },
      { id: 'i-inter', nom: 'Interrupteur', titre: 'L’interrupteur répond', zone: { x: 112, y: 222, w: 66, h: 92 }, notions: ['c5-commande'],
        resume: 'Il fait un clic net : la commande marche.',
        texte: 'On a basculé l’interrupteur trois fois : à chaque fois, un clic net et franc. Il fait très bien son travail.',
        appui: 'e-commande', boulon: 'Clic, clic, clic. L’interrupteur est innocent.' },
      { id: 'i-lux', nom: 'Luxmètre', titre: 'Luxmètre : 0 lux', zone: { x: 372, y: 250, w: 112, h: 76 }, notions: ['c5-extrant'],
        resume: 'Le luxmètre ne mesure aucune lumière.',
        texte: 'Le luxmètre mesure la lumière dans la salle : 0 lux. Rien ne sort de l’ampoule.',
        appui: 'e-extrant', boulon: 'Zéro lux : le noir complet, scientifiquement prouvé.' },
      { id: 'i-filament', nom: 'Ampoule (scanner)', titre: 'Scanner : le filament de l’ampoule', scanner: true, zone: { x: 480, y: 192, r: 46 }, notions: ['c5-procede'],
        resume: 'Le filament de l’ampoule est rompu.',
        texte: 'Le scanner montre l’intérieur de l’ampoule : le fin filament est rompu. Il ne peut plus devenir brûlant et lumineux.',
        appui: 'e-procede', boulon: 'Filament rompu. L’ampoule a fait son temps, comme on dit poliment.' }
    ],
    diagnostic: {
      question: 'quelle caractéristique du système d’éclairage est en cause ?',
      intro: 'Chaque indice utile décrit une caractéristique du système. Tu dois relier chacun à ce qu’il prouve. Attention à la tasse et aux explications trop faciles.',
      explications: [
        { id: 'e-fg', texte: 'La fonction globale n’est plus accomplie.', notions: ['c5-fonction-globale'] },
        { id: 'e-intrant', texte: 'L’intrant est bien présent.', notions: ['c5-intrant'] },
        { id: 'e-commande', texte: 'La commande fonctionne.', notions: ['c5-commande'] },
        { id: 'e-procede', texte: 'Le procédé est interrompu.', notions: ['c5-procede'] },
        { id: 'e-extrant', texte: 'L’extrant est absent.', notions: ['c5-extrant'] },
        { id: 'e-f1', texte: 'Un système d’éclairage n’a pas besoin d’intrant : la lumière vient de l’ampoule toute seule.', notions: ['c5-intrant'], pourquoi: 'Un intrant est tout ce qui entre dans le système pour le faire fonctionner. Ici c’est l’électricité : sans elle, aucune ampoule ne s’allume.' },
        { id: 'e-f2', texte: 'L’interrupteur est cassé : la commande ne marche plus.', notions: ['c5-commande'], pourquoi: 'L’interrupteur répond avec un clic net : il fait son travail de commande. Ce n’est pas lui qui est en cause.' },
        { id: 'e-f3', texte: 'La lumière est l’intrant de ce système.', notions: ['c5-extrant', 'c5-intrant'], pourquoi: 'La lumière sort du système : c’est l’extrant. L’intrant, ce qui entre pour le faire fonctionner, c’est l’électricité.' },
        { id: 'e-f4', texte: 'L’interrupteur réalise le procédé du système.', notions: ['c5-procede', 'c5-commande'], pourquoi: 'Le procédé, ce sont les actions réalisées par le système (ici, l’incandescence). L’interrupteur sert à contrôler et à allumer : c’est la commande.' }
      ],
      conclusion: 'Électricité présente, commande en état, mais le procédé est interrompu : donc pas de lumière à la sortie. Avant de changer l’ampoule, remettons chaque caractéristique à sa place sur la fiche du système.'
    },
    reparation: {
      type: 'relier', titre: 'L’atelier : la fiche du système d’éclairage', notions: ['c5-systeme-eclairage', 'c5-fonction-globale', 'c5-intrant', 'c5-procede', 'c5-extrant', 'c5-commande'],
      consigne: 'Relie chaque caractéristique du système à ce qui lui correspond pour le système d’éclairage : clique à gauche, puis à droite, ou tire un fil.',
      reussite: 'La fiche du système d’éclairage est complète : fonction globale, intrant, procédé, extrant, commande. L’ampoule neuve peut être vissée.',
      paires: [
        { gauche: 'Fonction globale', droite: 'Éclairer', pourquoi: 'La fonction globale, c’est ce que le système doit accomplir : ici, éclairer.' },
        { gauche: 'Intrant', droite: 'Électricité', pourquoi: 'L’intrant, c’est tout ce qui entre dans le système pour le faire fonctionner : ici, l’électricité.' },
        { gauche: 'Procédé', droite: 'Incandescences', pourquoi: 'Le procédé, ce sont les actions ou transformations réalisées par le système : ici, l’incandescence.' },
        { gauche: 'Extrant', droite: 'Lumière', pourquoi: 'L’extrant, c’est ce qui sort du système après son fonctionnement : ici, la lumière.' },
        { gauche: 'Commande', droite: 'Interrupteur', pourquoi: 'La commande est le dispositif qui permet de contrôler ou d’allumer le système : ici, l’interrupteur.' }
      ]
    },
    test: { type: 'perso', scene: TS.eclairage, duree: 6.4, titre: 'Test à l’atelier : la lumière revient', reussite: 'TEST RÉUSSI : LE SYSTÈME D’ÉCLAIRAGE FONCTIONNE',
      boulonAvant: 'Ampoule neuve vissée. On appuie sur l’interrupteur et on suit l’électricité jusqu’à la lumière.', boulonPendant: 'Commande, intrant, procédé, extrant… regarde le tableau se remplir.',
      boulonReussite: 'Éclairer, électricité, incandescences, lumière, interrupteur : les cinq lignes du cours, allumées en direct.' },
    fiches: ['c5-fonction-globale', 'c5-procede', 'c5-extrant', 'c5-systeme-eclairage']
  };

  /* ============================================================
     PANNE 2 : LE ROBOT PERCEUR SANS COMMANDE  (trouver ce qui manque)
     ============================================================ */
  var perceur = {
    id: 'robot-sans-commande', titre: 'Le robot perceur qui ne démarre pas',
    intro: 'Le robot perceur de la chaîne a ses planches, il est branché, il est en parfait état. Pourtant, ce matin, il reste planté devant son convoyeur sans bouger. Quelque chose manque à ce système. À toi de trouver quoi.',
    boulonIntro: 'Un robot qui refuse de travailler. Je ne dis rien, mais je ne te l’ai pas appris.',
    remarqueDebut: 'Fais l’inventaire du système : ce qui entre, ce qui agit, ce qui sort. Le scanner peut montrer le courant qui arrive.',
    minimum: 5,
    scene: {
      fond: 'usine', sol: 440, titreFond: 'ROBOT PERCEUR',
      objets: [
        { id: 'panneau', dessin: 'panneau', x: 330, y: 84, w: 300, h: 56, texte: 'ROBOT PERCEUR\nFONCTION : PERCER LES PLANCHES', taille: 15 },
        { id: 'carnet', dessin: 'carnet', x: 70, y: 110, w: 104, h: 64, nom: 'Page de carnet' },
        { id: 'prise', dessin: 'pieceSprite', sprite: 'prise', x: 38, y: 262, w: 52, h: 52, nom: 'Prise murale', remarque: 'Une prise murale bien branchée. Elle n’a rien à se reprocher.' },
        { id: 'cable', dessin: 'cable4', pts: [[64, 312], [64, 468], [500, 468], [500, 436]], courant: true },
        { id: 'convoyeur', dessin: 'convoyeur4', x: 40, y: 392, w: 480, h: 36, planches: 3, nom: 'Convoyeur et planches' },
        { id: 'casque', dessin: 'casque', x: 214, y: 364, w: 34, h: 26, nom: 'Casque de sécurité', remarque: 'Un casque jaune. La sécurité avant tout, mais ça n’allume rien.' },
        { id: 'robot', dessin: 'robotBras', x: 380, y: 150, w: 260, h: 290, outil: 'perceuse', nom: 'Robot perceur',
          forces: [{ x: 130, y: 268, dx: -70, dy: 0, nom: 'courant reçu', couleur: '#ffd23d' }] },
        { id: 'pupitre', dessin: 'pupitre', x: 660, y: 290, w: 170, h: 150, trou: true, ecran: ['ROBOT PERCEUR', 'EN ATTENTE…'], nom: 'Pupitre' },
        { id: 'bac', dessin: 'bacSortie', x: 840, y: 360, w: 100, h: 72, contenu: 0, nom: 'Bac de sortie' }
      ]
    },
    indices: [
      { id: 'i-casque', nom: 'Casque', titre: 'Un casque de sécurité', zone: { x: 208, y: 358, w: 46, h: 38 }, leurre: true,
        resume: 'Un casque jaune posé sur le tapis.', texte: 'Un casque de chantier jaune, posé sur le convoyeur. Il protège la tête du technicien, pas le système.',
        pourquoiLeurre: 'Un casque ne fait pas partie du système du robot : c’est un faux ami.', boulon: 'Casque jaune. Très tendance, aucune utilité ici.' },
      { id: 'i-planches', nom: 'Planches', titre: 'Trois planches prêtes', zone: { x: 48, y: 352, w: 94, h: 44 }, notions: ['c5-intrant'],
        resume: 'Les planches à percer sont là, empilées.',
        texte: 'Trois planches de bois attendent au début du convoyeur, prêtes à passer sous la perceuse.',
        appui: 'e-intrants', boulon: 'Trois planches. Je les ai comptées deux fois.' },
      { id: 'i-bras', nom: 'Bras du robot', titre: 'Un bras en pleine forme', zone: { x: 400, y: 180, w: 200, h: 200 }, notions: ['c5-procede'],
        resume: 'Le bras bouge librement : il sait percer.',
        texte: 'Poussé du doigt, le bras plie et se déplie sans résistance. La perceuse au bout est propre et affûtée. Le robot saurait faire son travail, s’il recevait l’ordre.',
        appui: 'e-procede', boulon: 'Un bras impeccable. Ce n’est pas lui qui a un problème.' },
      { id: 'i-bac', nom: 'Bac de sortie', titre: 'Un bac de sortie tout propre', zone: { x: 840, y: 360, w: 100, h: 90 }, notions: ['c5-extrant'],
        resume: 'Le bac est vide : rien n’est sorti du robot.',
        texte: 'Le bac de sortie est vide et propre : pas une planche percée, pas un copeau. Rien n’est sorti du système depuis ce matin, parce que rien n’a démarré.',
        appui: 'e-extrant', boulon: 'Un bac vide : ni planche, ni copeau, ni excuse.' },
      { id: 'i-trou', nom: 'Pupitre', titre: 'Un trou au milieu du pupitre', zone: { x: 745, y: 398, r: 36 }, notions: ['c5-commande'],
        resume: 'Un trou rond et deux fils arrachés au milieu du pupitre.',
        texte: 'Au centre du pupitre, un trou rond et deux fils arrachés qui font des étincelles. Quelque chose était fixé là, et n’y est plus.',
        appui: 'e-commande', boulon: 'Un pupitre sans bouton. C’est un peu comme un piano sans touches.' },
      { id: 'i-note', nom: 'Page de carnet', titre: 'Page du carnet', type: 'carnet', zone: { x: 66, y: 106, w: 112, h: 72 }, notions: ['c5-commande'],
        resume: 'Quelqu’un a emprunté une pièce du pupitre.',
        texte: 'Jour 12. Quelqu’un a emprunté la grosse pièce rouge du pupitre pour le « robot du fond ». Il devait la rapporter lundi. Il y a trois semaines. Le robot perceur attend toujours.',
        appui: 'e-commande', boulon: 'Encore l’ingénieure. Elle aurait dû tout noter plus tôt.' },
      { id: 'i-courant', nom: 'Courant (scanner)', titre: 'Scanner : le courant arrive', scanner: true, zone: { x: 500, y: 470, r: 40 }, notions: ['c5-intrant'],
        resume: 'L’électricité arrive bien jusqu’au robot.',
        texte: 'Le scanner montre le courant : il circule dans le câble et arrive jusqu’au robot.',
        appui: 'e-intrants', boulon: 'Du courant jusqu’au robot. Tout est prêt, sauf l’ordre de départ.' }
    ],
    diagnostic: {
      question: 'que manque-t-il à ce système pour qu’il fonctionne ?',
      intro: 'Fais l’inventaire du système : intrants, procédé, extrants… et ce qui manque. Attention aux fausses pistes.',
      explications: [
        { id: 'e-intrants', texte: 'Les intrants sont bien présents.', notions: ['c5-intrant'] },
        { id: 'e-procede', texte: 'Le procédé est intact.', notions: ['c5-procede'] },
        { id: 'e-extrant', texte: 'Aucun extrant n’est produit.', notions: ['c5-extrant'] },
        { id: 'e-commande', texte: 'Il manque la commande.', notions: ['c5-commande'] },
        { id: 'e-f1', texte: 'Il manque un intrant : le robot n’a pas d’électricité.', notions: ['c5-intrant'], pourquoi: 'Le scanner montre le courant qui arrive jusqu’au robot. L’intrant, ce qui entre dans le système pour le faire fonctionner, est bien présent.' },
        { id: 'e-f2', texte: 'Le procédé est cassé : le bras ne sait plus percer.', notions: ['c5-procede'], pourquoi: 'Le bras bouge librement et sa perceuse est en bon état. Le procédé est possible : il ne reçoit simplement aucun ordre.' },
        { id: 'e-f3', texte: 'La fonction globale n’est pas la bonne : le robot ne devrait pas percer.', notions: ['c5-fonction-globale'], pourquoi: 'La fonction globale est ce que le système doit accomplir. L’affiche dit « percer les planches » et le robot en est capable : ce n’est pas elle qui pose problème.' }
      ],
      conclusion: 'Intrants présents, procédé intact, rien en sortie : il manque la commande. À l’atelier !'
    },
    reparations: [
      {
        type: 'choisir', titre: 'L’atelier : que faut-il ajouter ?', nombre: 1, notions: ['c5-commande'],
        consigne: 'Choisis la pièce qui manque vraiment à ce système.',
        reussite: 'Un bouton marche-arrêt : une commande. Le système peut enfin être allumé.',
        options: [
          { id: 'c-bouton', titre: 'Un bouton marche-arrêt', detail: 'À installer sur le pupitre.', couleur: '#ff4d5e', bon: true, notions: ['c5-commande'] },
          { id: 'c-planches', titre: 'Une réserve de planches', detail: 'À poser sur le convoyeur.', couleur: '#ffd23d', notions: ['c5-intrant'], pourquoi: 'Les planches sont déjà là : l’intrant ne manque pas. Une réserve de plus ne ferait pas démarrer le robot.' },
          { id: 'c-bras', titre: 'Un second bras', detail: 'À fixer sur le robot.', couleur: '#35e0ff', notions: ['c5-procede'], pourquoi: 'Le bras en place fonctionne très bien : le procédé n’est pas en cause. Le problème, c’est que personne ne peut le mettre en marche.' },
          { id: 'c-panneau', titre: 'Un panneau « percer »', detail: 'À accrocher au mur.', couleur: '#c58bff', notions: ['c5-fonction-globale'], pourquoi: 'Le panneau existe déjà et la fonction globale (ce que le système doit accomplir) est connue : percer les planches.' },
          { id: 'c-caisse', titre: 'Une caisse de sortie plus grande', detail: 'À poser à la sortie.', couleur: '#3dff9a', notions: ['c5-extrant'], pourquoi: 'Le bac de sortie est vide : sa taille n’est pas le problème. L’extrant n’apparaît que si le système démarre.' }
        ]
      },
      {
        type: 'chaine', titre: 'L’atelier : le trajet dans le système', notions: ['c5-commande', 'c5-intrant', 'c5-procede', 'c5-extrant'], depart: 'ON APPUIE', arrivee: 'PLANCHES PERCÉES',
        consigne: 'Remets dans l’ordre ce qui se passe quand on appuie sur le bouton : place chaque maillon, du départ à l’arrivée.',
        reussite: 'Commande, intrants, procédé, extrant : le robot perceur est reparti.',
        elements: [
          { id: 'm1', texte: 'Commande', indice: 'Rien ne démarre sans la commande : elle vient en premier.' },
          { id: 'm2', texte: 'Intrants', indice: 'Les intrants sont ce qui entre dans le système pour le faire fonctionner : ils passent par la commande avant le procédé.' },
          { id: 'm3', texte: 'Procédé', indice: 'Le procédé est l’action réalisée par le système, une fois qu’il a ses intrants.' },
          { id: 'm4', texte: 'Extrant', indice: 'L’extrant est ce qui sort du système à la fin.' }
        ]
      }
    ],
    test: { type: 'perso', scene: TS.robot, duree: 8.6, titre: 'Test à l’atelier : le robot perceur démarre', reussite: 'TEST RÉUSSI : LE ROBOT PERCEUR FONCTIONNE',
      boulonAvant: 'Le pupitre a retrouvé son bouton. On appuie sur MARCHE et on regarde passer les planches.', boulonPendant: 'Commande, intrants, procédé, extrant : tout se met en place.',
      boulonReussite: 'Il lui manquait seulement une commande. Moi, j’en ai une, mais je ne dirai pas où elle est.' },
    fiches: ['c5-systeme', 'c5-intrant', 'c5-commande']
  };

  /* ============================================================
     PANNE 3 : LE TABLIER RATÉ  (gamme de fabrication, tableau du cours)
     ============================================================ */
  var tablier = {
    id: 'tablier-rate', titre: 'Le tablier de pont raté',
    intro: 'La chaîne devait fabriquer le tablier du petit pont de la maquette : un rectangle de 50 cm sur 20 cm découpé dans une planche de bois de 50 cm sur 50 cm, propre et sans éclats. Ce qui est sorti ressemble à une marche d’escalier mangée par des castors. Quelqu’un a fait les choses sans suivre le document.',
    boulonIntro: 'Une planche de travers, des éclats partout. Le tablier de pont, c’est la planche qu’on regrette de traverser.',
    remarqueDebut: 'Regarde la planche, l’établi, les outils et le tableau accroché au mur. Que s’est-il passé entre la planche brute et ce tablier ?',
    minimum: 5,
    scene: {
      fond: 'usine', sol: 440, titreFond: 'ATELIER DE BOIS',
      objets: [
        { id: 'tableau', dessin: 'tableauGamme', x: 28, y: 66, w: 610, h: 242, masque: [1, 3, 5], cacheOp: [0, 1, 2, 3, 4, 5], dechire: true, taille: 13 },
        { id: 'carnet', dessin: 'carnet', x: 650, y: 244, w: 104, h: 64, nom: 'Page de carnet' },
        { id: 'outils', dessin: 'etagere4', x: 650, y: 100, w: 270, h: 110, titre: 'OUTILS DE L’ATELIER', couleur: '#35e0ff', contenu: ['regle', 'crayon', 'scie', 'bloc'], taille: 38 },
        { id: 'etabli', dessin: 'etabli', x: 60, y: 396, w: 560, h: 44 },
        { id: 'planche', dessin: 'planche4', x: 250, y: 312, w: 170, h: 80, etat: 'ratee', nom: 'Le tablier raté' },
        { id: 'mug', dessin: 'mug', x: 500, y: 358, w: 50, h: 38 },
        { id: 'panneau', dessin: 'panneau', x: 650, y: 330, w: 260, h: 60, texte: 'PIÈCE : TABLIER PONT\nPLANCHE DE BOIS 50cm x 50cm', taille: 14 }
      ]
    },
    indices: [
      { id: 'i-mug', nom: 'Tasse', titre: 'Une tasse sur l’établi', zone: { x: 496, y: 354, w: 58, h: 44 }, leurre: true,
        resume: 'Une tasse froide sur l’établi.', texte: 'Une tasse « DÉJÀ FROID » traîne sur l’établi, la même qu’hier. Elle n’a participé à aucune étape de fabrication.',
        pourquoiLeurre: 'Une tasse n’est pas une étape de fabrication : c’est un faux ami.', boulon: 'Cette tasse me suit partout. Je commence à la trouver sympa.' },
      { id: 'i-tableau', nom: 'Tableau de la gamme', titre: 'Un tableau est resté au mur', zone: { x: 28, y: 66, w: 610, h: 242 }, notions: ['c7-gamme-fabrication', 'c7-gamme-tablier'],
        resume: 'Un tableau déchiré au mur, couvert de poussière.',
        texte: 'Au mur, un grand tableau déchiré : des lignes numérotées, des colonnes, des mots effacés. Il est couvert de poussière, et manifestement personne n’a regardé ce document.',
        appui: 'e-gamme', boulon: 'Un document technique avec toutes les étapes. Accroché au mur. Pour la déco.' },
      { id: 'i-carnet', nom: 'Page de carnet', titre: 'Page du carnet', type: 'carnet', zone: { x: 646, y: 240, w: 112, h: 72 }, notions: ['c7-gamme-fabrication'],
        resume: 'On a travaillé « à vue d’œil » pour gagner du temps.',
        texte: 'Mardi. Pour gagner du temps, on n’a pas ouvert le document : on a scié « à vue d’œil », et on a rangé les outils neufs. Ça ira bien comme ça. (Ça n’ira pas bien du tout.)',
        appui: 'e-gamme', boulon: 'À vue d’œil. Le métier de la devinette.' },
      { id: 'i-planche', nom: 'Le tablier raté', titre: 'Aucune ligne de repère', zone: { x: 250, y: 312, w: 170, h: 80 }, notions: ['c7-mesurage-tracage'],
        resume: 'La planche est coupée de travers : aucune ligne tracée.',
        texte: 'La planche est trop large, coupée en biais, et on ne voit aucune ligne de repère au crayon. Personne n’a pris de mesures ni tracé le rectangle avant de couper.',
        appui: 'e-etape1', boulon: 'Ni mesure, ni ligne. Une coupe de pirate.' },
      { id: 'i-regle', nom: 'Règle et crayon', titre: 'Règle et crayon intacts', zone: { x: 690, y: 112, w: 190, h: 56 }, notions: ['c7-mesurage-tracage'],
        resume: 'La règle et le crayon sont neufs : jamais utilisés.',
        texte: 'La règle est encore dans son plastique et le crayon n’est pas taillé. Ils n’ont servi à rien.',
        appui: 'e-etape1', boulon: 'Crayon non taillé. Le sauveur de l’histoire reste dans sa boîte.' },
      { id: 'i-bloc', nom: 'Bloc à poncer', titre: 'Le bloc à poncer est neuf', zone: { x: 822, y: 152, w: 52, h: 42 }, notions: ['c7-finition'],
        resume: 'Le papier émeri n’a jamais servi.',
        texte: 'Le bloc à poncer est encore tout neuf : son papier émeri n’a jamais touché le bois. Personne n’a poncé les bords de la planche.',
        appui: 'e-etape3', boulon: 'Un bloc à poncer qui n’a jamais poncé. Un poncif, je dirais.' },
      { id: 'i-eclats', nom: 'Éclats de bois', titre: 'Des éclats sur les bords', zone: { x: 252, y: 390, w: 170, h: 28 }, notions: ['c7-finition'],
        resume: 'Les bords coupés sont couverts d’éclats dangereux.',
        texte: 'Les côtés coupés sont hérissés d’éclats de bois pointus : personne n’a rien fait après la coupe.',
        appui: 'e-etape3', boulon: 'Des éclats partout. Mets des gants, apprenti.' }
    ],
    diagnostic: {
      question: 'pourquoi le tablier est-il raté ?',
      intro: 'Chaque indice prouve qu’une partie de la gamme n’a pas été suivie. Relie-les aux bonnes explications. Une explication est une fausse piste.',
      explications: [
        { id: 'e-gamme', texte: 'Personne n’a suivi la gamme de fabrication.', notions: ['c7-gamme-fabrication'] },
        { id: 'e-etape1', texte: 'La toute première étape a été sautée.', notions: ['c7-mesurage-tracage'] },
        { id: 'e-etape3', texte: 'La toute dernière étape a été sautée.', notions: ['c7-finition'] },
        { id: 'e-f1', texte: 'Une planche de bois n’est pas un matériau : c’est une matière première.', notions: ['c2-materiau', 'c2-matiere-premiere'], pourquoi: 'Une planche a été transformée par l’humain et sert à fabriquer un objet : c’est un matériau. Une matière première est une substance naturelle pas encore transformée.' },
        { id: 'e-f2', texte: 'L’étape du milieu n’a jamais eu lieu : personne n’a coupé la planche.', notions: ['c7-usinage-formage'], pourquoi: 'La planche a bien été coupée, et couper fait partie de l’usinage et formage. Si la coupe est ratée, c’est faute d’une ligne tracée au préalable.' },
        { id: 'e-f3', texte: 'Une gamme de fabrication est le dessin de la pièce terminée.', notions: ['c7-gamme-fabrication', 'c2-schema-construction'], pourquoi: 'Une gamme de fabrication est un document technique détaillant la suite d’étapes à suivre pour fabriquer une pièce. Le dessin détaillé avec dimensions et matériaux, c’est le schéma de construction.' }
      ],
      conclusion: 'Une étape de début et une étape de fin sautées, un document jamais ouvert : le tablier ne pouvait pas réussir. On va remettre la gamme dans l’ordre, puis donner à chaque opération son matériel.'
    },
    reparations: [
      {
        type: 'ordre', titre: 'L’atelier : la gamme de fabrication', notions: ['c7-gamme-fabrication', 'c7-mesurage-tracage', 'c7-usinage-formage', 'c7-finition'],
        consigne: 'Remets la gamme du tablier dans l’ordre : le titre de chaque étape, suivi de son opération. Place les cartes dans les cases, du début à la fin.',
        reussite: 'La gamme est dans l’ordre : mesurage et traçage, usinage et formage, finition.',
        elements: [
          { id: 'g10', texte: 'Mesurage et traçage', indice: 'On commence toujours par prendre les mesures et tracer : le titre de l’étape 1 vient en premier.' },
          { id: 'g11', texte: 'Tracer un rectangle de 50cm par 20 cm', indice: 'L’opération se range juste après le titre de son étape.' },
          { id: 'g20', texte: 'Usinage et formage', indice: 'On coupe seulement après avoir tracé : l’étape 2 vient après le mesurage.' },
          { id: 'g21', texte: 'Couper le bois sur la ligne', indice: 'La coupe suit la ligne tracée : elle va juste après le titre de l’étape 2.' },
          { id: 'g30', texte: 'Finition', indice: 'La finition se fait en dernier, une fois la pièce coupée.' },
          { id: 'g31', texte: 'Passer le papier à sabler sur les côtés coupées', indice: 'On termine par l’opération de la finition : poncer les côtés coupés.' }
        ]
      },
      {
        type: 'relier', titre: 'L’atelier : le bon matériel', notions: ['c7-gamme-tablier', 'c2-materiel'],
        consigne: 'Relie chaque opération de la gamme au matériel indiqué dans le tableau du cours.',
        reussite: 'Règle et crayon, scie à bois, bloc à poncer et papier émeri : le matériel est le bon, comme dans le tableau de la gamme.',
        paires: [
          { gauche: 'Tracer un rectangle de 50cm par 20 cm', detailG: 'Temps d’exécution : 5 minutes', droite: 'Règle, crayon', pourquoi: 'Pour tracer un rectangle, le tableau de la gamme prévoit une règle et un crayon.' },
          { gauche: 'Couper le bois sur la ligne', detailG: 'Temps d’exécution : 15 minutes', droite: 'Scie à bois', pourquoi: 'Pour couper le bois sur la ligne, le tableau de la gamme prévoit une scie à bois.' },
          { gauche: 'Finition', detailG: 'Dernière étape de la gamme', droite: 'Bloc à poncer et papier émeri', pourquoi: 'Pour la finition, le tableau de la gamme prévoit un bloc à poncer et du papier émeri.' }
        ]
      }
    ],
    test: { type: 'perso', scene: TS.gamme, duree: 9, titre: 'Test à l’atelier : le tablier suivant la gamme', reussite: 'TEST RÉUSSI : LE TABLIER EST CONFORME À LA GAMME',
      boulonAvant: 'Une planche neuve, la gamme au mur, les bons outils. On suit le tableau ligne par ligne.', boulonPendant: 'Étape 1, étape 2, étape 3… la gamme se coche toute seule.',
      boulonReussite: 'Mesurer, couper, poncer : dans cet ordre, avec ce matériel. Un tablier de pont que j’oserais traverser. En théorie.' },
    fiches: ['c7-gamme-fabrication', 'c7-mesurage-tracage', 'c7-usinage-formage', 'c7-finition', 'c7-gamme-tablier']
  };

  /* ============================================================
     PANNE 4 : L'ENTREPÔT EN DÉSORDRE  (composantes et sous-systèmes)
     ============================================================ */
  var entrepot = {
    id: 'entrepot-desordre', titre: 'L’entrepôt en désordre',
    intro: 'Le petit robot de la chaîne a été démonté pour l’entretien, et personne ne sait plus le remonter : les étagères de l’entrepôt sont rangées n’importe comment. Deux étiquettes ont l’air d’avoir été échangées. Il faut comprendre ce qui est une composante et ce qui est un sous-système.',
    boulonIntro: 'Mes propres pièces sont dans ces étagères. Je préférerais qu’on les range avant que je me retrouve avec une vis à la place du bras.',
    remarqueDebut: 'Compare ce que contient chaque étagère avec son étiquette. Le scanner peut ouvrir la pince et montrer ce qu’il y a dedans.',
    minimum: 5,
    scene: {
      fond: 'usine', sol: 440, titreFond: 'ENTREPÔT',
      objets: [
        { id: 'etA', dessin: 'etagere4', x: 40, y: 112, w: 330, h: 150, titre: 'SOUS-SYSTÈMES', couleur: '#ff8a3d', contenu: ['vis', 'joint', 'ressort', 'resistance'], taille: 40 },
        { id: 'etB', dessin: 'etagere4', x: 400, y: 112, w: 330, h: 150, titre: 'COMPOSANTES', couleur: '#3dff9a', contenu: ['pince', 'bras', 'convoyeur', 'glacons'], taille: 40 },
        { id: 'robot', dessin: 'robotBras', x: 750, y: 180, w: 200, h: 260, eteint: true, outil: 'pince', a1: -0.2, a2: 1.0, nom: 'Le robot au complet' },
        { id: 'carnet', dessin: 'carnet', x: 90, y: 300, w: 112, h: 70, nom: 'Page de carnet' },
        { id: 'pince', dessin: 'pieceSprite', sprite: 'pince', x: 405, y: 320, w: 120, h: 120, taille: 120, nom: 'Pince démontée',
          forces: [{ x: 150, y: 4, dx: -48, dy: 24, nom: 'moteur', couleur: '#ffd23d' }, { x: 150, y: 112, dx: -52, dy: -22, nom: 'doigts', couleur: '#35e0ff' }, { x: -34, y: 27, dx: 90, dy: 0, nom: 'capteur', couleur: '#3dff9a' }] },
        { id: 'balai', dessin: 'balai', x: 600, y: 330, w: 44, h: 110, nom: 'Balai', remarque: 'Un balai. Il est là depuis longtemps et il a déjà tout vu.' }
      ]
    },
    indices: [
      { id: 'i-balai', nom: 'Balai', titre: 'Un balai appuyé au mur', zone: { x: 596, y: 326, w: 52, h: 114 }, leurre: true,
        resume: 'Un balai et sa poussière.', texte: 'Un balai appuyé contre le mur. Il a vu défiler bien des pièces, mais il ne rangeait rien.',
        pourquoiLeurre: 'Un balai n’a rien à voir avec composantes et sous-systèmes : c’est un faux ami.', boulon: 'Un balai. Si seulement il rangeait aussi.' },
      { id: 'i-etA', nom: 'Étagère « sous-systèmes »', titre: 'Des pièces seules dans l’étagère orange', zone: { x: 40, y: 98, w: 330, h: 164 }, notions: ['c6-composante'],
        resume: 'Une vis, un joint, un ressort, une résistance : des pièces seules.',
        texte: 'L’étagère étiquetée « sous-systèmes » ne contient que de petites pièces seules : une vis, un joint en caoutchouc, un ressort, une résistance chauffante.',
        appui: 'e-compo', boulon: 'Une vis dans l’étagère des sous-systèmes. Elle doit se sentir bien seule.' },
      { id: 'i-etB', nom: 'Étagère « composantes »', titre: 'Des ensembles dans l’étagère verte', zone: { x: 400, y: 98, w: 330, h: 164 }, notions: ['c6-sous-systeme'],
        resume: 'Une pince, un bras, un convoyeur, un distributeur de glaçons : des ensembles.',
        texte: 'L’étagère étiquetée « composantes » contient de gros ensembles complets : une pince, un bras, un convoyeur et un distributeur de glaçons.',
        appui: 'e-sous', boulon: 'Un bras entier dans la case des composantes. Il a plus d’une composante, ce bras.' },
      { id: 'i-carnet', nom: 'Page de carnet', titre: 'Page du carnet', type: 'carnet', zone: { x: 86, y: 296, w: 120, h: 78 }, notions: ['c6-composante', 'c6-sous-systeme'],
        resume: 'Les étiquettes des deux étagères ont été échangées.',
        texte: 'Règle de rangement : étagère verte pour les petites pièces, étagère orange pour les gros ensembles. Mais un jour de grand ménage, quelqu’un a échangé les deux étiquettes… et personne n’a osé les remettre.',
        appui: ['e-compo', 'e-sous'], boulon: 'Les étiquettes échangées. Le crime parfait du rangement.' },
      { id: 'i-robot', nom: 'Le robot au complet', titre: 'Le robot entier', zone: { x: 760, y: 190, w: 180, h: 250 }, notions: ['c5-systeme', 'c6-sous-systeme'],
        resume: 'Le robot est un grand tout, fait de plusieurs morceaux.',
        texte: 'Le robot, une fois remonté, forme un grand tout qui fabrique des pièces. La pince, le bras et le convoyeur en sont des morceaux.',
        appui: 'e-systeme', boulon: 'Voilà : c’est moi, le système. Les autres sont mes sous-systèmes. Je te présenterai.' },
      { id: 'i-pince', nom: 'Pince (scanner)', titre: 'Scanner : l’intérieur de la pince', scanner: true, zone: { x: 465, y: 380, r: 56 }, notions: ['c6-sous-systeme', 'c6-composante'],
        resume: 'La pince contient un moteur, des doigts et un capteur.',
        texte: 'Le scanner ouvre la pince : on y voit un moteur, des doigts et un capteur qui travaillent ensemble pour saisir la pièce.',
        appui: 'e-sous', boulon: 'Trois pièces dans une pince. Elle a bien plus de composantes que je ne le pensais.' }
    ],
    diagnostic: {
      question: 'pourquoi personne ne sait-il remonter le robot ?',
      intro: 'Compare les deux étagères et les définitions du cours. Deux explications sont vraies, une troisième explique le robot entier ; les autres sont des fausses pistes.',
      explications: [
        { id: 'e-compo', texte: 'Des composantes sont rangées dans l’étagère des sous-systèmes.', notions: ['c6-composante'] },
        { id: 'e-sous', texte: 'Des sous-systèmes sont rangés dans l’étagère des composantes.', notions: ['c6-sous-systeme'] },
        { id: 'e-systeme', texte: 'Le robot entier est le système, et la pince, le bras et le convoyeur sont à l’intérieur.', notions: ['c5-systeme', 'c6-sous-systeme'] },
        { id: 'e-f1', texte: 'Une composante est un ensemble de pièces qui remplit une fonction secondaire.', notions: ['c6-composante', 'c6-sous-systeme'], pourquoi: 'C’est la définition d’un sous-système. Une composante est une pièce, un mécanisme ou un élément individuel qui fait partie d’un système.' },
        { id: 'e-f2', texte: 'Un sous-système est une simple pièce, comme une vis.', notions: ['c6-sous-systeme', 'c6-composante'], pourquoi: 'Une vis est une composante : un élément individuel. Un sous-système est un ensemble de composantes qui remplissent une fonction secondaire à l’intérieur d’un système plus grand.' },
        { id: 'e-f3', texte: 'Il manque une commande à l’entrepôt : voilà pourquoi tout est mélangé.', notions: ['c5-commande'], pourquoi: 'La commande est un dispositif permettant de contrôler, d’allumer ou de régler un système. Ici, rien à voir : ce sont les étiquettes des étagères qui ont été échangées.' }
      ],
      conclusion: 'Les deux étiquettes étaient bien échangées. On range tout ça comme il faut, puis on retient la définition.'
    },
    reparations: [
      {
        type: 'trier', titre: 'L’atelier : le grand rangement', notions: ['c6-composante', 'c6-sous-systeme'],
        consigne: 'Range chaque élément dans le bon bac : clique sur un élément puis sur un bac, ou glisse-le.',
        reussite: 'Les composantes d’un côté, les sous-systèmes de l’autre : le robot peut être remonté.',
        bacs: [
          { id: 'compo', titre: 'Composantes', notion: 'c6-composante', couleur: '#3dff9a' },
          { id: 'sous', titre: 'Sous-systèmes', notion: 'c6-sous-systeme', couleur: '#ff8a3d' }
        ],
        objets: [
          { id: 'o-vis', texte: 'Une vis en acier', bac: 'compo', pourquoi: 'Une vis est une pièce individuelle qui fait partie d’un système : c’est une composante.' },
          { id: 'o-joint', texte: 'Le joint d’étanchéité en caoutchouc', bac: 'compo', pourquoi: 'Un joint d’étanchéité est un élément individuel : c’est une composante (l’exemple du cours).' },
          { id: 'o-resistance', texte: 'La résistance chauffante d’une bouilloire électrique', bac: 'compo', pourquoi: 'Une résistance chauffante est un élément individuel d’un système : c’est une composante (l’exemple du cours).' },
          { id: 'o-ressort', texte: 'Un ressort', bac: 'compo', pourquoi: 'Un ressort est une pièce individuelle : c’est une composante.' },
          { id: 'o-glacons', texte: 'Le distributeur de glaçons d’un réfrigérateur', bac: 'sous', pourquoi: 'Il réunit plusieurs composantes pour une fonction secondaire dans un plus grand système : c’est un sous-système (l’exemple du cours).' },
          { id: 'o-pince', texte: 'La pince du robot', bac: 'sous', pourquoi: 'Elle réunit un moteur, des doigts et un capteur pour une fonction secondaire (saisir) : c’est un sous-système.' },
          { id: 'o-bras', texte: 'Le bras du robot', bac: 'sous', pourquoi: 'Il réunit plusieurs composantes pour déplacer l’outil, une fonction secondaire : c’est un sous-système.' },
          { id: 'o-convoyeur', texte: 'Le convoyeur de la chaîne', bac: 'sous', pourquoi: 'Il réunit plusieurs composantes pour amener les pièces, une fonction secondaire : c’est un sous-système.' }
        ]
      },
      {
        type: 'completer', titre: 'L’atelier : la définition du cours', notions: ['c6-sous-systeme'],
        consigne: 'Complète la définition de la fiche : clique sur un mot puis sur un trou, ou glisse-le. Il y a des mots en trop.',
        entete: 'FICHE DE L’ENTREPÔT · SOUS-SYSTÈME',
        texte: 'Un sous-système est un {a} de {b} qui remplissent une fonction {c} à l’intérieur d’un {d} plus grand.',
        trous: { a: 'ensemble', b: 'composantes', c: 'secondaire', d: 'systeme' },
        mots: [
          { id: 'ensemble', texte: 'ensemble' }, { id: 'composantes', texte: 'composantes' }, { id: 'secondaire', texte: 'secondaire' }, { id: 'systeme', texte: 'système' },
          { id: 'piece', texte: 'pièce' }, { id: 'principale', texte: 'principale' }, { id: 'objet', texte: 'objet' }, { id: 'outil', texte: 'outil' },
          { id: 'machines', texte: 'machines' }, { id: 'globale', texte: 'globale' }, { id: 'appareil', texte: 'appareil' }
        ],
        pourquoi: {
          a: 'Le sous-système n’est pas une pièce seule : c’est un regroupement.',
          b: 'Ce qu’on regroupe, ce sont les pièces et éléments individuels : les composantes.',
          c: 'Le sous-système remplit une fonction secondaire ; la fonction principale appartient au grand système.',
          d: 'Le sous-système est à l’intérieur du système complet.'
        },
        reussite: 'La définition est complète : c’est exactement celle du cours.'
      }
    ],
    test: { type: 'perso', scene: TS.sousSystemes, duree: 8, titre: 'Test à l’entrepôt : le robot remonté', reussite: 'TEST RÉUSSI : LE ROBOT EST REMONTÉ ET RANGÉ',
      boulonAvant: 'Tout est rangé. On remonte le robot et on regarde ses sous-systèmes se remettre au travail.', boulonPendant: 'Le bras, le convoyeur, la pince : chacun son ensemble de composantes.',
      boulonReussite: 'Des composantes dans les sous-systèmes, des sous-systèmes dans le système. Je me sens complet, merci.' },
    fiches: ['c6-composante', 'c6-sous-systeme']
  };

  /* ============================================================
     TEST DE FIN D'ÉTAGE : la chaîne de montage produit une série de tabliers
     ============================================================ */
  var testFinal = Object.assign({}, E.etage4Final, {
    titre: 'La chaîne de montage en série',
    intro: 'La chaîne de montage est presque réparée. Dernier test : une planche part du début du tapis et doit traverser cinq stations. À chaque station, une question rapide : bonne réponse, la station se déclenche et la planche avance. Si tout est juste, la chaîne produit une série de tabliers.',
    boulonIntro: 'Cinq stations, une planche, et une série de tabliers à la clé. Tu as le droit de te tromper, mais ça abîme le bois.',
    boulonFin: 'Les tabliers sortent en série : la chaîne de montage est réparée !',
    bonus: 40,
    stations: [
      { x: 190, nom: 'L’écran', question: 'Pour une cafetière électrique, quelle est la fonction globale ?', choix: ['Brasser du café chaud', 'Chauffer l’eau par induction', 'Le bouton-poussoir marche-arrêt'], bonne: 0, notion: 'c5-fonction-globale',
        explication: 'La fonction globale, c’est ce que le système doit accomplir. Chauffer l’eau est une action du procédé, et le bouton est la commande.', reussite: 'Bonne réponse ! L’écran s’allume.' },
      { x: 340, nom: 'La prise', question: 'Dans le système d’éclairage, qu’est-ce que l’électricité ?', choix: ['Un intrant', 'Un extrant', 'Une commande'], bonne: 0, notion: 'c5-intrant',
        explication: 'L’électricité entre dans le système pour le faire fonctionner : c’est l’intrant. La lumière, elle, sort.', reussite: 'Bonne réponse ! Le courant passe.' },
      { x: 490, nom: 'Le pupitre', question: 'Dans le système d’éclairage, quel élément permet d’allumer et d’éteindre ?', choix: ['L’interrupteur', 'L’ampoule', 'Le filament'], bonne: 0, notion: 'c5-commande',
        explication: 'Le dispositif qui permet de contrôler et d’allumer le système, c’est la commande : ici, l’interrupteur.', reussite: 'Bonne réponse ! Le bouton s’enfonce.' },
      { x: 640, nom: 'La pince', question: 'Le distributeur de glaçons automatique d’un grand réfrigérateur réunit un moteur, une trappe et un capteur pour une seule tâche. Qu’est-ce que c’est ?', choix: ['Un sous-système', 'Une composante', 'Le système complet'], bonne: 0, notion: 'c6-sous-systeme',
        explication: 'C’est un ensemble de composantes qui remplissent une fonction secondaire à l’intérieur d’un système plus grand : un sous-système.', reussite: 'Bonne réponse ! La pince saisit la planche.' },
      { x: 780, nom: 'Le dossier', question: 'Dans la gamme de fabrication du tablier, quelle est la bonne suite d’étapes ?', choix: ['Mesurage et traçage, usinage et formage, finition', 'Finition, usinage et formage, mesurage et traçage', 'Usinage et formage, mesurage et traçage, finition'], bonne: 0, notion: 'c7-gamme-fabrication',
        explication: 'On mesure et on trace d’abord, on coupe ensuite, et on termine par la finition.', reussite: 'La gamme est suivie ! Le tablier est prêt.' }
    ]
  });

  LM.etages.definir({
    id: 'etage4', numero: 4, nom: 'La chaîne de montage', couleur: '#ff8a3d', chapitres: [5, 6, 7],
    pannes: [noir, perceur, tablier, entrepot],
    testFinal: testFinal
  });
})();
