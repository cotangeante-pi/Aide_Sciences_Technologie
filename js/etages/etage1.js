/* etage1.js : ÉTAGE 1 « Le quai de chargement » (chapitres 1 et 2 du cours). C4.
   4 pannes : le tapis qui mélange tout (matière première / matériau / matériel), la rampe sans cahier des charges,
   le plan déchiré (schéma de principe / schéma de construction), le robot soudeur verrouillé (technologie / techniques),
   puis le test de fin d'étage (réaction en chaîne).
   Les définitions affichées viennent de LM.savoir (mot pour mot). Dessins : etage1-dessins.js. Format : js/enquete/FORMAT-PANNE.md */
window.LM = window.LM || {};
(function () {
  var E = LM.enquete, TS = E.tests1;
  var BOUCLE_MP = '#ff8a3d', BOUCLE_MAT = '#3dff9a', BOUCLE_MATEL = '#35e0ff';

  /* ============================================================
     PANNE 1 : LE TAPIS QUI MÉLANGE TOUT
     ============================================================ */
  var tri = {
    id: 'tri-tapis', titre: 'Le tapis qui mélange tout',
    intro: 'Le tapis roulant du quai est en folie : il envoie tout dans n’importe quel bac, et la machine à emballer s’étouffe avec des cailloux et des outils. Quelqu’un a oublié comment ranger. À toi de retrouver ce qui n’est pas à sa place.',
    boulonIntro: 'Un tapis qui mélange tout. Moi, je trie mes boulons par taille. Toi, tu vas trier des matières. Regarde bien dans les bacs.',
    remarqueDebut: 'Chaque bac a une étiquette. Regarde ce qu’il y a VRAIMENT dedans, et clique sur ce qui ne devrait pas y être.',
    sansScanner: true, minimum: 5,
    scene: {
      fond: 'quai', sol: 430,
      objets: [
        { id: 'led', dessin: 'ledQuai', x: 330, y: 14, w: 400, h: 32, nom: 'Enseigne du quai', remarque: 'L’enseigne défile : « Portez vos lunettes ». Elle ne dit rien sur le tri. Dommage.' },
        { id: 'horloge', dessin: 'horloge', x: 140, y: 12, w: 52, h: 52, nom: 'Horloge du quai', remarque: 'Elle indique l’heure d’aller manger. Elle n’a rien à dire sur le tri.' },
        { id: 'crochet', dessin: 'crochet', x: 660, y: 62, w: 40, h: 190, nom: 'Crochet de levage', remarque: 'Un crochet de levage, vide pour l’instant. Il attend qu’on range correctement.' },
        { id: 'lampe', dessin: 'lampe', x: 520, y: 70, w: 60, h: 34 },
        { id: 'panneau', dessin: 'panneau', x: 330, y: 100, w: 220, h: 56, texte: 'TRI DU QUAI\nTROIS BACS, TROIS RÈGLES', taille: 15 },
        { id: 'engr', dessin: 'engrenage', x: 850, y: 95, w: 64, h: 64, dents: 9, nom: 'Engrenage du quai', remarque: 'Cet engrenage trie le courrier du quai. Il jure qu’il n’a rien à voir avec cette histoire.' },
        { id: 'tapis', dessin: 'tapisColis', x: 30, y: 396, w: 500, h: 34, nom: 'Tapis roulant', remarque: 'Le tapis roule très bien. Ce n’est pas lui le coupable : c’est ce qu’on a rangé dans les bacs.' },
        { id: 'planchette', dessin: 'planchette', x: 70, y: 120, w: 120, h: 150, nom: 'Planchette de l’opératrice' },
        { id: 'gamelle', dessin: 'gamelle', x: 540, y: 386, w: 50, h: 44, nom: 'Boîte à lunch' },
        { id: 'bac1', dessin: 'bac', x: 600, y: 336, w: 112, h: 94, titre: 'MATIÈRES\nPREMIÈRES', couleur: BOUCLE_MP, contenu: ['petrole', 'tournevis'], nom: 'Bac des matières premières' },
        { id: 'bac2', dessin: 'bac', x: 720, y: 336, w: 112, h: 94, titre: 'MATÉRIAUX', couleur: BOUCLE_MAT, contenu: ['nylon', 'minerai', 'coton'], nom: 'Bac des matériaux' },
        { id: 'bac3', dessin: 'bac', x: 840, y: 336, w: 112, h: 94, titre: 'MATÉRIEL', couleur: BOUCLE_MATEL, contenu: ['alu', 'fersouder'], nom: 'Bac du matériel' }
      ]
    },
    indices: [
      { id: 'i-gamelle', nom: 'Boîte à lunch', titre: 'Une boîte à lunch', zone: { x: 538, y: 384, w: 54, h: 48 }, leurre: true,
        resume: 'Une boîte à lunch posée près des bacs.', texte: 'Une boîte à lunch oubliée près des bacs, avec un sandwich dedans. Une enquête sans sandwich est une enquête ratée, mais celui-ci n’explique rien du tout.',
        pourquoiLeurre: 'Une boîte à lunch n’a aucun rapport avec le tri des matières : c’est un faux ami.', boulon: 'Un sandwich. Je ne mange pas, mais je juge.' },
      { id: 'i-planchette', nom: 'Planchette de l’opératrice', titre: 'La règle du tri', type: 'carnet', zone: { x: 66, y: 116, w: 128, h: 158 }, notions: ['c2-matiere-premiere', 'c2-materiau', 'c2-materiel'],
        resume: 'Une règle écrite par l’opératrice : on ne mélange jamais.',
        texte: 'Règle du tri. Chaque bac a sa propre règle, et chaque chose a une seule place. On ne mélange JAMAIS. Si un objet ne ressemble pas à ses voisins, c’est qu’il s’est trompé de bac.',
        appui: ['e-mp', 'e-mat', 'e-materiel'], boulon: 'Les règles du tri. Si seulement quelqu’un les avait lues.' },
      { id: 'i-tournevis', nom: 'Un tournevis dans le bac', titre: 'Un tournevis dans les matières premières', zone: { x: 656, y: 406, r: 22 }, notions: ['c2-materiel'],
        resume: 'Un outil est rangé avec des substances brutes.',
        texte: 'Un tournevis électrique est coincé dans le bac des matières premières. Ce n’est pas une substance : c’est un outil, qui sert à fabriquer des objets.',
        appui: 'e-materiel', boulon: 'Un tournevis parmi les matières premières. Il a dû se croire en vacances.' },
      { id: 'i-minerai', nom: 'Un caillou dans le bac', titre: 'Du minerai de fer dans les matériaux', zone: { x: 776, y: 406, r: 17 }, notions: ['c2-matiere-premiere'],
        resume: 'Un caillou brut, jamais transformé, rangé avec les matériaux.',
        texte: 'Ce caillou rouillé est du minerai de fer, tel qu’il sort de la mine : personne ne l’a encore transformé. Il traîne pourtant dans le bac des matériaux.',
        appui: 'e-mp' },
      { id: 'i-coton', nom: 'Du coton dans le bac', titre: 'Du coton tout droit venu du champ', zone: { x: 812, y: 406, r: 17 }, notions: ['c2-matiere-premiere'],
        resume: 'Du coton brut, pas filé, dans le bac des matériaux.',
        texte: 'Ce coton arrive directement du champ : personne ne l’a encore filé ni tissé. C’est une substance naturelle, et elle est dans le bac des matériaux.',
        appui: 'e-mp', boulon: 'Du coton parmi les matériaux. On dirait un nuage perdu.' },
      { id: 'i-alu', nom: 'Une barre dans le bac', titre: 'Une barre d’aluminium dans le matériel', zone: { x: 860, y: 406, r: 20 }, notions: ['c2-materiau'],
        resume: 'Une substance transformée, rangée parmi les outils.',
        texte: 'Cette barre d’aluminium a été fabriquée : l’humain a transformé la matière pour l’obtenir. Elle est prête à devenir une pièce, mais elle traîne dans le bac du matériel.',
        appui: 'e-mat' }
    ],
    diagnostic: {
      question: 'pourquoi la machine à emballer s’étouffe-t-elle ?',
      intro: 'Voilà le tableau. Chaque indice utile prouve UNE explication. Attention : un des indices est un faux ami.',
      explications: [
        { id: 'e-mp', texte: 'Quelque chose qui sort tout droit de la nature s’est glissé dans le bac du milieu.', notions: ['c2-matiere-premiere'] },
        { id: 'e-mat', texte: 'Une substance fabriquée par l’humain a été rangée avec les outils.', notions: ['c2-materiau'] },
        { id: 'e-materiel', texte: 'Un outil traîne parmi les substances naturelles du premier bac.', notions: ['c2-materiel'] },
        { id: 'e-f1', texte: 'Le minerai de fer est à sa place dans le bac du milieu, puisqu’on en fait de l’acier.', notions: ['c2-materiau'], pourquoi: 'Dans la mine, le minerai n’est pas encore transformé : c’est une matière première. L’acier, lui, sera un matériau.' },
        { id: 'e-f2', texte: 'Le tournevis électrique est à sa place avec les substances, parce qu’il est en métal.', notions: ['c2-materiel'], pourquoi: 'Un tournevis n’est pas une substance qu’on transforme en objet : il sert à fabriquer. C’est du matériel, même s’il est en métal.' },
        { id: 'e-f3', texte: 'Le tapis roulant est détraqué et mélange tout au hasard.', notions: [], pourquoi: 'Le tapis tourne parfaitement. Ce sont les objets rangés dans les bacs qui sont aux mauvais endroits.' }
      ],
      conclusion: 'Une matière première, un matériau et du matériel au mauvais endroit : il faut tout ranger correctement. À l’atelier !'
    },
    reparation: {
      type: 'trier', titre: 'L’atelier : le grand tri',
      consigne: 'Range chaque objet dans le bon bac : clique sur un objet puis sur un bac, ou glisse-le.',
      notions: ['c2-matiere-premiere', 'c2-materiau', 'c2-materiel'],
      reussite: 'Matières premières, matériaux, matériel : chacun chez soi. Le tapis peut repartir.',
      bacs: [
        { id: 'mp', titre: 'Matières premières', notion: 'c2-matiere-premiere', couleur: BOUCLE_MP },
        { id: 'mat', titre: 'Matériaux', notion: 'c2-materiau', couleur: BOUCLE_MAT },
        { id: 'materiel', titre: 'Matériel', notion: 'c2-materiel', couleur: BOUCLE_MATEL }
      ],
      objets: [
        { id: 'o-minerai', texte: 'Minerai de fer (dans le sol)', bac: 'mp', pourquoi: 'Dans le sol, le minerai n’a pas encore été transformé : c’est une substance naturelle.' },
        { id: 'o-petrole', texte: 'Pétrole brut (dans le sol)', bac: 'mp', pourquoi: 'Le pétrole brut, tel qu’il est dans le sol, n’est pas transformé : c’est une matière première.' },
        { id: 'o-coton', texte: 'Coton (dans les champs)', bac: 'mp', pourquoi: 'Le coton dans les champs est naturel et pas encore transformé : c’est une matière première.' },
        { id: 'o-plastique', texte: 'Feuille de plastique expansé', bac: 'mat', pourquoi: 'Le plastique expansé a été fabriqué par l’humain et il est prêt à servir : c’est un matériau.' },
        { id: 'o-alu', texte: 'Barre d’aluminium', bac: 'mat', pourquoi: 'L’aluminium a été transformé par l’humain et sert à fabriquer des objets : c’est un matériau.' },
        { id: 'o-nylon', texte: 'Fil de nylon', bac: 'mat', pourquoi: 'Le fil de nylon est une substance transformée, prête à fabriquer un objet : c’est un matériau.' },
        { id: 'o-imprimante', texte: 'Imprimante 3D', bac: 'materiel', pourquoi: 'Une imprimante 3D est une machine qui sert à fabriquer : c’est du matériel.' },
        { id: 'o-tournevis', texte: 'Tournevis électrique', bac: 'materiel', pourquoi: 'Un tournevis électrique est un outil qui sert à fabriquer : c’est du matériel.' },
        { id: 'o-etabli', texte: 'Établi de menuisier', bac: 'materiel', pourquoi: 'Un établi fait partie des outils servant à la fabrication : c’est du matériel.' },
        { id: 'o-fer', texte: 'Fer à souder', bac: 'materiel', pourquoi: 'Un fer à souder est un outil qui sert à fabriquer : c’est du matériel.' }
      ]
    },
    test: { type: 'perso', scene: TS.tri, duree: 7.6, titre: 'Test au quai : le tapis trie tout seul', reussite: 'TEST RÉUSSI : TOUT EST DANS LE BON BAC',
      boulonAvant: 'Le tapis est prêt. Si tu as bien rangé, plus rien ne se mélangera.', boulonPendant: 'Regarde : chaque chose file vers son bac…',
      boulonReussite: 'Matières premières à gauche, matériaux au milieu, matériel à droite. Le tapis ne se trompe plus. Moi non plus, d’ailleurs.' },
    fiches: ['c2-matiere-premiere', 'c2-materiau', 'c2-materiel']
  };

  /* ============================================================
     PANNE 2 : LA RAMPE SANS CAHIER DES CHARGES
     ============================================================ */
  var rampe = {
    id: 'rampe-neuve', titre: 'La rampe qui ne marche pas',
    intro: 'La rampe de chargement toute neuve était la fierté du quai. Mais les caisses y restent coincées, elle rouille déjà sous la pluie, et la facture a fait pleurer le comptable. Personne ne se souvient d’avoir su ce qu’elle devait faire exactement…',
    boulonIntro: 'Une rampe neuve qui rate tout. Il existe un document du cours qui aurait évité ça. Je ne dis rien. Regarde les papiers.',
    remarqueDebut: 'Une rampe, de la pluie, des papiers… Le scanner peut mesurer ce que l’œil ne voit pas : essaie-le sur la rampe.',
    scene: {
      fond: 'exterieur', sol: 440, quaiX: 710, quaiY: 200,
      objets: [
        { id: 'panneau', dessin: 'panneau', x: 400, y: 80, w: 190, h: 50, texte: 'RAMPE N° 2\n(toute neuve !)', taille: 16 },
        { id: 'facture', dessin: 'facture', x: 34, y: 112, w: 150, h: 170, nom: 'Facture' },
        { id: 'palette', dessin: 'palette', x: 50, y: 340, w: 180, h: 100, nom: 'Palette de caisses', remarque: 'Une palette de caisses qui attend sagement une rampe qui fonctionne. Comme nous tous.' },
        { id: 'carnet', dessin: 'carnet', x: 96, y: 310, w: 86, h: 48, nom: 'Page de carnet' },
        { id: 'cone', dessin: 'cone', x: 268, y: 393, w: 40, h: 47, nom: 'Cône orange' },
        { id: 'rampe', dessin: 'rampe', x: 330, y: 200, w: 380, h: 240, rouille: true, flaque: true, nom: 'Rampe n° 2', hit: 240,
          caisses: [{ f: 0.45, etiquette: '40 kg', vibre: true }],
          forces: [{ x: 159, y: 113, dx: 0, dy: 90, nom: 'poids de la caisse', couleur: '#ff4d5e' }, { x: 159, y: 113, dx: -62, dy: 39, nom: 'glissement vers le bas', couleur: '#ff8a3d' }] },
        { id: 'pluie', dessin: 'pluie' }
      ]
    },
    minimum: 5,
    indices: [
      { id: 'i-cone', nom: 'Cône orange', titre: 'Un cône de chantier', zone: { x: 266, y: 391, w: 44, h: 49 }, leurre: true,
        resume: 'Un cône orange posé au pied de la rampe.', texte: 'Un cône orange, posé au pied de la rampe. Il est là pour faire joli. Ou pour qu’on ne lui marche pas dessus.',
        pourquoiLeurre: 'Un cône sert à signaler un endroit : il n’explique pas pourquoi la rampe a été mal pensée. C’est un faux ami.', boulon: 'Un cône. Fascinant. Passons.' },
      { id: 'i-carnet', nom: 'Page de carnet', titre: 'Page du carnet', type: 'carnet', zone: { x: 92, y: 306, w: 94, h: 56 }, notions: ['c2-cahier-des-charges'],
        resume: 'Le chantier a démarré sans rien noter.',
        texte: 'Jour 1. On nous a dit : « Faites une rampe, vite ! » Pas le temps de s’asseoir pour noter ce qu’il faut. On soude d’abord, on verra bien après. Je sens que ça va mal finir.',
        appui: 'e-cdc', boulon: 'Encore une page du carnet. L’ingénieure avait des doutes. Elle avait raison.' },
      { id: 'i-facture', nom: 'Facture', titre: 'Facture : 2 400 $', zone: { x: 30, y: 108, w: 158, h: 178 }, notions: ['c2-cahier-des-charges'],
        resume: 'La rampe a coûté trois fois le prix prévu.',
        texte: 'La rampe a coûté 2 400 $. Le budget prévu était de 800 $. Personne n’avait écrit de limite de prix, alors personne ne s’en est soucié.',
        appui: 'e-fin', boulon: 'Trois fois le budget. Le comptable a demandé un congé.' },
      { id: 'i-rouille', nom: 'Rouille', titre: 'Rouille sur la rampe', zone: { x: 604, y: 268, r: 34 }, notions: ['c2-cahier-des-charges'],
        resume: 'La rampe rouille déjà : elle ne supporte pas la pluie.',
        texte: 'Des taches de rouille couvrent la rampe, qui a moins d’un mois. Elle est dehors, sous la pluie, et personne n’avait exigé qu’elle y résiste.',
        appui: 'e-tech' },
      { id: 'i-caisse', nom: 'Caisse coincée', titre: 'Un mot collé sur la caisse', type: 'carnet', zone: { x: 489, y: 313, r: 30 }, notions: ['c2-cahier-des-charges'],
        resume: 'Un post-it parle du poids, de la pente et du prix.',
        texte: 'Un post-it est collé sur la caisse : « Rampe livrée jeudi. On nous a demandé de la faire vite. Personne n’a dit combien de kilos elle porte, quelle pente elle doit avoir, ni combien elle doit coûter. Bon courage ! »',
        appui: 'e-cdc' },
      { id: 'i-pente', nom: 'Pente de la rampe', titre: 'Scanner : la pente et les forces', scanner: true, zone: { x: 520, y: 332, r: 62 }, notions: ['c2-cahier-des-charges'],
        resume: 'Pente de 32° : la caisse est tirée vers le bas, rien ne la retient.',
        texte: 'Le scanner mesure la pente : 32°. Le poids de la caisse la tire vers le bas de la rampe, sur une surface mouillée qui ne la retient pas. Aucune pente maximale n’avait été fixée.',
        appui: 'e-tech', boulon: 'Trente-deux degrés. Ça, ce n’est plus une rampe, c’est un toboggan.' }
    ],
    diagnostic: {
      question: 'pourquoi la rampe est-elle un fiasco ?',
      intro: 'Trois choses ont mal tourné : la pente, la pluie et le prix. Une seule cause les explique. Attention à la fausse piste.',
      explications: [
        { id: 'e-cdc', texte: 'Personne n’a rien écrit avant de construire : ni le besoin, ni ce que la rampe devait respecter.', notions: ['c2-cahier-des-charges'] },
        { id: 'e-tech', texte: 'Personne n’a fixé de limite à la pente ni de protection contre la pluie.', notions: ['c2-cahier-des-charges'] },
        { id: 'e-fin', texte: 'Personne n’a fixé de limite au prix : la facture a explosé.', notions: ['c2-cahier-des-charges'] },
        { id: 'e-princ', texte: 'Le schéma de principe était mal dessiné : il montrait le mauvais mouvement des caisses.', notions: ['c2-schema-principe'], pourquoi: 'Un schéma de principe explique le fonctionnement (forces et mouvements) par un dessin simplifié. Rien n’indique qu’il soit faux ici : ce qui manquait, c’est la liste de ce que la rampe devait respecter.' },
        { id: 'e-mp', texte: 'La rampe a manqué de matière première.', notions: ['c2-matiere-premiere'], pourquoi: 'La matière première est une substance naturelle pas encore transformée. Cela n’explique ni la pente, ni la rouille, ni le prix.' },
        { id: 'e-tek', texte: 'La rampe a été soudée avec une mauvaise technique.', notions: ['c1-techniques'], pourquoi: 'Les techniques sont des méthodes pour fabriquer. Mais personne n’avait écrit CE QU’IL FALLAIT fabriquer : le problème vient d’avant la fabrication.' }
      ],
      conclusion: 'Pas de cahier des charges : donc pas de limite de pente, pas de résistance à la pluie, pas de prix. On va le rédiger, puis relier chaque ligne au problème évité.'
    },
    reparations: [
      {
        type: 'choisir', titre: 'L’atelier : rédige le cahier des charges', nombre: 3, notions: ['c2-cahier-des-charges'],
        consigne: 'Voici six lignes. Choisis les TROIS qui ont leur place dans un cahier des charges.',
        reussite: 'Un besoin, des exigences techniques, une exigence financière : voilà un vrai cahier des charges.',
        options: [
          { id: 'c-besoin', titre: 'Pouvoir charger un camion sans porter les caisses', bon: true, },
          { id: 'c-tech', titre: 'Pente maximale de 20° et résistance à la pluie', bon: true, },
          { id: 'c-prix', titre: 'Coût maximal : 800 $', bon: true, },
          { id: 'c-constr', titre: 'Les pièces et leurs dimensions : vis en acier de 5 mm', pourquoi: 'Les pièces, les dimensions et les matériaux, c’est ce que montre un schéma de construction (dessin technique détaillé). Le cahier des charges dit ce qu’il faut obtenir, pas comment le dessiner.' },
          { id: 'c-princ', titre: 'Un croquis avec des flèches pour les forces et le mouvement', pourquoi: 'Un croquis des forces et des mouvements, c’est un schéma de principe. Le cahier des charges est un document qui liste, il ne dessine pas.' },
          { id: 'c-outils', titre: 'Liste des outils de l’atelier', pourquoi: 'Les outils, machines et instruments servant à la fabrication, c’est du matériel. Ce ne sont pas des exigences à respecter.' }
        ]
      },
      {
        type: 'relier', titre: 'L’atelier : à quoi sert chaque ligne ?', notions: ['c2-cahier-des-charges'],
        consigne: 'Relie chaque ligne du cahier des charges au problème qu’elle aurait évité.',
        reussite: 'Chaque ligne écrite avant la construction évite un problème après. C’est tout l’intérêt du cahier des charges.',
        paires: [
          { gauche: 'Pente maximale de 20°', droite: 'Des caisses qui dévalent comme sur un toboggan', pourquoi: 'Une pente maximale est une exigence technique : sans elle, la rampe est trop raide.' },
          { gauche: 'Coût maximal de 800 $', droite: 'Un comptable qui pleure devant la facture', pourquoi: 'Une limite de prix est une exigence financière : sans elle, la facture explose.' },
          { gauche: 'Résistance à la pluie', droite: 'De la rouille dès le premier orage', pourquoi: 'La résistance à la pluie est une exigence technique : sans elle, la rampe rouille.' }
        ]
      }
    ],
    test: { type: 'perso', scene: TS.rampe, duree: 7, titre: 'Test au quai : la rampe n° 3', reussite: 'TEST RÉUSSI : LA RAMPE RESPECTE LE CAHIER DES CHARGES',
      boulonAvant: 'La rampe n° 3 est construite d’après le cahier des charges. On l’essaie sous la pluie.', boulonPendant: 'Les caisses montent… et elles ne glissent pas.',
      boulonReussite: 'Pente douce, abri contre la pluie, facture sous le budget. Voilà ce que donne une liste écrite AVANT de construire.' },
    fiches: ['c2-cahier-des-charges']
  };

  /* ============================================================
     PANNE 3 : LE PLAN DÉCHIRÉ (schéma de principe / schéma de construction)
     ============================================================ */
  var plan = {
    id: 'plan-dechire', titre: 'Le plan déchiré',
    intro: 'Le chariot du quai devait être livré hier. L’équipe l’a monté… mais il a des roues de tailles différentes, un panneau qui plie, et personne ne comprend pourquoi. Deux feuilles de plan traînent sur le mur de l’atelier, déchirées en deux et mélangées.',
    boulonIntro: 'Deux feuilles, deux plans, et un chariot qui ressemble à un accident. Devine quelle feuille a vraiment servi.',
    remarqueDebut: 'Compare les deux feuilles, puis regarde le chariot et la table de travail.',
    sansScanner: true, minimum: 5,
    scene: {
      fond: 'atelier', sol: 440,
      objets: [
        { id: 'panneau', dessin: 'panneau', x: 560, y: 80, w: 230, h: 56, texte: 'RÈGLE N° 1 :\nLIRE LE PLAN AVANT DE COUPER', taille: 15 },
        { id: 'engr', dessin: 'engrenage', x: 830, y: 100, w: 70, h: 70, dents: 10, nom: 'Engrenage décoratif', remarque: 'Cet engrenage est là pour la décoration. Il tourne, mais il n’a lu aucun plan.' },
        { id: 'fA', dessin: 'feuilleA', x: 70, y: 90, w: 200, h: 170, nom: 'Feuille n° 1' },
        { id: 'fB', dessin: 'feuilleB', x: 300, y: 90, w: 210, h: 170, nom: 'Feuille n° 2' },
        { id: 'etabli', dessin: 'etabli', x: 60, y: 380, w: 340, h: 60 },
        { id: 'carnet', dessin: 'carnet', x: 112, y: 334, w: 84, h: 46, nom: 'Page de carnet' },
        { id: 'metre', dessin: 'metre', x: 304, y: 342, w: 44, h: 38, nom: 'Mètre ruban' },
        { id: 'thermos', dessin: 'thermos', x: 360, y: 332, w: 30, h: 48, nom: 'Thermos' },
        { id: 'chariot', dessin: 'chariot', x: 590, y: 290, w: 320, h: 140, fini: false, etiquette: 'CHARIOT DU QUAI (monté à la va-vite)', nom: 'Chariot du quai' }
      ]
    },
    indices: [
      { id: 'i-thermos', nom: 'Thermos', titre: 'Un thermos', zone: { x: 356, y: 328, w: 38, h: 54 }, leurre: true,
        resume: 'Un thermos de café posé sur l’établi.', texte: 'Un thermos de café, posé sur l’établi. Il est chaud, il sent bon, et il n’a aucune opinion sur les plans.',
        pourquoiLeurre: 'Un thermos de café n’a rien à voir avec les documents de fabrication : c’est un faux ami.', boulon: 'Un thermos. Ça, au moins, ça ne se trompe pas de plan.' },
      { id: 'i-fa', nom: 'Feuille n° 1', titre: 'Feuille n° 1 : des flèches', zone: { x: 66, y: 86, w: 208, h: 178 }, notions: ['c2-schema-principe'],
        resume: 'Un chariot tout simple, deux flèches colorées, aucune mesure.',
        texte: 'La feuille n° 1 montre un chariot tout simple, une flèche rouge pour le poids et une flèche bleue pour l’avance. On comprend très bien COMMENT il fonctionne. Mais aucune mesure, aucune matière.',
        appui: 'e-principe' },
      { id: 'i-fb', nom: 'Feuille n° 2', titre: 'Feuille n° 2 : des mesures', zone: { x: 296, y: 86, w: 218, h: 178 }, notions: ['c2-schema-construction'],
        resume: 'Une liste de pièces, de mesures et de matières.',
        texte: 'La feuille n° 2 détaille chaque pièce : un panneau de bois de 10 mm, des axes avec des vis en acier de 5 mm, des roues de 15 cm, une longueur de 120 cm. Tout y est pour fabriquer.',
        appui: 'e-constr', boulon: 'Cotes, matériaux, pièces. Cette feuille-là, c’est du sérieux.' },
      { id: 'i-chariot', nom: 'Chariot du quai', titre: 'Un chariot bancal', zone: { x: 590, y: 290, w: 320, h: 144 }, notions: ['c2-schema-construction'],
        resume: 'Roues inégales, panneau qui plie : rien n’a été mesuré.',
        texte: 'Le chariot a une petite roue, une grande roue et un panneau tout fin qui plie. Rien n’a été mesuré : on dirait que chacun a coupé « au jugé ».',
        appui: 'e-manque', boulon: 'Une grande roue, une petite roue. Il boite comme un pirate.' },
      { id: 'i-carnet', nom: 'Page de carnet', titre: 'Page du carnet', type: 'carnet', zone: { x: 108, y: 330, w: 92, h: 54 }, notions: ['c2-schema-principe', 'c2-schema-construction'],
        resume: 'L’équipe n’a regardé que la feuille aux flèches.',
        texte: 'Jour 3. L’équipe a pris la feuille n° 1, celle avec les belles flèches : « On voit tout de suite comment ça marche ! » Personne n’a regardé la feuille n° 2. Résultat : ils ont coupé le bois à vue d’œil.',
        appui: 'e-manque' },
      { id: 'i-metre', nom: 'Mètre ruban', titre: 'Un mètre ruban tout neuf', zone: { x: 298, y: 336, w: 54, h: 48 }, notions: ['c2-schema-construction'],
        resume: 'Le mètre ruban est encore sous plastique : personne n’a mesuré.',
        texte: 'Le mètre ruban est encore dans son emballage. Personne ne l’a sorti pour mesurer, alors que la feuille n° 2 donne toutes les dimensions.',
        appui: 'e-manque' }
    ],
    diagnostic: {
      question: 'pourquoi le chariot est-il raté ?',
      intro: 'Deux feuilles, deux rôles différents. Retrouve ce que montre chacune, et ce qui s’est passé à l’atelier.',
      explications: [
        { id: 'e-principe', texte: 'La feuille avec les flèches est un schéma de principe.', notions: ['c2-schema-principe'] },
        { id: 'e-constr', texte: 'La feuille avec les mesures est un schéma de construction.', notions: ['c2-schema-construction'] },
        { id: 'e-manque', texte: 'L’équipe a fabriqué sans suivre le schéma de construction : pas de dimensions, pas de matériaux précis.', notions: ['c2-schema-construction'] },
        { id: 'e-f1', texte: 'Il manque un cahier des charges : l’équipe ne savait pas à quoi devait servir le chariot.', notions: ['c2-cahier-des-charges'], pourquoi: 'L’équipe savait très bien à quoi servait le chariot : la feuille n° 1 l’explique. Ce qui manquait pour fabriquer, c’étaient les dimensions et les matériaux.' },
        { id: 'e-f2', texte: 'La feuille avec les mesures est un schéma de principe, puisqu’elle représente le chariot.', notions: ['c2-schema-principe'], pourquoi: 'Les deux feuilles dessinent le chariot, mais la feuille n° 2 donne les pièces, les dimensions et les matériaux : c’est un schéma de construction.' },
        { id: 'e-f3', texte: 'Les deux feuilles disent exactement la même chose.', notions: [], pourquoi: 'Elles n’ont pas le même rôle : l’une explique le fonctionnement, l’autre permet de fabriquer.' }
      ],
      conclusion: 'Un schéma de principe pour comprendre, un schéma de construction pour fabriquer. L’équipe n’a utilisé que le premier. Il reste à remettre les documents dans l’ordre.'
    },
    reparation: {
      type: 'chaine', titre: 'L’atelier : la chaîne des documents', notions: ['c2-cahier-des-charges', 'c2-schema-principe', 'c2-schema-construction'],
      consigne: 'Pour fabriquer un objet, trois documents se suivent. Glisse-les dans l’ordre, de l’idée à la fabrication.',
      depart: 'Une idée : transporter des caisses', arrivee: 'Le chariot fabriqué',
      reussite: 'Cahier des charges, schéma de principe, schéma de construction, puis fabrication. L’ordre des pros.',
      elements: [
        { id: 'cdc', texte: 'Cahier des charges', indice: 'Avant de dessiner quoi que ce soit, on écrit ce que l’objet doit faire et respecter : c’est le cahier des charges.' },
        { id: 'princ', texte: 'Schéma de principe', indice: 'Une fois les besoins connus, on dessine comment ça fonctionne, de façon simplifiée : le schéma de principe.' },
        { id: 'constr', texte: 'Schéma de construction', indice: 'Pour finir, on détaille les pièces, les dimensions et les matériaux, juste avant de fabriquer : le schéma de construction.' }
      ]
    },
    test: { type: 'perso', scene: TS.chariot, duree: 7, titre: 'Test à l’atelier : le chariot construit d’après le schéma 2', reussite: 'TEST RÉUSSI : LE CHARIOT ROULE, DROIT ET SOLIDE',
      boulonAvant: 'Le chariot va être refait d’après les deux feuilles, dans le bon ordre.', boulonPendant: 'Les pièces arrivent, avec leurs dimensions…',
      boulonReussite: 'Roues égales, panneau solide, vis en acier : le chariot porte 80 kg sans broncher. Les plans, ça sert.' },
    fiches: ['c2-schema-principe', 'c2-schema-construction']
  };

  /* ============================================================
     PANNE 4 : LE ROBOT SOUDEUR VERROUILLÉ (technologie / techniques)
     ============================================================ */
  var robot = {
    id: 'robot-soudeur', titre: 'Le robot soudeur verrouillé',
    intro: 'Le robot soudeur du quai refuse de démarrer. Sur son écran : « Phrase de passe : La ______ est… ». L’ingénieure l’avait notée sur un papier, mais un café renversé a tout effacé. Il faut reconstituer la note, avec les bons mots du cours.',
    boulonIntro: 'Un robot qui exige une phrase de passe. Je connais la mienne. Je ne te la dirai pas. Cherche la note de l’ingénieure.',
    remarqueDebut: 'Regarde le robot, sa borne, et tout ce qui traîne dans l’atelier : certaines choses sont des techniques, d’autres relèvent de la technologie.',
    sansScanner: true, minimum: 5,
    scene: {
      fond: 'atelier', sol: 440, titreFond: 'SOUDURE',
      objets: [
        { id: 'panneau', dessin: 'panneau', x: 775, y: 76, w: 170, h: 60, texte: 'ATELIER SOUDURE\nLUNETTES OBLIGATOIRES', taille: 12 },
        { id: 'soudeur', dessin: 'soudeur', x: 60, y: 130, w: 420, h: 310, eteint: true, nom: 'Robot soudeur' },
        { id: 'ecran', dessin: 'ecranTelecom', x: 560, y: 70, w: 200, h: 130, nom: 'Écran d’analyse' },
        { id: 'borne', dessin: 'borne', x: 520, y: 290, w: 150, h: 150, nom: 'Borne du robot' },
        { id: 'tasse', dessin: 'tasse', x: 634, y: 260, w: 34, h: 30, nom: 'Tasse de café' },
        { id: 'etabli', dessin: 'etabli', x: 400, y: 400, w: 110, h: 40 },
        { id: 'carnet', dessin: 'carnet', x: 416, y: 354, w: 82, h: 46, nom: 'Note déchirée' },
        { id: 'moulage', dessin: 'moulage', x: 700, y: 330, w: 110, h: 100, nom: 'Presse de moulage', remarque: 'La presse de moulage fabrique des pièces en plastique. Elle est très fière de ses petites briques colorées.' },
        { id: 'panier', dessin: 'panier', x: 830, y: 350, w: 90, h: 80, nom: 'Panier tressé' }
      ]
    },
    indices: [
      { id: 'i-tasse', nom: 'Tasse de café', titre: 'Une tasse de café renversée', zone: { x: 630, y: 244, w: 46, h: 50 }, leurre: true,
        resume: 'La tasse qui a effacé la note.', texte: 'La tasse de café qui a effacé la note. Coupable de l’accident, mais pas de ce qu’il fallait écrire.',
        pourquoiLeurre: 'La tasse explique pourquoi la note est effacée, mais pas ce qu’il fallait écrire dessus : c’est un faux ami.', boulon: 'La tasse. Elle a juré qu’elle ne l’avait pas fait exprès.' },
      { id: 'i-laser', nom: 'Robot soudeur', titre: 'Le soudage au laser', zone: { x: 281, y: 334, r: 46 }, notions: ['c1-techniques'],
        resume: 'Le robot assemble des pièces au laser.',
        texte: 'Le robot soude des pièces au laser, sans que personne ne lui tienne la main.',
        appui: 'e-tech', boulon: 'Le soudage au laser. Quand il marche, c’est joli comme un feu d’artifice.' },
      { id: 'i-panier', nom: 'Panier tressé', titre: 'Un panier tressé', zone: { x: 826, y: 346, w: 98, h: 88 }, notions: ['c1-techniques'],
        resume: 'Un panier fait de brins entrelacés.',
        texte: 'Ce panier est fait de brins entrelacés à la main : il a été fabriqué en tressant.',
        appui: 'e-tech' },
      { id: 'i-ecran', nom: 'Écran d’analyse', titre: 'Analyse des télécommunications', zone: { x: 556, y: 66, w: 208, h: 138 }, notions: ['c1-technologie'],
        resume: 'On étudie un système de télécommunication.',
        texte: 'L’écran affiche l’analyse d’un système de télécommunication : quelqu’un l’étudie et cherche à le comprendre.',
        appui: 'e-techno', boulon: 'Quelqu’un étudie des antennes. Quelqu’un a du temps.' },
      { id: 'i-note', nom: 'Note déchirée', titre: 'Note déchirée de l’ingénieure', type: 'carnet', zone: { x: 412, y: 350, w: 92, h: 54 }, notions: ['c1-technologie'],
        resume: 'Il reste des morceaux de la phrase de passe.',
        texte: 'On devine à peine quelques traits d’encre : une première phrase, puis une deuxième plus courte. Le café a effacé presque tous les mots.',
        appui: 'e-techno' },
      { id: 'i-borne', nom: 'Borne du robot', titre: 'La borne : deux phrases attendues', zone: { x: 520, y: 290, w: 150, h: 150 }, notions: ['c1-technologie', 'c1-techniques'],
        resume: 'La borne attend deux phrases différentes.',
        texte: 'La borne attend deux phrases de passe distinctes : pas une seule, deux. Si les deux sujets voulaient dire la même chose, une seule suffirait.',
        appui: 'e-diff', boulon: 'Deux phrases différentes. Donc deux idées différentes. Logique.' }
    ],
    diagnostic: {
      question: 'que doit dire la phrase de passe ?',
      intro: 'Ne cherche pas encore les mots : d’abord, ce qu’il y a derrière chacun. Trois idées sont à relier à leurs indices.',
      explications: [
        { id: 'e-tech', texte: 'Le soudage au laser et le tressage sont des techniques.', notions: ['c1-techniques'] },
        { id: 'e-techno', texte: 'Étudier la robotique ou les télécommunications, c’est de la technologie.', notions: ['c1-technologie'] },
        { id: 'e-diff', texte: 'Technologie et techniques ne veulent pas dire la même chose.', notions: ['c1-technologie', 'c1-techniques'] },
        { id: 'e-f1', texte: 'La technologie, c’est le robot soudeur : une machine précise.', notions: ['c1-technologie'], pourquoi: 'Le robot soudeur est une machine parmi celles qu’on étudie. La technologie, c’est l’étude de l’ensemble des outils, des machines, des procédés et des techniques.' },
        { id: 'e-f2', texte: 'Les techniques, c’est l’étude de tout ce qui existe dans une usine.', notions: ['c1-techniques'], pourquoi: 'Les techniques sont des méthodes et moyens pratiques pour fabriquer. L’étude, c’est le travail de la technologie.' },
        { id: 'e-f3', texte: 'Le robot est verrouillé parce qu’il manque de matière première.', notions: ['c2-matiere-premiere'], pourquoi: 'Le robot ne cherche pas de substance : il attend une phrase de passe sur la technologie et les techniques.' }
      ],
      conclusion: 'Deux idées différentes, donc deux phrases différentes. Il ne reste qu’à reconstituer la note, mot pour mot.'
    },
    reparation: {
      type: 'completer', titre: 'L’atelier : reconstitue la note', notions: ['c1-technologie', 'c1-techniques'],
      consigne: 'Reconstitue la note effacée : clique sur un mot puis sur un trou, ou glisse-le. Il y a des mots en trop.',
      entete: 'NOTE DE L’INGÉNIEURE · PHRASE DE PASSE',
      texte: 'La {a} est l’étude de l’ensemble des {b}, des machines, des {c} et des {d}. Les techniques sont des méthodes et moyens {e} utilisés pour {f} des objets ou réaliser un projet.',
      trous: { a: 'technologie', b: 'outils', c: 'procedes', d: 'techniques', e: 'pratiques', f: 'fabriquer' },
      mots: [
        { id: 'technologie', texte: 'technologie' }, { id: 'technique', texte: 'technique' }, { id: 'outils', texte: 'outils' }, { id: 'procedes', texte: 'procédés' },
        { id: 'techniques', texte: 'techniques' }, { id: 'pratiques', texte: 'pratiques' }, { id: 'fabriquer', texte: 'fabriquer' },
        { id: 'materiaux', texte: 'matériaux' }, { id: 'theoriques', texte: 'théoriques' }, { id: 'vendre', texte: 'vendre' },
        { id: 'methodes', texte: 'méthodes' }, { id: 'reparer', texte: 'réparer' }, { id: 'matieres', texte: 'matières' }, { id: 'inventer', texte: 'inventer' }, { id: 'sciences', texte: 'sciences' }
      ],
      pourquoi: {
        a: 'Le premier mot est le nom de l’étude elle-même, pas d’une seule méthode.',
        b: 'La liste de la définition commence par les outils : relis-la.',
        c: 'Après les machines, la définition cite les procédés.',
        d: 'La liste de la définition finit par les techniques.',
        e: 'Les techniques sont des méthodes et moyens concrets : pratiques, pas théoriques.',
        f: 'Les techniques servent à fabriquer des objets, pas à les vendre.'
      },
      reussite: 'La phrase de passe est complète : c’est exactement la définition du cours.'
    },
    test: { type: 'perso', scene: TS.soudeur, duree: 6, titre: 'Test à l’atelier : la phrase de passe', reussite: 'TEST RÉUSSI : LE ROBOT SOUDEUR EST DÉVERROUILLÉ',
      boulonAvant: 'La note est reconstituée. On la tape sur la borne du robot.', boulonPendant: 'Phrase envoyée…',
      boulonReussite: 'Phrase reconnue. Le robot soude, la presse moule, le panier se tresse. La technologie étudie tout ça, les techniques le font.' },
    fiches: ['c1-technologie', 'c1-techniques']
  };

  /* ============================================================
     TEST DE FIN D'ÉTAGE : la réaction en chaîne du quai
     ============================================================ */
  var testFinal = Object.assign({}, E.etage1Final, {
    titre: 'La réaction en chaîne du quai',
    intro: 'Le quai est presque réparé. Dernier test : une bille part du début du quai et doit traverser quatre stations. À chaque station, une question rapide : bonne réponse, et la bille repart. Mauvaise réponse, elle attend.',
    boulonIntro: 'Une bille, quatre stations. Tu as le droit de te tromper, mais ça me fait de la peine.',
    boulonFin: 'La bille arrive, la lampe s’allume : le quai de chargement est réparé !',
    bonus: 40,
    stations: [
      { nom: 'L’établi', x: 230, question: 'Un établi de menuisier, qu’est-ce que c’est ?', choix: ['Une matière première', 'Un matériau', 'Du matériel'], bonne: 2, notion: 'c2-materiel',
        explication: 'Un établi sert à fabriquer : ce n’est pas une substance, c’est un outil.', reussite: 'Bonne réponse ! L’établi se met en route.' },
      { nom: 'Le dossier', x: 430, question: 'Quel document liste les besoins, les exigences techniques, financières et les contraintes à respecter ?', choix: ['Le schéma de principe', 'Le cahier des charges', 'Le schéma de construction'], bonne: 1, notion: 'c2-cahier-des-charges',
        explication: 'Ce document ne dessine rien : il liste ce que l’objet doit respecter.', reussite: 'Bonne réponse ! La page se tourne.' },
      { nom: 'Le croquis', x: 630, question: 'Un croquis montre comment la gâchette d’un pistolet à eau pousse le piston. Quel document est-ce ?', choix: ['Un schéma de principe', 'Un schéma de construction', 'Un cahier des charges'], bonne: 0, notion: 'c2-schema-principe',
        explication: 'Il explique le fonctionnement avec des forces et des mouvements, sans dimensions.', reussite: 'Bonne réponse ! Les flèches s’animent.' },
      { nom: 'Le laser', x: 810, question: 'Le soudage au laser, qu’est-ce que c’est ?', choix: ['Une technique', 'La technologie', 'Un matériau'], bonne: 0, notion: 'c1-techniques',
        explication: 'Souder est une méthode pour fabriquer des objets : c’est une technique. La technologie, elle, étudie l’ensemble.', reussite: 'Bonne réponse ! Le laser s’allume.' }
    ]
  });

  LM.etages.definir({
    id: 'etage1', numero: 1, nom: 'Le quai de chargement', couleur: '#35e0ff', chapitres: [1, 2],
    pannes: [tri, rampe, plan, robot],
    testFinal: testFinal
  });
})();
