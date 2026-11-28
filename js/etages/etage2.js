/* etage2.js : ÉTAGE 2 « La presse » (chapitre 3 du cours : forces, contraintes et leurs effets). C3.
   4 pannes : (1) le câble du palan s'est allongé puis a cédé (tension, allongement ; réparation : choisir le matériau du câble ; test au banc : câble d'acier),
   (2) les piliers de la presse se sont écrasés (compression, écrasement ; réparation : relier les exemples du cours, puis choisir le matériau des piliers),
   (3) la poutre a plié et l'arbre est tordu (flexion, torsion, déformation élastique / permanente, rupture ; réparation : trier des exemples, puis PRÉDIRE
   le résultat de trois pièces avant le test, que le banc vérifie ensuite),
   (4) la cisaille coupe mal et le frein ne freine plus (cisaillement, frottement ; réparation : relier les exemples du cours, puis choisir 2 cartes),
   puis le test de fin d'étage : la presse refait un cycle complet, 6 stations = 6 forces ou effets à nommer.
   Chaque panne finit par un vrai test au banc d'essai (LM.meca.banc : matériau x contrainte -> tient / élastique / permanente / rupture), avec replay REVOIR.
   Les définitions viennent de LM.savoir (mot pour mot). Dessins : etage2-dessins.js. Format : js/enquete/FORMAT-PANNE.md */
