/* C2 — Toutes les notions du cours « L'univers technologique » (chapitres 1 à 11).
   Les définitions et exemples sont ceux de notes-de-cours.md, MOT POUR MOT
   (seules corrections : « sau » -> « ou », « principals » -> « principales », « Procède » -> « Procédé »).
   Champs : id, chapitre, partie, terme, definition, exemple.
   Champs facultatifs : exempleAjoute (exemple ajouté, pas dans le cours), definitionAjoutee,
   compose (définition faite de plusieurs lignes du cours), termeCours, exemples, lignes,
   entree / sortie / transmet / reversible / utilisations (mécanismes). */
window.LM = window.LM || {};
(function () {
  "use strict";
  LM.savoir = LM.savoir || {};

  LM.savoir.chapitres = {
    1: "Introduction à la technologie",
    2: "La conception d'un objet technique",
    3: "Les forces, les contraintes et leurs effets",
    4: "Mouvements, liaisons et guidages",
    5: "Les caractéristiques d'un système technologique",
    6: "Les composantes et les sous-systèmes",
    7: "La gamme de fabrication",
    8: "L'énergie : formes et transformations",
    9: "Les machines simples",
    10: "Les mécanismes de transmission du mouvement",
    11: "Les mécanismes de transformation du mouvement"
  };

  var L = [];
  function N(id, chapitre, partie, terme, definition, exemple, extra) {
    var n = { id: id, chapitre: chapitre, partie: partie, terme: terme, definition: definition, exemple: exemple || null };
    if (extra) for (var k in extra) n[k] = extra[k];
    L.push(n);
  }

  /* ---------- 1. Introduction à la technologie ---------- */
  var P1 = "Introduction";
  N("c1-technologie", 1, P1, "La technologie", "Étude de l'ensemble des outils, des machines, des procédés et des techniques.", "L'étude de la robotique ou l'analyse des systèmes de télécommunication.");
  N("c1-techniques", 1, P1, "Les techniques", "Méthodes et moyens pratiques utilisés pour fabriquer des objets ou réaliser un projet.", "Le soudage au laser, le moulage par injection plastique ou le tressage.");

  /* ---------- 2. La conception d'un objet technique ---------- */
  var P2a = "Les documents requis", P2b = "Les matières et outils";
  N("c2-cahier-des-charges", 2, P2a, "Cahier des charges", "Document qui liste les besoins, les exigences techniques, financières et les contraintes à respecter.", "Un document spécifiant qu'un nouveau téléphone doit résister à l'eau jusqu'à 2 mètres et coûter moins de 500 $.");
  N("c2-schema-principe", 2, P2a, "Schéma de principe", "Dessin simplifié qui explique le fonctionnement de l'objet (forces et mouvements).", "Un croquis montrant comment la gâchette d'un pistolet à eau pousse le piston pour éjecter l'eau.");
  N("c2-schema-construction", 2, P2a, "Schéma de construction", "Dessin technique détaillé qui montre les pièces, les dimensions et les matériaux nécessaires.", "Un plan en vue éclatée indiquant qu'il faut une vis en acier de 5 mm et un panneau de plastique de 10 cm.");
  N("c2-matiere-premiere", 2, P2b, "Matière première", "Substance naturelle qui n'a pas encore été transformée.", "Le pétrole brut dans le sol, le minerai de fer ou le coton dans les champs.");
  N("c2-materiau", 2, P2b, "Matériau", "Substance transformée par l'humain, prête à être utilisée pour fabriquer un objet.", "Une feuille de plastique expansé, une barre d'aluminium ou un fil de nylon.");
  N("c2-materiel", 2, P2b, "Matériel", "Ensemble des outils, machines et instruments servant à la fabrication.", "Une imprimante 3D, un tournevis électrique, un établi de menuisier ou un fer à souder.");

  /* ---------- 3. Les forces, les contraintes et leurs effets ---------- */
  var P3a = "Les types de forces principales", P3b = "Les effets des forces (contraintes mécaniques)", P3c = "Les conséquences sur les matériaux";
  N("c3-tension", 3, P3a, "Tension (Traction)", "Force qui tire sur un corps pour l'étirer.", "La force exercée par les câbles métalliques qui soutiennent un pont suspendu.");
  N("c3-compression", 3, P3a, "Compression", "Force qui pousse sur un corps pour l'écraser.", "Le poids du toit qui appuie verticalement sur les piliers en béton d'une maison.");
  N("c3-frottement", 3, P3a, "Frottement", "Force qui s'oppose au mouvement entre deux surfaces en contact.", "L'action des plaquettes de frein qui serrent le disque métallique pour stopper une voiture.");
  N("c3-allongement", 3, P3b, "Allongement", "Augmentation de la longueur sous l'effet d'une tension.", "Un câble élastique de bungee qui s'étire au maximum pendant le saut d'un plongeur.");
  N("c3-ecrasement", 3, P3b, "Écrasement", "Diminution d'une dimension sous l'effet d'une compression.", "Une canette en aluminium vide sur laquelle on marche avec le pied.");
  N("c3-flexion", 3, P3b, "Flexion", "Courbure d'un objet sous l'effet d'une force perpendiculaire.", "Un plongeon en piscine qui plie sous le poids d'un athlète prêt à sauter.");
  N("c3-torsion", 3, P3b, "Torsion", "Effet produit lorsque deux forces opposées effectuent un mouvement de rotation.", "Le geste d'essorer manuellement une serviette mouillée en tournant les mains en sens inverse.");
  N("c3-cisaillement", 3, P3b, "Cisaillement", "Effet produit par deux forces parallèles opposées qui coupent ou déchirent.", "L'action des lames d'une guillotine industrielle qui coupent une plaque de métal.");
  N("c3-deformation-elastique", 3, P3c, "Déformation élastique", "Le matériau change de forme temporairement et reprend sa forme initiale.", "Un arc de tir à l'arc qui fléchit quand on tire la corde et redevient droit après le tir.");
  N("c3-deformation-permanente", 3, P3c, "Déformation permanente", "Le matériau reste déformé même après l'arrêt de la force.", "La carrosserie d'une voiture qui reste enfoncée après un impact léger contre un poteau.");
  N("c3-rupture", 3, P3c, "Rupture", "Le matériau se brise car la force exercée est trop grande.", "Une branche d'arbre sèche qui casse net sous le poids de la neige accumulée.");

  /* ---------- 4. Mouvements, liaisons et guidages ---------- */
  var P4a = "Les types de mouvements", P4b = "Les caractéristiques des liaisons", P4c = "Le guidage";
  N("c4-translation", 4, P4a, "Translation", "Déplacement en ligne droite.", "La cabine d'un ascenseur montant et descendant le long de sa cage verticale.");
  N("c4-rotation", 4, P4a, "Rotation", "Déplacement circulaire autour d'un axe fixe.", "Les pales d'une éolienne en fonctionnement ou les aiguilles d'une horloge murale.");
  N("c4-helicoidal", 4, P4a, "Hélicoïdal", "Combinaison d'une rotation et d'une translation le long du même axe.", "Le bouchon d'une bouteille d'eau que l'on tourne pour l'ouvrir, montant en même temps.");
  N("c4-fixe", 4, P4b, "Liaison fixe", "Aucun mouvement possible entre les pièces liées.", "Les pieds d'une table en bois collés et vissés solidement au plateau supérieur.", { termeCours: "Fixe" });
  N("c4-mobile", 4, P4b, "Liaison mobile", "Les pièces peuvent bouger les unes par rapport aux autres.", "Les deux branches métalliques d'une paire de pinces de cuisine.", { termeCours: "Mobile" });
  N("c4-permanente", 4, P4b, "Liaison permanente", "On ne peut pas séparer les pièces sans endommager l'objet ou la liaison.", "Deux morceaux de plastique soudés à chaud dans un boîtier de télécommande.", { termeCours: "Permanente" });
  N("c4-non-permanente", 4, P4b, "Liaison non permanente", "Les pièces peuvent être séparées facilement sans rien briser.", "Le couvercle vissable d'un pot de confiture en verre.", { termeCours: "Non permanente" });
  N("c4-guidage", 4, P4c, "Guidage", "Organe ou dispositif qui force une pièce mobile à suivre une trajectoire précise.",
    "En translation : les deux rainures métalliques latérales d'une fenêtre coulissante. En rotation : l'axe central en acier passant au milieu de la roue d'une brouette. Hélicoïdal : les filets intérieurs gravés dans le goulot d'une bouteille de boisson gazeuse.",
    { exemples: [
      { mouvement: "translation", texte: "Les deux rainures métalliques latérales d'une fenêtre coulissante." },
      { mouvement: "rotation", texte: "L'axe central en acier passant au milieu de la roue d'une brouette." },
      { mouvement: "hélicoïdal", texte: "Les filets intérieurs gravés dans le goulot d'une bouteille de boisson gazeuse." } ] });

  /* ---------- 5. Les caractéristiques d'un système technologique ---------- */
  var P5a = "Le système et ses caractéristiques", P5b = "Le système d'éclairage (tableau)";
  N("c5-systeme", 5, P5a, "Système technologique", "Un système est un ensemble d'éléments assemblés pour accomplir une fonction précise.", null);
  N("c5-fonction-globale", 5, P5a, "Fonction globale", "Ce que le système doit accomplir.", "Pour une cafetière électrique, la fonction globale est de brasser du café chaud.");
  N("c5-intrant", 5, P5a, "Intrant", "Tout ce qui entre dans le système pour le faire fonctionner.", "L'eau froide, les grains de café moulus et l'électricité branchée au mur.");
  N("c5-procede", 5, P5a, "Procédé", "Les actions ou transformations physiques ou chimiques réalisées par le système.", "Le chauffage de l'eau par induction suivi de l'infusion à travers le filtre de papier.");
  N("c5-extrant", 5, P5a, "Extrant", "Ce qui sort du système après son fonctionnement.", "Le café liquide chaud dans la verseuse, le marc de café usagé et la vapeur d'eau.");
  N("c5-commande", 5, P5a, "Commande", "Dispositif permettant de contrôler, d'allumer ou de régler le système.", "Le bouton-poussoir lumineux marche-arrêt en façade de l'appareil.");
  N("c5-systeme-eclairage", 5, P5b, "Système d'éclairage",
    "1. Fonction globale : Éclairer. 2. Intrant : Électricité. 3. Procédé : Incandescences. 4. Extrant : Lumière. 5. Commande : Interrupteur.", null,
    { compose: true, lignes: [
      { caracteristique: "Fonction globale", valeur: "Éclairer" }, { caracteristique: "Intrant", valeur: "Électricité" },
      { caracteristique: "Procédé", valeur: "Incandescences" }, { caracteristique: "Extrant", valeur: "Lumière" },
      { caracteristique: "Commande", valeur: "Interrupteur" } ] });

  /* ---------- 6. Les composantes et les sous-systèmes ---------- */
  var P6 = "Composantes et sous-systèmes";
  N("c6-composante", 6, P6, "Composante", "Pièce, mécanisme ou élément individuel qui fait partie d'un système.", "Le joint d'étanchéité en caoutchouc ou la résistance chauffante d'une bouilloire électrique.");
  N("c6-sous-systeme", 6, P6, "Sous-système", "Ensemble de composantes qui remplissent une fonction secondaire à l'intérieur d'un système plus grand.", "Le système de distribution de glaçons automatique situé à l'intérieur d'un grand réfrigérateur.");

  /* ---------- 7. La gamme de fabrication ---------- */
  var P7a = "La gamme et ses trois étapes", P7b = "Exemple : le tablier de pont (tableau)";
  N("c7-gamme-fabrication", 7, P7a, "Gamme de fabrication", "Une gamme de fabrication est un document technique détaillant la suite d'étapes à suivre pour fabriquer une pièce spécifique.", null);
  N("c7-mesurage-tracage", 7, P7a, "Mesurage et traçage (étape 1)", "Prendre les mesures sur le matériau brut et dessiner les lignes de repère.", "Utiliser une équerre et un crayon de plomb pour tracer un rectangle de 10 cm par 20 cm sur une planche de contreplaqué.", { termeCours: "Mesurage et traçage" });
  N("c7-usinage-formage", 7, P7a, "Usinage et formage (étape 2)", "Couper, percer, plier ou façonner le matériau.", "Utiliser une scie sauteuse électrique pour suivre précisément le trait rectangulaire tracé.", { termeCours: "Usinage et formage" });
  N("c7-finition", 7, P7a, "Finition (étape 3)", "Poncer, peindre, décorer ou vérifier les dimensions finales.", "Frotter les rebords coupés avec du papier de verre fin pour enlever les éclats de bois dangereux.", { termeCours: "Finition" });
  N("c7-gamme-tablier", 7, P7b, "Gamme de fabrication du tablier de pont",
    "Pièce : tablier pont. Matériau : planche de bois de 50cm x 50cm. 1.0 Mesurage et traçage. 1.1 Tracer un rectangle de 50cm par 20 cm (matériel : règle, crayon ; 5 minutes). 2.0 Usinage et formage. 2.1 Couper le bois sur la ligne (matériel : scie à bois ; 15 minutes). 3.0 Finition (matériel : bloc à poncer et papier émeri). 3.1 Passer le papier à sabler sur les côtés coupées (matériel : râpe à bois ; 10 minutes).", null,
    { compose: true, lignes: [
      { nr: "1.0", operation: "Mesurage et traçage", materiel: "", temps: "" },
      { nr: "1.1", operation: "Tracer un rectangle de 50cm par 20 cm", materiel: "Règle, crayon", temps: "5 minutes" },
      { nr: "2.0", operation: "Usinage et formage", materiel: "", temps: "" },
      { nr: "2.1", operation: "Couper le bois sur la ligne", materiel: "Scie à bois", temps: "15 minutes" },
      { nr: "3.0", operation: "Finition", materiel: "Bloc à poncer et papier émeri", temps: "" },
      { nr: "3.1", operation: "Passer le papier à sabler sur les côtés coupées", materiel: "Râpe à bois", temps: "10 minutes" } ] });

  /* ---------- 8. L'énergie : formes et transformations ---------- */
  var P8a = "Les formes d'énergie utiles", P8b = "Les transformations de l'énergie";
  N("c8-mecanique", 8, P8a, "Énergie mécanique", "Liée au mouvement ou à la position d'un objet.", "L'eau qui s'écoule avec force du haut d'une chute d'eau naturelle.", { termeCours: "Mécanique" });
  N("c8-thermique", 8, P8a, "Énergie thermique", "Énergie sous forme de chaleur.", "La chaleur intense dégagée par les éléments radiants en céramique d'un four grille-pain.", { termeCours: "Thermique" });
  N("c8-lumineuse", 8, P8a, "Énergie lumineuse", "Énergie transportée par la lumière.", "Les rayons de lumière émis par les diodes électroluminescentes d'un écran de télévision.", { termeCours: "Lumineuse" });
  N("c8-electrique", 8, P8a, "Énergie électrique", "Liée au déplacement des électrons dans un conducteur.", "Le courant circulant de la prise murale jusqu'au bloc d'alimentation d'une console de jeu.", { termeCours: "Électrique" });
  N("c8-transformations", 8, P8b, "Transformation de l'énergie", "Les systèmes transforment une énergie d'origine en une énergie finale utile grâce à des moyens technologiques.", "Un panneau solaire photovoltaïque transforme l'énergie lumineuse du soleil en énergie électrique.");
  N("c8-centrale-hydro", 8, P8b, "Centrale hydroélectrique", "Une centrale hydroélectrique utilise l'énergie mécanique de l'eau pour faire tourner ses turbines et générer de l'énergie électrique par l'alternateur.", null,
    { compose: true, chaine: ["Énergie primaire (barrage, eau, énergie hydraulique)", "Énergie mécanique (force motrice)", "Turbine", "Énergie mécanique", "Alternateur", "Énergie électrique"] });
  N("c8-centrale-nucleaire", 8, P8b, "Centrale thermique nucléaire", "Uranium → (énergie nucléaire) → Réacteur → (énergie thermique) → Générateur de vapeur → (énergie mécanique) → Alternateur → énergie électrique.", null,
    { compose: true, chaine: ["Uranium", "Énergie nucléaire", "Réacteur", "Énergie thermique", "Générateur de vapeur", "Énergie mécanique", "Alternateur", "Énergie électrique"] });

  /* ---------- 9. Les machines simples ---------- */
  var P9a = "Les machines simples", P9b = "Le levier et ses trois types", P9c = "Roue, poulie et cabestan";
  N("c9-machine-simple", 9, P9a, "Machine simple", "Une machine simple est un dispositif mécanique comprenant peu de pièces qui permet de réduire la force nécessaire pour accomplir un travail.", null,
    { liste: ["Levier", "Roue", "Plan incliné", "Coin", "Poulie", "Vis"] });
  N("c9-plan-incline", 9, P9a, "Plan incliné", "Surface en pente qui réduit l'effort requis pour monter une charge.", "La rampe d'accès en métal installée à l'arrière d'un camion de livraison de meubles.");
  N("c9-coin", 9, P9a, "Coin", "Machine simple formée de deux plans inclinés réunis en pointe (forme de V), qui sert à fendre, à séparer ou à soulever légèrement.", "Une hache métallique utilisée pour fendre des blocs de bois de chauffage.", { definitionAjoutee: true });
  N("c9-vis", 9, P9a, "Vis", "Machine simple formée d'un plan incliné enroulé autour d'un cylindre.", "Un tire-bouchon hélicoïdal utilisé pour s'enfoncer sans effort dans un bouchon de liège.", { definitionAjoutee: true });
  N("c9-levier", 9, P9b, "Levier", "Pièce rigide pivotant autour d'un point d'appui fixe.", "Un pied-de-biche en métal utilisé pour arracher un vieux clou rouillé d'une planche de bois.");
  N("c9-levier-elements", 9, P9b, "Les éléments d'un levier", "Un levier possède toujours trois éléments clés : le point d'appui (le pivot), la force motrice (l'effort appliqué) et la force résistante (la charge à déplacer). Le nom du levier dépend toujours de l'élément qui se trouve au milieu.", null);
  N("c9-levier-inter-appui", 9, P9b, "Levier inter-appui",
    "Position : Le point d'appui est situé au milieu. Emplacement : Entre la force motrice et la force résistante. Effet : Il augmente la force ou la distance mécanique.",
    "Une paire de ciseaux ou une balançoire à bascule.", { compose: true });
  N("c9-levier-inter-resistant", 9, P9b, "Levier inter-résistant",
    "Position : La force résistante (la charge) est située au milieu. Emplacement : Entre le point d'appui et la force motrice. Effet : Il multiplie la force pour soulever des charges lourdes.",
    "Une brouette ou un casse-noix.", { compose: true });
  N("c9-levier-inter-moteur", 9, P9b, "Levier inter-moteur",
    "Position : La force motrice (l'effort) est située au milieu. Emplacement : Entre le point d'appui et la force résistante. Effet : Il augmente la vitesse et l'amplitude du mouvement.",
    "Une pince à épiler ou un bâton de hockey.", { compose: true });
  N("c9-roue", 9, P9c, "Roue", "Utilise la différence de taille entre l'axe et le tambour pour multiplier la force ou la distance.", "Le volant de direction d'un autobus facilitant le virage des roues lourdes par le conducteur.");
  N("c9-poulie", 9, P9c, "Poulie", "Roue rainurée recevant une corde, facilitant le levage d'une charge en changeant la direction de la force.", "Le mécanisme situé en haut d'un mât de drapeau permettant de lever la bannière depuis le sol.");
  N("c9-cabestan", 9, P9c, "Cabestan", "En appliquant une force sur le contour de la roue, on peut exercer indirectement une grande force sur l'essieu. C'est le principe du cabestan.", "Trois personnes autour d'un cabestan sur un bateau (photo du cours).");

  /* ---------- 10. Les mécanismes de transmission du mouvement ---------- */
  var P10 = "Les mécanismes de transmission";
  N("c10-transmission", 10, P10, "Mécanisme de transmission", "Ces mécanismes transmettent le même type de mouvement d'une pièce à une autre.", null, { entree: "rotation", sortie: "rotation", transmet: true });
  N("c10-roues-friction", 10, P10, "Roues de friction", "Deux roues lisses en contact direct qui tournent en sens inverse par adhérence.", "Le galet rotatif d'une dynamo de vélo qui tourne en appuyant contre le flanc en caoutchouc du pneu.",
    { entree: "rotation", sortie: "rotation", transmet: true, utilisations: "Galet de dynamo et roue de vélo, plateau de tourne-disque…" });
  N("c10-engrenages", 10, P10, "Engrenages", "Roues dentées s'emboîtant directement pour éviter tout glissement.", "Le mécanisme interne métallique trouvé à l'intérieur d'une montre mécanique classique à aiguilles.",
    { entree: "rotation", sortie: "rotation", transmet: true, utilisations: "Batteur à œufs, Essoreuse à salade, Montre, réveil, Jouets, Boîte de vitesse…" });
  N("c10-roues-chaine", 10, P10, "Roues dentées et chaîne", "Transmission de rotation entre des roues éloignées à l'aide d'une chaîne.", "Le système de dérailleur d'un vélo reliant le pédalier à la roue arrière.",
    { entree: "rotation", sortie: "rotation", transmet: true, utilisations: "Bicyclette, vélomoteur, moto…" });
  N("c10-poulies-courroie", 10, P10, "Poulies et courroie", "Transmission de rotation entre des roues lisses éloignées à l'aide d'une courroie flexible.", "La courroie en caoutchouc reliant l'arbre d'un moteur électrique au tambour rotatif d'une sécheuse domestique.",
    { entree: "rotation", sortie: "rotation", transmet: true, utilisations: "Magnétoscope, Banc de scie, Moulin, machine à laver, voiture, téléski…" });
  N("c10-cardan", 10, P10, "Cardan", "Permet de transmettre une rotation entre deux axes dont l'alignement change.", "L'arbre d'entraînement mécanique situé sous un tracteur agricole reliant le moteur aux outils de coupe mobiles.",
    { entree: "rotation", sortie: "rotation", transmet: true });

  /* ---------- 11. Les mécanismes de transformation du mouvement ---------- */
  var P11a = "Les mécanismes de transformation", P11b = "Le tableau récapitulatif";
  N("c11-transformation", 11, P11a, "Mécanisme de transformation", "Contrairement aux mécanismes de transmission (qui gardent le même type de mouvement), les mécanismes de transformation modifient la nature du mouvement lorsqu'il passe d'une pièce à une autre (par exemple, transformer une rotation en translation, ou inversement).", null, { transmet: false });
  N("c11-pignon-cremaillere", 11, P11a, "Pignon et crémaillère", "Une roue dentée (le pignon) s'enclenche dans une barre dentée droite (la crémaillère). La rotation du pignon se transforme en translation de la crémaillère. Ce système est réversible.", "Le mécanisme de direction d'une automobile ou le système d'ouverture d'une barrière coulissante automatique.",
    { entree: "rotation", sortie: "translation", transmet: false, reversible: true, utilisations: "Tire-bouchon à bras, Train à crémaillère, Cric ou pont de levage…" });
  N("c11-vis-ecrou", 11, P11a, "Vis et écrou", "La vis tourne à l'intérieur d'un écrou fixe (ou l'inverse). La rotation de la vis entraîne le déplacement en ligne droite (translation) de l'écrou. Ce système est non réversible.", "Un cric de voiture manuel pour soulever le véhicule ou un bâton de baume à lèvres que l'on tourne pour faire monter le produit.",
    { entree: "rotation", sortie: "translation", transmet: false, reversible: false, utilisations: "Serre-joint, Cric, Étau, Pressoir…" });
  N("c11-bielle-manivelle", 11, P11a, "Bielle et manivelle", "Une pièce rotative (la manivelle) est reliée à une tige rigide (la bielle), elle-même connectée à un piston. Ce mécanisme transforme une rotation continue en une translation de va-et-vient (ou vice-versa). Ce système est réversible.", "Les pistons à l'intérieur d'un moteur de voiture à essence ou les roues des anciennes locomotives à vapeur.",
    { entree: "rotation", sortie: "translation", transmet: false, reversible: true, utilisations: "Machine à coudre, Locomotive à vapeur" });
  N("c11-came", 11, P11a, "Came et tige-poussoir", "Une pièce de forme irrégulière (la came) tourne et pousse de façon intermittente sur une tige droite (la tige-poussoir). La rotation de la came se transforme en mouvement de va-et-vient linéaire de la tige. Ce système est non réversible.", "Le mécanisme interne qui ouvre et ferme les valves d'injection dans un moteur thermique ou les automates en bois dont les figurines montent et descendent.",
    { entree: "rotation", sortie: "translation", transmet: false, reversible: false, utilisations: "Machine à coudre, Jouet automate, moteur à explosion, martinet de forge… (came / tige guidée et excentrique / tige guidée)" });
  N("c11-vis-sans-fin", 11, P11a, "Vis sans fin et roue dentée (crémaillère)", "Une vis sans fin (une vis dont les filets ressemblent à une spirale infinie) s'engrène directement sur les dents d'une crémaillère rectiligne. La rotation de la vis déplace la crémaillère en ligne droite. Ce système est non réversible.", "Les mécanismes de réglage précis de certaines machines industrielles ou les systèmes lourds de levage de barrières de sécurité.",
    { entree: "rotation", sortie: "translation", transmet: false, reversible: false, utilisations: "Étau, Clé à mollette, Collier de serrage…" });
  N("c11-poulie-corde", 11, P11b, "Poulie et corde", "Mécanisme du tableau récapitulatif : mouvements réversibles de rotation et de translation (poulie et corde).", "Treuil (puits), grue, démarreur à fil de moteur (tondeuse), moulinet de pêche…",
    { definitionAjoutee: true, entree: "rotation", sortie: "translation", transmet: false, reversible: true, utilisations: "Treuil (puits), grue, Démarreur à fil de moteur (tondeuse), Moulinet de pêche…" });

  LM.savoir.notions = L;
  var index = {};
  for (var i = 0; i < L.length; i++) index[L[i].id] = L[i];
  LM.savoir.notion = function (id) { return index[id] || null; };
})();
