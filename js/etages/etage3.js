/* etage3.js : ÉTAGE 3 « Le bras articulé » (chapitres 4 et 9 du cours : mouvements, liaisons, guidage, machines simples). C4.
   4 pannes : (1) le bras se déplace de travers (translation, rotation, hélicoïdal et guidage), (2) la pince qui ne s'ouvre plus
   (liaisons fixe / mobile / permanente / non permanente), (3) le bras qui ne soulève pas la caisse (point d'appui, force motrice,
   force résistante, les trois types de leviers), (4) monter une charge au 3e étage (machines simples : poulie, plan incliné, coin, vis, roue, cabestan),
   puis le test de fin d'étage (le bras fait une séquence complète). Les définitions viennent de LM.savoir (mot pour mot).
   Dessins : etage3-dessins.js. Format : js/enquete/FORMAT-PANNE.md */
window.LM = window.LM || {};
(function () {
  var E = LM.enquete, TS = E.tests3;
  function def(id) { try { return E.u.notion(id).definition || ''; } catch (e) { return ''; } }

  /* ============================================================
     PANNE 1 : LE BRAS SE DÉPLACE DE TRAVERS
     ============================================================ */
  var travers = {
    id: 'bras-de-travers', titre: 'Le bras se déplace de travers',
    intro: 'Le bras articulé devait déposer une caisse dans le bac, à droite. À la place, son chariot dérive vers le mur, sa tourelle brinquebale et sa colonne ne monte plus que par à-coups. On dirait que plus rien ne le guide. À toi de trouver ce qui manque, à chaque mouvement.',
    boulonIntro: 'Un bras qui va de travers. Moi aussi, quand mes roulettes sortent du rail, je finis dans le mur. Regarde bien les trois endroits où il bouge.',
    remarqueDebut: 'Le bras fait trois mouvements différents : au sol, à la base et sur la colonne. Cherche ce qui devrait le guider à chaque endroit.',
    minimum: 5,
    scene: {
      fond: 'hangar3', sol: 440,
      objets: [
        { id: 'panneau', dessin: 'panneau', x: 640, y: 70, w: 300, h: 56, texte: 'PORTIQUE DU BRAS\nTROIS MOUVEMENTS, TROIS GUIDAGES', taille: 14 },
        { id: 'portique', dessin: 'portique3', x: 40, y: 130, w: 600, h: 310, pos: 0.45, derive: 0.85, rot: 0, hauteur: 0.5, guides: {}, nom: 'Bras articulé', hit: 310,
          forces: [{ x: 278, y: 284, dx: 95, dy: 0, nom: 'poussée de côté : rien ne la retient', couleur: '#ff4d5e' }, { x: 278, y: 226, dx: -80, dy: 0, nom: 'la tourelle bascule : plus d’axe', couleur: '#ffd23d' }] },
        { id: 'maquette', dessin: 'meca3', type: 'engrenages', options: { z1: 12, z2: 20 }, x: 690, y: 160, w: 200, h: 150, nom: 'Maquette d’engrenages', remarque: 'Une maquette d’engrenages que l’ingénieure montrait aux visiteurs. Elle n’a rien à voir avec ce bras.' },
        { id: 'etabli', dessin: 'etabli', x: 700, y: 380, w: 230, h: 60 },
        { id: 'carnet', dessin: 'carnet', x: 722, y: 334, w: 86, h: 46, nom: 'Page de carnet' },
        { id: 'canard', dessin: 'canard3', x: 850, y: 342, w: 50, h: 40, nom: 'Canard en caoutchouc' }
      ]
    },
    indices: [
      { id: 'i-canard', nom: 'Canard en caoutchouc', titre: 'Un canard en caoutchouc', zone: { x: 846, y: 338, w: 58, h: 48 }, leurre: true,
        resume: 'Un canard jaune posé sur l’établi.', texte: 'Un canard en caoutchouc jaune, posé sur l’établi. Il regarde le bras avec un air de grand expert. Il ne dit rien du tout.',
        pourquoiLeurre: 'Un canard n’a aucun rapport avec les mouvements ni avec les guidages : c’est un faux ami.', boulon: 'Un canard. Il sait des choses, mais il ne parle pas.' },
      { id: 'i-carnet', nom: 'Page de carnet', titre: 'Trois mouvements, trois guidages', type: 'carnet', zone: { x: 718, y: 330, w: 94, h: 54 }, notions: ['c4-translation', 'c4-rotation', 'c4-helicoidal', 'c4-guidage'],
        resume: 'Chaque mouvement du bras a son propre guidage.',
        texte: 'Le bras fait trois mouvements : le chariot AVANCE en ligne droite sur son rail, la tourelle TOURNE autour d’un point, et la colonne MONTE EN TOURNANT. Chacun a besoin de son guidage : sans lui, la pièce mobile part dans toutes les directions.',
        appui: ['e-trans', 'e-rot', 'e-helic'], boulon: 'Une page du carnet de l’ingénieure. Elle savait exactement ce qui allait se passer.' },
      { id: 'i-rail', nom: 'Rail du chariot', titre: 'Un rail tout plat', zone: { x: 470, y: 412, w: 168, h: 30 }, notions: ['c4-translation'],
        resume: 'Le rail est une plaque lisse : rien ne retient le chariot.',
        texte: 'Le rail du chariot est une simple plaque lisse. Rien n’y retient le chariot : il peut aller droit… ou glisser de côté.',
        appui: 'e-trans', boulon: 'Un rail tout plat. C’est un toboggan, pas un rail.' },
      { id: 'i-chariot', nom: 'Chariot du bras', titre: 'Le chariot dérive', zone: { x: 318, y: 399, r: 40 }, notions: ['c4-translation'],
        resume: 'Le chariot s’écarte de la ligne droite (pointillés verts).',
        texte: 'Les pointillés verts montrent le trajet voulu : une ligne droite. Le chariot, lui, s’en écarte et se penche de plus en plus. Un déplacement en ligne droite, c’est une translation : il faut la guider pour qu’elle reste droite.',
        appui: 'e-trans', boulon: 'Le chariot trace sa propre route. Personne ne lui a demandé.' },
      { id: 'i-tourelle', nom: 'Tourelle', titre: 'La tourelle brinquebale', zone: { x: 318, y: 368, r: 32 }, notions: ['c4-rotation'],
        resume: 'La tourelle brinquebale : rien ne la tient en son centre.',
        texte: 'Le plateau tourne en brinquebalant : il y avait quelque chose en son centre pour le tenir, et ce quelque chose a disparu. Il tourne autour d’un point.',
        appui: 'e-rot', boulon: 'Un plateau qui tourne comme une assiette sur un doigt.' },
      { id: 'i-colonne', nom: 'Colonne du bras', titre: 'Une colonne qui avance par à-coups', zone: { x: 318, y: 275, w: 36, h: 82 }, notions: ['c4-helicoidal'],
        resume: 'La tête monte en tournant, mais par à-coups.',
        texte: 'La tête du bras monte en tournant le long de la colonne, mais par à-coups, comme si la colonne était usée. Une rotation et une translation le long du même axe : un mouvement qui a besoin d’être bien guidé.',
        appui: 'e-helic', boulon: 'Une colonne qui s’use. Le mouvement devient capricieux.' },
      { id: 'i-scan', nom: 'Forces sur le chariot', titre: 'Scanner : poussée de côté', scanner: true, zone: { x: 318, y: 392, r: 70 }, notions: ['c4-guidage'],
        resume: 'Rien ne retient le chariot ni la tourelle quand ils partent de côté.',
        texte: 'Le scanner montre une poussée sur le côté du chariot, et la tourelle qui bascule. Rien ne retient ces pièces sur leur trajectoire.',
        appui: ['e-trans', 'e-rot'], boulon: 'Les flèches parlent. Elles disent : aidez-nous.' }
    ],
    diagnostic: {
      question: 'pourquoi le bras se déplace-t-il de travers ?',
      intro: 'Voilà le tableau. Trois explications sont vraies, une par mouvement. Les autres sont des fausses pistes. Attention au faux ami.',
      explications: [
        { id: 'e-trans', texte: 'Le chariot devrait avancer en ligne droite : c’est une translation. Mais rien ne la guide sur son rail.', notions: ['c4-translation', 'c4-guidage'] },
        { id: 'e-rot', texte: 'La tourelle devrait tourner autour d’un axe fixe : c’est une rotation. Mais quelque chose a disparu en son centre : rien ne la guide.', notions: ['c4-rotation', 'c4-guidage'] },
        { id: 'e-helic', texte: 'La colonne devrait faire monter la tête en tournant : c’est un mouvement hélicoïdal. Mais la colonne est usée : rien ne le guide.', notions: ['c4-helicoidal', 'c4-guidage'] },
        { id: 'e-f1', texte: 'La translation est un déplacement circulaire autour d’un axe fixe : le chariot tourne trop.', notions: ['c4-translation'], pourquoi: 'C’est l’inverse : la translation est un déplacement en ligne droite. Le déplacement circulaire autour d’un axe fixe, c’est la rotation.' },
        { id: 'e-f2', texte: 'Le moteur du bras est trop faible pour pousser le chariot.', notions: ['c4-guidage'], pourquoi: 'Le chariot avance sans problème : c’est sa trajectoire qui est mauvaise. Ce n’est pas une question de puissance, mais de guidage.' },
        { id: 'e-f3', texte: 'La colonne devrait être guidée par des rainures, comme une fenêtre coulissante.', notions: ['c4-helicoidal'], pourquoi: 'Les rainures guident une translation. La colonne, elle, monte en tournant : un mouvement hélicoïdal, guidé par des filets.' }
      ],
      conclusion: 'Trois mouvements : une translation, une rotation, un hélicoïdal. Et trois guidages qui manquent. À l’atelier : on commence par bien reconnaître chaque mouvement, puis on cherche ce qui doit le guider.'
    },
    reparations: [
      {
        type: 'trier', titre: 'L’atelier : reconnaître le mouvement', notions: ['c4-translation', 'c4-rotation', 'c4-helicoidal'],
        consigne: 'Range chaque objet selon son mouvement : clique sur un objet puis sur un bac, ou glisse-le.',
        reussite: 'Ligne droite, cercle autour d’un axe, ou les deux ensemble : chaque mouvement est reconnu.',
        bacs: [
          { id: 'trans', titre: 'Translation', couleur: '#35e0ff' },
          { id: 'rot', titre: 'Rotation', couleur: '#ff8a3d' },
          { id: 'helic', titre: 'Hélicoïdal', couleur: '#3dff9a' }
        ],
        objets: [
          { id: 'o-asc', texte: 'Cabine d’ascenseur qui monte et descend dans sa cage', bac: 'trans', pourquoi: 'La cabine se déplace en ligne droite le long de sa cage : c’est une translation.' },
          { id: 'o-tiroir', texte: 'Tiroir de commode qu’on ouvre', bac: 'trans', pourquoi: 'Le tiroir se déplace en ligne droite : c’est une translation.' },
          { id: 'o-aig', texte: 'Aiguilles d’une horloge murale', bac: 'rot', pourquoi: 'Les aiguilles se déplacent en cercle autour d’un axe fixe : c’est une rotation.' },
          { id: 'o-eol', texte: 'Pales d’une éolienne en fonctionnement', bac: 'rot', pourquoi: 'Les pales tournent autour d’un axe fixe : c’est une rotation.' },
          { id: 'o-bouchon', texte: 'Bouchon d’une bouteille d’eau qu’on tourne pour l’ouvrir', bac: 'helic', pourquoi: 'Le bouchon tourne ET monte en même temps le long du même axe : c’est un mouvement hélicoïdal.' },
          { id: 'o-tire', texte: 'Tire-bouchon qui s’enfonce dans le liège', bac: 'helic', pourquoi: 'Le tire-bouchon tourne et s’enfonce le long du même axe : c’est un mouvement hélicoïdal.' }
        ]
      },
      {
        type: 'relier', titre: 'L’atelier : retrouver chaque guidage', notions: ['c4-guidage'],
        consigne: 'Relie chaque mouvement du bras au guidage qui lui convient.',
        reussite: 'Rainures pour la translation, axe pour la rotation, filets pour l’hélicoïdal : le bras est guidé aux trois endroits.',
        paires: [
          { gauche: 'Le chariot, qui avance en ligne droite (translation)', droite: 'Deux rainures latérales (glissière)', pourquoi: 'Comme la fenêtre coulissante du cours, une translation se guide par des rainures latérales.', detailG: 'sur le rail' },
          { gauche: 'La tourelle, qui tourne autour d’un point (rotation)', droite: 'Un axe central', pourquoi: 'Comme l’axe de la roue d’une brouette, une rotation se guide par un axe central.', detailG: 'sur le chariot' },
          { gauche: 'La colonne, qui fait monter la tête en tournant (hélicoïdal)', droite: 'Des filets', pourquoi: 'Comme les filets du goulot d’une bouteille, un mouvement hélicoïdal se guide par des filets.', detailG: 'sous le bras' }
        ]
      }
    ],
    test: { type: 'perso', scene: TS.guidage, duree: 9, titre: 'Test du hangar : le bras guidé de bout en bout', reussite: 'TEST RÉUSSI : LE BRAS SE DÉPLACE DROIT',
      boulonAvant: 'Rainures, axe et filets sont remis. On lance le bras pour une séquence complète.', boulonPendant: 'Le chariot avance, la tourelle tourne, la colonne monte…',
      boulonReussite: 'Ligne droite, rotation propre, montée régulière. Même le canard est impressionné.' },
    fiches: ['c4-translation', 'c4-rotation', 'c4-helicoidal', 'c4-guidage']
  };

  /* ============================================================
     PANNE 2 : LA PINCE NE S'OUVRE PLUS (liaisons)
     ============================================================ */
  var pince = {
    id: 'pince-soudee', titre: 'La pince ne s’ouvre plus',
    intro: 'La pince du bras refuse de s’ouvrir : elle reste serrée comme une huître. Et quand le technicien a voulu la changer, il n’a pas pu la démonter. Quelqu’un a soudé ce qu’il fallait articuler. À toi de comprendre quelles liaisons il fallait.',
    boulonIntro: 'Une pince qui ne s’ouvre plus. Moi, je ne me soude pas : je me boulonne. Regarde les liaisons.',
    remarqueDebut: 'Regarde ce qui relie les mors entre eux, et ce qui relie la pince au poignet. Qu’est-ce qui peut bouger, et qu’est-ce qui peut se démonter ?',
    minimum: 5,
    scene: {
      fond: 'hangar3', sol: 440,
      objets: [
        { id: 'panneau', dessin: 'panneau', x: 660, y: 70, w: 250, h: 56, texte: 'POSTE 3\nPINCE DU BRAS N° 2', taille: 15 },
        { id: 'pince', dessin: 'pince3', x: 50, y: 150, w: 580, h: 230, ouv: 0, pivot: 'soude', fixation: 'soudure', sticker: 'MOBILE', nom: 'Pince du bras',
          forces: [{ x: 313, y: 115, dx: 0, dy: -60, nom: 'poussée sur le mors du haut', couleur: '#ff4d5e' }, { x: 313, y: 115, dx: 0, dy: 60, nom: 'poussée sur le mors du bas', couleur: '#ffd23d' }] },
        { id: 'devis', dessin: 'chrono3', x: 690, y: 150, w: 230, h: 100, lignes: ['DEVIS DE RÉPARATION', 'Scier la soudure : 450 $', 'Pince neuve : 120 $', 'Total : aïe'], nom: 'Devis' },
        { id: 'caisse', dessin: 'caisse', x: 630, y: 384, w: 56, h: 56, etiquette: '5 kg', nom: 'Caisse-échantillon', remarque: 'La caisse-échantillon de 5 kg, que la pince n’arrive plus à saisir. Elle commence à prendre ça personnellement.' },
        { id: 'etabli', dessin: 'etabli', x: 700, y: 380, w: 230, h: 60 },
        { id: 'carnet', dessin: 'carnet', x: 722, y: 334, w: 86, h: 46, nom: 'Page de carnet' },
        { id: 'outils', dessin: 'boiteOutils3', x: 842, y: 328, w: 78, h: 50, nom: 'Boîte à outils', remarque: 'La boîte à outils, pleine de clés et de boulons. Personne n’y a touché : on a préféré souder.' }
      ]
    },
    indices: [
      { id: 'i-carnet', nom: 'Page de carnet', titre: 'Ce que la pince devait faire', type: 'carnet', zone: { x: 718, y: 330, w: 94, h: 54 }, notions: [],
        resume: 'Les mors devaient bouger ; la pince devait se démonter.',
        texte: 'La pince doit pouvoir S’OUVRIR et se FERMER : les deux mors doivent bouger l’un par rapport à l’autre. Et comme on change d’outil chaque semaine, elle doit aussi pouvoir se DÉMONTER facilement, sans rien briser.',
        appui: 'e-besoin', boulon: 'Encore une page du carnet. L’ingénieure savait tout. Dommage qu’on ne l’ait pas lue.' },
      { id: 'i-pivot', nom: 'Pivot des mors', titre: 'Le pivot est soudé', zone: { x: 363, y: 265, r: 34 }, notions: ['c4-fixe'],
        resume: 'Une masse de soudure bloque les deux mors ensemble.',
        texte: 'Au pivot, une masse de soudure orange colle les deux mors l’un à l’autre. Plus rien ne bouge entre eux : aucun mouvement possible entre les pièces liées.',
        appui: 'e-fixe', boulon: 'Soudés. Pour une pince, c’est comme souder les deux lames de ciseaux.' },
      { id: 'i-mors', nom: 'Mors de la pince', titre: 'Les mors restent collés', zone: { x: 400, y: 218, w: 160, h: 94 }, notions: ['c4-fixe'],
        resume: 'Les deux mors ne s’écartent plus du tout.',
        texte: 'Les deux mors sont collés l’un à l’autre : ils ne s’écartent pas d’un millimètre. Quand on pousse sur un mors, l’autre suit exactement : les pièces ne bougent pas l’une par rapport à l’autre.',
        appui: 'e-fixe' },
      { id: 'i-soudure', nom: 'Fixation au poignet', titre: 'La pince est soudée au poignet', zone: { x: 168, y: 214, w: 34, h: 104 }, notions: ['c4-permanente'],
        resume: 'Un cordon de soudure relie la pince au poignet.',
        texte: 'Un cordon de soudure relie la bride de la pince au poignet du bras. Pour la retirer, il faudrait scier : on ne peut pas séparer les pièces sans endommager l’objet ou la liaison.',
        appui: 'e-perm', boulon: 'Un cordon de soudure. On ne la dévisse pas, celle-là, on la scie.' },
      { id: 'i-devis', nom: 'Devis', titre: 'Un devis pour scier la soudure', zone: { x: 686, y: 146, w: 238, h: 108 }, notions: ['c4-permanente'],
        resume: 'Pour changer la pince, il faut scier la soudure : 450 $.',
        texte: 'Le devis prévoit 450 $ pour scier la soudure, contre 120 $ pour une pince neuve. Pour changer la pince, il faut abîmer la liaison : voilà ce que veut dire « permanente ».',
        appui: 'e-perm' },
      { id: 'i-sticker', nom: 'Étiquette « MOBILE »', titre: 'Une étiquette « MOBILE »', zone: { x: 440, y: 226, w: 70, h: 30 }, leurre: true,
        resume: 'Quelqu’un a collé « MOBILE » sur le mors.', texte: 'Une étiquette « MOBILE » est collée sur le mors. Mais ce n’est qu’un mot sur un autocollant : ça ne rend pas les pièces mobiles.',
        pourquoiLeurre: 'Une étiquette ne change rien à ce que les pièces peuvent faire. Ce qui compte, c’est de voir si elles bougent : c’est un faux ami.', boulon: 'Un autocollant « MOBILE ». Les mots ne bougent pas les pièces.' },
      { id: 'i-scan', nom: 'Forces sur la pince', titre: 'Scanner : les mors ne bougent pas', scanner: true, zone: { x: 470, y: 265, r: 70 }, notions: ['c4-fixe'],
        resume: 'Les deux mors reçoivent des forces, mais aucun ne bouge.',
        texte: 'Le scanner montre des poussées sur les deux mors : ils devraient s’écarter. Rien ne bouge. Aucun mouvement possible entre les pièces liées : la liaison est fixe.',
        appui: 'e-fixe', boulon: 'Les flèches poussent, les mors s’en fichent. Comme un mur.' }
    ],
    diagnostic: {
      question: 'pourquoi la pince ne s’ouvre-t-elle plus et ne peut-elle pas être changée ?',
      intro: 'Voilà le tableau. Deux explications décrivent ce qui est cassé, une troisième ce qu’il aurait fallu. Les autres sont des fausses pistes.',
      explications: [
        { id: 'e-fixe', texte: 'Les mors sont soudés ensemble au pivot : la liaison est fixe, aucun mouvement n’est possible entre eux.', notions: ['c4-fixe'] },
        { id: 'e-perm', texte: 'La pince est soudée au poignet : la liaison est permanente, on ne peut pas séparer les pièces sans les endommager.', notions: ['c4-permanente'] },
        { id: 'e-besoin', texte: 'Les mors devaient pouvoir bouger et la pince devait pouvoir se démonter facilement : les liaisons choisies ne convenaient pas.', notions: [] },
        { id: 'e-f1', texte: 'Les mors sont reliés par une liaison mobile, mais ils sont trop serrés.', notions: ['c4-mobile'], pourquoi: 'Une liaison mobile laisse les pièces bouger les unes par rapport aux autres. Ici, rien ne bouge du tout : la liaison n’est pas mobile.' },
        { id: 'e-f2', texte: 'La pince est fixée au poignet par une liaison non permanente : il suffit de la dévisser.', notions: ['c4-non-permanente'], pourquoi: 'Une soudure ne se défait pas sans dégâts : elle est permanente. Une liaison non permanente se sépare facilement, sans rien briser.' },
        { id: 'e-f3', texte: 'La pince est trop petite pour saisir la caisse.', notions: ['c4-fixe'], pourquoi: 'La taille n’y est pour rien : même pour une petite caisse, les mors ne bougent pas du tout.' }
      ],
      conclusion: 'Une liaison fixe là où il fallait de la mobilité, une liaison permanente là où il fallait pouvoir démonter. Direction l’atelier : classer des assemblages, puis choisir les bonnes liaisons pour la pince neuve.'
    },
    reparations: [
      {
        type: 'trier', titre: 'L’atelier : classer des assemblages', notions: ['c4-fixe', 'c4-mobile', 'c4-permanente', 'c4-non-permanente'], colonnes: 4,
        consigne: 'Une liaison se décrit avec deux caractéristiques : bouge-t-elle (fixe ou mobile) et se démonte-t-elle (permanente ou non) ? Range chaque assemblage dans la bonne case.',
        reussite: 'Fixe ou mobile, permanente ou non : chaque assemblage a sa case.',
        bacs: [
          { id: 'fp', titre: 'Fixe et permanente', couleur: '#ff8a3d' },
          { id: 'fn', titre: 'Fixe et non permanente', couleur: '#35e0ff' },
          { id: 'mp', titre: 'Mobile et permanente', couleur: '#ff4d5e' },
          { id: 'mn', titre: 'Mobile et non permanente', couleur: '#3dff9a' }
        ],
        objets: [
          { id: 'o-tole', texte: 'Deux tôles soudées bout à bout', bac: 'fp', pourquoi: 'Elles ne bougent pas l’une par rapport à l’autre (fixe), et il faudrait les scier pour les séparer (permanente).' },
          { id: 'o-colle', texte: 'Deux planches collées à la colle forte', bac: 'fp', pourquoi: 'Collées, elles ne bougent pas (fixe) et on ne peut pas les séparer sans les abîmer (permanente).' },
          { id: 'o-etagere', texte: 'Une étagère fixée au mur par des vis', bac: 'fn', pourquoi: 'Elle ne bouge pas (fixe), mais on peut la dévisser sans rien briser (non permanente).' },
          { id: 'o-plaque', texte: 'Une plaque fixée par quatre boulons', bac: 'fn', pourquoi: 'La plaque ne bouge pas (fixe), mais on peut défaire les boulons sans rien briser (non permanente).' },
          { id: 'o-ciseaux', texte: 'Les branches de ciseaux assemblées par un rivet écrasé', bac: 'mp', pourquoi: 'Les branches bougent l’une par rapport à l’autre (mobile), mais un rivet écrasé ne se retire pas sans l’abîmer (permanente).' },
          { id: 'o-coffre', texte: 'La charnière rivetée d’un coffre', bac: 'mp', pourquoi: 'Le couvercle bouge (mobile), mais les rivets ne se retirent pas sans abîmer la charnière (permanente).' },
          { id: 'o-roue', texte: 'Une roue sur un axe, retenue par une goupille', bac: 'mn', pourquoi: 'La roue tourne (mobile), et on retire la goupille facilement, sans rien briser (non permanente).' },
          { id: 'o-porte', texte: 'La charnière d’une porte, fixée par des vis', bac: 'mn', pourquoi: 'La porte bouge (mobile), et on peut dévisser la charnière sans rien briser (non permanente).' }
        ]
      },
      {
        type: 'choisir', titre: 'L’atelier : les bonnes liaisons pour la pince neuve', notions: ['c4-mobile', 'c4-non-permanente'],
        consigne: 'La pince doit s’ouvrir ET se démonter facilement. Choisis la combinaison de liaisons qui convient.',
        reussite: 'Mors sur un axe (mobile) et pince boulonnée (non permanente) : elle s’ouvre, et on la change en dix minutes.',
        options: [
          { id: 'l-bon', titre: 'Mors : liaison mobile (un axe) · Poignet : liaison non permanente (boulons)', detail: 'Les mors s’écartent, et on dévisse la pince pour la changer.', bon: true,  },
          { id: 'l-actuel', titre: 'Mors : liaison fixe · Poignet : liaison permanente (soudure)', detail: 'La pince telle qu’elle est aujourd’hui.', pourquoi: 'C’est exactement la panne : les mors ne bougent pas, et on ne peut pas démonter la pince sans la scier.' },
          { id: 'l-soude', titre: 'Mors : liaison mobile (un axe) · Poignet : liaison permanente (soudure)', detail: 'Les mors bougent, mais la pince est soudée au bras.', pourquoi: 'Les mors bougeraient, mais la pince resterait soudée au poignet : on ne pourrait toujours pas la changer sans abîmer la liaison.' },
          { id: 'l-fixe', titre: 'Mors : liaison fixe · Poignet : liaison non permanente (boulons)', detail: 'La pince se dévisse, mais ne s’ouvre pas.', pourquoi: 'On pourrait dévisser la pince, mais ses mors resteraient fixes : aucun mouvement possible entre eux, donc elle ne s’ouvrirait toujours pas.' }
        ]
      }
    ],
    test: { type: 'perso', scene: TS.pince, duree: 8.2, titre: 'Test du poste 3 : la pince remontée', reussite: 'TEST RÉUSSI : LA PINCE S’OUVRE ET SE DÉMONTE',
      boulonAvant: 'La pince est remontée avec un axe et quatre boulons. On l’essaie, puis on la démonte.', boulonPendant: 'Elle s’ouvre, elle serre… puis on dévisse.',
      boulonReussite: 'Les mors bougent, la pince se démonte sans rien casser. L’étiquette « MOBILE » est enfin honnête.' },
    fiches: ['c4-fixe', 'c4-mobile', 'c4-permanente', 'c4-non-permanente']
  };

  /* ============================================================
     PANNE 3 : LE BRAS NE SOULÈVE PAS LA CAISSE (leviers)
     ============================================================ */
  var levier = {
    id: 'bras-levier', titre: 'Le bras ne soulève pas la caisse',
    intro: 'Au poste de chargement, le bras est un grand levier : une planche qui pivote, un vérin qui pousse, une caisse au bout. Le vérin pousse de toutes ses forces, le bout de la planche file en l’air à toute vitesse… et la caisse de 40 kg ne décolle pas. Quelqu’un a placé le vérin au mauvais endroit.',
    boulonIntro: 'Un levier qui ne lève pas. Il sait aller vite, mais pas fort. Cherche où chacun des trois éléments est placé.',
    remarqueDebut: 'Un levier a trois éléments : le point d’appui, la force motrice et la force résistante. Repère où est chacun, et surtout lequel est au milieu.',
    minimum: 5,
    scene: {
      fond: 'hangar3', sol: 440,
      objets: [
        { id: 'panneau', dessin: 'panneau', x: 560, y: 66, w: 260, h: 56, texte: 'POSTE DE CHARGEMENT\nCAISSES DE 40 kg', taille: 14 },
        { id: 'levier', dessin: 'levier3', x: 40, y: 170, w: 600, h: 270, haut: 0.12, tremble: true, charge: '40 kg', nom: 'Levier du bras', hit: 270,
          forces: [{ x: 50, y: 220, dx: 0, dy: -55, nom: 'appui', couleur: '#3dff9a' }, { x: 300, y: 262, dx: 0, dy: -60, nom: 'force motrice (vérin)', couleur: '#ff8a3d' }, { x: 460, y: 160, dx: 0, dy: 60, nom: 'force résistante (la caisse)', couleur: '#ff4d5e' }] },
        { id: 'maquette', dessin: 'meca3', type: 'levier', options: { genre: 'inter-moteur' }, x: 690, y: 150, w: 210, h: 158, nom: 'Maquette du bras', remarque: 'La maquette du bras de chargement. L’ingénieure s’en servait pour les visites.' },
        { id: 'etabli', dessin: 'etabli', x: 700, y: 380, w: 230, h: 60 },
        { id: 'carnet', dessin: 'carnet', x: 722, y: 334, w: 86, h: 46, nom: 'Page de carnet' },
        { id: 'gamelle', dessin: 'gamelle', x: 850, y: 336, w: 50, h: 44, nom: 'Boîte à lunch' }
      ]
    },
    indices: [
      { id: 'i-gamelle', nom: 'Boîte à lunch', titre: 'Une boîte à lunch', zone: { x: 846, y: 332, w: 58, h: 52 }, leurre: true,
        resume: 'Une boîte à lunch laissée sur l’établi.', texte: 'Une boîte à lunch, avec une part de pizza froide dedans. Appétissant, mais sans aucun rapport avec les leviers.',
        pourquoiLeurre: 'Une boîte à lunch ne dit rien de la place du vérin ni de la caisse : c’est un faux ami.', boulon: 'De la pizza froide. Les enquêteurs ont le droit d’avoir faim.' },
      { id: 'i-carnet', nom: 'Page de carnet', titre: 'Le besoin du poste', type: 'carnet', zone: { x: 718, y: 330, w: 94, h: 54 }, notions: ['c9-levier-elements'],
        resume: 'Le bras doit soulever des charges lourdes : il faut multiplier la force.',
        texte: 'Le poste doit soulever des caisses LOURDES. Pour ça, il faut un levier qui MULTIPLIE LA FORCE. Celui du bras ne le fait pas.',
        appui: 'e-besoin', boulon: 'Une page du carnet. « Multiplier la force ». C’est écrit noir sur blanc.' },
      { id: 'i-pivot', nom: 'Pivot du bras', titre: 'Le pivot est à l’extrémité', zone: { x: 90, y: 372, r: 32 }, notions: ['c9-levier-elements'],
        resume: 'Le point d’appui est à l’extrémité gauche de la planche.',
        texte: 'La planche pivote autour d’un point d’appui fixé à son extrémité gauche, sur le triangle vert. Il n’est donc pas au milieu.',
        appui: 'e-milieu', boulon: 'Le point d’appui : tout au bout. Ce n’est pas lui le héros du milieu.' },
      { id: 'i-verin', nom: 'Vérin du bras', titre: 'Le vérin pousse au milieu', zone: { x: 340, y: 435, r: 42 }, notions: ['c9-levier-elements', 'c9-levier-inter-moteur'],
        resume: 'Le vérin (force motrice) pousse au milieu de la planche.',
        texte: 'Le vérin pousse sur la planche à mi-chemin entre le pivot et la caisse. La force motrice, l’effort appliqué, est donc située au milieu, entre le point d’appui et la force résistante.',
        appui: 'e-milieu', boulon: 'Le vérin au milieu. Ça sent le levier inter-moteur.' },
      { id: 'i-caisse', nom: 'Caisse de 40 kg', titre: 'La caisse est au bout', zone: { x: 500, y: 345, w: 56, h: 60 }, notions: ['c9-levier-elements'],
        resume: 'La caisse (force résistante) est à l’extrémité droite.',
        texte: 'La caisse de 40 kg est tout au bout de la planche. La force résistante, la charge à déplacer, est à l’extrémité : ce n’est pas elle qui est au milieu.',
        appui: 'e-milieu' },
      { id: 'i-maquette', nom: 'Maquette du bras', titre: 'La maquette : un levier rapide', zone: { x: 686, y: 146, w: 218, h: 166 }, notions: ['c9-levier-inter-moteur'],
        resume: 'La maquette montre un levier qui va vite, mais qui ne soulève pas fort.',
        texte: 'Sur la maquette, le bout du levier se déplace beaucoup et vite quand on pousse au milieu. Un levier dont la force motrice est au milieu augmente la vitesse et l’amplitude du mouvement.',
        appui: 'e-effet', boulon: 'Beaucoup de mouvement, peu de force. Un vrai sprinteur.' },
      { id: 'i-scan', nom: 'Forces sur la planche', titre: 'Scanner : trois forces', scanner: true, zone: { x: 340, y: 380, r: 90 }, notions: ['c9-levier-elements'],
        resume: 'Appui à l’extrémité, force motrice au milieu, force résistante au bout.',
        texte: 'Le scanner montre trois flèches : l’appui (vert) à l’extrémité, la force motrice (orange) au milieu, la force résistante (rouge) tout au bout. Celui qui est au milieu, c’est la force motrice.',
        appui: 'e-milieu', boulon: 'Trois flèches, trois rôles. Celui du milieu a le rôle de moteur.' }
    ],
    diagnostic: {
      question: 'pourquoi le bras ne soulève-t-il pas la caisse ?',
      intro: 'Voilà le tableau. Trois explications sont vraies. Les autres sont des fausses pistes. Attention au faux ami.',
      explications: [
        { id: 'e-milieu', texte: 'La force motrice (le vérin) est au milieu, entre le point d’appui et la force résistante : c’est un levier inter-moteur.', notions: ['c9-levier-elements', 'c9-levier-inter-moteur'] },
        { id: 'e-effet', texte: 'Un levier inter-moteur augmente la vitesse et l’amplitude du mouvement : le bout de la planche file vite, mais la force n’est pas multipliée.', notions: ['c9-levier-inter-moteur'] },
        { id: 'e-besoin', texte: 'Pour soulever une charge lourde, il fallait un autre type de levier, qui multiplie la force.', notions: ['c9-levier-elements'] },
        { id: 'e-f1', texte: 'Le point d’appui est au milieu : c’est un levier inter-appui.', notions: ['c9-levier-inter-appui'], pourquoi: 'Ici, le point d’appui est à l’extrémité de la planche. Dans un inter-appui (ciseaux, balançoire), le point d’appui est au milieu : ce n’est pas le cas.' },
        { id: 'e-f2', texte: 'Le vérin est la force résistante, puisque c’est lui qui supporte la charge.', notions: ['c9-levier-elements'], pourquoi: 'La force motrice est l’effort appliqué (ici, le vérin). La force résistante est la charge à déplacer : c’est la caisse.' },
        { id: 'e-f3', texte: 'La planche est trop courte : il suffit d’en mettre une plus longue.', notions: ['c9-levier-elements'], pourquoi: 'Ce n’est pas la longueur qui compte ici : le nom du levier dépend de l’élément qui se trouve au milieu, et c’est ce qui donne son effet.' }
      ],
      conclusion: 'Force motrice au milieu : un levier inter-moteur, rapide mais pas fort. Il faut un autre type de levier. À l’atelier : on replace les trois éléments, puis on classe des exemples.'
    },
    reparations: [
      {
        type: 'placer', titre: 'L’atelier : remonter le levier', notions: ['c9-levier-elements', 'c9-levier-inter-resistant'],
        consigne: 'Place le point d’appui, la force motrice et la force résistante sur la planche pour obtenir un levier qui multiplie la force pour soulever des charges lourdes.',
        reussite: 'La charge est au milieu, entre le point d’appui et la force motrice : un levier inter-résistant, comme une brouette.',
        noms: ['À gauche', 'Au milieu', 'À droite'],
        elements: [
          { id: 'appui', texte: 'Point d’appui', detail: 'le pivot' },
          { id: 'motrice', texte: 'Force motrice', detail: 'l’effort appliqué' },
          { id: 'resistante', texte: 'Force résistante', detail: 'la charge à déplacer' }
        ],
        evaluer: function (p) {
          var m = p[1];
          if (m === 'resistante') return { ok: true };
          if (m === 'motrice') return { ok: false, notions: ['c9-levier-inter-moteur'], pourquoi: 'Avec la force motrice au milieu, c’est un levier inter-moteur : il augmente la vitesse et l’amplitude du mouvement. C’est justement la panne de départ.' };
          return { ok: false, notions: ['c9-levier-inter-appui'], pourquoi: 'Avec le point d’appui au milieu, c’est un levier inter-appui (comme des ciseaux). Pour soulever des charges lourdes, c’est le levier inter-résistant qu’il faut : la charge au milieu.' };
        }
      },
      {
        type: 'trier', titre: 'L’atelier : trois types de leviers', notions: ['c9-levier-inter-appui', 'c9-levier-inter-resistant', 'c9-levier-inter-moteur'],
        consigne: 'Range chaque objet dans la case du levier qui lui correspond.',
        reussite: 'Appui, charge ou effort au milieu : tu reconnais les trois types de leviers.',
        bacs: [
          { id: 'appui', titre: 'Inter-appui', couleur: '#3dff9a' },
          { id: 'resistant', titre: 'Inter-résistant', couleur: '#ff4d5e' },
          { id: 'moteur', titre: 'Inter-moteur', couleur: '#ff8a3d' }
        ],
        objets: [
          { id: 'o-ciseaux', texte: 'Une paire de ciseaux', bac: 'appui', pourquoi: 'Dans des ciseaux, le point d’appui (la vis) est au milieu : c’est un levier inter-appui.' },
          { id: 'o-bascule', texte: 'Une balançoire à bascule', bac: 'appui', pourquoi: 'Dans une balançoire à bascule, le point d’appui est au milieu : c’est un levier inter-appui.' },
          { id: 'o-brouette', texte: 'Une brouette', bac: 'resistant', pourquoi: 'Dans une brouette, la charge est située au milieu, entre la roue (l’appui) et les mains : c’est un levier inter-résistant.' },
          { id: 'o-noix', texte: 'Un casse-noix', bac: 'resistant', pourquoi: 'Dans un casse-noix, la noix (la charge) est au milieu : c’est un levier inter-résistant.' },
          { id: 'o-epiler', texte: 'Une pince à épiler', bac: 'moteur', pourquoi: 'Dans une pince à épiler, la force motrice (les doigts) est au milieu : c’est un levier inter-moteur.' },
          { id: 'o-hockey', texte: 'Un bâton de hockey', bac: 'moteur', pourquoi: 'Dans un bâton de hockey, la force motrice (la main qui pousse) est au milieu : c’est un levier inter-moteur.' }
        ]
      }
    ],
    test: { type: 'banc', titre: 'Test du poste de chargement : le levier inter-résistant', duree: 6, reussite: 'TEST RÉUSSI : LE LEVIER SOULÈVE LA CAISSE',
      boulonAvant: 'Banc d’essai prêt. La charge est au milieu, on pousse au bout : voyons si la caisse monte.', boulonReussite: 'La charge au milieu multiplie la force : la caisse de 40 kg monte. Le bras a enfin des muscles.',
      banc: { titre: 'Test : le levier soulève la charge', source: 'moteur', mecanisme: { type: 'levier', options: { genre: 'inter-resistant' }, consigne: 'Il fallait un levier qui multiplie la force, la charge au milieu (inter-résistant).', attendu: { entree: 'rotation', sortie: 'rotation', nature: 'simple' } } } },
    fiches: ['c9-levier', 'c9-levier-elements', 'c9-levier-inter-appui', 'c9-levier-inter-resistant', 'c9-levier-inter-moteur']
  };

  /* ============================================================
     PANNE 4 : MONTER UNE CHARGE AU 3e ÉTAGE (machines simples)
     ============================================================ */
  var charge = {
    id: 'charge-3e', titre: 'Une charge à monter au 3e étage',
    intro: 'Une caisse de 60 kg attend au pied du hangar. Elle doit monter sur le palier du 3e étage, trois mètres plus haut, et on ne peut la tirer que depuis le sol. Le crochet du plafond est vide, une maquette a disparu de l’étagère, et personne n’a la moindre idée de la machine qu’il faut installer.',
    boulonIntro: 'Une caisse, un palier, trois mètres de vide. Une machine simple fera le travail. Encore faut-il choisir la bonne.',
    remarqueDebut: 'Regarde la caisse, le palier, le plafond et l’étagère. Qu’est-ce qui manque ? Qu’est-ce qui ne peut pas marcher ici ?',
    minimum: 5,
    scene: {
      fond: 'hangar3', sol: 440,
      objets: [
        { id: 'panneau', dessin: 'panneau', x: 665, y: 60, w: 250, h: 52, texte: 'LIVRAISON AU 3e ÉTAGE\nCAISSE DE 60 kg', taille: 14 },
        { id: 'm1', dessin: 'meca3', type: 'plan-incline', x: 46, y: 96, w: 150, h: 112, nom: 'Maquette : plan incliné', remarque: 'Une maquette de plan incliné. Elle monte des blocs depuis des années, sans jamais se plaindre.' },
        { id: 'm2', dessin: 'meca3', type: 'coin', x: 212, y: 96, w: 150, h: 112, nom: 'Maquette : coin', remarque: 'Une maquette de coin, avec sa bûche à fendre. Rien à voir avec une caisse à hisser.' },
        { id: 'm3', dessin: 'meca3', type: 'vis', x: 46, y: 228, w: 150, h: 112, nom: 'Maquette : vis', remarque: 'Une maquette de vis : elle s’enfonce en tournant. Les caisses ne l’intéressent pas.' },
        { id: 'vide', dessin: 'videMaquette3', x: 212, y: 228, w: 150, h: 112, nom: 'Emplacement libre' },
        { id: 'poutre', dessin: 'poutre3', x: 380, y: 38, w: 200, h: 18, crochetX: 0.5, nom: 'Poutre du plafond' },
        { id: 'palier', dessin: 'palier3', x: 650, y: 176, w: 290, h: 264, nom: 'Palier du 3e étage' },
        { id: 'caisse', dessin: 'caisse', x: 450, y: 372, w: 70, h: 68, etiquette: '60 kg', nom: 'Caisse de 60 kg',
          forces: [{ x: 35, y: 34, dx: 0, dy: 70, nom: 'poids de la caisse', couleur: '#ff4d5e' }, { x: 35, y: 0, dx: 0, dy: -50, nom: 'il faut tirer vers le haut', couleur: '#ffd23d' }] },
        { id: 'rampe', dessin: 'rampe3', x: 536, y: 392, w: 86, h: 48, nom: 'Rampe de 1 m' },
        { id: 'hache', dessin: 'hache3', x: 626, y: 384, w: 60, h: 56, nom: 'Hache dans une bûche' },
        { id: 'etabli', dessin: 'etabli', x: 700, y: 380, w: 230, h: 60 },
        { id: 'carnet', dessin: 'carnet', x: 760, y: 334, w: 86, h: 46, nom: 'Page de carnet' }
      ]
    },
    indices: [
      { id: 'i-hache', nom: 'Hache dans une bûche', titre: 'Une hache plantée dans une bûche', zone: { x: 622, y: 380, w: 70, h: 62 }, leurre: true,
        resume: 'Une hache est plantée dans une bûche.', texte: 'Une hache plantée dans une bûche : un coin métallique, très bien pour fendre du bois. Pour monter une caisse, c’est moins convaincant.',
        pourquoiLeurre: 'La hache est un coin : elle fend le bois. Elle n’aide pas à monter la caisse, c’est un faux ami.', boulon: 'Une hache. Elle fait du bon travail, mais pas ici.' },
      { id: 'i-carnet', nom: 'Page de carnet', titre: 'Le plan de l’ingénieure', type: 'carnet', zone: { x: 756, y: 330, w: 94, h: 54 }, notions: ['c9-machine-simple'],
        resume: 'Il fallait tirer la caisse vers le haut depuis le sol, avec une machine simple.',
        texte: 'Plan : monter la caisse au 3e étage SANS que personne ne grimpe. On tire une corde depuis le sol, vers le BAS, pendant que la caisse monte vers le HAUT. Il faut un dispositif de quelques pièces qui change la direction de la force : j’ai prévu de l’accrocher au crochet du plafond.',
        appui: ['e-rien', 'e-direction'], boulon: 'Une page du carnet. « Tirer vers le bas, monter vers le haut. » Ça te rappelle quelque chose ?' },
      { id: 'i-caisse', nom: 'Caisse de 60 kg', titre: 'La caisse est restée au sol', zone: { x: 450, y: 372, w: 70, h: 68 }, notions: ['c9-machine-simple'],
        resume: 'La caisse de 60 kg est restée au sol : le bras n’y arrive pas seul.',
        texte: 'La caisse de 60 kg est toujours au pied du hangar. Le bras a tout essayé, tout seul : rien d’installé pour l’aider. Une machine simple est justement faite pour réduire la force nécessaire pour accomplir un travail.',
        appui: 'e-rien', boulon: 'Soixante kilos. Ce n’est pas énorme, mais pas sans aide.' },
      { id: 'i-poutre', nom: 'Poutre du plafond', titre: 'Un crochet vide', zone: { x: 480, y: 80, r: 44 }, notions: ['c9-machine-simple'],
        resume: 'Le crochet du plafond est vide, juste au-dessus de la caisse.',
        texte: 'Le crochet de la poutre est vide, juste à la verticale de la caisse. Il attendait quelque chose à y accrocher : quelque chose dans lequel on aurait fait passer une corde, pour tirer vers le bas et faire monter la caisse.',
        appui: 'e-direction', boulon: 'Un crochet qui ne tient rien. Il attend visiblement quelque chose.' },
      { id: 'i-vide', nom: 'Emplacement libre', titre: 'Une maquette a disparu', zone: { x: 212, y: 228, w: 150, h: 112 }, notions: ['c9-machine-simple'],
        resume: 'L’étagère a un emplacement libre : une maquette a disparu.',
        texte: 'Sur l’étagère, trois maquettes sont à leur place (plan incliné, coin, vis). Le quatrième emplacement est vide : une maquette a disparu, en même temps que ce qui devait pendre au crochet.',
        appui: 'e-direction' },
      { id: 'i-palier', nom: 'Palier du 3e étage', titre: 'Le palier est trois mètres plus haut', zone: { x: 650, y: 170, w: 290, h: 30 }, notions: ['c9-machine-simple'],
        resume: 'Le palier est à trois mètres de haut, au bord d’un mur.',
        texte: 'Le palier est trois mètres au-dessus du sol, au bout d’un mur droit. Une rampe pour y monter devrait être très longue, et il n’y a pas la place de l’installer.',
        appui: 'e-espace', boulon: 'Trois mètres de haut. Ça se grimpe mal avec une caisse.' },
      { id: 'i-rampe', nom: 'Rampe de 1 m', titre: 'Une rampe de 1 mètre', zone: { x: 536, y: 392, w: 86, h: 50 }, notions: ['c9-machine-simple'],
        resume: 'Une petite rampe d’un mètre de long, beaucoup trop courte.',
        texte: 'Une rampe d’un mètre de long, abandonnée au pied du hangar. Un plan incliné est une surface en pente qui réduit l’effort requis pour monter une charge. Mais une rampe d’un mètre de long ne peut même pas atteindre une hauteur de trois mètres.',
        appui: 'e-espace' },
      { id: 'i-scan', nom: 'Forces sur la caisse', titre: 'Scanner : la caisse doit monter', scanner: true, zone: { x: 485, y: 405, r: 52 }, notions: ['c9-machine-simple'],
        resume: 'Le poids tire la caisse vers le bas : aucune machine ne la tire vers le haut.',
        texte: 'Le scanner montre le poids de la caisse qui la tire vers le bas, et une flèche jaune « il faut tirer vers le haut » sans rien pour la produire. Aucune machine simple ne transmet cette traction vers le haut.',
        appui: 'e-rien', boulon: 'Le poids tire vers le bas. Il faudrait quelque chose pour tirer vers le haut.' }
    ],
    diagnostic: {
      question: 'pourquoi la caisse ne monte-t-elle pas au 3e étage ?',
      intro: 'Voilà le tableau. Trois explications sont vraies. Les autres sont des fausses pistes. Attention au faux ami.',
      explications: [
        { id: 'e-rien', texte: 'Aucune machine simple n’aide à monter la caisse : le bras doit tout faire seul.', notions: ['c9-machine-simple'] },
        { id: 'e-direction', texte: 'On ne peut que tirer vers le bas, mais la caisse doit monter : il faut changer la direction de la force.', notions: ['c9-machine-simple'] },
        { id: 'e-espace', texte: 'Un plan incliné ne convient pas ici : la rampe est trop courte et le palier trop haut, sans place pour une longue rampe.', notions: ['c9-plan-incline'] },
        { id: 'e-f1', texte: 'Il manque un coin : il soulève la caisse jusqu’au palier.', notions: ['c9-coin'], pourquoi: 'Le coin sert à fendre, à séparer ou à soulever légèrement. Il n’est pas fait pour hisser une caisse de trois mètres de haut.' },
        { id: 'e-f2', texte: 'Il faut visser la caisse au palier : la vis est la machine simple qui la fera monter.', notions: ['c9-vis'], pourquoi: 'Une vis est un plan incliné enroulé autour d’un cylindre : elle sert à s’enfoncer en tournant, par exemple dans du bois. Ici, la caisse doit être tirée vers le haut par une corde.' },
        { id: 'e-f3', texte: 'Une caisse de 60 kg est trop lourde pour n’importe quelle machine simple.', notions: ['c9-machine-simple'], pourquoi: 'C’est l’inverse : une machine simple est justement un dispositif mécanique qui permet de réduire la force nécessaire pour accomplir un travail.' }
      ],
      conclusion: 'Pas de machine simple, une force à renvoyer vers le haut, pas de place pour une rampe : il faut changer la direction de la force. À l’atelier : on choisit la bonne machine simple, puis on retrouve la machine simple de chaque situation.'
    },
    reparations: [
      {
        type: 'choisir', titre: 'L’atelier : quelle machine simple au crochet ?', notions: ['c9-machine-simple'],
        consigne: 'La caisse doit monter à la verticale jusqu’au palier, et on ne peut tirer qu’une corde depuis le sol. Choisis la machine simple à installer au crochet du plafond.',
        reussite: 'Une poulie au crochet : on tire la corde vers le bas, la caisse monte vers le haut.',
        options: [
          { id: 'm-poulie', titre: 'Une poulie', detail: 'Accrochée à la poutre du plafond.', bon: true,  },
          { id: 'm-plan', titre: 'Un plan incliné', detail: 'Installée depuis le sol jusqu’au palier.', pourquoi: 'Le plan incliné réduit l’effort requis pour monter une charge, mais il faudrait une rampe très longue : le palier est trois mètres plus haut et il n’y a pas la place.' },
          { id: 'm-coin', titre: 'Un coin', detail: 'Posé sur le sol, sous la caisse.', pourquoi: 'Le coin sert à fendre, à séparer ou à soulever légèrement : il ne monte pas une caisse jusqu’au 3e étage.' },
          { id: 'm-vis', titre: 'Une vis', detail: 'Fixée sur le palier du 3e étage.', pourquoi: 'La vis sert à s’enfoncer en tournant. Ici, on cherche plutôt à tirer la caisse vers le haut avec une corde, en changeant la direction de la force : c’est le travail d’une poulie.' }
        ]
      },
      {
        type: 'relier', titre: 'L’atelier : une machine simple par situation', notions: ['c9-machine-simple'],
        consigne: 'Relie chaque situation à la machine simple qui lui correspond.',
        reussite: 'Plan incliné, coin, vis, levier, roue et cabestan : chaque situation a sa machine simple.',
        paires: [
          { gauche: 'Une rampe d’accès à l’arrière d’un camion de livraison', droite: 'Plan incliné', pourquoi: 'Une surface en pente qui réduit l’effort requis pour monter une charge : c’est un plan incliné.' },
          { gauche: 'Une hache pour fendre des blocs de bois de chauffage', droite: 'Coin', pourquoi: 'Deux plans inclinés réunis en pointe qui fendent : c’est un coin.' },
          { gauche: 'Un tire-bouchon qui s’enfonce dans un bouchon de liège', droite: 'Vis', pourquoi: 'Un plan incliné enroulé autour d’un cylindre : c’est une vis.' },
          { gauche: 'Un pied-de-biche qui arrache un clou rouillé', droite: 'Levier', pourquoi: 'Une pièce rigide qui pivote autour d’un point d’appui fixe : c’est un levier.' },
          { gauche: 'Le volant de direction d’un autobus', droite: 'Roue', pourquoi: 'La différence de taille entre l’axe et le tambour multiplie la force : c’est une roue.' },
          { gauche: 'Une force sur le contour de la roue pour exercer une grande force sur l’essieu', droite: 'Cabestan', pourquoi: 'C’est le principe du cabestan, comme sur un bateau.' }
        ]
      }
    ],
    test: { type: 'banc', titre: 'Test du palier : la poulie au crochet', duree: 6, reussite: 'TEST RÉUSSI : LA CAISSE MONTE AU 3e ÉTAGE',
      boulonAvant: 'Banc d’essai prêt. La poulie est accrochée, la corde passe dedans. On tire vers le bas.', boulonReussite: 'On tire vers le bas, la caisse monte vers le haut. Personne n’a grimpé, et les maquettes ont retrouvé leur étagère.',
      banc: { titre: 'Test : monter la charge avec une poulie', source: 'main', mecanisme: { type: 'poulie', consigne: 'Il fallait tirer la corde vers le bas pour faire monter la caisse : la poulie change la direction de la force.', attendu: { entree: 'translation', sortie: 'translation', nature: 'simple' } } } },
    fiches: ['c9-machine-simple', 'c9-poulie', 'c9-plan-incline', 'c9-coin', 'c9-vis']
  };

  /* ============================================================
     TEST DE FIN D'ÉTAGE : le bras fait une séquence complète
     ============================================================ */
  var testFinal = Object.assign({}, E.etage3Final, {
    titre: 'Le bras fait sa séquence complète',
    intro: 'Le bras articulé est presque réparé. Dernier test : une bille part du bout du rail et doit traverser cinq stations, une par partie du bras. À chaque station, une question rapide : bonne réponse, et la partie du bras se remet en marche. Mauvaise réponse, la bille attend.',
    boulonIntro: 'Cinq stations, cinq parties du bras. Quand tout marche, il pourra enfin déposer sa caisse. Tu as le droit de te tromper, mais ça me fait de la peine.',
    boulonFin: 'Chariot, pince, levier, roue, cabestan : le bras fait toute sa séquence et la lampe s’allume. Le bras articulé est réparé !',
    bonus: 40,
    stations: [
      { x: 170, question: 'Les deux rainures métalliques latérales d’une fenêtre coulissante guident quel type de mouvement ?', choix: ['Une translation', 'Une rotation', 'Un mouvement hélicoïdal'], bonne: 0, notion: 'c4-translation',
        explication: 'Un axe guide une rotation, des filets guident un mouvement hélicoïdal. Des rainures guident un déplacement en ligne droite : une translation.', reussite: 'Une translation ! Le chariot glisse droit dans ses rainures.' },
      { x: 330, question: 'Deux morceaux de plastique soudés à chaud dans un boîtier : de quelle liaison s’agit-il ?', choix: ['Une liaison permanente', 'Une liaison non permanente', 'Une liaison mobile'], bonne: 0, notion: 'c4-permanente',
        explication: 'Les pièces soudées ne se séparent pas sans dégât : c’est une liaison permanente. Une liaison non permanente se sépare facilement, une liaison mobile laisse bouger les pièces.', reussite: 'Une liaison permanente ! La pince s’ouvre et se ferme.' },
      { x: 490, question: 'Une brouette est un levier. De quel type de levier s’agit-il ?', choix: ['Un levier inter-résistant', 'Un levier inter-appui', 'Un levier inter-moteur'], bonne: 0, notion: 'c9-levier-inter-resistant',
        explication: 'Le nom du levier dépend de l’élément qui se trouve au milieu : ici, la force résistante (la charge), donc inter-résistant.', reussite: 'Inter-résistant ! Le levier se lève avec la caisse.' },
      { x: 650, question: 'Le volant de direction d’un autobus facilite le virage des roues lourdes. Quelle machine simple est-ce ?', choix: ['La roue', 'Le coin', 'Le plan incliné'], bonne: 0, notion: 'c9-roue', fiche: 'c9-roue',
        explication: 'Un coin fend et un plan incliné est une pente. Le volant utilise la différence de taille entre l’axe et le tambour : c’est la roue.', reussite: 'La roue ! L’essieu tourne avec peu d’effort.' },
      { x: 810, question: 'En appliquant une force sur le contour de la roue, on exerce une grande force sur l’essieu. C’est le principe de quel dispositif ?', choix: ['Le cabestan', 'La poulie', 'Le coin'], bonne: 0, notion: 'c9-cabestan', fiche: 'c9-cabestan',
        explication: 'Une poulie change la direction de la force, un coin fend. Une force sur le contour d’une roue qui agit sur l’essieu : c’est le principe du cabestan.', reussite: 'Le cabestan ! La corde s’enroule.' }
    ]
  });

  LM.etages.definir({
    id: 'etage3', numero: 3, nom: 'Le bras articulé', couleur: '#3dff9a', chapitres: [4, 9],
    pannes: [travers, pince, levier, charge],
    testFinal: testFinal
  });
})();