window.LM = window.LM || {};
(function () {
  var CYAN = '#35e0ff', ORANGE = '#ff8a3d', JAUNE = '#ffd23d', ROUGE = '#ff4d5e', VIOLET = '#c58bff', ROSE = '#ff7fbf', GRIS = '#9fb3cf', VERT = '#3dff9a';

  /* Petites icônes de matériaux dessinées en SVG (fond des cartes « choisir » : remplace la pastille grise vide). Elles montrent l'aspect du matériau, rien de plus. */
  var MATERIAUX_SVG = {
    acier: '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3ebf5"/><stop offset=".5" stop-color="#8f9db3"/><stop offset="1" stop-color="#55637a"/></linearGradient></defs><rect x="6" y="14" width="108" height="28" rx="7" fill="url(#g)" stroke="#c9d6e8"/><g stroke="#3d4a60" stroke-width="2">' + [14, 26, 38, 50, 62, 74, 86, 98].map(function (x) { return '<line x1="' + x + '" y1="42" x2="' + (x + 14) + '" y2="14"/>'; }).join('') + '</g>',
    alu: '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#cfd9e4"/><stop offset="1" stop-color="#9aa9bb"/></linearGradient></defs><rect x="6" y="14" width="108" height="28" rx="5" fill="url(#g)" stroke="#e8f1ff"/><rect x="12" y="19" width="96" height="5" rx="2.5" fill="#fff" opacity=".75"/><circle cx="20" cy="34" r="2.5" fill="#8794a6"/><circle cx="100" cy="34" r="2.5" fill="#8794a6"/>',
    plastique: '<path d="M6 36 C 24 8, 40 8, 60 28 S 96 48, 114 20" fill="none" stroke="#1d8f86" stroke-width="13" stroke-linecap="round"/><path d="M6 36 C 24 8, 40 8, 60 28 S 96 48, 114 20" fill="none" stroke="#6ff0e2" stroke-width="9" stroke-linecap="round" stroke-dasharray="7 6"/>',
    caoutchouc: '<rect x="6" y="19" width="108" height="18" rx="9" fill="#1d222c" stroke="#566176" stroke-width="2"/><path d="M14 25 L106 25" stroke="#7c8799" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="M10 33 q12 -5 24 0 t24 0 t24 0 t24 0" fill="none" stroke="#3a4252" stroke-width="2"/>',
    bois: '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98f55"/><stop offset="1" stop-color="#8a5a2c"/></linearGradient></defs><rect x="6" y="14" width="108" height="28" rx="4" fill="url(#g)" stroke="#e0b07d"/><path d="M10 22 q20 -5 40 0 t40 0 t20 0 M10 30 q22 5 44 0 t44 0 M10 37 q18 -4 36 0 t38 0 t24 0" fill="none" stroke="#6b4220" stroke-width="1.6"/>'
  };
  function iconeMat(k) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 56">' + MATERIAUX_SVG[k] + '</svg>';
    return '#0d1b30 url("data:image/svg+xml,' + encodeURIComponent(svg) + '") center / auto 100% no-repeat';
  }

  /* ============================================================
     PANNE 1 : LE CÂBLE DU PALAN S'EST ALLONGÉ, PUIS A CÉDÉ
     ============================================================ */
  var palan = {
    id: 'cable-palan', titre: 'Le câble du palan s’est allongé, puis a cédé',
    intro: 'Au fond de la presse, le palan soulève les lourdes plaques. Ce matin, quelqu’un a remplacé son câble par un câble « solide » trouvé dans un placard. Il s’est étiré, étiré, étiré… puis POC. La caisse de 200 kg est par terre, heureusement vide de tout apprenti. À toi de comprendre ce qui s’est passé.',
    boulonIntro: 'Un câble qui s’allonge avant de casser, c’est un peu comme un élastique de bureau. On ne suspend pas une caisse à un élastique de bureau.',
    remarqueDebut: 'Regarde le câble, son étiquette, le mètre-ruban, et la caisse. Et active le scanner : il montre les forces.',
    minimum: 5,
    scene: {
      fond: 'presse2', sol: 430,
      objets: [
        { id: 'panneau', dessin: 'panneau', x: 50, y: 50, w: 250, h: 56, texte: 'PALAN N°2\nCHARGE MAX : 200 KG', taille: 15 },
        { id: 'palan', dessin: 'palan2', x: 330, y: 20, w: 400, h: 410, fin: 170, etiquette: 'CÂBLE ÉLASTIQUE\ncaoutchouc Ø 8', reste: { x: 548, y: 418 }, nom: 'Palan et câble',
          forces: [{ x: 264, y: 112, dx: 0, dy: -62, nom: 'poulie', couleur: ORANGE }, { x: 264, y: 112, dx: 0, dy: 62, nom: 'charge', couleur: ROUGE }] },
        { id: 'caisse', dessin: 'caisse', x: 560, y: 352, w: 120, h: 78, etiquette: '200 kg', nom: 'Caisse de 200 kg', remarque: 'La caisse de 200 kg a fait un joli bruit en tombant. Elle n’a rien, elle : c’est le câble qui a lâché.' },
        { id: 'metre', dessin: 'metre2', x: 790, y: 100, h: 300, yA: 90, yB: 250, gauche: 60, txtA: 'AVANT 2,0 m', txtB: 'APRÈS 3,4 m', txtD: '+1,4 m', nom: 'Mètre-ruban' },
        { id: 'etabli', dessin: 'etabli', x: 70, y: 380, w: 120, h: 50 },
        { id: 'carnet', dessin: 'carnet', x: 86, y: 336, w: 76, h: 44, nom: 'Page de carnet' },
        { id: 'bidon', dessin: 'bidon', x: 230, y: 384, w: 46, h: 46, etiquette: 'HUILE', nom: 'Bidon d’huile' }
      ]
    },
    indices: [
      { id: 'i-huile', nom: 'Bidon d’huile', titre: 'Un bidon d’huile', zone: { x: 228, y: 380, w: 50, h: 52 }, leurre: true,
        resume: 'Un bidon d’huile posé près de l’établi.', texte: 'Un bidon d’huile, posé à côté de l’établi. On a peut-être huilé la poulie, mais une poulie bien huilée n’a jamais coupé un câble.',
        pourquoiLeurre: 'Huiler la poulie la fait mieux tourner : ça ne peut pas allonger ni casser un câble. C’est un faux ami.', boulon: 'De l’huile. Elle est bien là, au repos, comme le bidon.' },
      { id: 'i-carnet', nom: 'Page de carnet', titre: 'La consigne de l’ingénieure', type: 'carnet', zone: { x: 80, y: 332, w: 90, h: 52 }, notions: ['c3-tension', 'c3-allongement'],
        resume: 'Le palan doit soulever 200 kg sans que son câble s’allonge.',
        texte: 'Le palan n°2 doit soulever 200 kg sans que son câble s’allonge de façon visible. Choisir un matériau qui résiste bien quand on tire dessus. Surtout pas un câble fait pour s’étirer !',
        appui: ['e-materiau', 'e-allongement'], boulon: 'L’ingénieure avait tout prévu, sauf qu’on se tromperait de câble.' },
      { id: 'i-caisse', nom: 'Caisse', titre: 'Une caisse de 200 kg', zone: { x: 556, y: 348, w: 128, h: 84 }, notions: ['c3-tension'],
        resume: 'La caisse de 200 kg pendait au câble : son poids tirait vers le bas.',
        texte: 'La caisse pesait 200 kg, accrochée au bout du câble. Son poids tirait le câble vers le bas, alors que la poulie le retenait vers le haut. Une force qui tire sur un corps pour l’étirer : voilà la tension.',
        appui: 'e-tension', boulon: 'Deux cents kilos qui tirent vers le bas. Le câble n’a pas eu le dernier mot.' },
      { id: 'i-metre', nom: 'Mètre-ruban', titre: 'Le câble a gagné 1,4 m', zone: { x: 786, y: 150, w: 170, h: 130 }, notions: ['c3-allongement'],
        resume: 'Le câble mesurait 2,0 m ; juste avant de céder, il en mesurait 3,4.',
        texte: 'Un mètre-ruban mesure le câble : 2,0 m au repos, 3,4 m juste avant de céder. Il s’est allongé de 1,4 m ! Son allongement est la conséquence de la tension : plus on tire, plus il s’étire.',
        appui: 'e-allongement', boulon: 'Quarante pour cent de plus ? Ce câble faisait de la gymnastique.' },
      { id: 'i-etiquette', nom: 'Étiquette du câble', titre: 'L’étiquette : câble élastique', zone: { x: 600, y: 178, w: 100, h: 44 }, notions: ['c3-allongement'],
        resume: 'L’étiquette dit : câble élastique en caoutchouc.',
        texte: 'Une étiquette est attachée au câble : « CÂBLE ÉLASTIQUE, caoutchouc, Ø 8 mm ». C’est le genre de câble qu’on utilise pour un saut à l’élastique, pas pour soutenir une caisse sans bouger.',
        appui: 'e-materiau', boulon: 'Du caoutchouc ! Pour un bungee, très bien. Pour un palan, moins.' },
      { id: 'i-bout', nom: 'Bout du câble', titre: 'Un bout effiloché', zone: { x: 596, y: 252, r: 30 }, notions: ['c3-rupture'],
        resume: 'Le câble s’est brisé net, le bout est tout effiloché.',
        texte: 'Le bout du câble est effiloché : il s’est étiré au maximum, puis il s’est brisé. Le matériau a cédé parce que la force exercée était trop grande pour lui.',
        appui: ['e-materiau', 'e-allongement'], boulon: 'Un câble qui casse, c’est une rupture. Rien de plus, rien de moins.' },
      { id: 'i-scan', nom: 'Forces sur le câble', titre: 'Scanner : le câble tiré aux deux bouts', scanner: true, zone: { x: 594, y: 150, r: 22 }, notions: ['c3-tension'],
        resume: 'Le scanner montre deux flèches qui s’éloignent : on tire le câble des deux côtés.',
        texte: 'Le scanner montre deux flèches qui tirent le câble dans des sens opposés : la poulie vers le haut, la charge vers le bas. Le câble est tiré de part et d’autre pour être étiré : c’est une tension.',
        appui: 'e-tension', boulon: 'Les flèches ne mentent jamais.' }
    ],
    diagnostic: {
      question: 'pourquoi le câble du palan s’est-il allongé, puis a-t-il cédé ?',
      intro: 'Voilà le tableau. Trois explications sont vraies, les autres sont des fausses pistes. Un des indices est un faux ami.',
      explications: [
        { id: 'e-tension', texte: 'La charge tire sur le câble pour l’étirer : le câble subit une tension.', notions: ['c3-tension'] },
        { id: 'e-allongement', texte: 'Sous cette tension, le câble s’est allongé : son allongement est passé de 2,0 m à 3,4 m.', notions: ['c3-allongement'] },
        { id: 'e-materiau', texte: 'Le câble de remplacement est en caoutchouc : trop mou et trop faible pour 200 kg, il a fini par se briser.', notions: ['c3-rupture'] },
        { id: 'e-compression', texte: 'La charge a écrasé le câble : c’est de la compression.', notions: ['c3-compression'], pourquoi: 'La caisse est suspendue : elle tire le câble vers le bas, elle ne le pousse pas. La compression pousse pour écraser, ce qui n’est pas le cas ici.' },
        { id: 'e-flexion', texte: 'Le câble s’est plié sous le poids de la caisse : c’est de la flexion.', notions: ['c3-flexion'], pourquoi: 'Le câble reste droit et tendu entre la poulie et la charge. Une flexion courbe un objet sous une force perpendiculaire, ce qui n’arrive pas ici.' },
        { id: 'e-frottement', texte: 'La poulie frotte trop fort sur le câble : c’est un problème de frottement.', notions: ['c3-frottement'], pourquoi: 'La poulie est bien huilée et le câble casse au milieu, loin d’elle. Le frottement s’oppose au mouvement entre deux surfaces, ce n’est pas ce qui a étiré le câble.' }
      ],
      conclusion: 'Une tension, un allongement, puis une rupture : le câble en caoutchouc n’était pas fait pour 200 kg. Direction l’atelier : il faut choisir un meilleur matériau.'
    },
    reparation: {
      type: 'choisir', titre: 'L’atelier : le câble de remplacement', notions: ['c3-tension', 'c3-allongement'],
      consigne: 'Le palan doit soulever 200 kg sans que le câble s’allonge. Choisis le matériau du câble de remplacement.',
      reussite: 'Un câble d’acier résiste bien à la tension (traction) : sous 200 kg, il ne s’allonge presque pas. Le palan peut repartir.',
      options: [
        { id: 'acier', titre: 'Câble en acier', couleur: iconeMat('acier'), bon: true },
        { id: 'alu', titre: 'Câble en aluminium', couleur: iconeMat('alu'), pourquoi: 'L’aluminium tiendrait un moment, mais sous 200 kg il dépasserait ce qu’il peut supporter : le câble s’allongerait pour toujours (déformation permanente) avant de céder.' },
        { id: 'plastique', titre: 'Corde en plastique', couleur: iconeMat('plastique'), pourquoi: 'Une corde en plastique casserait bien avant 200 kg : la force serait trop grande pour le matériau (rupture).' },
        { id: 'caoutchouc', titre: 'Câble en caoutchouc', couleur: iconeMat('caoutchouc'), pourquoi: 'C’est justement le câble qui s’est allongé de 1,4 m avant de se briser. Il est fait pour s’étirer, pas pour soutenir une charge.' }
      ]
    },
    test: {
      type: 'banc', titre: 'Test au banc : le câble en acier', duree: 5, reussite: 'TEST RÉUSSI : LE CÂBLE EN ACIER TIENT 200 KG',
      boulonAvant: 'Banc d’essai prêt. Un câble d’acier, une charge de 200 kg qui monte peu à peu. Regarde bien : tu peux ensuite revoir l’essai au ralenti avec les flèches de forces.',
      boulonReussite: 'Le câble d’acier tient sans s’allonger. Le palan peut soulever sa caisse en toute tranquillité.',
      banc: { pieces: { titre: 'Test : câble en acier sous 200 kg', source: 'poids', charge: { kg: 200, label: '200 kg' }, pieces: [{ type: 'cable', materiau: 'acier', contrainte: 'traction', nom: 'Câble en acier' }] } }
    },
    fiches: ['c3-tension', 'c3-allongement'], pieces: 5
  };

  /* ============================================================
     PANNE 2 : LES PILIERS DE LA PRESSE SE SONT ÉCRASÉS
     ============================================================ */
  var piliers = {
    id: 'piliers-presse', titre: 'Les piliers de la presse se sont écrasés',
    intro: 'Le plateau de la presse repose sur trois piliers. Ce matin, il avait descendu de plus de vingt centimètres, et les piliers sont devenus tout bombés, avec une grosse fissure. Quelqu’un a monté des piliers de remplacement sans regarder de quoi ils étaient faits. À toi de comprendre ce qui les a écrasés.',
    boulonIntro: 'Des piliers qui se raccourcissent, c’est rare. Sauf chez moi quand je m’assois sur le plateau.',
    remarqueDebut: 'Regarde les piliers, le plateau, le mètre-ruban et l’étiquette sous la base. Le scanner te montrera les forces.',
    minimum: 5,
    scene: {
      fond: 'presse2', sol: 430,
      objets: [
        { id: 'panneau', dessin: 'panneau', x: 40, y: 44, w: 220, h: 56, texte: 'PRESSE N°1\nCHARGE : 180 KG', taille: 15 },
        { id: 'presse', dessin: 'presse2', x: 250, y: 40, w: 430, h: 390, desc: 70, bombe: 1, fissure: true, couleur: '#6ee7c8', etiquette: 'PILIERS : PLASTIQUE RECYCLÉ', nom: 'Presse et piliers',
          forces: [{ x: 70, y: 118, dx: 0, dy: 52, nom: 'poussée du plateau', couleur: CYAN }, { x: 70, y: 376, dx: 0, dy: -46, nom: 'appui de la base', couleur: CYAN }] },
        { id: 'metre', dessin: 'metre2', x: 730, y: 100, h: 304, yA: 44, yB: 114, gauche: 60, txtA: 'AVANT 80 cm', txtB: 'APRÈS 58 cm', txtD: '−22 cm', nom: 'Mètre-ruban' },
        { id: 'canette', dessin: 'canette2', x: 790, y: 393, w: 60, h: 37, nom: 'Canette écrasée', remarque: 'Une canette en aluminium vide, écrasée d’un coup de pied. Elle connaît très bien le sujet.' },
        { id: 'etabli', dessin: 'etabli', x: 40, y: 380, w: 100, h: 50 },
        { id: 'carnet', dessin: 'carnet', x: 54, y: 336, w: 72, h: 44, nom: 'Page de carnet' },
        { id: 'bidon', dessin: 'bidon', x: 160, y: 384, w: 46, h: 46, etiquette: 'VERT', nom: 'Pot de peinture verte' }
      ]
    },
    indices: [
      { id: 'i-peinture', nom: 'Pot de peinture', titre: 'Un pot de peinture verte', zone: { x: 158, y: 380, w: 50, h: 52 }, leurre: true,
        resume: 'Un pot de peinture verte, près de l’établi.', texte: 'Un pot de peinture verte. On a repeint le cadre de la presse la semaine dernière. Une couche de peinture ne rend pas une pièce plus solide ni plus fragile.',
        pourquoiLeurre: 'La peinture ne change rien à la façon dont un pilier résiste quand on le pousse. C’est un faux ami.', boulon: 'Joli vert. Mais la peinture n’a jamais porté un plateau de presse.' },
      { id: 'i-carnet', nom: 'Page de carnet', titre: 'La consigne de l’ingénieure', type: 'carnet', zone: { x: 50, y: 332, w: 84, h: 50 }, notions: ['c3-compression', 'c3-ecrasement'],
        resume: 'Les piliers doivent porter 180 kg sans perdre de hauteur.',
        texte: 'Les trois piliers doivent porter le plateau et 180 kg de plus, sans perdre un millimètre de hauteur. Piliers d’origine : acier. Si on les change, il faut un matériau qui résiste quand on pousse dessus.',
        appui: ['e-materiau2', 'e-ecrasement'], boulon: 'Un carnet bien précis. Dommage que personne ne le lise.' },
      { id: 'i-plateau', nom: 'Plateau', titre: 'Le plateau appuie de tout son poids', zone: { x: 270, y: 176, w: 400, h: 44 }, notions: ['c3-compression'],
        resume: 'Le plateau, chargé de 180 kg, appuie sur le dessus des piliers.',
        texte: 'Le plateau, chargé de 180 kg, appuie vers le bas sur le dessus des trois piliers. Une force qui pousse sur un corps pour l’écraser : voilà la compression.',
        appui: 'e-compression', boulon: 'Un plateau qui pousse sur des piliers : le grand classique de la compression.' },
      { id: 'i-pilier', nom: 'Pilier du milieu', titre: 'Un pilier raccourci et bombé', zone: { x: 432, y: 226, w: 66, h: 170 }, notions: ['c3-ecrasement'],
        resume: 'Le pilier est plus court qu’avant, bombé, avec une fissure.',
        texte: 'Le pilier du milieu est plus court qu’il ne devrait l’être, bombé comme un petit tonneau, et une fissure part de sa partie haute. Il a perdu de la hauteur sous l’effet de la compression : c’est un écrasement.',
        appui: ['e-ecrasement', 'e-materiau2'], boulon: 'Il fait la taille d’un tonneau. Dommage, c’était un pilier.' },
      { id: 'i-metre', nom: 'Mètre-ruban', titre: 'Les piliers ont perdu 22 cm', zone: { x: 726, y: 130, w: 162, h: 100 }, notions: ['c3-ecrasement'],
        resume: 'Les piliers mesuraient 80 cm ; ils n’en mesurent plus que 58.',
        texte: 'Un mètre-ruban donne la hauteur des piliers : 80 cm avant, 58 cm maintenant. Une dimension a diminué sous l’effet de la compression : c’est exactement un écrasement.',
        appui: 'e-ecrasement', boulon: 'Moins vingt-deux centimètres. On ne les a pas lavés à trop chaud, quand même.' },
      { id: 'i-etiquette', nom: 'Étiquette des piliers', titre: 'L’étiquette : plastique recyclé', zone: { x: 360, y: 404, w: 210, h: 26 }, notions: ['c3-ecrasement'],
        resume: 'L’étiquette dit : piliers en plastique recyclé.',
        texte: 'Une étiquette sous la base indique « PILIERS : PLASTIQUE RECYCLÉ ». Le plastique, c’est léger et pratique, mais pas fait pour porter un plateau de presse chargé : trop faible quand on le pousse.',
        appui: 'e-materiau2', boulon: 'Du plastique recyclé : bon pour la planète, mauvais pour une presse.' },
      { id: 'i-scan', nom: 'Forces sur le pilier', titre: 'Scanner : le pilier pressé des deux côtés', scanner: true, zone: { x: 320, y: 300, r: 28 }, notions: ['c3-compression'],
        resume: 'Le scanner montre deux flèches qui se rapprochent : on pousse le pilier des deux bouts.',
        texte: 'Le scanner montre deux flèches qui se rapprochent : le plateau pousse vers le bas, la base repousse vers le haut. Le pilier est pressé entre les deux pour être écrasé : c’est de la compression.',
        appui: 'e-compression', boulon: 'Les flèches ne mentent jamais.' }
    ],
    diagnostic: {
      question: 'pourquoi les piliers de la presse se sont-ils écrasés ?',
      intro: 'Voilà le tableau. Trois explications sont vraies, les autres sont des fausses pistes. Un des indices est un faux ami.',
      explications: [
        { id: 'e-compression', texte: 'Le plateau chargé pousse sur les piliers pour les écraser : les piliers subissent une compression.', notions: ['c3-compression'] },
        { id: 'e-ecrasement', texte: 'Les piliers ont perdu de la hauteur (80 cm, puis 58 cm) : ils ont subi un écrasement.', notions: ['c3-ecrasement'] },
        { id: 'e-materiau2', texte: 'Les piliers de remplacement sont en plastique : trop faibles pour porter 180 kg, il fallait un matériau plus résistant.', notions: ['c3-compression'] },
        { id: 'e-tension', texte: 'Le plateau tire sur les piliers pour les étirer : c’est de la tension.', notions: ['c3-tension'], pourquoi: 'Le plateau est posé sur les piliers : il pousse vers le bas, il ne tire pas. Et les piliers sont devenus plus courts, pas plus longs : ils ne se sont pas allongés.' },
        { id: 'e-torsion', texte: 'Les piliers ont été tordus sur eux-mêmes : c’est de la torsion.', notions: ['c3-torsion'], pourquoi: 'Les piliers n’ont pas tourné sur eux-mêmes : ils sont raccourcis et bombés. La torsion demande deux forces opposées qui font tourner la pièce.' },
        { id: 'e-cisaillement', texte: 'Les piliers ont été coupés par une lame : c’est du cisaillement.', notions: ['c3-cisaillement'], pourquoi: 'Aucun pilier n’a été coupé en deux : ils sont entiers, juste raccourcis et bombés. Le cisaillement coupe ou déchire, il n’écrase pas.' }
      ],
      conclusion: 'Un plateau qui pousse, des piliers de plastique trop faibles : compression et écrasement. Direction l’atelier !'
    },
    reparations: [
      {
        type: 'relier', titre: 'L’atelier : les exemples du cours', notions: ['c3-tension', 'c3-compression', 'c3-allongement', 'c3-ecrasement'],
        consigne: 'Avant de remonter les piliers, vérifie ce que tu sais du cours. Relie chaque exemple du cours à ce qu’il illustre.',
        reussite: 'Ce qui tire donne une tension et un allongement, ce qui pousse donne une compression et un écrasement. Tu peux maintenant choisir les piliers.',
        paires: [
          { gauche: 'La force exercée par les câbles métalliques qui soutiennent un pont suspendu.', droite: 'Tension (Traction)', pourquoi: 'Les câbles d’un pont suspendu tirent pour soutenir le pont : c’est l’exemple du cours pour la tension (traction).' },
          { gauche: 'Le poids du toit qui appuie verticalement sur les piliers en béton d’une maison.', droite: 'Compression', pourquoi: 'Le toit pousse sur les piliers en béton pour les écraser : c’est l’exemple du cours pour la compression.' },
          { gauche: 'Un câble élastique de bungee qui s’étire au maximum pendant le saut d’un plongeur.', droite: 'Allongement', pourquoi: 'Un câble de bungee qui s’étire voit sa longueur augmenter sous la tension : c’est l’exemple du cours pour l’allongement.' },
          { gauche: 'Une canette en aluminium vide sur laquelle on marche avec le pied.', droite: 'Écrasement', pourquoi: 'Marcher sur une canette diminue une de ses dimensions sous la compression : c’est l’exemple du cours pour l’écrasement.' }
        ]
      },
      {
        type: 'choisir', titre: 'L’atelier : les nouveaux piliers', notions: ['c3-compression', 'c3-ecrasement'],
        consigne: 'Le plateau et 180 kg vont pousser sur les piliers. Choisis le matériau des nouveaux piliers.',
        reussite: 'Des piliers d’acier résistent bien quand on pousse dessus : sous 180 kg, ils ne perdent presque pas de hauteur.',
        options: [
          { id: 'acier', titre: 'Piliers en acier', couleur: iconeMat('acier'), bon: true },
          { id: 'alu', titre: 'Piliers en aluminium', couleur: iconeMat('alu'), pourquoi: 'L’aluminium résisterait un moment, mais sous 180 kg il se raccourcirait pour toujours (déformation permanente) : les piliers s’écraseraient lentement.' },
          { id: 'bois', titre: 'Piliers en bois', couleur: iconeMat('bois'), pourquoi: 'Du bois craquerait sous 180 kg bien avant de tenir : la force exercée serait trop grande pour lui (rupture).' },
          { id: 'plastique', titre: 'Piliers en plastique', couleur: iconeMat('plastique'), pourquoi: 'C’est justement ce qui s’est écrasé sous le plateau : trop faible pour 180 kg.' }
        ]
      }
    ],
    test: {
      type: 'banc', titre: 'Test au banc : le pilier en acier', duree: 5, reussite: 'TEST RÉUSSI : LE PILIER EN ACIER TIENT 180 KG',
      boulonAvant: 'Banc d’essai prêt. Un pilier d’acier, 180 kg qui poussent dessus. Après l’essai, tu pourras tout revoir au ralenti, flèches de forces comprises.',
      boulonReussite: 'Le pilier d’acier ne bouge presque pas. La presse peut reprendre le travail sans se raccourcir.',
      banc: { pieces: { titre: 'Test : pilier en acier sous 180 kg', source: 'poids', charge: { kg: 180, label: '180 kg' }, pieces: [{ type: 'tige', materiau: 'acier', contrainte: 'compression', nom: 'Pilier en acier' }] } }
    },
    fiches: ['c3-compression', 'c3-ecrasement'], pieces: 5
  };

  /* ============================================================
     PANNE 3 : LA POUTRE A PLIÉ ET NE REVIENT PAS, L'ARBRE EST TORDU
     ============================================================ */
  var poutre = {
    id: 'poutre-arbre', titre: 'La poutre a plié et l’arbre est tordu',
    intro: 'Dans l’atelier des poutres, une poutre d’aluminium a plié sous une caisse de 27 kg, et la caisse a été retirée depuis une heure… mais la poutre n’a pas repris sa forme. À côté, un arbre d’aluminium a été tordu avec un levier, et sa raie de peinture rouge s’est vrillée. Tu vas comprendre ce qu’elles ont subi, puis PRÉDIRE ce que feraient trois pièces avant de le vérifier au banc.',
    boulonIntro: 'Une poutre qui reste pliée et un arbre qui reste tordu. Moi, quand je me plie, je me redresse tout seul. Avec elles, ce n’est pas pareil.',
    remarqueDebut: 'Regarde la poutre sans sa charge, la raie rouge de l’arbre, et le levier. Deux scanners : un pour la poutre, un pour l’arbre.',
    minimum: 6,
    scene: {
      fond: 'presse2', sol: 430,
      objets: [
        { id: 'panneau', dessin: 'panneau', x: 360, y: 40, w: 270, h: 56, texte: 'ATELIER DES POUTRES\nCHARGE D’ESSAI : 27 KG', taille: 14 },
        { id: 'poutre', dessin: 'poutre2', x: 40, y: 110, w: 440, h: 320, fleche: 34, txtFleche: '4 cm', etiquette: 'POUTRE EN ALUMINIUM', nom: 'Poutre d’aluminium',
          forces: [{ x: 220, y: 230, dx: 0, dy: 58, nom: 'charge au milieu', couleur: JAUNE }, { x: 36, y: 312, dx: 0, dy: -44, nom: 'appui', couleur: JAUNE }, { x: 404, y: 312, dx: 0, dy: -44, nom: 'appui', couleur: JAUNE }] },
        { id: 'arbre', dessin: 'arbre2', x: 590, y: 230, w: 260, h: 64, tors: 2.4, etiquette: 'ARBRE EN ALUMINIUM', nom: 'Arbre d’aluminium',
          forces: [{ x: 267, y: -34, dx: 58, dy: 0, nom: 'force du levier', couleur: VIOLET }, { x: -12, y: 100, dx: -58, dy: 0, nom: 'force opposée', couleur: VIOLET }] },
        { id: 'etabli', dessin: 'etabli', x: 700, y: 380, w: 110, h: 50 },
        { id: 'carnet', dessin: 'carnet', x: 716, y: 336, w: 76, h: 44, nom: 'Page de carnet' },
        { id: 'ressort', dessin: 'ressort', x: 590, y: 400, w: 80, h: 26, spires: 7, nom: 'Ressort neuf', remarque: 'Un ressort neuf, rangé là en attendant une mission.' }
      ]
    },
    indices: [
      { id: 'i-ressort', nom: 'Ressort neuf', titre: 'Un ressort neuf', zone: { x: 586, y: 396, w: 86, h: 34 }, leurre: true,
        resume: 'Un ressort tout neuf, posé près de l’établi.', texte: 'Un ressort tout neuf, posé près de l’établi. Il n’est relié ni à la poutre ni à l’arbre : il attend une autre mission.',
        pourquoiLeurre: 'Ce ressort n’est relié à rien ici : il ne dit rien sur la poutre ni sur l’arbre. C’est un faux ami.', boulon: 'Un ressort. Il rebondit, lui. Mais ça ne règle pas le problème.' },
      { id: 'i-carnet', nom: 'Page de carnet', titre: 'La fiche d’essai', type: 'carnet', zone: { x: 710, y: 332, w: 90, h: 52 }, notions: ['c3-flexion', 'c3-torsion'],
        resume: 'La poutre portait 27 kg au milieu ; l’arbre, une force au levier.',
        texte: 'Essai du matin : poutre d’aluminium appuyée aux deux bouts, 27 kg posés en son milieu. Arbre d’aluminium fixé au mur, une force sur le levier au bout. La poutre devait redevenir droite, l’arbre aussi… (rayé, à vérifier).',
        appui: ['e-flexion', 'e-torsion'], boulon: 'Un « à vérifier » qui tombe bien. On va vérifier.' },
      { id: 'i-poutre', nom: 'Poutre', titre: 'La poutre reste courbée, sans charge', zone: { x: 90, y: 372, w: 220, h: 56 }, notions: ['c3-flexion', 'c3-deformation-permanente'],
        resume: 'La caisse est partie depuis une heure, mais la poutre reste courbée.',
        texte: 'La caisse de 27 kg a été retirée depuis une heure, et la poutre reste pourtant courbée vers le bas. Sous la charge, elle a fléchi : une courbure sous l’effet d’une force perpendiculaire. Et elle est restée déformée même après l’arrêt de la force.',
        appui: ['e-flexion', 'e-permanente'], boulon: 'Elle a plié et ne se redresse pas. Une poutre qui boude.' },
      { id: 'i-fleche', nom: 'Cote de la flèche', titre: 'Une flèche de 4 cm', zone: { x: 318, y: 376, w: 70, h: 44 }, notions: ['c3-deformation-permanente'],
        resume: 'Le milieu de la poutre est resté 4 cm plus bas qu’à l’origine.',
        texte: 'Une cote indique que le milieu de la poutre est resté 4 cm plus bas que ses appuis. Sans aucune charge dessus ! La déformation est restée après l’arrêt de la force.',
        appui: ['e-permanente', 'e-flexion'], boulon: 'Quatre centimètres sous la ligne. Mesure faite, il n’y a plus de doute.' },
      { id: 'i-arbre', nom: 'Arbre', titre: 'La raie rouge s’est vrillée', zone: { x: 600, y: 232, w: 210, h: 62 }, notions: ['c3-torsion'],
        resume: 'La raie rouge peinte droite sur l’arbre s’enroule maintenant en spirale.',
        texte: 'Sur l’arbre, une raie rouge avait été peinte bien droite. Elle s’enroule maintenant en spirale d’un bout à l’autre : l’arbre a été tordu sur lui-même, et il reste tordu, même sans effort.',
        appui: ['e-torsion', 'e-permanente'], boulon: 'Une raie qui fait des vagues. Cet arbre a trop tordu.' },
      { id: 'i-levier', nom: 'Levier', titre: 'Un levier au bout de l’arbre', zone: { x: 836, y: 186, w: 38, h: 92 }, notions: ['c3-torsion'],
        resume: 'Un levier au bout de l’arbre : sa force tourne l’arbre, le mur le retient.',
        texte: 'Au bout de l’arbre, un levier. Quand on pousse dessus, il fait tourner l’extrémité de l’arbre, alors que l’autre bout est bloqué dans le mur. Ces deux forces opposées font un mouvement de rotation : c’est la torsion.',
        appui: 'e-torsion', boulon: 'Un levier d’un côté, un mur de l’autre. Le milieu n’a pas le choix.' },
      { id: 'i-scan1', nom: 'Forces sur la poutre', titre: 'Scanner : la poutre sous sa charge', scanner: true, zone: { x: 260, y: 338, r: 24 }, notions: ['c3-flexion'],
        resume: 'Le scanner montre la charge qui pousse au milieu et les appuis qui poussent aux bouts.',
        texte: 'Le scanner montre une grande flèche qui pousse le milieu de la poutre vers le bas, et deux flèches aux bouts qui la soutiennent vers le haut. Les forces sont perpendiculaires à la poutre : elles la courbent. C’est de la flexion.',
        appui: 'e-flexion', boulon: 'Les flèches ne mentent jamais.' },
      { id: 'i-scan2', nom: 'Forces sur l’arbre', titre: 'Scanner : l’arbre tordu', scanner: true, zone: { x: 770, y: 262, r: 22 }, notions: ['c3-torsion'],
        resume: 'Le scanner montre deux flèches opposées qui font tourner les deux bouts de l’arbre.',
        texte: 'Le scanner montre une flèche au levier et une flèche opposée à la fixation du mur. Deux forces opposées qui font un mouvement de rotation : c’est ce qui tord l’arbre. C’est de la torsion.',
        appui: 'e-torsion', boulon: 'Les flèches ne mentent jamais.' }
    ],
    diagnostic: {
      question: 'que se passe-t-il pour la poutre et pour l’arbre ?',
      intro: 'Voilà le tableau. Trois explications sont vraies, les autres sont des fausses pistes. Un des indices est un faux ami.',
      explications: [
        { id: 'e-flexion', texte: 'La charge appuie au milieu de la poutre, perpendiculairement : la poutre se courbe, c’est de la flexion.', notions: ['c3-flexion'] },
        { id: 'e-torsion', texte: 'Deux forces opposées font tourner les deux bouts de l’arbre : c’est de la torsion.', notions: ['c3-torsion'] },
        { id: 'e-permanente', texte: 'La poutre reste courbée et l’arbre reste tordu, même sans effort : ce sont des déformations permanentes.', notions: ['c3-deformation-permanente'] },
        { id: 'e-rupture', texte: 'La poutre et l’arbre se sont brisés : c’est une rupture.', notions: ['c3-rupture'], pourquoi: 'La poutre et l’arbre sont entiers. Une rupture serait un matériau brisé, ce qui n’est pas le cas ici : ils sont seulement déformés.' },
        { id: 'e-elastique', texte: 'La poutre va reprendre toute seule sa forme : c’est une déformation élastique.', notions: ['c3-deformation-elastique'], pourquoi: 'Une déformation élastique disparaît quand la force s’arrête. Or la caisse est partie depuis une heure et la poutre est toujours courbée : c’est une déformation permanente.' },
        { id: 'e-cisaillement', texte: 'Deux forces parallèles opposées ont coupé l’arbre : c’est du cisaillement.', notions: ['c3-cisaillement'], pourquoi: 'L’arbre est entier, il n’est pas coupé : il a seulement tourné sur lui-même. Le cisaillement coupe ou déchire, ce n’est pas ce qu’on voit ici.' }
      ],
      conclusion: 'Flexion pour la poutre, torsion pour l’arbre, et les deux ont dépassé ce qu’un matériau peut encaisser : déformations permanentes. Direction l’atelier : on prédit avant de tester !'
    },
    reparations: [
      {
        type: 'trier', titre: 'L’atelier : les trois conséquences', notions: ['c3-deformation-elastique', 'c3-deformation-permanente', 'c3-rupture'],
        consigne: 'Une force peut avoir trois conséquences sur un matériau. Range chaque exemple dans le bon bac : clique sur un exemple puis sur un bac, ou glisse-le.',
        reussite: 'Élastique si la forme revient, permanente si elle reste déformée, rupture si la pièce se brise : tu sais lire les conséquences d’une force.',
        bacs: [
          { id: 'elastique', titre: 'Déformation élastique', notion: 'c3-deformation-elastique', couleur: CYAN },
          { id: 'permanente', titre: 'Déformation permanente', notion: 'c3-deformation-permanente', couleur: ORANGE },
          { id: 'rupture', titre: 'Rupture', notion: 'c3-rupture', couleur: ROUGE }
        ],
        objets: [
          { id: 'o-arc', texte: 'Un arc de tir à l’arc qui fléchit quand on tire la corde et redevient droit après le tir.', bac: 'elastique', pourquoi: 'L’arc fléchit, puis reprend sa forme initiale après le tir : c’est l’exemple du cours pour la déformation élastique.' },
          { id: 'o-stylo', texte: 'Le ressort d’un stylo qu’on appuie, puis qu’on relâche.', bac: 'elastique', pourquoi: 'Le ressort se comprime, puis reprend sa forme dès qu’on relâche : déformation élastique.' },
          { id: 'o-carrosserie', texte: 'La carrosserie d’une voiture qui reste enfoncée après un impact léger contre un poteau.', bac: 'permanente', pourquoi: 'La carrosserie reste déformée après l’arrêt de la force : c’est l’exemple du cours pour la déformation permanente.' },
          { id: 'o-cuillere', texte: 'Une cuillère en métal pliée trop fort, qui reste pliée.', bac: 'permanente', pourquoi: 'La cuillère reste pliée même quand on la lâche : déformation permanente.' },
          { id: 'o-branche', texte: 'Une branche d’arbre sèche qui casse net sous le poids de la neige accumulée.', bac: 'rupture', pourquoi: 'La branche se brise car la force est trop grande : c’est l’exemple du cours pour la rupture.' },
          { id: 'o-verre', texte: 'Un verre qui tombe sur le carrelage et se brise en morceaux.', bac: 'rupture', pourquoi: 'Le verre se brise car la force du choc est trop grande : rupture.' }
        ]
      },
      {
        type: 'relier', titre: 'L’atelier : prédis avant de tester', notions: ['c3-deformation-elastique', 'c3-deformation-permanente', 'c3-flexion', 'c3-torsion'],
        consigne: 'Trois pièces vont subir 27 kg au banc d’essai. Pour chacune, une carte dit à partir de quel poids elle plie visiblement, reste déformée, puis casse. Prédis le résultat de chaque pièce avant de lancer le test.',
        reussite: 'Trois prédictions justes ! Le banc d’essai va maintenant les vérifier, une par une.',
        paires: [
          { gauche: 'Poutre en aluminium, flexion, 27 kg au milieu.', detailG: 'Plie visiblement dès 11 kg · reste pliée dès 22 kg · casse vers 29 kg', droite: 'Déformation permanente', pourquoi: 'Avec 27 kg, on a dépassé 22 kg (la poutre reste pliée) sans atteindre 29 kg (elle ne casse pas) : déformation permanente.' },
          { gauche: 'Poutre en acier, flexion, 27 kg au milieu.', detailG: 'Plie visiblement dès 29 kg · reste pliée dès 49 kg · casse vers 73 kg', droite: 'La pièce tient, aucune déformation visible', pourquoi: 'Avec 27 kg, on n’atteint même pas 29 kg : l’acier ne plie pas de façon visible. La pièce tient.' },
          { gauche: 'Arbre en acier, torsion, 27 kg au levier.', detailG: 'Se tord visiblement dès 24 kg · reste tordu dès 41 kg · casse vers 61 kg', droite: 'Déformation élastique', pourquoi: 'Avec 27 kg, on dépasse 24 kg (l’arbre se tord visiblement) sans atteindre 41 kg (il ne reste pas tordu) : il reprend sa forme, c’est une déformation élastique.' }
        ]
      }
    ],
    test: {
      type: 'banc', titre: 'Test au banc : tes trois prédictions', duree: 5, reussite: 'TEST RÉUSSI : LES TROIS PRÉDICTIONS ÉTAIENT JUSTES',
      boulonAvant: 'Banc d’essai prêt : trois pièces, 27 kg pour chacune. Compare avec ce que tu avais prédit. Après l’essai, REVOIR passe tout au ralenti avec les flèches de forces.',
      boulonReussite: 'Aluminium : déformation permanente. Acier : la poutre tient, l’arbre se tord puis se redresse. Tes prédictions étaient justes !',
      banc: { pieces: { titre: 'Test : trois pièces, 27 kg chacune', source: 'poids', charge: { kg: 27, label: '27 kg' }, attendu: ['permanente'],
        pieces: [{ type: 'poutre', materiau: 'aluminium', contrainte: 'flexion', nom: 'Poutre en aluminium' }, { type: 'poutre', materiau: 'acier', contrainte: 'flexion', nom: 'Poutre en acier' }, { type: 'tige', materiau: 'acier', contrainte: 'torsion', nom: 'Arbre en acier' }] } }
    },
    fiches: ['c3-flexion', 'c3-torsion', 'c3-deformation-elastique', 'c3-deformation-permanente', 'c3-rupture'], pieces: 10
  };

  /* ============================================================
     PANNE 4 : LA CISAILLE COUPE MAL ET LE FREIN NE FREINE PLUS
     ============================================================ */
  var cisaille = {
    id: 'cisaille-frein', titre: 'La cisaille coupe mal et le frein ne freine plus',
    intro: 'Dernier recoin de la presse : la cisaille doit couper de la tôle d’aluminium et le chariot doit s’arrêter quand on freine. Aujourd’hui, la tôle ressort pliée au lieu d’être coupée, et le chariot passe tout droit malgré le frein. Deux pannes pour deux forces : à toi de les repérer.',
    boulonIntro: 'Une cisaille qui plie et un frein qui glisse. Deux pannes, deux forces. On commence par la cisaille ou par le frein ?',
    remarqueDebut: 'Regarde l’écart entre les lames, la tôle, les plaquettes, le disque et le chariot. Deux scanners : un pour la cisaille, un pour le frein.',
    minimum: 6,
    scene: {
      fond: 'presse2', sol: 430,
      objets: [
        { id: 'panneau', dessin: 'panneau', x: 30, y: 30, w: 290, h: 56, texte: 'ATELIER DE DÉCOUPE\nTÔLE EN ALUMINIUM', taille: 15 },
        { id: 'cisaille', dessin: 'cisaille2', x: 30, y: 100, w: 430, h: 330, ecart: 26, txtEcart: 'ÉCART : 2 cm', etiquette: 'CISAILLE N°3', nom: 'Cisaille',
          forces: [{ x: 226, y: 150, dx: 0, dy: 62, nom: 'lame mobile', couleur: ROSE }, { x: 160, y: 326, dx: 0, dy: -46, nom: 'bord de la table', couleur: JAUNE }] },
        { id: 'frein', dessin: 'frein2', x: 520, y: 100, w: 410, h: 330, graisse: true, chariot: true, etiquette: 'FREIN DU CHARIOT', nom: 'Frein et chariot',
          forces: [{ x: 320, y: 195, dx: 0, dy: -34, nom: 'frottement trop faible', couleur: '#ffb02e' }, { x: 300, y: 195, dx: 0, dy: 40, nom: 'rotation du disque', couleur: GRIS }] },
        { id: 'etabli', dessin: 'etabli', x: 458, y: 380, w: 76, h: 50 },
        { id: 'carnet', dessin: 'carnet', x: 468, y: 336, w: 56, h: 38, nom: 'Page de carnet' },
        { id: 'lampe', dessin: 'lampe', x: 760, y: 24, w: 36, h: 40, nom: 'Lampe d’atelier' }
      ]
    },
    indices: [
      { id: 'i-lampe', nom: 'Lampe d’atelier', titre: 'Une lampe d’atelier', zone: { x: 750, y: 20, w: 56, h: 70 }, leurre: true,
        resume: 'Une lampe d’atelier, allumée au-dessus du frein.', texte: 'Une lampe d’atelier éclaire le frein. Elle éclaire très bien, mais elle n’a aucune influence sur la façon dont le frein freine.',
        pourquoiLeurre: 'La lampe éclaire la scène, c’est tout : elle ne change ni la coupe de la cisaille ni le frottement du frein. C’est un faux ami.', boulon: 'Une lampe. Pratique pour voir les problèmes, inutile pour les régler.' },
      { id: 'i-carnet', nom: 'Page de carnet', titre: 'Les consignes de l’atelier', type: 'carnet', zone: { x: 462, y: 332, w: 70, h: 46 }, notions: ['c3-cisaillement', 'c3-frottement'],
        resume: 'Les lames doivent passer tout près l’une de l’autre, et les plaquettes mordre un disque sec.',
        texte: 'Cisaille : les deux lames doivent passer tout près l’une de l’autre, sans écart, pour que la tôle soit coupée net. Frein : les plaquettes doivent serrer un disque propre et sec. Jamais de graisse sur un frein !',
        appui: ['e-ecart', 'e-graisse'], boulon: 'Deux consignes, deux oublis. On dirait qu’ils ont lu au hasard.' },
      { id: 'i-lames', nom: 'Lames', titre: 'Deux lames décalées de 2 cm', zone: { x: 196, y: 262, w: 120, h: 90 }, notions: ['c3-cisaillement'],
        resume: 'Les deux lames sont décalées de 2 cm l’une par rapport à l’autre.',
        texte: 'La lame du haut descend à côté de la lame fixe, mais pas contre elle : une cote rouge indique un écart de 2 cm. Pour couper, il faut deux forces parallèles opposées, très proches l’une de l’autre.',
        appui: 'e-ecart', boulon: 'Deux centimètres. Sur une cisaille, c’est une falaise.' },
      { id: 'i-tole', nom: 'Tôle', titre: 'La tôle est pliée, pas coupée', zone: { x: 56, y: 336, w: 150, h: 46 }, notions: ['c3-flexion'],
        resume: 'La tôle d’aluminium est pliée vers le bas, intacte.',
        texte: 'La tôle d’aluminium est pliée vers le bas au niveau des lames, mais elle est entière. Une courbure sous l’effet d’une force perpendiculaire : c’est de la flexion, pas du cisaillement.',
        appui: ['e-plie', 'e-ecart'], boulon: 'Une tôle pliée. Très bien pour un origami, moins pour une découpe.' },
      { id: 'i-plaquettes', nom: 'Plaquettes et disque', titre: 'Plaquettes et disque couverts de graisse', zone: { x: 770, y: 215, w: 114, h: 100 }, notions: ['c3-frottement'],
        resume: 'Les plaquettes et le disque luisent : ils sont couverts de graisse jaune.',
        texte: 'Les plaquettes de frein brillent, couvertes d’une graisse jaune qui coule, et le disque est taché au même endroit. Une surface graissée glisse : le frottement, la force qui s’oppose au mouvement entre deux surfaces en contact, devient presque nul.',
        appui: 'e-graisse', boulon: 'Des plaquettes glissantes. C’est un peu le contraire d’un frein.' },
      { id: 'i-chariot', nom: 'Chariot', titre: 'Le chariot continue de rouler', zone: { x: 808, y: 376, w: 114, h: 54 }, notions: ['c3-frottement'],
        resume: 'Même freiné, le chariot continue d’avancer.',
        texte: 'Le chariot est freiné depuis cinq secondes, et il continue d’avancer, avec ses traits de vitesse derrière lui. Rien ne s’oppose assez à son mouvement.',
        appui: 'e-graisse', boulon: 'Un chariot qui ne s’arrête pas. Il faudrait en parler aux plaquettes.' },
      { id: 'i-scan1', nom: 'Forces sur la cisaille', titre: 'Scanner : les deux forces de la cisaille', scanner: true, zone: { x: 150, y: 300, r: 22 }, notions: ['c3-cisaillement'],
        resume: 'Le scanner montre deux forces parallèles et opposées, mais trop éloignées l’une de l’autre.',
        texte: 'Le scanner montre deux flèches parallèles qui vont en sens opposés : la lame vers le bas, le bord de la table vers le haut. C’est ce qu’il faut pour cisailler, mais elles sont trop éloignées : la tôle plie au lieu de se couper.',
        appui: 'e-ecart', boulon: 'Les flèches ne mentent jamais.' },
      { id: 'i-scan2', nom: 'Forces sur le frein', titre: 'Scanner : un frottement tout mou', scanner: true, zone: { x: 700, y: 180, r: 24 }, notions: ['c3-frottement'],
        resume: 'Le scanner montre une toute petite flèche de frottement sur le disque.',
        texte: 'Le scanner montre une toute petite flèche de frottement contre la rotation du disque : bien trop faible pour arrêter le chariot. Il faudrait un frottement beaucoup plus grand entre les surfaces.',
        appui: 'e-graisse', boulon: 'Les flèches ne mentent jamais.' }
    ],
    diagnostic: {
      question: 'pourquoi la cisaille plie-t-elle la tôle et le frein ne freine-t-il pas ?',
      intro: 'Voilà le tableau. Trois explications sont vraies, les autres sont des fausses pistes. Un des indices est un faux ami.',
      explications: [
        { id: 'e-ecart', texte: 'Les lames sont trop écartées : pour couper, il faut deux forces parallèles opposées très proches, c’est le cisaillement.', notions: ['c3-cisaillement'] },
        { id: 'e-plie', texte: 'Faute de cisaillement, la tôle plie : c’est de la flexion.', notions: ['c3-flexion'] },
        { id: 'e-graisse', texte: 'Les plaquettes sont graissées : le frottement entre elles et le disque est trop faible pour arrêter le chariot.', notions: ['c3-frottement'] },
        { id: 'e-torsion', texte: 'La tôle est tordue par la cisaille : c’est de la torsion.', notions: ['c3-torsion'], pourquoi: 'La tôle n’a pas tourné sur elle-même : elle est pliée vers le bas. La torsion demande deux forces opposées qui font tourner la pièce.' },
        { id: 'e-rupture', texte: 'Le disque du frein s’est brisé : c’est une rupture.', notions: ['c3-rupture'], pourquoi: 'Le disque est entier : on le voit tourner. Le problème est ailleurs : la graisse sur les plaquettes et sur le disque.' },
        { id: 'e-ecrasement', texte: 'Les plaquettes sont écrasées par le disque : c’est de l’écrasement.', notions: ['c3-ecrasement'], pourquoi: 'Les plaquettes ont gardé leur épaisseur : elles ne sont pas écrasées, elles sont simplement couvertes de graisse.' }
      ],
      conclusion: 'Des lames trop écartées (pas de cisaillement, donc de la flexion) et des plaquettes graissées (frottement trop faible). Direction l’atelier !'
    },
    reparations: [
      {
        type: 'relier', titre: 'L’atelier : les exemples du cours', notions: ['c3-frottement', 'c3-cisaillement', 'c3-flexion', 'c3-torsion'],
        consigne: 'Avant de réparer, vérifie que tu reconnais ces quatre effets de forces. Relie chaque exemple du cours à ce qu’il illustre.',
        reussite: 'Frottement, cisaillement, flexion, torsion : tu les reconnais tous. On peut réparer.',
        paires: [
          { gauche: 'L’action des plaquettes de frein qui serrent le disque métallique pour stopper une voiture.', droite: 'Frottement', pourquoi: 'Les plaquettes qui serrent le disque s’opposent à son mouvement : c’est l’exemple du cours pour le frottement.' },
          { gauche: 'L’action des lames d’une guillotine industrielle qui coupent une plaque de métal.', droite: 'Cisaillement', pourquoi: 'Les lames d’une guillotine industrielle coupent grâce à deux forces parallèles opposées : c’est l’exemple du cours pour le cisaillement.' },
          { gauche: 'Un plongeon en piscine qui plie sous le poids d’un athlète prêt à sauter.', droite: 'Flexion', pourquoi: 'Le plongeoir se courbe sous une force perpendiculaire : c’est l’exemple du cours pour la flexion.' },
          { gauche: 'Le geste d’essorer manuellement une serviette mouillée en tournant les mains en sens inverse.', droite: 'Torsion', pourquoi: 'Les deux mains tournent en sens inverse : deux forces opposées qui font un mouvement de rotation, c’est l’exemple du cours pour la torsion.' }
        ]
      },
      {
        type: 'choisir', nombre: 2, titre: 'L’atelier : réparer la cisaille et le frein', notions: ['c3-cisaillement', 'c3-frottement'],
        consigne: 'Choisis DEUX cartes : une pour que la cisaille coupe vraiment, une pour que le frein freine vraiment.',
        reussite: 'Des lames serrées côte à côte coupent par cisaillement, et des plaquettes rugueuses sur un disque sec donnent un bon frottement. La presse est presque sauvée.',
        options: [
          { id: 'lames-serrees', titre: 'Lames serrées l’une contre l’autre', bon: true },
          { id: 'lames-ecartees', titre: 'Lames écartées de 5 cm', pourquoi: 'Plus l’écart est grand, moins les deux forces sont alignées : la tôle plie au lieu d’être coupée. Pour cisailler, il faut des forces parallèles opposées très proches.' },
          { id: 'plaquettes-rugueuses', titre: 'Plaquettes rugueuses, disque sec', bon: true },
          { id: 'plaquettes-graissees', titre: 'Plaquettes enduites de graisse', pourquoi: 'La graisse fait glisser les surfaces l’une sur l’autre : le frottement devient presque nul, et le chariot ne s’arrête plus.' },
          { id: 'disque-huile', titre: 'Disque poli et huilé', pourquoi: 'Un disque poli et huilé est très glissant : le frottement avec les plaquettes serait très faible, et le frein ne retiendrait rien.' }
        ]
      }
    ],
    test: {
      type: 'banc', titre: 'Test au banc : la tôle est coupée', duree: 5, reussite: 'TEST RÉUSSI : LA TÔLE EST COUPÉE NET',
      boulonAvant: 'Banc d’essai prêt. Cette fois, on veut que la tôle casse : c’est le but d’une cisaille. Après l’essai, REVOIR passe l’essai au ralenti avec les flèches de forces.',
      boulonReussite: 'Les deux forces parallèles et opposées passent tout près l’une de l’autre : la tôle est coupée net. C’est le cisaillement.',
      banc: { pieces: { titre: 'Test : cisaillement d’une tôle d’aluminium', source: 'moteur', charge: { kg: 130, label: '130 kg' }, attendu: ['rupture'],
        pieces: [{ type: 'boulon', materiau: 'aluminium', contrainte: 'cisaillement', nom: 'Tôle d’aluminium' }] } }
    },
    fiches: ['c3-cisaillement', 'c3-frottement'], pieces: 5
  };

  /* ============================================================
     TEST DE FIN D'ÉTAGE : la presse refait un cycle complet
     ============================================================ */
  var XS = LM.enquete.etage2Final.xs;
  var testFinal = Object.assign({}, LM.enquete.etage2Final, {
    titre: 'La presse refait un cycle complet',
    intro: 'La presse est presque réparée. Dernier test : une bille part du début du rail et traverse six stations, une pour chaque force ou effet du chapitre. À chaque station, il faut nommer ce qui se passe : bonne réponse, et la station se remet en marche. Mauvaise réponse, la bille attend.',
    boulonIntro: 'Six stations, six noms à retrouver. Tension, compression, flexion, torsion, cisaillement, frottement. Tu as le droit de te tromper, mais ça me fait de la peine.',
    boulonFin: 'Tout repart : le câble tire, le plateau presse, la poutre plie, l’arbre tourne, la cisaille coupe, le frein freine. La presse est réparée !',
    bonus: 40,
    stations: [
      { x: XS[0], nom: 'Câble du palan', question: 'La charge suspendue au câble du palan tire sur lui pour l’étirer. Quelle force s’exerce sur le câble ?', choix: ['La tension (traction)', 'La compression', 'Le frottement'], bonne: 0, notion: 'c3-tension',
        explication: 'La compression pousse pour écraser, et le frottement s’oppose au glissement. Ici la charge tire pour étirer : c’est une tension.', reussite: 'Tension ! Le câble se tend et le palan se remet à lever.' },
      { x: XS[1], nom: 'Piliers', question: 'Le plateau de la presse appuie de tout son poids sur les piliers pour les écraser. Quelle force s’exerce sur eux ?', choix: ['La compression', 'La tension (traction)', 'Le frottement'], bonne: 0, notion: 'c3-compression',
        explication: 'La tension tire pour étirer, le frottement s’oppose au glissement. Un plateau qui pousse pour écraser, c’est de la compression.', reussite: 'Compression ! Le plateau repart et les piliers en acier tiennent bon.' },
      { x: XS[2], nom: 'Poutre', question: 'Une charge appuie perpendiculairement au milieu de la poutre, qui se courbe. Quel est cet effet ?', choix: ['La flexion', 'La torsion', 'Le cisaillement'], bonne: 0, notion: 'c3-flexion',
        explication: 'La torsion fait tourner la pièce et le cisaillement la coupe. Une courbure sous une force perpendiculaire, c’est de la flexion.', reussite: 'Flexion ! La poutre plie un peu, puis se redresse.' },
      { x: XS[3], nom: 'Arbre', question: 'Deux forces opposées font tourner les deux bouts de l’arbre en sens inverse, comme quand on essore une serviette. Quel est cet effet ?', choix: ['La torsion', 'La flexion', 'L’écrasement'], bonne: 0, notion: 'c3-torsion',
        explication: 'La flexion courbe la pièce et l’écrasement la raccourcit. Deux forces opposées qui font tourner la pièce, c’est de la torsion.', reussite: 'Torsion ! L’arbre se remet à tourner.' },
      { x: XS[4], nom: 'Cisaille', question: 'Les lames de la cisaille, côte à côte et en sens opposés, coupent la tôle. Quel est cet effet ?', choix: ['Le cisaillement', 'L’allongement', 'La flexion'], bonne: 0, notion: 'c3-cisaillement',
        explication: 'L’allongement étire la pièce et la flexion la courbe. Deux forces parallèles opposées qui coupent, c’est du cisaillement.', reussite: 'Cisaillement ! La lame descend et coupe net.' },
      { x: XS[5], nom: 'Frein', question: 'Les plaquettes serrent le disque et s’opposent à son mouvement. Quelle force agit entre ces deux surfaces en contact ?', choix: ['Le frottement', 'La tension (traction)', 'La compression'], bonne: 0, notion: 'c3-frottement',
        explication: 'La tension tire et la compression pousse pour écraser. La force qui s’oppose au mouvement entre deux surfaces en contact, c’est le frottement.', reussite: 'Frottement ! Le disque ralentit : le frein freine enfin.' }
    ]
  });

  LM.etages.definir({
    id: 'etage2', numero: 2, nom: 'La presse', couleur: '#ff8a3d', chapitres: [3],
    pannes: [palan, piliers, poutre, cisaille],
    testFinal: testFinal
  });
})();
