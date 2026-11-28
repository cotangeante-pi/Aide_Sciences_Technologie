/* etage5.js : ÉTAGE 5 « La centrale » (chapitre 8 du cours : l'énergie, formes et transformations). C2-5.
   4 pannes : la turbine sans courant (centrale hydroélectrique, chaîne d'énergie), le panneau solaire sous sa bâche
   (lumineuse → électrique), le tableau de contrôle aux étiquettes échangées (tri des 4 formes d'énergie),
   le diagramme déchiré de la centrale thermique nucléaire (et pourquoi la lampe chauffe), puis le test de fin d'étage.
   Les définitions affichées viennent de LM.savoir (mot pour mot). Dessins : etage5-dessins.js. Format : js/enquete/FORMAT-PANNE.md */
window.LM = window.LM || {};
(function () {
  var E = LM.enquete, TS = E.tests5, C = E.coulEnergie;

  /* ============================================================
     PANNE 1 : LA TURBINE SANS COURANT  (centrale hydroélectrique : mécanique → électrique)
     ============================================================ */
  var turbine = {
    id: 'turbine-muette', titre: 'La turbine qui ne donne plus de courant',
    intro: 'La petite centrale hydroélectrique de l’étage est à plein régime : l’eau tombe, la turbine tourne, tout a l’air de marcher. Pourtant, la lampe au bout du câble reste éteinte. Quelque part dans la chaîne, l’énergie ne passe plus. À toi de trouver où.',
    boulonIntro: 'Une centrale qui tourne sans rien produire, c’est un peu comme moi un lundi. Cherche où l’énergie se perd en route.',
    remarqueDebut: 'Suis l’énergie depuis la chute d’eau jusqu’à la lampe, maillon par maillon. Le scanner montre ce qui se passe entre la turbine et l’alternateur.',
    minimum: 5,
    scene: {
      fond: 'centrale', lieu: 'barrage', sol: 450, titreFond: 'TURBINE', formes: ['meca', 'elec'],
      objets: [
        { id: 'panneau', dessin: 'panneau', x: 300, y: 66, w: 300, h: 56, texte: 'PETITE CENTRALE\nACCÈS RÉSERVÉ AU PERSONNEL', taille: 14 },
        { id: 'chute', dessin: 'chute', x: 30, y: 90, w: 120, h: 350, nom: 'Chute d’eau', debit: 1 },
        { id: 'canard', dessin: 'canard', x: 62, y: 408, w: 70, h: 44, nom: 'Canard en plastique', remarque: 'Un canard en plastique qui fait la planche dans le bassin. Il a l’air bien plus détendu que le reste de la centrale.' },
        { id: 'tuyau', dessin: 'tuyau', pts: [[150, 400], [250, 400], [250, 365], [312, 365]], debit: 1 },
        { id: 'turbine', dessin: 'turbine', x: 310, y: 290, w: 150, h: 150, vitesse: 8, nom: 'Turbine',
          forces: [{ x: 75, y: 75, dx: 70, dy: 0, nom: 'énergie mécanique', couleur: C.meca }] },
        { id: 'arbre', dessin: 'arbre', x1: 458, x2: 546, yc: 365, tourne: true, vitesse: 90, nom: 'Arbre d’acier', x: 458, y: 358, w: 88, h: 14 },
        { id: 'goupille', dessin: 'goupille', x: 556, y: 432 },
        { id: 'alt', dessin: 'alternateur', x: 590, y: 300, w: 170, h: 140, tourne: false, sorti: true, nom: 'Alternateur' },
        { id: 'compteur', dessin: 'compteur5', x: 610, y: 170, w: 110, h: 76, valeur: '0 V', nom: 'Voltmètre' },
        { id: 'carnet', dessin: 'carnet', x: 470, y: 160, w: 104, h: 64, nom: 'Page de carnet' },
        { id: 'cable', dessin: 'cable5', pts: [[760, 370], [880, 370], [880, 245]] },
        { id: 'lampe', dessin: 'lampe5', x: 850, y: 175, w: 60, h: 60, allume: 0, nom: 'Lampe', remarque: 'Une lampe éteinte. Elle attend du courant. Moi aussi, mais pour d’autres raisons.' }
      ]
    },
    indices: [
      { id: 'i-chute', nom: 'Chute d’eau', titre: 'L’eau tombe à plein débit', zone: { x: 30, y: 90, w: 120, h: 310 }, notions: ['c8-mecanique'],
        resume: 'L’eau tombe avec force : l’énergie mécanique est là.',
        texte: 'L’eau se jette du haut du barrage sans faiblir. Elle arrive avec force dans la conduite : l’énergie mécanique de l’eau est bien au rendez-vous.',
        appui: 'e-eau', boulon: 'De l’eau qui tombe avec force : le premier maillon est en pleine forme.' },
      { id: 'i-turbine', nom: 'Turbine', titre: 'La turbine tourne à toute vitesse', zone: { x: 310, y: 290, w: 150, h: 150 }, notions: ['c8-centrale-hydro'],
        resume: 'La turbine tourne vite : elle reçoit l’énergie de l’eau.',
        texte: 'La turbine tourne à toute vitesse, sans un bruit suspect. L’énergie mécanique de l’eau la fait bien tourner : la turbine fait son travail.',
        appui: 'e-turbine', boulon: 'La turbine tourne comme une toupie. Ce n’est pas elle qu’on cherche.' },
      { id: 'i-volt', nom: 'Voltmètre', titre: 'Voltmètre : 0 V', zone: { x: 610, y: 170, w: 110, h: 76 }, notions: ['c8-electrique'],
        resume: 'Aucune énergie électrique ne sort de l’alternateur.',
        texte: 'Le voltmètre branché à la sortie de l’alternateur indique 0 V. L’énergie électrique n’est pas produite : rien ne circule dans le câble vers la lampe.',
        appui: 'e-sortie', boulon: 'Zéro volt. Le courant fait grève.' },
      { id: 'i-lampe', nom: 'Lampe', titre: 'La lampe reste éteinte', zone: { x: 850, y: 175, w: 60, h: 60 }, notions: ['c8-electrique'],
        resume: 'La lampe est intacte, mais elle ne reçoit rien.',
        texte: 'La lampe est neuve et bien vissée. Elle ne s’allume pas parce qu’aucune énergie électrique ne lui arrive, pas parce qu’elle est cassée.',
        appui: 'e-sortie', boulon: 'Une lampe neuve, bien vissée, et dans le noir. Ça sent la panne en amont.' },
      { id: 'i-note', nom: 'Page de carnet', titre: 'Page du carnet', type: 'carnet', zone: { x: 466, y: 156, w: 112, h: 72 }, notions: ['c8-centrale-hydro'],
        resume: 'Un conseil de l’ingénieure au sujet de l’accouplement.',
        texte: 'Jour 61. Ma petite centrale marche très bien tant que tout est bien attaché. Si l’arbre ne tourne pas dans l’alternateur, aucun courant. Vérifier l’accouplement !',
        appui: 'e-chaine', boulon: 'L’ingénieure savait tout. Dommage qu’elle n’ait rien vérifié avant de partir.' },
      { id: 'i-canard', nom: 'Canard en plastique', titre: 'Un canard dans le bassin', zone: { x: 56, y: 404, w: 78, h: 50 }, leurre: true,
        resume: 'Un canard en plastique flotte dans le bassin.', texte: 'Un canard jaune flotte tranquillement dans le bassin. Il n’a aucun rapport avec le courant : c’est un simple faux ami.',
        pourquoiLeurre: 'Un canard en plastique ne transforme aucune énergie : il flotte, c’est tout. Faux ami.', boulon: 'Un canard. Le seul de la centrale qui n’a pas de problème.' },
      { id: 'i-coupure', nom: 'Entre la turbine et l’alternateur (scanner)', titre: 'Scanner : l’accouplement est défait', scanner: true, zone: { x: 530, y: 345, w: 80, h: 90 }, notions: ['c8-mecanique'],
        resume: 'L’arbre de la turbine ne touche plus l’alternateur.',
        texte: 'Le scanner montre le bout de l’arbre de la turbine qui tourne dans le vide : la goupille de l’accouplement est tombée par terre. L’énergie mécanique de l’arbre n’arrive plus à l’alternateur, qui reste immobile.',
        appui: 'e-coupure', boulon: 'Une goupille par terre. Il suffisait d’une petite goupille. Il y a toujours une petite goupille.' }
    ],
    diagnostic: {
      question: 'où l’énergie s’arrête-t-elle dans la centrale hydroélectrique ?',
      intro: 'Chaque indice utile dit ce qui marche ou ce qui manque dans la chaîne de la centrale. Relie-le à ce qu’il prouve. Attention au canard et aux explications trop faciles.',
      explications: [
        { id: 'e-eau', texte: 'L’énergie mécanique de l’eau est bien là : l’eau arrive avec force.', notions: ['c8-mecanique'] },
        { id: 'e-turbine', texte: 'La turbine reçoit l’énergie de l’eau et tourne : elle fonctionne.', notions: ['c8-centrale-hydro'] },
        { id: 'e-coupure', texte: 'L’énergie ne passe pas de la turbine à l’alternateur : l’accouplement est défait.', notions: ['c8-mecanique', 'c8-centrale-hydro'] },
        { id: 'e-sortie', texte: 'Aucune énergie électrique n’est produite : rien ne sort de l’alternateur.', notions: ['c8-electrique'] },
        { id: 'e-chaine', texte: 'Le courant dépend d’un maillon qui doit être entraîné pour produire.', notions: ['c8-centrale-hydro'] },
        { id: 'e-f1', texte: 'Il n’y a plus d’énergie mécanique dans l’eau : la chute est à sec.', notions: ['c8-mecanique'], pourquoi: 'La chute d’eau coule à plein débit : l’énergie mécanique de l’eau est bien là. Le problème se trouve plus loin dans la chaîne.' },
        { id: 'e-f2', texte: 'La turbine produit elle-même l’énergie électrique, et elle est cassée.', notions: ['c8-centrale-hydro'], pourquoi: 'Dans une centrale hydroélectrique, la turbine tourne grâce à l’énergie mécanique de l’eau, et c’est l’alternateur qui génère l’énergie électrique. Et ici, la turbine tourne très bien.' },
        { id: 'e-f3', texte: 'L’alternateur transforme de l’énergie lumineuse en énergie électrique.', notions: ['c8-lumineuse', 'c8-centrale-hydro'], pourquoi: 'Transformer l’énergie lumineuse en énergie électrique, c’est le travail d’un panneau solaire. L’alternateur, lui, reçoit de l’énergie mécanique de la turbine.' },
        { id: 'e-f4', texte: 'La lampe est grillée : elle reçoit du courant mais ne s’allume plus.', notions: ['c8-electrique'], pourquoi: 'La lampe est neuve, et le voltmètre à la sortie de l’alternateur indique 0 V : il n’y a aucune énergie électrique à lui livrer. Ce n’est pas elle la coupable.' }
      ],
      conclusion: 'L’eau est là, la turbine tourne, mais l’alternateur ne reçoit pas l’énergie mécanique de l’arbre : l’accouplement est défait, donc aucune énergie électrique. Avant de remettre la goupille, reconstruisons toute la chaîne de la centrale.'
    },
    reparation: {
      type: 'chaine', titre: 'L’atelier : la chaîne de la centrale hydroélectrique', notions: ['c8-centrale-hydro', 'c8-transformations', 'c8-mecanique', 'c8-electrique'],
      depart: 'ÉNERGIE PRIMAIRE (EAU)', arrivee: 'ÉNERGIE ÉLECTRIQUE',
      consigne: 'Remets dans l’ordre les maillons de la centrale hydroélectrique : place chaque carte, du barrage à la lampe.',
      reussite: 'Énergie mécanique de l’eau, turbine, énergie mécanique de l’arbre, alternateur, énergie électrique : la chaîne est reconstruite. La goupille peut être remise.',
      elements: [
        { id: 'h1', texte: 'Énergie mécanique (force motrice)', indice: 'Tout part de l’eau du barrage : sa force est de l’énergie mécanique.' },
        { id: 'h2', texte: 'Turbine', indice: 'La turbine est la première machine : elle reçoit la force de l’eau.' },
        { id: 'h3', texte: 'Énergie mécanique', indice: 'Après la turbine, l’énergie est encore mécanique : l’arbre tourne.' },
        { id: 'h4', texte: 'Alternateur', indice: 'L’alternateur arrive en dernier : c’est lui qui produit l’énergie électrique.' }
      ]
    },
    test: { type: 'perso', scene: TS.hydro, duree: 6.4, titre: 'Test à la centrale : le courant revient', reussite: 'TEST RÉUSSI : LA CENTRALE PRODUIT DE L’ÉLECTRICITÉ',
      boulonAvant: 'Goupille remise. On lâche l’eau et on suit l’énergie, de la chute jusqu’à la lampe.', boulonPendant: 'Mécanique, mécanique, puis électrique : regarde les particules changer de couleur.',
      boulonReussite: 'L’énergie mécanique de l’eau est devenue de l’énergie électrique, grâce à la turbine et à l’alternateur. Le cours en direct !' },
    fiches: ['c8-centrale-hydro', 'c8-mecanique']
  };

  /* ============================================================
     PANNE 2 : LE PANNEAU SOLAIRE SOUS SA BÂCHE  (lumineuse → électrique)
     ============================================================ */
  var solaire = {
    id: 'panneau-bache', titre: 'Le panneau solaire qui ne charge plus',
    intro: 'Sur le toit de la centrale, le panneau solaire doit recharger la batterie qui alimente la lampe de secours. Mais l’ampèremètre reste à zéro et la batterie est vide. Pourtant, le soleil brille. Qu’est-ce qui empêche le panneau de faire son travail ?',
    boulonIntro: 'Soleil, panneau, batterie, lampe : tout est là, et rien ne marche. Je soupçonne quelqu’un d’avoir « protégé » quelque chose.',
    remarqueDebut: 'Regarde le ciel, le panneau, la batterie et les mesures. Le scanner peut voir l’état des cellules sous ce qui les recouvre.',
    minimum: 5,
    scene: {
      fond: 'centrale', lieu: 'toit', sol: 450, titreFond: 'TOIT', formes: ['lum', 'elec'],
      objets: [
        { id: 'soleil', dessin: 'soleil', x: 774, y: 64, w: 92, h: 92, nom: 'Soleil', remarque: 'Le soleil porte des lunettes de soleil. Lui au moins sait se protéger.' },
        { id: 'rayons', dessin: 'libre', dessiner: function (c, o, t) { E.flux5(c, [[770, 150], [470, 262]], C.lum, t, { n: 6, v: 0.7 }); E.flux5(c, [[750, 170], [400, 290]], C.lum, t + 0.4, { n: 5, v: 0.7 }); } },
        { id: 'panneau', dessin: 'panneauSolaire', x: 300, y: 240, w: 240, h: 150, lum: 0,
          forces: [{ x: 120, y: 60, dx: 0, dy: -50, nom: 'lumière bloquée', couleur: C.lum }] },
        { id: 'bache', dessin: 'bache', x: 300, y: 240, w: 240, h: 150, nom: 'Bâche', leve: 0 },
        { id: 'cable1', dessin: 'cable5', pts: [[420, 392], [420, 420], [640, 420]] },
        { id: 'pile', dessin: 'pile5', x: 640, y: 346, w: 100, h: 84, niveau: 0, nom: 'Batterie' },
        { id: 'cable2', dessin: 'cable5', pts: [[740, 420], [840, 420], [840, 330]] },
        { id: 'lampe', dessin: 'lampe5', x: 810, y: 260, w: 60, h: 60, allume: 0, nom: 'Lampe de secours' },
        { id: 'compteur', dessin: 'compteur5', x: 90, y: 270, w: 110, h: 76, titre: 'AMPÈREMÈTRE', valeur: '0 A', couleur: C.elec, nom: 'Ampèremètre' },
        { id: 'carnet', dessin: 'carnet', x: 90, y: 150, w: 104, h: 64, nom: 'Page de carnet' },
        { id: 'canard', dessin: 'canard', x: 150, y: 406, w: 70, h: 44, nom: 'Canard en plastique', remarque: 'Encore un canard en plastique. Ils se sont donné le mot pour envahir la centrale.' }
      ]
    },
    indices: [
      { id: 'i-soleil', nom: 'Soleil', titre: 'Un grand soleil', zone: { x: 774, y: 64, w: 92, h: 92 }, notions: ['c8-lumineuse'],
        resume: 'Le soleil brille : la lumière arrive sur le toit.',
        texte: 'Le soleil brille de tous ses rayons. L’énergie lumineuse arrive bien jusqu’au toit de la centrale : l’énergie d’origine ne manque pas.',
        appui: 'e-soleil', boulon: 'Grand soleil, ciel dégagé. La météo n’est pas coupable.' },
      { id: 'i-bache', nom: 'Bâche', titre: 'Une bâche sur le panneau', zone: { x: 296, y: 236, w: 248, h: 160 }, notions: ['c8-transformations'],
        resume: 'Une bâche couvre toutes les cellules du panneau.',
        texte: 'Une grande bâche grise couvre le panneau solaire. Aucune lumière ne peut passer jusqu’aux cellules.',
        appui: 'e-bache', boulon: 'Un panneau solaire sous une bâche, c’est une plante dans un placard.' },
      { id: 'i-ampere', nom: 'Ampèremètre', titre: 'Ampèremètre : 0 A', zone: { x: 90, y: 270, w: 110, h: 76 }, notions: ['c8-electrique'],
        resume: 'Aucun courant ne sort du panneau.',
        texte: 'L’ampèremètre branché à la sortie du panneau indique 0 A. Aucune énergie électrique n’est produite : rien ne part vers la batterie.',
        appui: 'e-sortie', boulon: 'Zéro ampère. Le panneau fait la sieste.' },
      { id: 'i-batterie', nom: 'Batterie', titre: 'Une batterie vide mais en bon état', zone: { x: 640, y: 346, w: 100, h: 84 }, notions: ['c8-electrique'],
        resume: 'La batterie est vide : elle n’a rien reçu.',
        texte: 'La batterie est intacte, bien branchée, mais le niveau est à zéro. Elle est vide parce qu’on ne l’a jamais chargée, pas parce qu’elle est cassée.',
        appui: 'e-batt', boulon: 'Une batterie vide, mais pas malade. Elle attend juste son repas.' },
      { id: 'i-note', nom: 'Page de carnet', titre: 'Page du carnet', type: 'carnet', zone: { x: 86, y: 146, w: 112, h: 72 }, notions: ['c8-transformations'],
        resume: 'Une bâche a été posée avant la tempête.',
        texte: 'Jour 38. Tempête annoncée : j’ai couvert le panneau solaire avec la grosse bâche. À retirer dès que le beau temps revient. NE PAS OUBLIER. (Je vais l’oublier.)',
        appui: 'e-bache', boulon: 'Elle avait prévu qu’elle oublierait. C’est presque de l’organisation.' },
      { id: 'i-canard', nom: 'Canard en plastique', titre: 'Un canard sur le toit', zone: { x: 120, y: 402, w: 78, h: 50 }, leurre: true,
        resume: 'Un canard en plastique a atterri sur le toit.', texte: 'Un canard en plastique est posé sur le toit. Personne ne sait comment il est monté là. Il ne produit ni lumière ni courant.',
        pourquoiLeurre: 'Un canard en plastique ne change rien à la transformation de l’énergie du panneau : faux ami.', boulon: 'Un canard sur un toit. On ne pose pas de questions.' },
      { id: 'i-cellules', nom: 'Cellules du panneau (scanner)', titre: 'Scanner : les cellules sont intactes', scanner: true, zone: { x: 420, y: 318, r: 42 }, notions: ['c8-transformations'],
        resume: 'Sous la bâche, toutes les cellules sont en bon état.',
        texte: 'Le scanner voit à travers la bâche : les 18 cellules du panneau sont intactes, les fils aussi.',
        appui: 'e-cellules', boulon: 'Dix-huit cellules en parfait état. Elles s’ennuient ferme.' }
    ],
    diagnostic: {
      question: 'pourquoi le panneau solaire ne produit-il pas d’énergie électrique ?',
      intro: 'Le soleil, le panneau, la batterie, les mesures : chaque indice dit où l’énergie passe ou ne passe pas. Relie-le à ce qu’il prouve. Attention au canard et aux explications trop faciles.',
      explications: [
        { id: 'e-soleil', texte: 'L’énergie lumineuse du soleil arrive bien sur le toit.', notions: ['c8-lumineuse'] },
        { id: 'e-bache', texte: 'La bâche empêche la lumière d’atteindre les cellules : le panneau ne peut pas transformer l’énergie lumineuse.', notions: ['c8-lumineuse', 'c8-transformations'] },
        { id: 'e-cellules', texte: 'Les cellules du panneau sont intactes : le panneau n’est pas cassé.', notions: ['c8-transformations'] },
        { id: 'e-sortie', texte: 'Aucune énergie électrique ne sort du panneau solaire.', notions: ['c8-electrique'] },
        { id: 'e-batt', texte: 'La batterie est intacte, mais elle n’a rien reçu : elle est vide.', notions: ['c8-electrique'] },
        { id: 'e-f1', texte: 'Le soleil n’envoie plus d’énergie lumineuse sur le toit.', notions: ['c8-lumineuse'], pourquoi: 'Le soleil brille de tous ses rayons : l’énergie lumineuse arrive bien sur le toit. C’est avant les cellules qu’elle est arrêtée.' },
        { id: 'e-f2', texte: 'Un panneau solaire photovoltaïque transforme de l’énergie mécanique en énergie électrique.', notions: ['c8-transformations', 'c8-mecanique'], pourquoi: 'Un panneau solaire photovoltaïque transforme l’énergie lumineuse du soleil en énergie électrique. Il n’a pas besoin d’énergie mécanique.' },
        { id: 'e-f3', texte: 'La batterie est en panne : c’est elle qui devrait transformer la lumière en électricité.', notions: ['c8-transformations'], pourquoi: 'La batterie ne transforme pas la lumière : elle reçoit l’énergie électrique produite par le panneau. Ici, le scanner et le carnet montrent que le problème est ailleurs.' },
        { id: 'e-f4', texte: 'Les cellules sont cassées : il faut changer le panneau en entier.', notions: ['c8-transformations'], pourquoi: 'Le scanner montre que les cellules sont intactes. Le panneau n’est pas cassé : il est seulement privé de lumière.' }
      ],
      conclusion: 'Le soleil brille, les cellules sont intactes, et pourtant 0 A et batterie vide : quelque chose coupe le chemin de l’énergie. À l’atelier, puis on révisera les transformations.'
    },
    reparations: [
      {
        type: 'choisir', titre: 'L’atelier : que faut-il faire ?', nombre: 1, notions: ['c8-transformations', 'c8-lumineuse'],
        consigne: 'Choisis la réparation qui rend au panneau l’énergie dont il a besoin.',
        reussite: 'Bâche retirée : la lumière retombe sur les cellules du panneau.',
        options: [
          { id: 'o-bache', titre: 'Retirer la bâche', detail: 'À faire sur le toit.', couleur: '#ffd23d', bon: true, notions: ['c8-lumineuse', 'c8-transformations'] },
          { id: 'o-batt', titre: 'Brancher une 2e batterie', detail: 'À brancher sur le toit.', couleur: '#c58bff', notions: ['c8-electrique'], pourquoi: 'La batterie n’est pas en cause : elle est vide parce que le panneau ne produit rien. Une deuxième batterie serait vide aussi.' },
          { id: 'o-mur', titre: 'Tourner le panneau vers le mur', detail: 'À faire sur le toit.', couleur: '#ff4d5e', notions: ['c8-lumineuse'], pourquoi: 'Un panneau tourné vers le mur recevrait encore moins de lumière. Il lui faut de l’énergie lumineuse pour produire de l’énergie électrique.' },
          { id: 'o-lampe', titre: 'Changer la lampe de secours', detail: 'À visser au plafond.', couleur: '#35e0ff', notions: ['c8-electrique'], pourquoi: 'La lampe est intacte : elle ne s’allume pas parce qu’aucune énergie électrique ne lui arrive.' },
          { id: 'o-turb', titre: 'Poser une turbine sur le toit', detail: 'À installer sur le toit.', couleur: '#3dff9a', notions: ['c8-centrale-hydro'], pourquoi: 'Une turbine a besoin de l’énergie mécanique de l’eau : il n’y a pas de chute d’eau sur le toit ! Le panneau fonctionne très bien dès qu’il a de la lumière.' }
        ]
      },
      {
        type: 'relier', titre: 'L’atelier : qui transforme quoi ?', notions: ['c8-transformations', 'c8-lumineuse', 'c8-electrique', 'c8-thermique', 'c8-mecanique'],
        consigne: 'Relie chaque appareil de la centrale à la transformation d’énergie qu’il réalise : clique à gauche, puis à droite, ou tire un fil.',
        reussite: 'Quatre appareils, quatre transformations : les systèmes transforment bien une énergie d’origine en énergie finale utile.',
        paires: [
          { gauche: 'Panneau solaire', droite: 'Lumineuse → électrique', pourquoi: 'Un panneau solaire photovoltaïque transforme l’énergie lumineuse du soleil en énergie électrique.' },
          { gauche: 'Dynamo de vélo', droite: 'Mécanique → électrique', pourquoi: 'Une dynamo est entraînée par la roue : elle transforme l’énergie mécanique du mouvement en énergie électrique.' },
          { gauche: 'Radiateur électrique', droite: 'Électrique → thermique', pourquoi: 'Un radiateur électrique reçoit de l’énergie électrique et la transforme en énergie thermique, de la chaleur.' },
          { gauche: 'Lampe à diodes', droite: 'Électrique → lumineuse', pourquoi: 'Une lampe à diodes reçoit de l’énergie électrique et la transforme en énergie lumineuse.' }
        ]
      }
    ],
    test: { type: 'perso', scene: TS.solaire, duree: 7, titre: 'Test sur le toit : le panneau se remet au travail', reussite: 'TEST RÉUSSI : LA LUMIÈRE DEVIENT DE L’ÉLECTRICITÉ',
      boulonAvant: 'Bâche retirée. On regarde la lumière devenir du courant, puis la batterie se remplir.', boulonPendant: 'Jaune pour la lumière, violet pour l’électricité : suis les particules.',
      boulonReussite: 'Énergie lumineuse → énergie électrique : exactement l’exemple du cours, en couleurs.' },
    fiches: ['c8-transformations', 'c8-lumineuse']
  };

  /* ============================================================
     PANNE 3 : LE TABLEAU DE CONTRÔLE (les formes d'énergie)
     ============================================================ */
  var CARTES = [
    { id: 'chute', sujet: 'chute', fausse: 'LUMINEUSE', titre: 'Chute d’eau' },
    { id: 'grille', sujet: 'grillepain', fausse: 'ÉLECTRIQUE', titre: 'Grille-pain' },
    { id: 'ecran', sujet: 'ecranTV', fausse: 'THERMIQUE', titre: 'Écran à diodes' },
    { id: 'prise', sujet: 'prise', fausse: 'MÉCANIQUE', titre: 'Courant de la prise' }
  ];
  var tableauObjets = CARTES.map(function (k, i) {
    return { id: 'carte-' + k.id, dessin: 'carteForme', x: 50 + i * 220, y: 140, w: 200, h: 270, sujet: k.sujet === 'ecranTV' ? 'ecran' : k.sujet, etiquette: k.fausse, titre: k.titre, nom: k.titre };
  });
  var tri = {
    id: 'etiquettes-melangees', titre: 'Le tableau de contrôle déboussolé',
    intro: 'Dans la salle de contrôle, le grand tableau classe les sources d’énergie de la centrale. Quelqu’un a échangé les étiquettes : la chute d’eau est « lumineuse », le courant de la prise est « mécanique »… Tout est faux, et les alarmes ne savent plus où donner de la tête. Retrouve la vraie forme d’énergie de chaque carte.',
    boulonIntro: 'Une chute d’eau « lumineuse ». Moi, je veux bien être lumineux, mais pas à ce point-là.',
    remarqueDebut: 'Regarde chaque carte : que fait l’eau, la chaleur, la lumière, le courant ? Le scanner montre ce qui circule dans le fil de la prise.',
    minimum: 5,
    scene: {
      fond: 'centrale', lieu: 'salle', sol: 450, titreFond: 'CONTRÔLE',
      objets: [].concat([
        { id: 'panneau', dessin: 'panneau', x: 180, y: 66, w: 460, h: 56, texte: 'TABLEAU DE CONTRÔLE\nLES FORMES D’ÉNERGIE DE LA CENTRALE', taille: 15 },
        { id: 'carnet', dessin: 'carnet', x: 780, y: 62, w: 110, h: 62, nom: 'Page de carnet' }
      ], tableauObjets, [
        { id: 'mug', dessin: 'mug5', x: 452, y: 412, w: 44, h: 36, nom: 'Tasse' }
      ])
    },
    indices: [
      { id: 'i-chute', nom: 'Chute d’eau', titre: 'Carte : la chute d’eau', zone: { x: 50, y: 140, w: 200, h: 270 }, notions: ['c8-mecanique'],
        resume: 'L’eau qui s’écoule avec force : étiquetée « lumineuse » à tort.',
        texte: 'Sur la carte, l’eau s’écoule avec force du haut d’une chute d’eau naturelle. L’étiquette « LUMINEUSE » est fausse.',
        appui: 'e-meca', boulon: 'De l’eau qui tombe, ça ne brille pas. Ça bouge.' },
      { id: 'i-grille', nom: 'Grille-pain', titre: 'Carte : le grille-pain', zone: { x: 270, y: 140, w: 200, h: 270 }, notions: ['c8-thermique'],
        resume: 'Les éléments chauffent : étiquetés « électrique » à tort.',
        texte: 'Sur la carte, les éléments radiants en céramique du four grille-pain dégagent une chaleur intense. L’étiquette « ÉLECTRIQUE » est fausse.',
        appui: 'e-therm', boulon: 'Une chaleur intense. Mon bras métallique transpire rien qu’à la regarder.' },
      { id: 'i-ecran', nom: 'Écran à diodes', titre: 'Carte : l’écran de télévision', zone: { x: 490, y: 140, w: 200, h: 270 }, notions: ['c8-lumineuse'],
        resume: 'Les diodes émettent de la lumière : étiquetées « thermique » à tort.',
        texte: 'Sur la carte, les diodes électroluminescentes d’un écran de télévision émettent des rayons de lumière. L’étiquette « THERMIQUE » est fausse.',
        appui: 'e-lum', boulon: 'Des diodes qui émettent de la lumière : ça ne s’appelle pas de la chaleur.' },
      { id: 'i-prise', nom: 'Prise murale', titre: 'Carte : le courant de la prise', zone: { x: 710, y: 140, w: 200, h: 270 }, notions: ['c8-electrique'],
        resume: 'Le courant circule dans le fil : étiqueté « mécanique » à tort.',
        texte: 'Sur la carte, le courant circule de la prise murale jusqu’au bloc d’alimentation d’une console de jeu. L’étiquette « MÉCANIQUE » est fausse.',
        appui: 'e-elec', boulon: 'Une prise, un fil, du courant. Mécanique ? Même pas de pièce qui bouge.' },
      { id: 'i-note', nom: 'Page de carnet', titre: 'Page du carnet', type: 'carnet', zone: { x: 776, y: 58, w: 118, h: 70 }, notions: ['c8-mecanique', 'c8-thermique', 'c8-lumineuse', 'c8-electrique'],
        resume: 'Les quatre étiquettes ont été échangées.',
        texte: 'Jour 77. Quelqu’un a changé les étiquettes du tableau pendant la nuit. Chaque carte porte le nom d’une autre forme d’énergie. Il faudra remettre chaque nom à sa place.',
        appui: 'e-etiq', boulon: 'Un farceur. Je ne dis pas que c’est moi.' },
      { id: 'i-mug', nom: 'Tasse', titre: 'Une tasse oubliée', zone: { x: 446, y: 406, w: 56, h: 46 }, leurre: true,
        resume: 'Une tasse posée devant le tableau.', texte: 'Une tasse vide est posée devant le tableau. Son propriétaire n’est pas là. Elle ne dit rien des formes d’énergie.',
        pourquoiLeurre: 'Une tasse vide ne prouve rien sur les formes d’énergie : faux ami.', boulon: 'Une tasse. Le mystère le plus vide de la centrale.' },
      { id: 'i-electrons', nom: 'Fil de la prise (scanner)', titre: 'Scanner : les électrons dans le fil', scanner: true, zone: { x: 730, y: 295, w: 175, h: 50 }, notions: ['c8-electrique'],
        resume: 'Le scanner voit des électrons qui se déplacent dans le fil.',
        texte: 'Le scanner montre des électrons qui se déplacent dans le fil de cuivre, de la prise jusqu’à l’appareil.',
        appui: 'e-elec', boulon: 'Des petits électrons qui courent dans un fil. Ils ont l’air pressés.' }
    ],
    diagnostic: {
      question: 'quelle est la vraie forme d’énergie de chaque carte ?',
      intro: 'Chaque indice utile montre une carte du tableau. Relie-le à la forme d’énergie qu’il prouve. Attention à la tasse et aux explications trop faciles.',
      explications: [
        { id: 'e-meca', texte: 'L’eau d’une chute d’eau a de l’énergie mécanique.', notions: ['c8-mecanique'] },
        { id: 'e-therm', texte: 'La chaleur du grille-pain est de l’énergie thermique.', notions: ['c8-thermique'] },
        { id: 'e-lum', texte: 'La lumière émise par les diodes d’un écran est de l’énergie lumineuse.', notions: ['c8-lumineuse'] },
        { id: 'e-elec', texte: 'Le courant de la prise est de l’énergie électrique.', notions: ['c8-electrique'] },
        { id: 'e-etiq', texte: 'Les quatre étiquettes ont été échangées : aucune carte ne porte sa vraie forme d’énergie.', notions: ['c8-mecanique', 'c8-thermique', 'c8-lumineuse', 'c8-electrique'] },
        { id: 'e-f1', texte: 'Le courant de la prise est de l’énergie mécanique, parce que les électrons bougent.', notions: ['c8-electrique', 'c8-mecanique'], pourquoi: 'Les électrons qui se déplacent dans un conducteur, c’est de l’énergie électrique. L’énergie mécanique est liée au mouvement ou à la position d’un objet, comme l’eau d’une chute.' },
        { id: 'e-f2', texte: 'La chaleur du grille-pain est de l’énergie lumineuse.', notions: ['c8-thermique', 'c8-lumineuse'], pourquoi: 'La chaleur est de l’énergie thermique (de la chaleur). L’énergie lumineuse, c’est celle qui est transportée par la lumière.' },
        { id: 'e-f3', texte: 'L’eau d’une chute d’eau naturelle est un exemple d’énergie thermique.', notions: ['c8-mecanique', 'c8-thermique'], pourquoi: 'L’eau qui s’écoule avec force est un exemple du cours d’énergie mécanique : liée au mouvement d’un objet.' },
        { id: 'e-f4', texte: 'La lumière de l’écran est de l’énergie électrique, parce que l’écran est branché.', notions: ['c8-lumineuse', 'c8-electrique'], pourquoi: 'L’écran est branché, mais la lumière qu’il émet est de l’énergie lumineuse : énergie transportée par la lumière. Le courant de la prise, lui, est de l’énergie électrique.' }
      ],
      conclusion: 'Les quatre cartes portaient une mauvaise étiquette. On remet tout en place, puis on range d’autres exemples dans les bons bacs.'
    },
    reparations: [
      {
        type: 'trier', titre: 'L’atelier : le grand tri des énergies', notions: ['c8-mecanique', 'c8-thermique', 'c8-lumineuse', 'c8-electrique'],
        consigne: 'Range chaque exemple sous sa forme d’énergie : clique sur un exemple puis sur un bac, ou glisse-le.',
        reussite: 'Mécanique, thermique, lumineuse, électrique : chaque exemple est sous la bonne forme d’énergie.',
        bacs: [
          { id: 'meca', titre: 'Mécanique', notion: 'c8-mecanique', couleur: C.meca },
          { id: 'therm', titre: 'Thermique', notion: 'c8-thermique', couleur: C.therm },
          { id: 'lum', titre: 'Lumineuse', notion: 'c8-lumineuse', couleur: C.lum },
          { id: 'elec', titre: 'Électrique', notion: 'c8-electrique', couleur: C.elec }
        ],
        objets: [
          { id: 'o-chute', texte: 'Une chute d’eau naturelle', bac: 'meca', pourquoi: 'C’est l’exemple du cours : de l’énergie mécanique, liée au mouvement de l’eau.' },
          { id: 'o-velo', texte: 'Un vélo qui dévale une pente', bac: 'meca', pourquoi: 'Un objet en mouvement a de l’énergie mécanique : liée au mouvement ou à la position d’un objet.' },
          { id: 'o-grille', texte: 'Les éléments rougeoyants d’un four grille-pain', bac: 'therm', pourquoi: 'C’est l’exemple du cours : de l’énergie thermique, sous forme de chaleur.' },
          { id: 'o-radiateur', texte: 'Un radiateur allumé dans une pièce froide', bac: 'therm', pourquoi: 'De la chaleur : c’est de l’énergie thermique.' },
          { id: 'o-ecran', texte: 'Les diodes d’un écran de télévision', bac: 'lum', pourquoi: 'C’est l’exemple du cours : de l’énergie lumineuse, transportée par la lumière.' },
          { id: 'o-soleil', texte: 'Les rayons du soleil', bac: 'lum', pourquoi: 'La lumière du soleil transporte de l’énergie lumineuse (c’est celle que reçoit un panneau solaire).' },
          { id: 'o-prise', texte: 'Une prise murale reliée à une console de jeu', bac: 'elec', pourquoi: 'C’est l’exemple du cours : de l’énergie électrique, un déplacement d’électrons dans un conducteur.' },
          { id: 'o-fil', texte: 'Un fil de cuivre branché à un appareil', bac: 'elec', pourquoi: 'Le déplacement des électrons dans un conducteur est de l’énergie électrique.' }
        ]
      },
      {
        type: 'completer', titre: 'L’atelier : la définition du cours', notions: ['c8-transformations'],
        consigne: 'Complète la définition de la fiche : clique sur un mot puis sur un trou, ou glisse-le. Il y a des mots en trop.',
        entete: 'FICHE DE LA CENTRALE · TRANSFORMATION DE L’ÉNERGIE',
        texte: 'Les systèmes transforment une énergie {a} en une énergie {b} utile grâce à des moyens {c}.',
        trous: { a: 'origine', b: 'finale', c: 'techno' },
        mots: [
          { id: 'origine', texte: 'd’origine' }, { id: 'finale', texte: 'finale' }, { id: 'techno', texte: 'technologiques' },
          { id: 'perdue', texte: 'perdue' }, { id: 'magiques', texte: 'magiques' }, { id: 'gratuite', texte: 'gratuite' }, { id: 'naturels', texte: 'naturels' },
          { id: 'nouvelle', texte: 'nouvelle' }, { id: 'mecaniques', texte: 'mécaniques' }, { id: 'electriques', texte: 'électriques' }, { id: 'cachee', texte: 'cachée' }
        ],
        pourquoi: {
          a: 'On part de l’énergie qu’on a au départ : l’énergie d’origine.',
          b: 'L’énergie qu’on obtient à l’arrivée et dont on a besoin est l’énergie finale.',
          c: 'Ce sont des moyens technologiques (une turbine, un alternateur, un panneau solaire…) qui font la transformation.'
        },
        reussite: 'La définition est complète : c’est exactement celle du cours.'
      }
    ],
    test: { type: 'perso', scene: TS.formes, duree: 7, titre: 'Test à la salle de contrôle : les étiquettes reviennent', reussite: 'TEST RÉUSSI : CHAQUE FORME D’ÉNERGIE EST À SA PLACE',
      boulonAvant: 'Les étiquettes sont prêtes. On remet chaque forme d’énergie sur sa carte, une par une.', boulonPendant: 'Mécanique, thermique, lumineuse, électrique : chaque couleur retrouve sa place.',
      boulonReussite: 'Quatre cartes, quatre formes d’énergie, zéro étiquette fausse. Le tableau est fier de lui.' },
    fiches: ['c8-thermique', 'c8-electrique']
  };

  /* ============================================================
     PANNE 4 : LE DIAGRAMME DÉCHIRÉ (centrale thermique nucléaire) ET LA LAMPE QUI CHAUFFE
     ============================================================ */
  var nucleaire = {
    id: 'diagramme-dechire', titre: 'Le diagramme déchiré de la centrale',
    intro: 'Pour relancer la grande centrale thermique nucléaire, il faut son diagramme de conversion. Mais quelqu’un l’a déchiré en quatre morceaux, et le bureau est plein de papiers. Pour couronner le tout, la lampe du bureau est brûlante : pourquoi chauffe-t-elle ? Reconstitue le diagramme et comprends la chaleur.',
    boulonIntro: 'Un diagramme en confettis et une lampe qui me brûle presque les circuits. Ça pue la transformation d’énergie, ça.',
    remarqueDebut: 'Examine les morceaux du diagramme, la lampe et le thermomètre. Le scanner thermique montre ce que la lampe dégage vraiment.',
    minimum: 5,
    scene: {
      fond: 'centrale', lieu: 'reacteur', sol: 450, titreFond: 'RÉACTEUR', formes: ['nuc', 'therm', 'meca', 'elec', 'lum'],
      objets: [
        { id: 'panneau', dessin: 'panneau', x: 200, y: 56, w: 340, h: 48, texte: 'CENTRALE THERMIQUE NUCLÉAIRE\nDIAGRAMME DE CONVERSION À RECONSTITUER', taille: 13 },
        { id: 'bureau', dessin: 'bureau', x: 30, y: 392, w: 880, h: 58 },
        { id: 'morceaux', dessin: 'morceaux', x: 40, y: 116, w: 480, h: 270, fleches: true, nom: 'Morceaux du diagramme' },
        { id: 'carnet', dessin: 'carnet', x: 600, y: 116, w: 104, h: 64, nom: 'Page de carnet' },
        { id: 'thermo', dessin: 'thermometre5', x: 570, y: 304, w: 110, h: 74, valeur: '68 °C', nom: 'Thermomètre' },
        { id: 'lampe', dessin: 'lampe5', x: 712, y: 304, w: 56, h: 74, allume: 1, chaleur: 1, r: 26, rayon: 140, nom: 'Lampe de bureau',
          forces: [{ x: 28, y: 20, dx: 0, dy: -62, nom: 'thermique', couleur: C.therm }, { x: 28, y: 36, dx: 64, dy: 10, nom: 'lumineuse', couleur: C.lum }] },
        { id: 'mug', dessin: 'mug5', x: 850, y: 354, w: 44, h: 36, nom: 'Tasse' }
      ]
    },
    indices: [
      { id: 'i-morceaux', nom: 'Morceaux du diagramme', titre: 'Les quatre morceaux déchirés', zone: { x: 40, y: 116, w: 480, h: 270 }, notions: ['c8-centrale-nucleaire'],
        resume: 'Uranium, réacteur, générateur de vapeur, alternateur : en désordre.',
        texte: 'Sur le bureau, quatre morceaux de papier : « Uranium », « Réacteur », « Générateur de vapeur » et « Alternateur ». Ce sont les blocs du diagramme de conversion d’une centrale thermique nucléaire, mais ils ne sont plus dans l’ordre.',
        appui: 'e-ordre', boulon: 'Quatre morceaux de papier. Même moi je sais faire un puzzle de quatre pièces.' },
      { id: 'i-fleches', nom: 'Morceau « Générateur de vapeur »', titre: 'Des flèches vers le bas', zone: { x: 78, y: 251, w: 222, h: 115 }, notions: ['c8-thermique'],
        resume: 'De chaque bloc part une flèche « énergie thermique ».',
        texte: 'Sur ce morceau, comme sur ceux du réacteur et de l’alternateur, une flèche part vers le bas : « énergie thermique ». À chacun de ces trois blocs, de la chaleur s’échappe, en plus de l’énergie que le bloc transmet au suivant.',
        appui: 'e-pertes', boulon: 'De la chaleur qui s’en va par le bas. Un vrai courant d’air.' },
      { id: 'i-lampe', nom: 'Lampe de bureau', titre: 'Une lampe brûlante', zone: { x: 700, y: 300, w: 80, h: 90 }, notions: ['c8-lumineuse', 'c8-thermique'],
        resume: 'La lampe éclaire, mais elle est très chaude.',
        texte: 'La lampe du bureau éclaire très bien. Mais quand on approche la main, elle est brûlante.',
        appui: 'e-lampe', boulon: 'N’approche pas la main, je parle d’expérience.' },
      { id: 'i-thermo', nom: 'Thermomètre', titre: 'Thermomètre : 68 °C', zone: { x: 570, y: 304, w: 110, h: 74 }, notions: ['c8-thermique'],
        resume: 'Près de la lampe, il fait 68 °C.',
        texte: 'Le thermomètre posé près de la lampe indique 68 °C, alors que la pièce est à 22 °C.',
        appui: 'e-lampe', boulon: '68 degrés pour une simple lampe de bureau. Elle se prend pour un four.' },
      { id: 'i-note', nom: 'Page de carnet', titre: 'Page du carnet', type: 'carnet', zone: { x: 596, y: 112, w: 112, h: 72 }, notions: ['c8-centrale-nucleaire'],
        resume: 'Un rappel de l’ingénieure sur le diagramme.',
        texte: 'Jour 92. Pour ne plus jamais oublier : chaque bloc passe son énergie au suivant, et de la chaleur s’échappe à chaque étape. (J’ai perdu la liste dans le désordre du bureau.)',
        appui: 'e-ordre', boulon: 'Tout est dans le carnet. Sauf l’ingénieure.' },
      { id: 'i-mug', nom: 'Tasse', titre: 'Une tasse sur le bureau', zone: { x: 846, y: 350, w: 52, h: 44 }, leurre: true,
        resume: 'Une tasse oubliée sur le bureau.', texte: 'Une tasse « DÉJÀ FROID » est posée sur le bureau, vide depuis longtemps. Elle n’a aucun lien avec la lampe ni avec la centrale.',
        pourquoiLeurre: 'Une tasse vide ne prouve rien sur le diagramme ni sur la chaleur de la lampe : faux ami.', boulon: 'Une tasse. Hors sujet, mais bien rangée.' },
      { id: 'i-camera', nom: 'Lampe vue par la caméra thermique (scanner)', titre: 'Scanner : deux flèches qui sortent de la lampe', scanner: true, zone: { x: 742, y: 336, r: 56 }, notions: ['c8-lumineuse', 'c8-thermique'],
        resume: 'La lampe dégage de la lumière et de la chaleur.',
        texte: 'Le scanner montre deux flèches qui sortent de la lampe : une flèche jaune et une flèche orange.',
        appui: 'e-lampe', boulon: 'Deux flèches. Un seul objet. Il faut croire que la lampe fait des heures supplémentaires.' }
    ],
    diagnostic: {
      question: 'comment la centrale transforme-t-elle l’énergie, et pourquoi la lampe chauffe-t-elle ?',
      intro: 'Les morceaux du diagramme, la lampe, le thermomètre : relie chaque indice à ce qu’il prouve. Attention à la tasse et aux explications trop faciles.',
      explications: [
        { id: 'e-ordre', texte: 'Les blocs du diagramme sont en désordre : il faut les remettre dans l’ordre.', notions: ['c8-centrale-nucleaire'] },
        { id: 'e-pertes', texte: 'De l’énergie thermique s’échappe de chacun des trois blocs, en plus de l’énergie transmise au suivant.', notions: ['c8-thermique', 'c8-transformations'] },
        { id: 'e-lampe', texte: 'La lampe ne produit pas qu’une seule forme d’énergie.', notions: ['c8-lumineuse', 'c8-thermique'] },
        { id: 'e-f1', texte: 'Le réacteur produit directement de l’énergie électrique.', notions: ['c8-centrale-nucleaire', 'c8-electrique'], pourquoi: 'Dans le diagramme du cours, le réacteur produit de l’énergie thermique. C’est l’alternateur, tout à la fin, qui donne l’énergie électrique.' },
        { id: 'e-f2', texte: 'La chaleur qui s’échappe est l’énergie finale utile de la centrale.', notions: ['c8-transformations', 'c8-thermique'], pourquoi: 'L’énergie finale utile de cette centrale est l’énergie électrique, obtenue à la sortie de l’alternateur. La chaleur qui part vers le bas s’échappe en plus.' },
        { id: 'e-f3', texte: 'La lampe chauffe parce qu’elle reçoit de l’énergie mécanique.', notions: ['c8-mecanique', 'c8-electrique'], pourquoi: 'La lampe est branchée au courant : elle reçoit de l’énergie électrique, qui devient de l’énergie lumineuse, et aussi de l’énergie thermique.' },
        { id: 'e-f4', texte: 'Le générateur de vapeur transforme l’énergie mécanique en énergie thermique.', notions: ['c8-centrale-nucleaire', 'c8-mecanique'], pourquoi: 'C’est l’inverse : dans le diagramme du cours, le générateur de vapeur reçoit l’énergie thermique du réacteur et fournit de l’énergie mécanique à l’alternateur.' }
      ],
      conclusion: 'Le diagramme suit un ordre précis, avec de la chaleur qui s’échappe en route. Et la lampe fait elle aussi plus d’une chose. Reconstituons le diagramme !'
    },
    reparations: [
      {
        type: 'chaine', titre: 'L’atelier : le diagramme de conversion', notions: ['c8-centrale-nucleaire', 'c8-transformations', 'c8-thermique', 'c8-mecanique'],
        depart: 'URANIUM', arrivee: 'ÉNERGIE ÉLECTRIQUE',
        consigne: 'Recolle le diagramme de la centrale thermique nucléaire : place chaque morceau dans l’ordre, de l’uranium à l’énergie électrique.',
        reussite: 'Uranium, énergie nucléaire, réacteur, énergie thermique, générateur de vapeur, énergie mécanique, alternateur : le diagramme est recollé.',
        elements: [
          { id: 'n1', texte: 'Énergie nucléaire', indice: 'On part de l’uranium : son énergie est de l’énergie nucléaire.' },
          { id: 'n2', texte: 'Réacteur', indice: 'Le réacteur est le premier bloc : il reçoit l’énergie de l’uranium.' },
          { id: 'n3', texte: 'Énergie thermique', indice: 'Le réacteur produit de la chaleur : de l’énergie thermique.' },
          { id: 'n4', texte: 'Générateur de vapeur', indice: 'Le générateur de vapeur reçoit l’énergie thermique du réacteur.' },
          { id: 'n5', texte: 'Énergie mécanique', indice: 'La vapeur fournit de l’énergie mécanique à l’alternateur.' },
          { id: 'n6', texte: 'Alternateur', indice: 'L’alternateur est le dernier bloc : il donne l’énergie électrique.' }
        ]
      },
      {
        type: 'choisir', titre: 'L’atelier : pourquoi la lampe chauffe-t-elle ?', nombre: 1, notions: ['c8-lumineuse', 'c8-thermique', 'c8-electrique'],
        consigne: 'Choisis l’explication correcte pour la lampe brûlante.',
        reussite: 'La lampe transforme l’énergie électrique en énergie lumineuse, et dégage aussi de l’énergie thermique : voilà pourquoi elle chauffe.',
        options: [
          { id: 'l-bon', titre: 'Elle dégage aussi de l’énergie thermique', detail: 'En plus de son énergie lumineuse.', couleur: '#ff8a3d', bon: true, notions: ['c8-lumineuse', 'c8-thermique'] },
          { id: 'l-lum', titre: 'Elle ne produit que de la lumière', detail: 'La chaleur vient de la pièce.', couleur: '#ffd23d', notions: ['c8-lumineuse'], pourquoi: 'Le thermomètre et le scanner montrent que la chaleur vient de la lampe elle-même : en plus de la lumière, elle dégage de l’énergie thermique.' },
          { id: 'l-inv', titre: 'Elle transforme la lumière en électricité', detail: 'Comme un appareil solaire.', couleur: '#c58bff', notions: ['c8-transformations'], pourquoi: 'C’est le travail d’un panneau solaire. La lampe fait l’inverse : elle reçoit de l’énergie électrique et en produit de la lumière.' },
          { id: 'l-meca', titre: 'Elle reçoit de l’énergie mécanique', detail: 'Qui devient de la chaleur.', couleur: '#35e0ff', notions: ['c8-mecanique'], pourquoi: 'Une lampe est branchée au courant : elle reçoit de l’énergie électrique, pas de l’énergie mécanique.' }
        ]
      }
    ],
    test: { type: 'perso', scene: TS.nucleaire, duree: 9.4, titre: 'Test à la centrale : de l’uranium à la lampe', reussite: 'TEST RÉUSSI : LE DIAGRAMME EST COMPLET, LA LAMPE EXPLIQUÉE',
      boulonAvant: 'Diagramme recollé. On suit l’énergie, de l’uranium jusqu’à la lampe de bureau.', boulonPendant: 'Vert, orange, bleu, violet : chaque transformation a sa couleur, et la chaleur s’échappe en route.',
      boulonReussite: 'Nucléaire, thermique, mécanique, électrique : le diagramme du cours, avec la chaleur perdue et la lampe qui chauffe. Complet !' },
    fiches: ['c8-centrale-nucleaire']
  };

  /* ============================================================
     TEST DE FIN D'ÉTAGE : la centrale se rallume, une station par transformation
     ============================================================ */
  var testFinal = Object.assign({}, E.etage5Final, {
    titre: 'La centrale se rallume',
    intro: 'La centrale est presque réparée. Dernier test : une bille d’énergie part du début du rail et doit traverser cinq stations. À chaque station, il faut compléter une transformation d’énergie : bonne réponse, la station s’allume et la bille repart. Si tout est juste, toute la ville se rallume.',
    boulonIntro: 'Cinq stations, cinq transformations à compléter. Si tu te trompes, la bille attend, mais elle ne t’en voudra pas.',
    boulonFin: 'La centrale ronronne, la ville est éclairée : l’étage est réparé !',
    bonus: 40,
    stations: [
      { x: 190, nom: 'Panneau solaire', question: 'Un panneau solaire photovoltaïque transforme l’énergie lumineuse du soleil en quelle énergie ?', choix: ['En énergie électrique', 'En énergie mécanique', 'En énergie thermique'], bonne: 0, notion: 'c8-transformations',
        explication: 'C’est l’exemple du cours : le panneau solaire transforme l’énergie lumineuse du soleil en énergie électrique.', reussite: 'Lumineuse → électrique ! Le panneau s’allume.' },
      { x: 340, nom: 'Centrale hydro', question: 'Dans une centrale hydroélectrique, l’énergie mécanique de l’eau fait tourner les turbines. Quelle énergie l’alternateur génère-t-il ?', choix: ['De l’énergie électrique', 'De l’énergie thermique', 'De l’énergie nucléaire'], bonne: 0, notion: 'c8-centrale-hydro',
        explication: 'L’énergie mécanique de l’eau fait tourner les turbines, et l’alternateur génère de l’énergie électrique.', reussite: 'Mécanique → électrique ! La turbine tourne.' },
      { x: 490, nom: 'Radiateur', question: 'Un radiateur électrique reçoit de l’énergie électrique. En quelle énergie utile la transforme-t-il ?', choix: ['En énergie thermique', 'En énergie lumineuse', 'En énergie mécanique'], bonne: 0, notion: 'c8-thermique',
        explication: 'Un radiateur sert à chauffer : il transforme l’énergie électrique en énergie thermique, de la chaleur.', reussite: 'Électrique → thermique ! Le radiateur rougit.' },
      { x: 640, nom: 'Lampe', question: 'Une lampe allumée donne de l’énergie lumineuse. Si on approche la main, on sent qu’elle dégage aussi une autre énergie. Laquelle ?', choix: ['De l’énergie thermique', 'De l’énergie mécanique', 'De l’énergie nucléaire'], bonne: 0, notion: 'c8-lumineuse',
        explication: 'La chaleur est de l’énergie thermique : la lampe dégage de l’énergie thermique en plus de l’énergie lumineuse.', reussite: 'Lumineuse et thermique ! La lampe brille.' },
      { x: 780, nom: 'Générateur de vapeur', question: 'Dans la centrale thermique nucléaire, le générateur de vapeur reçoit l’énergie thermique du réacteur. Quelle énergie fournit-il à l’alternateur ?', choix: ['De l’énergie mécanique', 'De l’énergie lumineuse', 'De l’énergie nucléaire'], bonne: 0, notion: 'c8-centrale-nucleaire',
        explication: 'Dans le diagramme du cours : réacteur → énergie thermique → générateur de vapeur → énergie mécanique → alternateur.', reussite: 'Thermique → mécanique ! La vapeur siffle.' }
    ]
  });

  LM.etages.definir({
    id: 'etage5', numero: 5, nom: 'La centrale', couleur: '#ffd23d', chapitres: [8],
    pannes: [turbine, solaire, tri, nucleaire],
    testFinal: testFinal
  });
})();
