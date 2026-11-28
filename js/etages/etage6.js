/* etage6.js : ÉTAGE 6 « La salle des engrenages » (chapitres 10 et 11 du cours : transmission et transformation du mouvement). C3.
   4 pannes : le grand volant qui tourne trop vite et à l'envers (choisir le bon couple de roues), la porte coulissante bloquée
   (classer transmet / transforme, puis relier les exemples du cours), la courroie qui patine (texte à trous), la pompe au piston coincé
   (remettre la chaîne de mouvement dans l'ordre : moteur, cardan, manivelle, bielle, piston), puis le test de fin d'étage (la salle repart en cascade).
   Les tests au banc sont en mode mécanisme (LM.meca.banc) avec replay. Les définitions viennent de LM.savoir (mot pour mot).
   Dessins : etage6-dessins.js. Format : js/enquete/FORMAT-PANNE.md */
window.LM = window.LM || {};
(function () {
  var COL_TRANSMET = '#35e0ff', COL_TRANSFORME = '#ff8a3d';

  /* ============================================================
     PANNE 1 : LE GRAND VOLANT TOURNE TROP VITE, ET À L'ENVERS
     ============================================================ */
  var volant = {
    id: 'grand-volant', titre: 'Le grand volant tourne trop vite, et à l’envers',
    intro: 'Dans la salle des engrenages, le grand volant devrait tourner lentement, en sens inverse du moteur. À la place, il file comme une toupie, dans le même sens que le moteur, et tout le tapis de la salle part de travers. Quelqu’un a monté le mauvais couple de roues. À toi de retrouver lequel.',
    boulonIntro: 'Un volant qui tourne trop vite. Moi, quand je tourne trop vite, on me change une pile. Lui, il lui faut d’autres roues.',
    remarqueDebut: 'Regarde le montage entre le moteur et le volant, compte les dents, et fais attention au sens des flèches.',
    minimum: 4,
    scene: {
      fond: 'salle6', sol: 430,
      objets: [
        { id: 'panneau', dessin: 'panneau', x: 560, y: 70, w: 190, h: 56, texte: 'CONSIGNE DE LA SALLE\nSORTIE : LENTE', taille: 15 },
        { id: 'engr', dessin: 'engrenage', x: 840, y: 56, w: 60, h: 60, dents: 10, nom: 'Engrenage décoratif', remarque: 'Cet engrenage décore le mur. Il tourne sans rien entraîner : le seul de la salle à n’avoir aucun souci.' },
        { id: 'moteur', dessin: 'moteur6', x: 40, y: 225, w: 110, h: 90, arbre: 135, sens: 1, etiquette: 'SENS HORAIRE', nom: 'Moteur de la salle',
          remarque: 'Le moteur tourne rond. Ce n’est pas lui qui pose problème.' },
        { id: 'montage', dessin: 'meca', type: 'chaine', options: { z1: 24, z2: 8 }, x: 190, y: 120, w: 400, h: 300, nom: 'Montage actuel',
          forces: [{ x: 195, y: 108, dx: 70, dy: 24, nom: 'chaîne tendue', couleur: '#ff4d5e' }, { x: 290, y: 205, dx: -70, dy: -26, nom: 'retour de la chaîne', couleur: '#ffd23d' }] },
        { id: 'etagere', dessin: 'etagere6', x: 790, y: 150, w: 150, h: 230, roues: [{ z: 10, etiquette: '10 dents' }, { z: 30, etiquette: '30 dents' }, { z: 18, etiquette: '18 dents' }], nom: 'Étagère de roues de rechange',
          remarque: 'Des roues de rechange : 10, 30 et 18 dents. Tu en auras peut-être besoin à l’atelier.' },
        { id: 'etabli', dessin: 'etabli', x: 620, y: 380, w: 110, h: 50 },
        { id: 'carnet', dessin: 'carnet', x: 634, y: 336, w: 76, h: 44, nom: 'Page de carnet' },
        { id: 'pot', dessin: 'pot6', x: 750, y: 386, w: 40, h: 44, etiquette: 'GRAISSE', nom: 'Pot de graisse' }
      ]
    },
    indices: [
      { id: 'i-pot', nom: 'Pot de graisse', titre: 'Un pot de graisse', zone: { x: 748, y: 380, w: 46, h: 52 }, leurre: true,
        resume: 'Un pot de graisse posé près de l’établi.', texte: 'Un pot de graisse, posé au bout de l’établi. Il sent le neuf. Un volant bien graissé tourne mieux, mais ça ne change ni son sens ni sa vitesse.',
        pourquoiLeurre: 'La graisse aide les pièces à tourner, mais elle ne change ni le sens de rotation ni la vitesse : c’est un faux ami.', boulon: 'De la graisse. Pratique pour les articulations, inutile pour un mauvais couple de roues.' },
      { id: 'i-carnet', nom: 'Page de carnet', titre: 'La consigne de l’ingénieure', type: 'carnet', zone: { x: 630, y: 332, w: 84, h: 50 }, notions: ['c10-transmission', 'c10-engrenages'],
        resume: 'Le volant doit tourner lentement, en sens inverse, sans aucun glissement.',
        texte: 'Le volant pèse une tonne. Il doit tourner LENTEMENT et en sens INVERSE du moteur, sans le moindre glissement. J’ai prévu un jeu de roues dentées de rechange : à toi de choisir le bon couple.',
        appui: ['e-sens', 'e-rapport'], boulon: 'Une page du carnet de l’ingénieure. Elle avait tout prévu, sauf qu’on se tromperait.' },
      { id: 'i-grande', nom: 'Roue d’entrée', titre: 'La roue d’entrée : 24 dents', zone: { x: 285, y: 270, r: 60 }, notions: ['c10-roues-chaine'],
        resume: 'La roue d’entrée a 24 dents ; elle est reliée à une chaîne.',
        texte: 'La grande roue de l’entrée a 24 dents. Elle est reliée à la petite roue par une chaîne : c’est le montage « roues dentées et chaîne ».',
        appui: 'e-rapport' },
      { id: 'i-chaine', nom: 'La chaîne', titre: 'Une chaîne entre les deux roues', zone: { x: 385, y: 228, r: 32 }, notions: ['c10-roues-chaine'],
        resume: 'Une chaîne relie les deux roues, qui tournent dans le même sens.',
        texte: 'Une chaîne relie les deux roues dentées. Regarde les flèches orange : les deux roues tournent dans le MÊME sens. Or le volant doit tourner en sens inverse du moteur.',
        appui: 'e-sens', boulon: 'Une chaîne. Les deux roues tournent dans le même sens, donc le mauvais sens.' },
      { id: 'i-petite', nom: 'Roue de sortie', titre: 'La roue de sortie : 8 dents', zone: { x: 485, y: 270, r: 32 }, notions: ['c10-roues-chaine'],
        resume: 'La roue de sortie n’a que 8 dents : elle est petite et file à toute vitesse.',
        texte: 'La roue de sortie n’a que 8 dents : elle est petite, et elle fait presque trois tours pendant que la roue d’entrée en fait un. Voilà pourquoi le volant file à toute vitesse.',
        appui: 'e-rapport', boulon: 'Huit dents contre vingt-quatre. Le calcul est vite fait.' },
      { id: 'i-scan', nom: 'Forces sur la chaîne', titre: 'Scanner : le brin de chaîne', scanner: true, zone: { x: 385, y: 314, r: 30 }, notions: ['c10-roues-chaine'],
        resume: 'La chaîne entraîne les deux roues dans le même sens.',
        texte: 'Le scanner montre la chaîne tendue : elle tire les deux roues dans le même sens. Aucune roue ne vient « à l’envers » : c’est la nature de ce montage.',
        appui: 'e-sens', boulon: 'Les flèches ne mentent jamais.' }
    ],
    diagnostic: {
      question: 'pourquoi le grand volant tourne-t-il trop vite et dans le mauvais sens ?',
      intro: 'Voilà le tableau. Deux explications sont vraies, les autres sont des fausses pistes. Un des indices est un faux ami.',
      explications: [
        { id: 'e-sens', texte: 'Une chaîne relie des roues dentées : les deux roues tournent dans le même sens, alors qu’il faut le sens inverse du moteur.', notions: ['c10-roues-chaine'] },
        { id: 'e-rapport', texte: 'La roue de sortie (8 dents) est plus petite que celle d’entrée (24 dents) : plus petite, elle tourne plus vite.', notions: ['c10-roues-chaine', 'c10-engrenages'] },
        { id: 'e-glisse', texte: 'Les engrenages glissent l’un sur l’autre.', notions: ['c10-engrenages'], pourquoi: 'Il n’y a aucun engrenage sur ce montage. Et un engrenage, justement, s’emboîte directement pour éviter tout glissement.' },
        { id: 'e-friction', texte: 'Les roues de friction sont usées et tournent à l’envers.', notions: ['c10-roues-friction'], pourquoi: 'Il n’y a pas de roues de friction ici : ce sont des roues dentées reliées par une chaîne.' },
        { id: 'e-cardan', texte: 'Les deux axes ne sont pas alignés : il faut un cardan.', notions: ['c10-cardan'], pourquoi: 'Les deux axes sont bien alignés. Un cardan sert quand l’alignement des axes change, ce qui n’est pas le cas.' }
      ],
      conclusion: 'Le montage actuel a une chaîne (même sens) et une roue de sortie plus petite (trop vite). Direction l’atelier : il faut choisir le bon couple de roues.'
    },
    reparation: {
      type: 'choisir', titre: 'L’atelier : le bon couple de roues', notions: ['c10-engrenages', 'c10-roues-chaine'],
      consigne: 'Le volant pèse une tonne : il doit tourner LENTEMENT, en sens INVERSE du moteur, sans glisser. Choisis le bon montage.',
      reussite: 'Un petit pignon de 10 dents mène une grande roue de 30 dents : le volant tourne en sens inverse, trois fois plus lentement, sans glisser.',
      options: [
        { id: 'engr-bon', titre: 'Engrenages : 10 dents mène 30 dents', detail: 'Les deux roues sont emboîtées.', couleur: COL_TRANSMET, bon: true, notions: ['c10-engrenages'] },
        { id: 'engr-mauvais', titre: 'Engrenages : 30 dents mène 10 dents', detail: 'Les deux roues sont emboîtées.', couleur: '#9fb3cf', notions: ['c10-engrenages'], pourquoi: 'Le sens est le bon, mais la roue menée serait la petite : elle tournerait encore plus vite que la roue d’entrée. On cherche un volant lent.' },
        { id: 'chaine-bon', titre: 'Roues dentées et chaîne : 10 dents mène 30 dents', detail: 'Les deux roues sont reliées.', couleur: '#ffd23d', notions: ['c10-roues-chaine'], pourquoi: 'Avec une chaîne, les deux roues tournent dans le même sens : le volant serait lent, mais pas en sens inverse.' },
        { id: 'friction', titre: 'Roues de friction : petite mène grande', detail: 'Les deux roues se touchent.', couleur: '#b98b55', notions: ['c10-roues-friction'], pourquoi: 'Le sens serait le bon, mais deux roues lisses ne tiennent que par adhérence : sous la charge d’une tonne, elles risquent de glisser. Des engrenages s’emboîtent directement pour éviter tout glissement.' }
      ]
    },
    test: {
      type: 'banc', titre: 'Test de la salle : le grand volant', duree: 6, reussite: 'TEST RÉUSSI : LE VOLANT TOURNE LENTEMENT, EN SENS INVERSE',
      boulonAvant: 'Banc d’essai prêt. Le moteur démarre, on regarde le volant.', boulonReussite: 'Roues dentées emboîtées, sens inverse, vitesse sous contrôle. Le volant ronronne.',
      banc: { titre: 'Test : transmettre la rotation au grand volant', source: 'moteur', mecanisme: { type: 'engrenages', options: { z1: 10, z2: 30 }, consigne: 'Il fallait transmettre la rotation du moteur à une roue lente, en sens inverse.', attendu: { entree: 'rotation', sortie: 'rotation', nature: 'transmet' } } }
    },
    fiches: ['c10-engrenages', 'c10-roues-chaine'], pieces: 5
  };

  /* ============================================================
     PANNE 2 : LA PORTE COULISSANTE NE S'OUVRE PLUS
     ============================================================ */
  var porte = {
    id: 'porte-coulissante', titre: 'La porte coulissante est bloquée',
    intro: 'La porte de la salle des engrenages doit glisser sur son rail pour s’ouvrir. Le moteur tourne, les roues dentées tournent… et la porte ne bouge pas d’un millimètre. Quelqu’un a monté le mauvais genre de mécanisme. À toi de comprendre lequel.',
    boulonIntro: 'Une porte qui ne s’ouvre pas. Un grand classique. Mais ici, le moteur tourne : cherche plutôt du côté du mouvement.',
    remarqueDebut: 'Regarde ce qui sort du moteur, puis ce qui devrait bouger au bout de la chaîne.',
    minimum: 4,
    scene: {
      fond: 'salle6', sol: 430,
      objets: [
        { id: 'panneau', dessin: 'panneau', x: 200, y: 56, w: 280, h: 56, texte: 'PORTE DE LA SALLE\nOUVERTURE AUTOMATIQUE', taille: 15 },
        { id: 'moteur', dessin: 'moteur6', x: 40, y: 237, w: 110, h: 90, arbre: 155, sens: 1, etiquette: 'ROTATION', nom: 'Moteur de la porte', remarque: 'Le moteur tourne parfaitement. Il fait tourner, c’est son travail.' },
        { id: 'montage', dessin: 'meca', type: 'engrenages', options: { z1: 16, z2: 16 }, x: 200, y: 150, w: 330, h: 248, nom: 'Deux roues dentées montées',
          forces: [{ x: 160, y: 60, dx: 0, dy: 60, nom: 'poussée de la dent', couleur: '#ff4d5e' }, { x: 160, y: 190, dx: 0, dy: -60, nom: 'dent de la roue menée', couleur: '#ffd23d' }] },
        { id: 'porte', dessin: 'porte6', x: 580, y: 180, w: 270, h: 250, ouverture: 0, tremble: true, manque: true, etiquette: 'PORTE COULISSANTE : BLOQUÉE', nom: 'Porte coulissante' },
        { id: 'etabli', dessin: 'etabli', x: 860, y: 380, w: 96, h: 50 },
        { id: 'carnet', dessin: 'carnet', x: 872, y: 336, w: 72, h: 44, nom: 'Page de carnet' },
        { id: 'pot', dessin: 'pot6', x: 80, y: 386, w: 40, h: 44, etiquette: 'GRAISSE', nom: 'Pot de graisse' }
      ]
    },
    indices: [
      { id: 'i-pot', nom: 'Pot de graisse', titre: 'Un pot de graisse', zone: { x: 78, y: 380, w: 46, h: 52 }, leurre: true,
        resume: 'Un pot de graisse oublié près du moteur.', texte: 'Un pot de graisse oublié par terre, près du moteur. La porte n’est pas grippée : elle n’est simplement pas entraînée.',
        pourquoiLeurre: 'Graisser une porte déjà libre n’y change rien : le problème vient du type de mouvement, pas d’un manque de graisse.', boulon: 'Encore de la graisse. Quelqu’un en a acheté un stock.' },
      { id: 'i-carnet', nom: 'Page de carnet', titre: 'Le cahier des charges de la porte', type: 'carnet', zone: { x: 868, y: 332, w: 80, h: 50 }, notions: ['c11-transformation', 'c11-pignon-cremaillere'],
        resume: 'La porte doit glisser (translation), et on doit pouvoir la pousser à la main.',
        texte: 'La porte doit GLISSER en ligne droite (une translation) quand le moteur tourne (une rotation). En cas de panne de courant, on doit pouvoir la pousser à la main : le mécanisme doit donc être réversible.',
        appui: 'e-transforme', boulon: 'Rotation en entrée, translation en sortie. Voilà le cahier des charges.' },
      { id: 'i-moteur', nom: 'Moteur', titre: 'Le moteur tourne', zone: { x: 95, y: 282, r: 56 }, notions: ['c4-rotation'],
        resume: 'Le moteur fournit une rotation.',
        texte: 'Le moteur tourne sans problème : on le voit tourner autour de son axe.',
        appui: 'e-transmission' },
      { id: 'i-engr', nom: 'Roue de sortie', titre: 'La roue de sortie tourne dans le vide', zone: { x: 424, y: 282, r: 56 }, notions: ['c10-transmission', 'c10-engrenages'],
        resume: 'Les engrenages font tourner la roue de sortie : en sortie, c’est encore une rotation.',
        texte: 'Les deux roues dentées s’emboîtent bien, mais la roue de sortie ne fait que tourner : elle ne pousse rien. Pour la porte, ce n’est pas ce qu’il faut.',
        appui: 'e-transmission', boulon: 'Rotation en entrée, rotation en sortie. Pour la porte, c’est une translation qu’il lui faut.' },
      { id: 'i-porte', nom: 'Porte', titre: 'La porte et sa barre dentée', zone: { x: 600, y: 200, w: 230, h: 220 }, notions: ['c4-translation'],
        resume: 'La porte porte une barre dentée, mais rien ne l’entraîne.',
        texte: 'La porte porte une barre dentée au-dessus d’elle, mais aucune roue dentée ne s’y emboîte : le cercle en pointillé montre où quelque chose manque. La porte devrait recevoir un déplacement en ligne droite, une translation.',
        appui: 'e-transforme', boulon: 'Une barre dentée qui attend sa roue. Ça me rappelle quelque chose.' },
      { id: 'i-scan', nom: 'Forces sur les roues', titre: 'Scanner : les dents des roues', scanner: true, zone: { x: 365, y: 282, r: 22 }, notions: ['c10-engrenages'],
        resume: 'Les dents se poussent l’une l’autre : ça tourne, mais rien ne glisse.',
        texte: 'Le scanner montre les dents qui se poussent l’une l’autre : la rotation passe d’une roue à l’autre, et c’est tout. Il n’y a aucun mouvement en ligne droite dans ce montage.',
        appui: 'e-transmission', boulon: 'Les flèches ne mentent jamais.' }
    ],
    diagnostic: {
      question: 'pourquoi la porte ne s’ouvre-t-elle pas ?',
      intro: 'Voilà le tableau. Deux explications sont vraies, les autres sont des fausses pistes. Un des indices est un faux ami.',
      explications: [
        { id: 'e-transforme', texte: 'Le mouvement doit changer de nature entre le moteur et la porte.', notions: ['c11-transformation'] },
        { id: 'e-transmission', texte: 'Le mécanisme monté ne change pas la nature du mouvement.', notions: ['c10-transmission', 'c10-engrenages'] },
        { id: 'e-moteur', texte: 'Le moteur est en panne.', notions: ['c4-rotation'], pourquoi: 'Le moteur tourne très bien : on le voit tourner et il fait tourner les roues dentées. Le souci vient du type de mouvement à la sortie.' },
        { id: 'e-cardan', texte: 'Les deux axes ne sont pas alignés : il faut un cardan.', notions: ['c10-cardan'], pourquoi: 'Un cardan transmet une rotation entre deux axes dont l’alignement change. Ici, les axes sont alignés, et la porte attend une translation, pas une rotation.' },
        { id: 'e-courroie', texte: 'La courroie patine entre le moteur et la porte.', notions: ['c10-poulies-courroie'], pourquoi: 'Il n’y a aucune courroie dans ce montage : seulement deux roues dentées qui s’emboîtent.' }
      ],
      conclusion: 'Rotation en entrée, rotation en sortie : un mécanisme de transmission, alors qu’il faut transformer le mouvement. Direction l’atelier !'
    },
    reparations: [
      {
        type: 'trier', titre: 'L’atelier : transmet ou transforme ?', notions: ['c10-transmission', 'c11-transformation'],
        consigne: 'Avant de choisir, classe les mécanismes du cours : certains gardent le même type de mouvement (ils le transmettent), d’autres changent sa nature (ils le transforment).',
        reussite: 'Bien classés ! Les engrenages, les roues de friction, la chaîne et le cardan transmettent. Le pignon et crémaillère, la vis et l’écrou, la bielle et manivelle et la came transforment.',
        bacs: [
          { id: 'transmet', titre: 'Transmet le mouvement', notion: 'c10-transmission', couleur: COL_TRANSMET },
          { id: 'transforme', titre: 'Transforme le mouvement', notion: 'c11-transformation', couleur: COL_TRANSFORME }
        ],
        objets: [
          { id: 'o-engr', texte: 'Engrenages', bac: 'transmet', pourquoi: 'Des engrenages font passer une rotation à une autre roue : rotation en rotation. Ils transmettent.' },
          { id: 'o-friction', texte: 'Roues de friction', bac: 'transmet', pourquoi: 'Deux roues lisses en contact tournent toutes les deux : rotation en rotation. Elles transmettent.' },
          { id: 'o-chaine', texte: 'Roues dentées et chaîne', bac: 'transmet', pourquoi: 'La chaîne relie deux roues qui tournent toutes les deux : rotation en rotation. Elles transmettent.' },
          { id: 'o-cardan', texte: 'Cardan', bac: 'transmet', pourquoi: 'Le cardan transmet une rotation entre deux axes : rotation en rotation. Il transmet.' },
          { id: 'o-pignon', texte: 'Pignon et crémaillère', bac: 'transforme', pourquoi: 'La rotation du pignon se transforme en translation de la crémaillère : la nature du mouvement change. Il transforme.' },
          { id: 'o-vis', texte: 'Vis et écrou', bac: 'transforme', pourquoi: 'La rotation de la vis déplace l’écrou en ligne droite : la nature du mouvement change. Il transforme.' },
          { id: 'o-bielle', texte: 'Bielle et manivelle', bac: 'transforme', pourquoi: 'Une rotation continue devient une translation de va-et-vient : la nature du mouvement change. Il transforme.' },
          { id: 'o-came', texte: 'Came et tige-poussoir', bac: 'transforme', pourquoi: 'La rotation de la came devient un va-et-vient de la tige : la nature du mouvement change. Il transforme.' }
        ]
      },
      {
        type: 'relier', titre: 'L’atelier : le bon mécanisme pour la porte', notions: ['c11-pignon-cremaillere', 'c11-vis-ecrou', 'c11-bielle-manivelle', 'c11-came'],
        consigne: 'La porte doit glisser, et rester poussable à la main (réversible). Relie chaque exemple du cours à son mécanisme : celui de la barrière coulissante sera le bon.',
        reussite: 'Le système d’ouverture d’une barrière coulissante automatique, c’est le pignon et crémaillère : réversible, rotation en translation. La porte glissera.',
        paires: [
          { gauche: 'Le mécanisme de direction d’une automobile ou le système d’ouverture d’une barrière coulissante automatique.', droite: 'Pignon et crémaillère', pourquoi: 'La barrière coulissante automatique est l’exemple du cours pour le pignon et crémaillère.' },
          { gauche: 'Un cric de voiture manuel pour soulever le véhicule ou un bâton de baume à lèvres que l’on tourne pour faire monter le produit.', droite: 'Vis et écrou', pourquoi: 'Le cric manuel et le bâton de baume à lèvres sont les exemples du cours pour la vis et l’écrou.' },
          { gauche: 'Les pistons à l’intérieur d’un moteur de voiture à essence ou les roues des anciennes locomotives à vapeur.', droite: 'Bielle et manivelle', pourquoi: 'Les pistons d’un moteur de voiture et les roues des locomotives à vapeur sont les exemples du cours pour la bielle et manivelle.' },
          { gauche: 'Le mécanisme interne qui ouvre et ferme les valves d’injection dans un moteur thermique ou les automates en bois.', droite: 'Came et tige-poussoir', pourquoi: 'Les valves d’un moteur thermique et les automates en bois sont les exemples du cours pour la came et la tige-poussoir.' }
        ]
      }
    ],
    test: {
      type: 'banc', titre: 'Test de la salle : la porte coulissante', duree: 6, reussite: 'TEST RÉUSSI : LA ROTATION DEVIENT UNE TRANSLATION',
      boulonAvant: 'Banc d’essai prêt. Le moteur tourne : la porte doit glisser.', boulonReussite: 'Pignon et crémaillère : la rotation du moteur devient une translation de la porte. Elle s’ouvre, en douceur.',
      banc: { titre: 'Test : transformer la rotation du moteur en translation', source: 'moteur', mecanisme: { type: 'pignon-cremaillere', consigne: 'Il fallait transformer une rotation en translation.', attendu: { entree: 'rotation', sortie: 'translation', nature: 'transforme' } } }
    },
    fiches: ['c11-pignon-cremaillere', 'c11-transformation'], pieces: 5
  };

  /* ============================================================
     PANNE 3 : LA COURROIE PATINE
     ============================================================ */
  var courroie = {
    id: 'courroie-patine', titre: 'La courroie patine',
    intro: 'La meule de la salle est entraînée par un moteur situé loin d’elle, grâce à une courroie. Depuis ce matin, la meule tourne à moitié moins vite que le moteur, et ça sent le caoutchouc chaud. Quelque chose cloche dans la liaison entre les deux arbres.',
    boulonIntro: 'Ça sent le chaud. En général, ça veut dire que quelque chose frotte, ou glisse, ou les deux.',
    remarqueDebut: 'Compare ce qui tourne à l’entrée et à la sortie, et regarde la courroie de près.',
    minimum: 4,
    scene: {
      fond: 'salle6', sol: 430,
      objets: [
        { id: 'panneau', dessin: 'panneau', x: 250, y: 66, w: 270, h: 56, texte: 'MEULE DE LA SALLE\nCHARGE : 1 TONNE', taille: 15 },
        { id: 'courroie', dessin: 'courroie6', x: 100, y: 200, w: 800, h: 230, x1: 170, y1: 270, r1: 62, x2: 600, r2: 42, glisse: 0.55, meule: { x: 800, r: 80 }, nom: 'Courroie entre les deux arbres',
          forces: [{ x: 180, y: 126, dx: 90, dy: -4, nom: 'tension de la courroie', couleur: '#ff4d5e' }, { x: 420, y: 64, dx: -90, dy: 4, nom: 'brin qui revient', couleur: '#ffd23d' }] },
        { id: 'etabli', dessin: 'etabli', x: 30, y: 380, w: 100, h: 50 },
        { id: 'carnet', dessin: 'carnet', x: 40, y: 338, w: 66, h: 42, nom: 'Page de carnet' },
        { id: 'pot', dessin: 'pot6', x: 400, y: 386, w: 40, h: 44, etiquette: 'HUILE', nom: 'Pot d’huile' }
      ]
    },
    indices: [
      { id: 'i-pot', nom: 'Pot d’huile', titre: 'Un pot d’huile', zone: { x: 398, y: 380, w: 46, h: 52 }, leurre: true,
        resume: 'Un pot d’huile posé sous la courroie.', texte: 'Un pot d’huile, posé sous la courroie. Surtout pas d’huile sur une courroie : elle glisserait encore plus. Le pot n’a servi à rien, et il n’est pas la cause de la panne.',
        pourquoiLeurre: 'Ce pot ne prouve rien : personne ne s’en est servi, et la cause de la panne est ailleurs. C’est un faux ami.', boulon: 'De l’huile près d’une courroie. Je suis soulagé qu’elle soit restée dans le pot.' },
      { id: 'i-carnet', nom: 'Page de carnet', titre: 'La note de l’installateur', type: 'carnet', zone: { x: 38, y: 334, w: 72, h: 48 }, notions: ['c10-poulies-courroie'],
        resume: 'Les deux arbres sont très éloignés : l’installateur a monté une courroie.',
        texte: 'Les deux arbres sont à plusieurs mètres l’un de l’autre : impossible de les relier avec des roues en contact direct. J’ai donc monté une courroie. Elle suffira pour la meule, qui pèse une tonne… j’espère.',
        appui: 'e-eloignees', boulon: 'Une courroie, des poulies lisses, une tonne de meule : j’ai un mauvais pressentiment.' },
      { id: 'i-poulieB', nom: 'Poulie de la meule', titre: 'La poulie de sortie prend du retard', zone: { x: 600, y: 270, r: 44 }, notions: ['c10-poulies-courroie'],
        resume: 'La poulie de la meule tourne moins vite que la courroie.',
        texte: 'Le repère orange de la courroie fait ses tours à toute vitesse, mais la poulie de la meule tourne beaucoup plus lentement : la courroie GLISSE sur elle.',
        appui: 'e-glisse', boulon: 'La courroie avance, la poulie traîne. Ça glisse.' },
      { id: 'i-fumee', nom: 'Fumée', titre: 'De la fumée au-dessus de la poulie', zone: { x: 610, y: 188, r: 28 }, notions: ['c3-frottement'],
        resume: 'De la fumée monte de la poulie de sortie : ça frotte et ça chauffe.',
        texte: 'Une fumée légère monte de la poulie de sortie, avec une odeur de caoutchouc chaud. Quand une courroie patine sur une poulie, elle frotte et elle chauffe.',
        appui: 'e-glisse', boulon: 'De la fumée. Sur un robot, je dirais que c’est mauvais signe.' },
      { id: 'i-meule', nom: 'Meule lourde', titre: 'Une meule d’une tonne', zone: { x: 800, y: 270, r: 82 }, notions: ['c10-roues-friction'],
        resume: 'La meule est très lourde pour cette courroie.',
        texte: 'La meule pèse une tonne. Quand la charge est trop lourde, la courroie n’arrive plus à la suivre, et elle glisse.',
        appui: 'e-adherence' },
      { id: 'i-scan', nom: 'Forces sur la courroie', titre: 'Scanner : la courroie tendue', scanner: true, zone: { x: 330, y: 326, r: 30 }, notions: ['c10-poulies-courroie'],
        resume: 'La courroie tire fort sur les poulies, et rien ne la retient.',
        texte: 'Le scanner montre une courroie très tendue qui tire sur les poulies. Rien ne s’accroche à elle.',
        appui: 'e-adherence', boulon: 'Les flèches ne mentent jamais.' }
    ],
    diagnostic: {
      question: 'pourquoi la courroie patine-t-elle ?',
      intro: 'Voilà le tableau. Trois explications sont vraies, les autres sont des fausses pistes. Un des indices est un faux ami.',
      explications: [
        { id: 'e-eloignees', texte: 'Les deux arbres sont loin l’un de l’autre, donc il a fallu les relier à distance.', notions: ['c10-poulies-courroie', 'c10-roues-chaine'] },
        { id: 'e-adherence', texte: 'La meule est trop lourde pour ce que la courroie peut retenir.', notions: ['c10-poulies-courroie', 'c10-roues-friction'] },
        { id: 'e-glisse', texte: 'La courroie glisse sur la poulie de sortie, et la meule prend du retard.', notions: ['c10-poulies-courroie', 'c3-frottement'] },
        { id: 'e-engr', texte: 'Les engrenages sont mal emboîtés.', notions: ['c10-engrenages'], pourquoi: 'Il n’y a aucun engrenage sur ce montage : seulement deux poulies lisses et une courroie.' },
        { id: 'e-cardan', texte: 'Les axes ne sont pas alignés : le cardan est mal monté.', notions: ['c10-cardan'], pourquoi: 'Les deux arbres sont alignés et il n’y a pas de cardan. Un cardan sert à transmettre une rotation entre deux axes dont l’alignement change.' },
        { id: 'e-rupt', texte: 'La courroie est cassée.', notions: ['c3-rupture'], pourquoi: 'La courroie est entière et elle tourne : elle ne s’est pas brisée. Elle patine, c’est tout.' }
      ],
      conclusion: 'Une grande distance, une charge énorme : la courroie n’arrive plus à suivre et elle glisse. Direction l’atelier !'
    },
    reparation: {
      type: 'completer', titre: 'L’atelier : la note de remplacement', notions: ['c10-poulies-courroie', 'c10-roues-chaine'],
      consigne: 'Complète la note de l’installateur pour remplacer la courroie. Clique sur un mot puis sur un trou, ou glisse-le. Il y a des mots en trop.',
      entete: 'NOTE DE L’INGÉNIEURE · REMPLACEMENT DE LA COURROIE',
      texte: 'Une courroie relie des roues {a} et {b}. Elle ne tient que par {c} : sous une charge très lourde, elle patine. Pour ne plus glisser, on la remplace par des roues {d} reliées par une {e}.',
      trous: { a: 'lisses', b: 'eloignees', c: 'adherence', d: 'dentees', e: 'chaine' },
      mots: [
        { id: 'lisses', texte: 'lisses' }, { id: 'eloignees', texte: 'éloignées' }, { id: 'adherence', texte: 'adhérence' }, { id: 'dentees', texte: 'dentées' }, { id: 'chaine', texte: 'chaîne' },
        { id: 'rapprochees', texte: 'rapprochées' }, { id: 'cremaillere', texte: 'crémaillère' }, { id: 'collees', texte: 'collées' }, { id: 'cardan', texte: 'cardan' },
        { id: 'rugueuses', texte: 'rugueuses' }, { id: 'carrees', texte: 'carrées' }, { id: 'tension', texte: 'tension' }, { id: 'vitesse', texte: 'vitesse' }, { id: 'vis', texte: 'vis' }
      ],
      pourquoi: {
        a: 'Une courroie passe sur des poulies, c’est-à-dire des roues sans dents. Relis la définition.',
        b: 'La courroie sert quand les roues ne se touchent pas : elles sont loin l’une de l’autre.',
        c: 'Sur des roues lisses, rien n’accroche la courroie : seul le frottement, l’adhérence, la retient.',
        d: 'Pour ne plus glisser, il faut des roues avec des dents, qui s’accrochent à la chaîne.',
        e: 'Le mécanisme du cours qui relie des roues dentées éloignées est la chaîne.'
      },
      reussite: 'Roues dentées et chaîne : les dents s’accrochent aux maillons, et plus rien ne glisse, même avec une meule d’une tonne.'
    },
    test: {
      type: 'banc', titre: 'Test de la salle : la meule', duree: 6, reussite: 'TEST RÉUSSI : LA MEULE TOURNE EN ROTATION, SANS GLISSER',
      boulonAvant: 'Banc d’essai prêt. Roues dentées et chaîne, la meule d’une tonne entre en piste.', boulonReussite: 'Les dents s’accrochent à la chaîne : la meule suit le moteur, à la même cadence. Plus de fumée.',
      banc: { titre: 'Test : transmettre la rotation à distance', source: 'moteur', mecanisme: { type: 'chaine', options: { z1: 20, z2: 20 }, consigne: 'Il fallait transmettre une rotation à une roue éloignée.', attendu: { entree: 'rotation', sortie: 'rotation', nature: 'transmet' } } }
    },
    fiches: ['c10-poulies-courroie', 'c10-roues-friction'], pieces: 5
  };

  /* ============================================================
     PANNE 4 : LA POMPE AU PISTON COINCÉ
     ============================================================ */
  var pompe = {
    id: 'pompe-piston', titre: 'La pompe au piston coincé',
    intro: 'La pompe qui refroidit la salle ne pompe plus. Son moteur tourne, mais son axe est incliné par rapport à celui du moteur, et quelqu’un a soudé un arbre rigide entre les deux. Résultat : ça force, ça chauffe, et le piston ne bouge plus du tout. Deux problèmes d’un coup : l’alignement et le mouvement de sortie.',
    boulonIntro: 'Une pompe en panne dans une salle d’engrenages, c’est un peu comme un cuisinier sans four. Cherche d’abord l’angle.',
    remarqueDebut: 'Regarde le joint entre le moteur et la pompe, puis ce que fait le piston.',
    minimum: 4,
    scene: {
      fond: 'salle6', sol: 430,
      objets: [
        { id: 'panneau', dessin: 'panneau', x: 300, y: 60, w: 230, h: 56, texte: 'POMPE DE REFROIDISSEMENT\nPISTON : VA-ET-VIENT', taille: 14 },
        { id: 'moteur', dessin: 'moteur6', x: 40, y: 260, w: 100, h: 90, arbre: 20, sens: 1, nom: 'Moteur de la pompe', remarque: 'Le moteur tourne rond. C’est tout ce qu’on lui demande.' },
        { id: 'arbre', dessin: 'arbreSoude6', x: 160, y: 305, l1: 140, l2: 130, angle: 22, angleTexte: '22°', x0: 160, w: 270, h: 110, nom: 'Arbre rigide soudé',
          forces: [{ x: 140, y: 0, dx: 0, dy: 60, nom: 'torsion sur la soudure', couleur: '#ff4d5e' }, { x: 140, y: 0, dx: 0, dy: -60, nom: 'contrainte opposée', couleur: '#ffd23d' }] },
        { id: 'pompe', dessin: 'pompe6', x: 470, y: 210, w: 220, h: 200, piston: 0.3, coince: true, etiquette: 'POMPE', nom: 'Pompe de refroidissement' },
        { id: 'cardan', dessin: 'meca', type: 'cardan', x: 720, y: 60, w: 210, h: 157, bord: '#3dff9a', nom: 'Cardan de rechange',
          remarque: 'Un cardan de rechange, rangé sur l’étagère du haut. On dirait qu’il attend quelqu’un.' },
        { id: 'came', dessin: 'meca', type: 'came', x: 720, y: 242, w: 210, h: 157, bord: '#ff8a3d', nom: 'Came de la machine voisine' },
        { id: 'etabli', dessin: 'etabli', x: 170, y: 385, w: 100, h: 45 },
        { id: 'carnet', dessin: 'carnet', x: 182, y: 343, w: 72, h: 42, nom: 'Page de carnet' }
      ]
    },
    indices: [
      { id: 'i-came', nom: 'Came voisine', titre: 'La came de la machine voisine', zone: { x: 724, y: 246, w: 202, h: 150 }, leurre: true,
        resume: 'Une came qui fait monter et descendre une tige, mais pas sur cette pompe.', texte: 'Une came et sa tige-poussoir tournent à droite : c’est le montage de la machine voisine. Il n’est relié à rien sur la pompe.',
        pourquoiLeurre: 'Cette came appartient à la machine voisine : elle n’est reliée à rien sur la pompe, donc elle ne prouve rien. C’est un faux ami.', boulon: 'Une came qui s’amuse toute seule. Elle n’a rien à voir avec la pompe.' },
      { id: 'i-carnet', nom: 'Page de carnet', titre: 'Les notes sur la pompe', type: 'carnet', zone: { x: 178, y: 338, w: 80, h: 48 }, notions: ['c10-cardan', 'c11-bielle-manivelle'],
        resume: 'La pompe est inclinée de 22°, et son piston doit aller et venir en ligne droite.',
        texte: 'La pompe a dû être installée de travers : son axe fait 22° avec celui du moteur. Et son piston doit aller et venir sans arrêt, en ligne droite, tant que le moteur tourne. Attention : un arbre soudé ne pardonne pas l’angle.',
        appui: ['e-axes', 'e-vaetvient'], boulon: 'Deux notes, deux problèmes : l’angle, et le va-et-vient.' },
      { id: 'i-soudure', nom: 'Soudure', titre: 'L’arbre rigide soudé', zone: { x: 300, y: 305, r: 32 }, notions: ['c10-cardan'],
        resume: 'Un arbre rigide force sur le joint, car les deux axes ne sont plus alignés.',
        texte: 'Un arbre rigide soudé relie deux axes qui forment un angle de 22°. Il force, il chauffe, il étincelle : l’alignement des deux axes a changé, et rien ne le permet.',
        appui: 'e-axes', boulon: 'Des étincelles. Jolies, mais pas bon signe.' },
      { id: 'i-cardan', nom: 'Cardan de rechange', titre: 'Un cardan de rechange', zone: { x: 825, y: 138, r: 70 }, notions: ['c10-cardan'],
        resume: 'Un joint de rechange dont l’axe de sortie s’incline.',
        texte: 'Un cardan de rechange tourne sur l’étagère. Regarde-le : l’axe de sortie s’incline, et la rotation passe quand même.',
        appui: 'e-axes', boulon: 'Un cardan de rechange. Ça tombe bien.' },
      { id: 'i-piston', nom: 'Piston coincé', titre: 'Le piston ne bouge plus', zone: { x: 516, y: 262, r: 36 }, notions: ['c11-transformation'],
        resume: 'Rien ne fait aller et venir le piston : il reste coincé.',
        texte: 'Le piston est coincé dans son cylindre. Même quand le moteur tourne, rien ne le fait aller et venir : il manque un mécanisme qui transforme la rotation en va-et-vient.',
        appui: 'e-vaetvient' },
      { id: 'i-scan', nom: 'Forces sur l’arbre', titre: 'Scanner : la soudure sous torsion', scanner: true, zone: { x: 400, y: 345, r: 30 }, notions: ['c10-cardan'],
        resume: 'L’arbre est tordu par l’angle entre les deux axes.',
        texte: 'Le scanner montre l’arbre soudé tordu par l’angle entre les deux axes : il fait fléchir la soudure à chaque tour. ',
        appui: 'e-axes', boulon: 'Les flèches ne mentent jamais.' }
    ],
    diagnostic: {
      question: 'pourquoi la pompe ne pompe-t-elle plus ?',
      intro: 'Voilà le tableau. Deux explications sont vraies, les autres sont des fausses pistes. Un des indices est un faux ami.',
      explications: [
        { id: 'e-axes', texte: 'Les deux axes ne sont plus alignés, et l’arbre ne peut pas suivre l’angle.', notions: ['c10-cardan'] },
        { id: 'e-vaetvient', texte: 'Le piston doit aller et venir en ligne droite, et rien ne produit ce mouvement.', notions: ['c11-transformation', 'c11-bielle-manivelle'] },
        { id: 'e-courroie', texte: 'La courroie patine entre le moteur et la pompe.', notions: ['c10-poulies-courroie'], pourquoi: 'Il n’y a aucune courroie entre le moteur et la pompe : seulement un arbre rigide soudé.' },
        { id: 'e-engr', texte: 'Les engrenages ne sont pas assez emboîtés.', notions: ['c10-engrenages'], pourquoi: 'Il n’y a pas d’engrenages sur la pompe. Et des engrenages garderaient une rotation, alors que le piston veut un va-et-vient.' },
        { id: 'e-vis', texte: 'La vis et l’écrou sont grippés.', notions: ['c11-vis-ecrou'], pourquoi: 'Il n’y a ni vis ni écrou sur cette pompe. La vis et l’écrou donnent d’ailleurs une translation dans un seul sens, pas un va-et-vient qui recommence sans arrêt.' }
      ],
      conclusion: 'Un axe incliné (cardan) et un piston qui attend un va-et-vient (transformation du mouvement). Direction l’atelier : il faut remettre la chaîne de mouvement dans l’ordre.'
    },
    reparation: {
      type: 'chaine', titre: 'L’atelier : la chaîne de mouvement de la pompe', notions: ['c10-cardan', 'c11-bielle-manivelle'],
      consigne: 'Place les maillons dans l’ordre où le mouvement voyage, depuis le moteur jusqu’au piston.',
      depart: 'Moteur : rotation', arrivee: 'Piston : va-et-vient',
      reussite: 'Moteur, cardan, manivelle, bielle, piston : la rotation passe l’angle sans forcer, puis devient un va-et-vient.',
      elements: [
        { id: 'cardan', texte: 'Cardan', indice: 'Le cardan vient juste après le moteur : il rattrape l’angle entre les deux axes.' },
        { id: 'manivelle', texte: 'Manivelle', indice: 'La manivelle est la pièce rotative : elle reçoit la rotation, avant la bielle.' },
        { id: 'bielle', texte: 'Bielle', indice: 'La bielle est la tige rigide qui relie la manivelle au piston.' }
      ]
    },
    test: {
      type: 'banc', titre: 'Test de la salle : la pompe', duree: 6, reussite: 'TEST RÉUSSI : LA ROTATION DEVIENT UN VA-ET-VIENT',
      boulonAvant: 'Banc d’essai prêt. Le moteur démarre, le piston doit enfin bouger.', boulonReussite: 'Le cardan encaisse l’angle, la bielle et la manivelle transforment la rotation en va-et-vient. La pompe pompe.',
      banc: { titre: 'Test : transformer la rotation en va-et-vient', source: 'manivelle', mecanisme: { type: 'bielle-manivelle', consigne: 'Il fallait transformer une rotation en translation de va-et-vient.', attendu: { entree: 'rotation', sortie: 'translation', nature: 'transforme' } } }
    },
    fiches: ['c10-cardan', 'c11-bielle-manivelle'], pieces: 5
  };

  /* ============================================================
     TEST DE FIN D'ÉTAGE : la salle se remet en marche en cascade
     ============================================================ */
  var testFinal = Object.assign({}, LM.enquete.etage6Final, {
    titre: 'La salle se remet en marche',
    intro: 'La salle des engrenages est presque réparée. Dernier test : une bille part du début du rail et doit traverser cinq stations. À chaque station, une question rapide : bonne réponse, et le mécanisme se remet à tourner. Mauvaise réponse, la bille attend.',
    boulonIntro: 'Cinq stations, cinq mécanismes. Quand tout tourne, la salle ronronne. Tu as le droit de te tromper, mais ça me fait de la peine.',
    boulonFin: 'Tout tourne, tout s’emboîte, la lampe s’allume : la salle des engrenages est réparée !',
    bonus: 40,
    stations: [
      { x: 130, nom: 'Deux roues', question: 'Deux roues lisses en contact direct qui tournent en sens inverse par adhérence : de quel mécanisme s’agit-il ?', choix: ['Les roues de friction', 'Les engrenages', 'Les poulies et la courroie'], bonne: 0, notion: 'c10-roues-friction',
        explication: 'Des engrenages ont des dents et une courroie relie des roues éloignées : ici, des roues lisses se touchent directement.', reussite: 'Bonne réponse ! Elles se mettent à tourner, en sens inverse.' },
      { x: 300, nom: 'Un axe', question: 'Quel mécanisme permet de transmettre une rotation entre deux axes dont l’alignement change ?', choix: ['Le cardan', 'Les roues dentées et la chaîne', 'La vis et l’écrou'], bonne: 0, notion: 'c10-cardan',
        explication: 'Une chaîne relie des roues éloignées, et la vis et l’écrou transforment le mouvement. Seul un cardan suit un axe qui change d’angle.', reussite: 'Bonne réponse ! L’axe s’incline, la rotation passe quand même.' },
      { x: 470, nom: 'Une pièce irrégulière', question: 'Une pièce de forme irrégulière tourne et pousse de façon intermittente sur une tige droite : quel est ce mécanisme ?', choix: ['La came et la tige-poussoir', 'La bielle et la manivelle', 'Le pignon et la crémaillère'], bonne: 0, notion: 'c11-came',
        explication: 'La bielle et la manivelle relient une pièce rotative à un piston, et le pignon engrène une barre dentée. La pièce irrégulière qui pousse par à-coups, c’est la came.', reussite: 'Bonne réponse ! La tige monte et descend.' },
      { x: 640, nom: 'Une barre', question: 'Lequel de ces mécanismes est réversible ?', choix: ['Le pignon et la crémaillère', 'La vis et l’écrou', 'La came et la tige-poussoir'], bonne: 0, notion: 'c11-pignon-cremaillere',
        explication: 'D’après le cours, la vis et l’écrou et la came sont non réversibles. Le pignon et crémaillère est réversible.', reussite: 'Bonne réponse ! La barre glisse.' },
      { x: 810, nom: 'Une spirale', question: 'Quel mécanisme est formé d’un filet en spirale infinie qui engrène une roue à dents ?', choix: ['La vis sans fin et roue dentée (crémaillère)', 'La vis et l’écrou', 'Le pignon et la crémaillère'], bonne: 0, notion: 'c11-vis-sans-fin',
        explication: 'La vis et l’écrou n’ont pas de dents à engrener, et le cardan transmet une rotation. La spirale qui engrène une crémaillère, c’est la vis sans fin.', reussite: 'Bonne réponse ! Elle déplace la crémaillère, tout doucement.' }
    ]
  });

  LM.etages.definir({
    id: 'etage6', numero: 6, nom: 'La salle des engrenages', couleur: '#ff8a3d', chapitres: [10, 11],
    pannes: [volant, porte, courroie, pompe],
    testFinal: testFinal
  });
})();
