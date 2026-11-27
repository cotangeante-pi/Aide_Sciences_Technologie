/* demo.js : étage de DÉMONSTRATION (une panne jouable de bout en bout) + ateliers d'exemple. C4.
   Sert de modèle aux auteurs d'étages : voir js/enquete/FORMAT-PANNE.md. */
window.LM = window.LM || {};
(function () {
  var E = LM.enquete = LM.enquete || {};
  // Définitions de secours (mot pour mot du cours) si LM.savoir n'est pas chargé.
  var R = E.repli = E.repli || {};
  function r(id, terme, def, ex) { if (!R[id]) R[id] = { id: id, terme: terme, definition: def, exemple: ex || '' }; }
  r('c3-flexion', 'Flexion', 'Courbure d’un objet sous l’effet d’une force perpendiculaire.', 'Un plongeon en piscine qui plie sous le poids d’un athlète prêt à sauter.');
  r('c3-deformation-elastique', 'Déformation élastique', 'Le matériau change de forme temporairement et reprend sa forme initiale.', 'Un arc de tir à l’arc qui fléchit quand on tire la corde et redevient droit après le tir.');
  r('c3-deformation-permanente', 'Déformation permanente', 'Le matériau reste déformé même après l’arrêt de la force.', 'La carrosserie d’une voiture qui reste enfoncée après un impact léger contre un poteau.');
  r('c3-rupture', 'Rupture', 'Le matériau se brise car la force exercée est trop grande.', 'Une branche d’arbre sèche qui casse net sous le poids de la neige accumulée.');
  r('c3-ecrasement', 'Écrasement', 'Diminution d’une dimension sous l’effet d’une compression.', 'Une canette en aluminium vide sur laquelle on marche avec le pied.');
  r('c2-materiau', 'Matériau', 'Substance transformée par l’humain, prête à être utilisée pour fabriquer un objet.', 'Une feuille de plastique expansé, une barre d’aluminium ou un fil de nylon.');

  LM.etages.definir({
    id: 'demo', numero: 0, nom: 'Démo : le quai de chargement', couleur: '#35e0ff', chapitres: [2, 3],
    pannes: [{
      id: 'tige-pliee',
      titre: 'La tige du quai a plié',
      intro: 'La tige qui retient les caisses au quai de chargement est tordue comme un bretzel. Personne ne sait pourquoi. À toi de mener l’enquête.',
      boulonIntro: 'Une tige pliée. Classique. Regarde bien tout, et clique sur ce qui est louche.',
      scene: {
        fond: 'quai', sol: 430,
        objets: [
          { id: 'lampe', dessin: 'lampe', x: 560, y: 70, w: 60, h: 34 },
          { id: 'panneau', dessin: 'panneau', x: 330, y: 110, w: 190, h: 56, texte: 'QUAI 1\nCHARGE : 20 kg', taille: 16 },
          { id: 'engr', dessin: 'engrenage', x: 835, y: 100, w: 70, h: 70, dents: 10, nom: 'Engrenage du quai', remarque: 'Cet engrenage tourne tout seul depuis 40 ans. Lui, il ne se plaint pas.' },
          { id: 'tapis', dessin: 'tapis', x: 60, y: 396, w: 330, h: 34, nom: 'Tapis roulant', remarque: 'Le tapis roulant marche très bien. Ce n’est pas lui, le coupable.' },
          { id: 'bidon', dessin: 'bidon', x: 130, y: 330, w: 48, h: 66, etiquette: 'HUILE', nom: 'Bidon d’huile' },
          { id: 'caisse', dessin: 'caisse', x: 300, y: 326, w: 80, h: 70, etiquette: '80 kg', nom: 'Caisse de 80 kg' },
          { id: 'etabli', dessin: 'etabli', x: 430, y: 380, w: 130, h: 50 },
          { id: 'carnet', dessin: 'carnet', x: 450, y: 338, w: 82, h: 46, nom: 'Page de carnet' },
          { id: 'poteau', dessin: 'poteau', x: 596, y: 120, w: 18, h: 310 },
          { id: 'tige', dessin: 'tige', x: 640, y: 250, w: 270, h: 120, pliure: 0.55, epaisseur: 12, couleur: '#8fa6c4', etiquette: 'ALU MINCE', nom: 'Tige du quai',
            forces: [{ x: 262, y: 66, dx: 0, dy: 80, nom: 'poids de la caisse', couleur: '#ff4d5e' }, { x: 20, y: 6, dx: 0, dy: -70, nom: 'appui du mur', couleur: '#35e0ff' }] }
        ]
      },
      minimum: 3,
      indices: [
        { id: 'i-bidon', nom: 'Bidon d’huile', titre: 'Bidon d’huile', zone: { x: 128, y: 328, w: 52, h: 70 }, leurre: true,
          resume: 'Un bidon d’huile posé près du tapis.', texte: 'Un bidon d’huile, posé près du tapis. Il sent le graissage, mais il est très loin de la tige.',
          pourquoiLeurre: 'Le bidon d’huile est un faux ami : il est loin de la tige et n’exerce aucune force sur elle.',
          boulon: 'Un bidon d’huile. Passionnant. Pour un graisseur.' },
        { id: 'i-carnet', nom: 'Page de carnet', titre: 'Page du carnet', type: 'carnet', zone: { x: 446, y: 334, w: 90, h: 54 }, notions: ['c2-materiau', 'c3-deformation-permanente'],
          resume: 'La tige est restée tordue, même sans caisse.',
          texte: 'Jour 212. La tige du quai tenait sans problème les caisses de 20 kg. Hier, j’y ai posé 80 kg d’un coup : elle a plié, et elle est restée tordue, même vide. Trop mince, cette tige d’aluminium…',
          appui: 'e-perm', boulon: 'Une page du carnet de l’ingénieure. Elle écrivait mal, mais elle voyait juste.' },
        { id: 'i-poids', nom: 'Caisse de 80 kg', titre: 'Caisse de 80 kg', zone: { x: 298, y: 324, w: 84, h: 74 }, notions: ['c3-flexion'],
          resume: 'Une charge de 80 kg poussait sur la tige, vers le bas.',
          texte: 'Une caisse de 80 kg était posée au bout de la tige. Son poids pousse vers le bas, de travers par rapport à la tige : une force perpendiculaire.',
          appui: 'e-flexion' },
        { id: 'i-courbe', nom: 'Tige du quai', titre: 'Tige restée courbée', zone: { x: 810, y: 288, r: 52 }, notions: ['c3-deformation-permanente'],
          resume: 'La tige est courbée alors que la caisse n’est plus dessus.',
          texte: 'La tige est courbée vers le bas. Pourtant, plus aucune caisse n’est posée dessus : elle ne reprend pas sa forme.',
          appui: 'e-perm' },
        { id: 'i-scan', nom: 'Forces sur la tige', titre: 'Scanner : forces sur la tige', scanner: true, zone: { x: 700, y: 262, r: 60 }, notions: ['c3-flexion'],
          resume: 'Le poids pousse vers le bas, le mur retient vers le haut.',
          texte: 'Le scanner montre le poids de la caisse qui pousse vers le bas, perpendiculairement à la tige, et l’appui du mur vers le haut. La tige se courbe entre les deux.',
          appui: 'e-flexion', boulon: 'Joli, le scanner. Les flèches ne mentent jamais.' }
      ],
      diagnostic: {
        question: 'pourquoi la tige est-elle courbée ?',
        intro: 'Voilà le tableau. Chaque indice utile prouve UNE explication. Attention : un des indices est un faux ami.',
        explications: [
          { id: 'e-flexion', texte: 'La caisse a provoqué de la flexion : une force perpendiculaire a courbé la tige.', notions: ['c3-flexion'] },
          { id: 'e-perm', texte: 'La déformation est permanente : la tige ne reprend pas sa forme quand la force s’arrête.', notions: ['c3-deformation-permanente'] },
          { id: 'e-ecras', texte: 'La tige a subi de l’écrasement.', notions: ['c3-ecrasement'], pourquoi: 'Un écrasement raccourcit la pièce quand on pousse dans sa longueur. Ici, la tige est courbée, pas raccourcie.' },
          { id: 'e-rupt', texte: 'La tige a subi une rupture.', notions: ['c3-rupture'], pourquoi: 'La tige est tordue, mais entière : elle ne s’est pas brisée.' },
          { id: 'e-elast', texte: 'La déformation est élastique : la tige a repris sa forme.', notions: ['c3-deformation-elastique'], pourquoi: 'Si elle était élastique, la tige serait redevenue droite une fois la caisse retirée. Ce n’est pas le cas.' }
        ],
        conclusion: 'Flexion, puis déformation permanente : la tige est trop souple pour 80 kg. Direction l’atelier !'
      },
      reparation: {
        type: 'choisir', titre: 'L’atelier : la nouvelle tige', notions: ['c2-materiau', 'c3-deformation-elastique'],
        consigne: 'Choisis le matériau de la nouvelle tige. Elle doit porter 80 kg sans rester courbée.',
        reussite: 'L’acier épais plie à peine, et reprend sa forme : c’est une déformation élastique.',
        options: [
          { id: 'alu', titre: 'Aluminium mince', detail: 'Léger, mais la tige actuelle est faite de ça.', couleur: '#9fb3cf', stats: { Rigidité: 25, Résistance: 30 }, notions: ['c3-deformation-permanente'], pourquoi: 'C’est déjà la matière de la tige qui a plié : mince, elle plierait encore sous 80 kg.' },
          { id: 'caoutchouc', titre: 'Caoutchouc', detail: 'Souple et rebondissant.', couleur: '#5a5a66', stats: { Rigidité: 5, Résistance: 20 }, notions: ['c3-flexion'], pourquoi: 'Le caoutchouc se courbe très facilement : la flexion serait encore plus grande.' },
          { id: 'acier', titre: 'Acier épais', detail: 'Dur et rigide, il plie à peine.', couleur: '#cfd9e8', stats: { Rigidité: 95, Résistance: 90 }, rigidite: 92, bon: true, notions: ['c3-deformation-elastique'] },
          { id: 'carton', titre: 'Carton ondulé', detail: 'Pas cher, pas lourd.', couleur: '#b98b55', stats: { Rigidité: 8, Résistance: 10 }, notions: ['c3-rupture'], pourquoi: 'Le carton plie, puis se déchire sous une charge pareille : rupture assurée.' }
        ]
      },
      test: { type: 'flexion', charge: '80 kg', titre: 'Test au banc : 80 kg au bout de la tige', reussite: 'TEST RÉUSSI : DÉFORMATION ÉLASTIQUE', boulonReussite: 'Elle plie un peu, puis elle redevient droite. C’est ça, une déformation élastique. Le quai est sauvé.' },
      fiches: ['c3-flexion', 'c3-deformation-permanente']
    }]
  });

  /* ----- ateliers d'exemple (un de chaque type), pour la page de démo et les tests ----- */
  E.demoAteliers = {
    ordre: {
      type: 'ordre', titre: 'Remets la gamme de fabrication dans l’ordre', notions: ['c7-gamme-fabrication'],
      consigne: 'Pour fabriquer le tablier du pont en planche de bois, remets les étapes dans l’ordre de la gamme.',
      elements: [
        { id: 'mes', texte: 'Mesurage et traçage', detail: 'Prendre les mesures sur le matériau brut et dessiner les lignes de repère.', indice: 'On ne coupe rien avant d’avoir mesuré et tracé : c’est la première étape.' },
        { id: 'usi', texte: 'Usinage et formage', detail: 'Couper, percer, plier ou façonner le matériau.', indice: 'On coupe sur la ligne tracée, avant de finir la pièce.' },
        { id: 'fin', texte: 'Finition', detail: 'Poncer, peindre, décorer ou vérifier les dimensions finales.', indice: 'La finition vient en dernier, quand la pièce est coupée.' }
      ]
    },
    relier: {
      type: 'relier', titre: 'Relie chaque mot du système à l’ampoule', notions: ['c5-intrant', 'c5-procede', 'c5-extrant', 'c5-commande'],
      consigne: 'Dans un système d’éclairage, relie chaque terme du cours à son exemple.',
      paires: [
        { gauche: 'Intrant', droite: 'Électricité' },
        { gauche: 'Procédé', droite: 'Incandescence' },
        { gauche: 'Extrant', droite: 'Lumière' },
        { gauche: 'Commande', droite: 'Interrupteur' }
      ]
    },
    chaine: {
      type: 'chaine', titre: 'Reconstruis la chaîne d’énergie', notions: ['c8-transformations', 'c8-centrale-hydro'],
      consigne: 'Dans une centrale hydroélectrique, glisse les maillons dans l’ordre où l’énergie se transforme.',
      depart: 'Énergie hydraulique (eau)', arrivee: 'Énergie électrique',
      elements: [
        { id: 'eau', texte: 'Eau qui tombe', detail: 'énergie mécanique' },
        { id: 'turb', texte: 'Turbine', detail: 'tourne grâce à l’eau' },
        { id: 'alt', texte: 'Alternateur', detail: 'produit l’électricité' }
      ]
    }
  };
})();
