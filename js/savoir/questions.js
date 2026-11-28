/* C2 — Questions du jeu. Pour chaque notion : au moins 4 questions justes (QCM, vrai/faux,
   compléter, exemple <-> notion, intrus, transmet ou transforme, mouvement en entrée / en sortie).
   Une partie est fabriquée à partir des notions (définitions et exemples MOT POUR MOT du cours),
   le reste est écrit à la main. Format d'une question :
   { id, notion, type, enonce, choix:[...], bonne:<index>, explication, fixe:<bool> }
   Chaque explication cite la définition du cours. */
window.LM = window.LM || {};
(function () {
  "use strict";
  LM.savoir = LM.savoir || {};
  var notions = LM.savoir.notions;
  var Q_ALL = [];
  var compte = {};

  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003; return h; }
  function coursDe(n) { return " Cours — " + n.terme + " : " + n.definition; }

  /* Ajoute une question. bonne = texte de la bonne réponse, mauv = tableau de mauvaises réponses. */
  function ajouter(id, type, enonce, bonne, mauv, expl, fixe) {
    var n = LM.savoir.notion(id);
    if (!n) throw new Error("questions.js : notion inconnue " + id);
    compte[id] = (compte[id] || 0) + 1;
    var choix = mauv.slice();
    var pos = fixe ? 0 : (hash(id) + compte[id]) % (choix.length + 1);
    choix.splice(pos, 0, bonne);
    if (fixe) { choix = bonne === "Vrai" ? ["Vrai", "Faux"] : ["Vrai", "Faux"]; pos = bonne === "Vrai" ? 0 : 1; }
    Q_ALL.push({ id: id + "-q" + compte[id], notion: id, type: type, enonce: enonce, choix: choix, bonne: pos,
      explication: (expl || "") + coursDe(n), fixe: !!fixe });
  }
  function Q(id, enonce, bonne, mauv, expl, type) { ajouter(id, type || "qcm", enonce, bonne, mauv, expl); }
  function E(id, mauv, expl) {
    var n = LM.savoir.notion(id);
    ajouter(id, "associer", "À quel terme du cours correspond cet exemple : « " + n.exemple + " » ?", n.terme, mauv, expl || "Cet exemple vient du cours.");
  }
  function C(id, enonce, bonne, mauv, expl) { ajouter(id, "completer", "Complète la définition : " + enonce, bonne, mauv, expl); }
  function V(id, enonce, vrai, expl) { ajouter(id, "vf", "Vrai ou faux ? " + enonce, vrai ? "Vrai" : "Faux", [], expl, true); }
  function I(id, enonce, intrus, mauv, expl) { ajouter(id, "intrus", enonce, intrus, mauv, expl); }

  /* ---------- Questions fabriquées à partir des notions ---------- */
  var SANS_T = { "c5-systeme": 1, "c5-systeme-eclairage": 1, "c7-gamme-fabrication": 1, "c7-gamme-tablier": 1, "c8-centrale-hydro": 1,
    "c9-machine-simple": 1, "c9-coin": 1, "c9-vis": 1, "c9-cabestan": 1, "c10-transmission": 1, "c11-transformation": 1, "c11-poulie-corde": 1 };
  var HORS_POOL = { "c9-coin": 1, "c9-vis": 1, "c9-machine-simple": 1, "c7-gamme-tablier": 1, "c5-systeme-eclairage": 1, "c11-poulie-corde": 1,
    "c10-transmission": 1, "c11-transformation": 1, "c8-transformations": 1, "c5-systeme": 1, "c7-gamme-fabrication": 1, "c9-cabestan": 1 };
  function famLevier(id) { return id === "c9-levier" ? 1 : (id.indexOf("c9-levier-inter") === 0 ? 2 : 0); }
  function candidat(n, m) {
    if (m.id === n.id || m.terme === n.terme || HORS_POOL[m.id]) return false;
    var a = famLevier(n.id), b = famLevier(m.id);
    if (a && b && a !== b) return false;
    if ((a === 1 || a === 2) && m.id === "c9-levier-elements") return false;
    if (n.id === "c9-levier" && b === 2) return false;
    return true;
  }
  function distracteurs(n, k) {
    var tiers = [[], [], [], []];
    notions.forEach(function (m) {
      if (!candidat(n, m)) return;
      var t = m.partie === n.partie && m.chapitre === n.chapitre ? 0 : m.chapitre === n.chapitre ? 1 : Math.abs(m.chapitre - n.chapitre) === 1 ? 2 : 3;
      tiers[t].push(m);
    });
    var out = [], off = hash(n.id);
    tiers.forEach(function (t) {
      for (var i = 0; i < t.length && out.length < k; i++) out.push(t[(i + off) % t.length]);
    });
    return out.slice(0, k);
  }
  var MV = ["rotation", "translation", "hélicoïdal", "aucun mouvement"];
  var MVTXT = { "rotation": "Rotation", "translation": "Translation", "hélicoïdal": "Hélicoïdal", "aucun mouvement": "Aucun mouvement" };
  notions.forEach(function (n) {
    if (!SANS_T[n.id]) {
      var d = distracteurs(n, 3);
      ajouter(n.id, "qcm", "Quel terme du cours correspond à cette définition : « " + n.definition + " » ?", n.terme, d.map(function (m) { return m.terme; }), "");
      /* vrai/faux : définition exacte ou définition échangée avec une autre notion proche */
      if (n.id !== "c8-transformations" || true) {
        var vrai = hash(n.id) % 2 === 0, autre = null;
        if (!vrai) {
          var cand = distracteurs(n, 8).filter(function (m) { return !SANS_T[m.id] && m.id !== "c8-transformations"; });
          autre = cand[0] || null;
          if (!autre) vrai = true;
        }
        if (vrai) V(n.id, "« " + n.terme + " : " + n.definition + " »", true, "Exact : c'est bien ce que dit le cours.");
        else V(n.id, "« " + n.terme + " : " + autre.definition + " »", false, "Faux : cette phrase décrit « " + autre.terme + " ». Pour « " + n.terme + " », le cours dit autre chose.");
      }
    }
    /* mécanismes : transmet ou transforme ? mouvement de sortie ? réversible ? */
    if (n.entree && n.id !== "c10-transmission") {
      ajouter(n.id, "transmet", "Transmet ou transforme ? « " + n.terme + " » est un mécanisme de…", n.transmet ? "Transmission (même type de mouvement)" : "Transformation (nature du mouvement modifiée)",
        [n.transmet ? "Transformation (nature du mouvement modifiée)" : "Transmission (même type de mouvement)"], "", false);
      ajouter(n.id, "mouvement", n.transmet ? "« " + n.terme + " » transmet le mouvement sans en changer la nature. Quel est ce mouvement (en entrée comme en sortie) ?" : "Pour « " + n.terme + " », si le mouvement en entrée est une rotation, quel est le mouvement en sortie ?", MVTXT[n.sortie],
        MV.filter(function (x) { return x !== n.sortie; }).map(function (x) { return MVTXT[x]; }), "");
    }
    if (typeof n.reversible === "boolean") {
      V(n.id, "Le système « " + n.terme + " » est réversible.", n.reversible, n.reversible ? "Exact : le cours dit que ce système est réversible." : "Faux : le cours dit que ce système est non réversible.");
    }
  });

  /* ---------- Chapitre 1 ---------- */
  E("c1-technologie", ["Les techniques", "Matériel", "Cahier des charges"]);
  C("c1-technologie", "La technologie, c'est l'___ de l'ensemble des outils, des machines, des procédés et des techniques.", "étude", ["fabrication", "vente", "dessin"]);
  V("c1-technologie", "La technologie étudie seulement les ordinateurs.", false, "Elle étudie l'ensemble des outils, des machines, des procédés et des techniques.");
  E("c1-techniques", ["La technologie", "Matériel", "Cahier des charges"]);
  C("c1-techniques", "Les techniques sont des ___ et des moyens pratiques utilisés pour fabriquer des objets ou réaliser un projet.", "méthodes", ["matériaux", "machines", "documents"]);
  Q("c1-techniques", "Parmi ces exemples, lequel est une TECHNIQUE (une méthode pour fabriquer) ?", "Le soudage au laser", ["Un tournevis électrique", "Le pétrole brut dans le sol", "Une barre d'aluminium"], "Le tournevis est du matériel, le pétrole une matière première, l'aluminium un matériau.", "associer");

  /* ---------- Chapitre 2 ---------- */
  E("c2-cahier-des-charges", ["Schéma de principe", "Schéma de construction", "Matériel"]);
  V("c2-cahier-des-charges", "Le cahier des charges est un dessin technique détaillé qui montre les pièces et les dimensions.", false, "Ça, c'est le schéma de construction. Le cahier des charges liste les besoins et les exigences.");
  Q("c2-cahier-des-charges", "Ton téléphone doit coûter moins de 500 $. Dans quel document écris-tu cette exigence financière ?", "Le cahier des charges", ["Le schéma de principe", "Le schéma de construction", "Le matériel"]);
  E("c2-schema-principe", ["Schéma de construction", "Cahier des charges", "Matériau"]);
  Q("c2-schema-principe", "Qu'est-ce qu'un schéma de principe montre surtout ?", "Comment l'objet fonctionne (forces et mouvements)", ["Les dimensions exactes de chaque pièce", "Le prix de l'objet", "Les étapes pour le fabriquer"]);
  V("c2-schema-principe", "Un schéma de principe est un dessin simplifié.", true, "Il explique le fonctionnement de l'objet de façon simplifiée.");
  E("c2-schema-construction", ["Schéma de principe", "Cahier des charges", "Matériau"]);
  V("c2-schema-construction", "Un schéma de construction montre les pièces, les dimensions et les matériaux nécessaires.", true);
  I("c2-schema-construction", "Trouve l'intrus : lequel n'est PAS un des trois documents requis pour fabriquer un objet ?", "Matériau", ["Cahier des charges", "Schéma de principe", "Schéma de construction"], "Les trois documents sont le cahier des charges, le schéma de principe et le schéma de construction.");
  E("c2-matiere-premiere", ["Matériau", "Matériel", "Les techniques"]);
  V("c2-matiere-premiere", "Une barre d'aluminium est une matière première.", false, "C'est un matériau : une substance déjà transformée par l'humain.");
  I("c2-matiere-premiere", "Trouve l'intrus : lequel n'est PAS une matière première ?", "Un fil de nylon", ["Le pétrole brut dans le sol", "Le minerai de fer", "Le coton dans les champs"], "Le fil de nylon est un matériau (transformé par l'humain).");
  E("c2-materiau", ["Matière première", "Matériel", "Cahier des charges"]);
  V("c2-materiau", "Un matériau est une substance naturelle qui n'a pas encore été transformée.", false, "Ça, c'est la matière première.");
  C("c2-materiau", "Un matériau est une substance ___ par l'humain, prête à être utilisée pour fabriquer un objet.", "transformée", ["trouvée", "achetée", "dessinée"]);
  E("c2-materiel", ["Matériau", "Matière première", "Schéma de construction"]);
  Q("c2-materiel", "Lequel de ces objets est du MATÉRIEL (un outil pour fabriquer) ?", "Un fer à souder", ["Un fil de nylon", "Le minerai de fer", "Une feuille de plastique expansé"], "Le fil de nylon et le plastique sont des matériaux, le minerai de fer est une matière première.", "associer");
  C("c2-materiel", "Le matériel, c'est l'ensemble des ___, machines et instruments servant à la fabrication.", "outils", ["matières", "documents", "techniques"]);

  /* ---------- Chapitre 3 ---------- */
  E("c3-tension", ["Compression", "Frottement", "Torsion"]);
  V("c3-tension", "Dans le cours, « tension » et « traction » désignent la même force.", true, "Le cours écrit « Tension (Traction) ».");
  Q("c3-tension", "Une tension agit sur la longueur d'un corps. Que fait-elle ?", "Elle l'étire", ["Elle l'écrase", "Elle le courbe", "Elle le fait tourner sur lui-même"]);
  E("c3-compression", ["Tension (Traction)", "Frottement", "Cisaillement"]);
  C("c3-compression", "La compression est une force qui ___ sur un corps pour l'écraser.", "pousse", ["tire", "tourne", "coupe"]);
  V("c3-compression", "La compression tire sur un corps pour l'étirer.", false, "Ça, c'est la tension. La compression pousse pour écraser.");
  E("c3-frottement", ["Tension (Traction)", "Compression", "Torsion"]);
  V("c3-frottement", "Le frottement aide les surfaces en contact à glisser plus vite.", false, "Le frottement s'oppose au mouvement.");
  Q("c3-frottement", "Entre quoi le frottement s'oppose-t-il au mouvement ?", "Entre deux surfaces en contact", ["Entre deux forces opposées", "Entre un corps et le vide", "Entre deux pièces éloignées"]);
  E("c3-allongement", ["Écrasement", "Flexion", "Torsion"]);
  Q("c3-allongement", "L'allongement se produit sous l'effet de quelle force ?", "Une tension", ["Une compression", "Un frottement", "Une force perpendiculaire"]);
  V("c3-allongement", "L'allongement est une diminution de la longueur.", false, "C'est une augmentation de la longueur.");
  E("c3-ecrasement", ["Allongement", "Flexion", "Cisaillement"]);
  Q("c3-ecrasement", "L'écrasement se produit sous l'effet de quelle force ?", "Une compression", ["Une tension", "Un frottement", "Une rotation"]);
  C("c3-ecrasement", "L'écrasement est une ___ d'une dimension sous l'effet d'une compression.", "diminution", ["augmentation", "courbure", "rotation"]);
  E("c3-flexion", ["Torsion", "Écrasement", "Cisaillement"]);
  Q("c3-flexion", "Une force perpendiculaire à une règle la courbe. Quel est cet effet ?", "La flexion", ["L'allongement", "La torsion", "L'écrasement"]);
  V("c3-flexion", "La flexion est une courbure sous l'effet d'une force perpendiculaire.", true);
  E("c3-torsion", ["Flexion", "Cisaillement", "Allongement"]);
  C("c3-torsion", "La torsion se produit quand deux forces opposées effectuent un mouvement de ___.", "rotation", ["translation", "traction", "friction"]);
  V("c3-torsion", "Il y a torsion quand deux forces parallèles opposées coupent un objet.", false, "Ça, c'est le cisaillement. La torsion, c'est un mouvement de rotation.");
  E("c3-cisaillement", ["Torsion", "Flexion", "Écrasement"]);
  V("c3-cisaillement", "Le cisaillement est produit par deux forces parallèles opposées.", true);
  C("c3-cisaillement", "Le cisaillement est produit par deux forces ___ opposées qui coupent ou déchirent.", "parallèles", ["perpendiculaires", "circulaires", "verticales"]);
  E("c3-deformation-elastique", ["Déformation permanente", "Rupture", "Allongement"]);
  Q("c3-deformation-elastique", "Un élastique s'étire puis reprend sa taille normale. Quelle conséquence sur le matériau ?", "Une déformation élastique", ["Une déformation permanente", "Une rupture", "Un cisaillement"]);
  V("c3-deformation-elastique", "Dans une déformation élastique, le matériau reprend sa forme initiale.", true);
  E("c3-deformation-permanente", ["Déformation élastique", "Rupture", "Frottement"]);
  V("c3-deformation-permanente", "Une déformation permanente disparaît dès que la force s'arrête.", false, "Elle reste même après l'arrêt de la force.");
  Q("c3-deformation-permanente", "Quelle est la différence entre déformation élastique et déformation permanente ?", "Élastique : le matériau reprend sa forme ; permanente : il reste déformé",
    ["Élastique : le matériau reste déformé ; permanente : il reprend sa forme", "Élastique : le matériau se brise ; permanente : il reprend sa forme", "Il n'y a aucune différence"]);
  E("c3-rupture", ["Déformation permanente", "Déformation élastique", "Frottement"]);
  Q("c3-rupture", "Quand la force exercée est trop grande, que finit-il par arriver au matériau ?", "Il se brise : c'est la rupture", ["Il reprend toujours sa forme initiale", "Il reste simplement déformé", "Il s'allonge sans limite"]);
  I("c3-rupture", "Trouve l'intrus : lequel n'est PAS une conséquence sur les matériaux ?", "Torsion", ["Déformation élastique", "Déformation permanente", "Rupture"], "La torsion est un effet (contrainte) des forces, pas une conséquence sur le matériau.");

  /* ---------- Chapitre 4 ---------- */
  E("c4-translation", ["Rotation", "Hélicoïdal", "Guidage"]);
  Q("c4-translation", "Un tiroir qu'on ouvre en le tirant tout droit fait quel mouvement ?", "Une translation", ["Une rotation", "Un mouvement hélicoïdal", "Aucun mouvement"]);
  V("c4-translation", "La translation est un déplacement circulaire.", false, "La translation est un déplacement en ligne droite.");
  E("c4-rotation", ["Translation", "Hélicoïdal", "Guidage"]);
  C("c4-rotation", "La rotation est un déplacement ___ autour d'un axe fixe.", "circulaire", ["rectiligne", "hélicoïdal", "aléatoire"]);
  Q("c4-rotation", "Une rotation se fait autour de quoi ?", "D'un axe fixe", ["D'une ligne droite", "D'une rainure", "D'un piston"]);
  E("c4-helicoidal", ["Translation", "Rotation", "Liaison mobile"]);
  Q("c4-helicoidal", "Une vis qu'on enfonce dans le bois tourne ET avance. Quel est son mouvement ?", "Hélicoïdal", ["Translation", "Rotation", "Aucun mouvement"]);
  C("c4-helicoidal", "Le mouvement hélicoïdal combine une ___ et une translation le long du même axe.", "rotation", ["flexion", "compression", "courbure"]);
  E("c4-fixe", ["Liaison mobile", "Guidage", "Translation"]);
  Q("c4-fixe", "Dans une liaison fixe, que peuvent faire les pièces liées l'une par rapport à l'autre ?", "Rien : aucun mouvement n'est possible", ["Tourner autour d'un axe seulement", "Glisser dans un guide seulement", "Bouger librement dans l'espace"]);
  V("c4-fixe", "Les deux branches d'une paire de pinces de cuisine sont liées par une liaison fixe.", false, "Les branches des pinces bougent : la liaison est mobile.");
  E("c4-mobile", ["Liaison fixe", "Guidage", "Translation"]);
  V("c4-mobile", "Dans une liaison mobile, les pièces peuvent bouger les unes par rapport aux autres.", true);
  C("c4-mobile", "Dans une liaison mobile, les pièces peuvent ___ les unes par rapport aux autres.", "bouger", ["rester immobiles", "se souder", "s'écraser"]);
  E("c4-permanente", ["Liaison non permanente", "Liaison mobile", "Guidage"]);
  Q("c4-permanente", "Que risque-t-on en séparant deux pièces unies par une liaison permanente ?", "D'endommager l'objet ou la liaison", ["Rien du tout", "De les séparer sans rien briser", "De les rendre plus longues"]);
  V("c4-permanente", "Une liaison permanente permet de séparer facilement les pièces sans rien briser.", false, "Ça, c'est la liaison non permanente.");
  E("c4-non-permanente", ["Liaison permanente", "Liaison mobile", "Guidage"]);
  Q("c4-non-permanente", "Quelle liaison permet de séparer les pièces facilement sans rien briser ?", "La liaison non permanente", ["La liaison permanente", "La liaison soudée", "La liaison collée à jamais"]);
  V("c4-non-permanente", "Un couvercle vissable est un exemple de liaison permanente.", false, "On le dévisse sans rien briser : c'est une liaison non permanente.");
  Q("c4-guidage", "Les deux rainures métalliques d'une fenêtre coulissante guident la vitre en…", "Translation", ["Rotation", "Hélicoïdal", "Liaison fixe"], "Exemple en translation du cours.", "associer");
  Q("c4-guidage", "L'axe en acier au milieu de la roue d'une brouette est un guidage en…", "Rotation", ["Translation", "Hélicoïdal", "Liaison fixe"], "Exemple en rotation du cours.", "associer");
  Q("c4-guidage", "Les filets gravés dans le goulot d'une bouteille de boisson gazeuse sont un guidage…", "Hélicoïdal", ["En translation", "En rotation", "Fixe"], "Exemple hélicoïdal du cours.", "associer");

  /* ---------- Chapitre 5 ---------- */
  Q("c5-systeme", "Un système est un ensemble d'éléments assemblés pour accomplir quoi ?", "Une fonction précise", ["Un budget précis", "Un matériau précis", "Une forme précise"]);
  V("c5-systeme", "Un système est un seul objet sans aucune pièce assemblée.", false, "C'est un ensemble d'éléments assemblés.");
  C("c5-systeme", "Un système est un ensemble d'éléments ___ pour accomplir une fonction précise.", "assemblés", ["séparés", "dessinés", "achetés"]);
  I("c5-systeme", "Trouve l'intrus : lequel n'est PAS une des cinq caractéristiques d'un système ?", "Matériel", ["Intrant", "Procédé", "Commande"], "Les cinq caractéristiques : fonction globale, intrant, procédé, extrant, commande.");
  ajouter("c5-fonction-globale", "associer", "Une cafetière électrique doit brasser du café chaud. Quel terme du cours désigne ce but du système ?", "Fonction globale", ["Intrant", "Extrant", "Commande"], "Exemple du cours.");
  Q("c5-fonction-globale", "Quelle est la fonction globale du système d'éclairage (tableau du cours) ?", "Éclairer", ["Électricité", "Lumière", "Interrupteur"], "Électricité = intrant, lumière = extrant, interrupteur = commande.");
  E("c5-intrant", ["Extrant", "Procédé", "Commande"]);
  Q("c5-intrant", "Dans le système d'éclairage du cours, quel est l'intrant ?", "Électricité", ["Lumière", "Interrupteur", "Incandescences"]);
  V("c5-intrant", "L'intrant, c'est ce qui sort du système après son fonctionnement.", false, "Ça, c'est l'extrant. L'intrant entre dans le système.");
  E("c5-procede", ["Intrant", "Extrant", "Commande"]);
  Q("c5-procede", "Dans le système d'éclairage du cours, quel est le procédé ?", "Incandescences", ["Électricité", "Lumière", "Interrupteur"]);
  E("c5-extrant", ["Intrant", "Procédé", "Commande"]);
  Q("c5-extrant", "Dans le système d'éclairage du cours, quel est l'extrant ?", "Lumière", ["Électricité", "Interrupteur", "Incandescences"]);
  V("c5-extrant", "Le marc de café usagé est un extrant de la cafetière électrique.", true, "L'exemple du cours cite le café, le marc de café usagé et la vapeur d'eau.");
  E("c5-commande", ["Fonction globale", "Intrant", "Extrant"]);
  Q("c5-commande", "Dans le système d'éclairage du cours, quelle est la commande ?", "Interrupteur", ["Électricité", "Lumière", "Incandescences"]);
  C("c5-commande", "La commande est un ___ permettant de contrôler, d'allumer ou de régler le système.", "dispositif", ["intrant", "matériau", "document"]);
  Q("c5-systeme-eclairage", "Dans le tableau du cours, quelle est la fonction globale du système d'éclairage ?", "Éclairer", ["Chauffer", "Électricité", "Incandescences"]);
  Q("c5-systeme-eclairage", "Dans le tableau du cours, quel est l'intrant du système d'éclairage ?", "Électricité", ["Lumière", "Interrupteur", "Incandescences"]);
  Q("c5-systeme-eclairage", "Dans le système d'éclairage, que représente « Lumière » ?", "L'extrant", ["L'intrant", "La commande", "Le procédé"], "", "associer");
  Q("c5-systeme-eclairage", "Dans le système d'éclairage, que représente « Interrupteur » ?", "La commande", ["L'intrant", "L'extrant", "Le procédé"], "", "associer");
  Q("c5-systeme-eclairage", "Dans le système d'éclairage, que représente « Incandescences » ?", "Le procédé", ["L'intrant", "L'extrant", "La commande"], "", "associer");

  /* ---------- Chapitre 6 ---------- */
  E("c6-composante", ["Sous-système", "Système technologique", "Matériel"]);
  V("c6-composante", "Une composante est un ensemble de pièces qui remplit une fonction secondaire.", false, "Ça, c'est un sous-système. Une composante est une pièce ou un élément individuel.");
  C("c6-composante", "Une composante est une pièce, un mécanisme ou un ___ individuel qui fait partie d'un système.", "élément", ["document", "procédé", "intrant"]);
  E("c6-sous-systeme", ["Composante", "Commande", "Extrant"]);
  Q("c6-sous-systeme", "Quel type de fonction un sous-système remplit-il à l'intérieur d'un système plus grand ?", "Une fonction secondaire", ["La fonction globale de tout le système", "Aucune fonction", "Une fonction de commande uniquement"]);
  V("c6-sous-systeme", "Un sous-système est une seule pièce individuelle.", false, "C'est un ensemble de composantes.");

  /* ---------- Chapitre 7 ---------- */
  Q("c7-gamme-fabrication", "Une gamme de fabrication est un document technique qui détaille quoi ?", "La suite d'étapes à suivre pour fabriquer une pièce", ["Les besoins et le prix d'un objet", "Le fonctionnement de l'objet en forces et mouvements", "La liste des matières premières naturelles"]);
  Q("c7-gamme-fabrication", "Quelles sont les trois étapes de la gamme de fabrication, dans l'ordre ?", "Mesurage et traçage, usinage et formage, finition",
    ["Finition, usinage et formage, mesurage et traçage", "Usinage et formage, mesurage et traçage, finition", "Mesurage et traçage, finition, usinage et formage"], "", "ordre");
  V("c7-gamme-fabrication", "Une gamme de fabrication sert à fabriquer une pièce spécifique.", true);
  C("c7-gamme-fabrication", "Une gamme de fabrication est un document ___ détaillant la suite d'étapes à suivre pour fabriquer une pièce spécifique.", "technique", ["publicitaire", "financier", "scientifique"]);
  E("c7-mesurage-tracage", ["Usinage et formage (étape 2)", "Finition (étape 3)", "Cahier des charges"]);
  Q("c7-mesurage-tracage", "Quelle est la première étape d'une gamme de fabrication ?", "Mesurage et traçage", ["Usinage et formage", "Finition", "Assemblage"]);
  V("c7-mesurage-tracage", "On scie la planche pendant l'étape de mesurage et traçage.", false, "On scie (on coupe) à l'étape d'usinage et formage.");
  E("c7-usinage-formage", ["Mesurage et traçage (étape 1)", "Finition (étape 3)", "Matériel"]);
  V("c7-usinage-formage", "Percer un trou fait partie de l'usinage et formage.", true);
  Q("c7-usinage-formage", "Dans quelle étape (1, 2 ou 3) coupe-t-on, perce-t-on ou plie-t-on le matériau ?", "L'étape 2", ["L'étape 1", "L'étape 3", "Aucune des trois"]);
  E("c7-finition", ["Mesurage et traçage (étape 1)", "Usinage et formage (étape 2)", "Matériau"]);
  Q("c7-finition", "Quelle étape de la gamme vient en dernier ?", "Finition", ["Mesurage et traçage", "Usinage et formage", "Cahier des charges"]);
  V("c7-finition", "Peindre ou poncer une pièce fait partie de la finition.", true);
  Q("c7-gamme-tablier", "Dans la gamme de fabrication du tablier de pont, quel matériau est utilisé ?", "Une planche de bois de 50cm x 50cm", ["Une barre d'aluminium de 50 cm", "Une feuille de plastique de 50cm x 50cm", "Une planche de bois de 20cm x 20cm"]);
  Q("c7-gamme-tablier", "Quel matériel faut-il pour l'opération 1.1 (tracer un rectangle) ?", "Règle, crayon", ["Scie à bois", "Bloc à poncer et papier émeri", "Râpe à bois"]);
  Q("c7-gamme-tablier", "Combien de temps dure l'opération 2.1 « Couper le bois sur la ligne » ?", "15 minutes", ["5 minutes", "10 minutes", "20 minutes"]);
  Q("c7-gamme-tablier", "Quelle opération du tablier se fait avec une scie à bois ?", "Couper le bois sur la ligne", ["Tracer un rectangle de 50cm par 20 cm", "Passer le papier à sabler sur les côtés coupées", "Mesurage et traçage"]);
  Q("c7-gamme-tablier", "Quel rectangle trace-t-on dans la gamme du tablier de pont ?", "50cm par 20 cm", ["20cm par 20 cm", "50cm par 50cm", "10cm par 20 cm"]);
  Q("c7-gamme-tablier", "Dans quel ordre fait-on les opérations de la gamme du tablier ?", "Tracer le rectangle, couper le bois, passer le papier sur les côtés coupés",
    ["Couper le bois, tracer le rectangle, passer le papier sur les côtés coupés", "Passer le papier sur les côtés, tracer le rectangle, couper le bois", "Tracer le rectangle, passer le papier sur les côtés, couper le bois"], "", "ordre");

  /* ---------- Chapitre 8 ---------- */
  E("c8-mecanique", ["Énergie thermique", "Énergie lumineuse", "Énergie électrique"]);
  Q("c8-mecanique", "Une bille qui roule possède surtout de l'énergie… ", "Mécanique", ["Thermique", "Lumineuse", "Électrique"], "L'énergie mécanique est liée au mouvement ou à la position d'un objet.");
  V("c8-mecanique", "L'énergie mécanique est liée au mouvement ou à la position d'un objet.", true);
  E("c8-thermique", ["Énergie mécanique", "Énergie lumineuse", "Énergie électrique"]);
  Q("c8-thermique", "Quelle forme d'énergie est de la chaleur ?", "Thermique", ["Mécanique", "Lumineuse", "Électrique"]);
  V("c8-thermique", "L'énergie thermique est l'énergie transportée par la lumière.", false, "Ça, c'est l'énergie lumineuse.");
  E("c8-lumineuse", ["Énergie thermique", "Énergie mécanique", "Énergie électrique"]);
  Q("c8-lumineuse", "Les rayons du soleil qui arrivent sur la Terre transportent quelle forme d'énergie ?", "Lumineuse", ["Thermique", "Mécanique", "Électrique"]);
  V("c8-lumineuse", "L'énergie lumineuse est liée au déplacement des électrons dans un conducteur.", false, "Ça, c'est l'énergie électrique.");
  E("c8-electrique", ["Énergie mécanique", "Énergie thermique", "Énergie lumineuse"]);
  Q("c8-electrique", "L'énergie électrique est liée au déplacement de quoi ?", "Des électrons dans un conducteur", ["Des atomes d'uranium", "De la lumière dans l'air", "De l'eau dans un tuyau"]);
  C("c8-electrique", "L'énergie électrique est liée au déplacement des ___ dans un conducteur.", "électrons", ["photons", "engrenages", "câbles"]);
  Q("c8-transformations", "Un panneau solaire photovoltaïque transforme quelle énergie en quelle énergie ?", "Lumineuse en électrique", ["Électrique en lumineuse", "Thermique en mécanique", "Mécanique en électrique"], "", "transmet");
  Q("c8-transformations", "Dans une transformation d'énergie, l'énergie d'origine devient…", "Une énergie finale utile", ["Une matière première", "Un intrant", "Une composante"]);
  V("c8-transformations", "Un système peut transformer une énergie d'origine en une énergie finale utile.", true);
  Q("c8-centrale-hydro", "Dans une centrale hydroélectrique, qu'est-ce qui fait tourner les turbines ?", "L'énergie mécanique de l'eau", ["L'énergie thermique de la vapeur", "L'énergie lumineuse du soleil", "L'énergie nucléaire de l'uranium"]);
  Q("c8-centrale-hydro", "Quelle pièce génère l'énergie électrique dans la centrale hydroélectrique ?", "L'alternateur", ["La turbine", "Le barrage", "Le réacteur"]);
  Q("c8-centrale-hydro", "Quelle est la bonne suite dans la centrale hydroélectrique ?", "Eau (énergie hydraulique) → turbine → alternateur → énergie électrique",
    ["Alternateur → turbine → eau (énergie hydraulique) → énergie électrique", "Turbine → eau (énergie hydraulique) → énergie électrique → alternateur", "Eau (énergie hydraulique) → alternateur → turbine → énergie électrique"], "", "ordre");
  V("c8-centrale-hydro", "Une centrale hydroélectrique utilise l'énergie nucléaire de l'uranium.", false, "Elle utilise l'énergie mécanique de l'eau.");
  Q("c8-centrale-nucleaire", "Dans le diagramme de la centrale thermique nucléaire, par quoi commence la chaîne ?", "L'uranium", ["Le réacteur", "L'alternateur", "Le générateur de vapeur"]);
  Q("c8-centrale-nucleaire", "Quelle forme d'énergie sort du réacteur dans le diagramme du cours ?", "L'énergie thermique", ["L'énergie nucléaire", "L'énergie mécanique", "L'énergie lumineuse"]);
  Q("c8-centrale-nucleaire", "Quel appareil reçoit l'énergie mécanique et donne l'énergie électrique ?", "L'alternateur", ["Le réacteur", "Le générateur de vapeur", "L'uranium"]);
  Q("c8-centrale-nucleaire", "Dans le diagramme, de chacun des trois blocs part une flèche vers le bas. Quelle énergie y est indiquée ?", "Énergie thermique", ["Énergie lumineuse", "Énergie nucléaire", "Énergie électrique"]);

  /* ---------- Chapitre 9 ---------- */
  I("c9-machine-simple", "Trouve l'intrus : laquelle n'est PAS une des six machines simples du cours ?", "Engrenage", ["Levier", "Poulie", "Plan incliné"], "Les six : levier, roue, plan incliné, coin, poulie, vis.");
  Q("c9-machine-simple", "Combien de machines simples le cours illustre-t-il ?", "Six", ["Quatre", "Cinq", "Huit"]);
  V("c9-machine-simple", "Une machine simple permet de réduire la force nécessaire pour accomplir un travail.", true);
  C("c9-machine-simple", "Une machine simple permet de réduire la ___ nécessaire pour accomplir un travail.", "force", ["vitesse", "température", "distance"]);
  E("c9-plan-incline", ["Levier", "Poulie", "Roue"]);
  V("c9-plan-incline", "Un plan incliné réduit l'effort requis pour monter une charge.", true);
  Q("c9-plan-incline", "Quelles machines simples le cours présente-t-il avec le plan incliné ?", "Le coin et la vis", ["Le levier et la roue", "La poulie et le cabestan", "Le levier et la poulie"]);
  Q("c9-coin", "Une hache métallique qui fend des blocs de bois de chauffage illustre quelle machine simple ?", "Le coin", ["La poulie", "Le levier", "La roue"], "Exemple du cours.");
  Q("c9-coin", "Après quelle machine simple le cours présente-t-il le coin ?", "Le plan incliné", ["Le levier", "La poulie", "Le cabestan"]);
  V("c9-coin", "Le coin fait partie des six machines simples illustrées dans le cours.", true);
  V("c9-coin", "Le coin est une roue rainurée recevant une corde.", false, "Ça, c'est la poulie.");
  Q("c9-vis", "Un tire-bouchon hélicoïdal qui s'enfonce dans un bouchon de liège illustre quelle machine simple ?", "La vis", ["Le coin", "Le levier", "La poulie"], "Exemple du cours.");
  Q("c9-vis", "Quel mouvement fait une vis quand on la visse ?", "Hélicoïdal (rotation + translation)", ["Translation (glissement en ligne droite)", "Rotation (tourne sur place)", "Aucun mouvement (la vis reste fixe)"]);
  V("c9-vis", "La vis fait partie des six machines simples illustrées dans le cours.", true);
  V("c9-vis", "La vis est un levier à trois éléments clés.", false, "Le levier est une pièce rigide pivotant autour d'un point d'appui fixe.");
  E("c9-levier", ["Plan incliné", "Roue", "Poulie"]);
  Q("c9-levier", "Un levier pivote autour de quoi ?", "D'un point d'appui fixe", ["D'une corde fixée au plafond", "D'une rainure dans le sol", "D'une courroie en caoutchouc"]);
  C("c9-levier", "Un levier est une pièce ___ pivotant autour d'un point d'appui fixe.", "rigide", ["souple", "dentée", "rainurée"]);
  Q("c9-levier-elements", "Quels sont les trois éléments clés d'un levier ?", "Point d'appui, force motrice, force résistante", ["Point d'appui, force motrice, frottement", "Axe, tambour, corde", "Pignon, crémaillère, force résistante"]);
  Q("c9-levier-elements", "Dans un levier, qu'est-ce que la force motrice ?", "L'effort appliqué", ["La charge à déplacer", "Le pivot", "Le frottement"]);
  Q("c9-levier-elements", "Dans un levier, qu'est-ce que la force résistante ?", "La charge à déplacer", ["L'effort appliqué", "Le pivot", "La corde"]);
  Q("c9-levier-elements", "Le nom du levier dépend toujours de quoi ?", "De l'élément qui se trouve au milieu", ["De sa longueur totale en centimètres", "De son matériau de fabrication", "De l'élément le plus lourd des trois"]);
  E("c9-levier-inter-appui", ["Levier inter-résistant", "Levier inter-moteur", "Plan incliné"]);
  Q("c9-levier-inter-appui", "Dans une balançoire à bascule, qu'est-ce qui se trouve au milieu ?", "Le point d'appui", ["La force motrice", "La force résistante", "La corde"]);
  Q("c9-levier-inter-appui", "Quel est l'effet du levier inter-appui ?", "Il augmente la force ou la distance mécanique", ["Il multiplie la force pour soulever des charges lourdes", "Il augmente la vitesse et l'amplitude du mouvement", "Il change la direction de la force"]);
  E("c9-levier-inter-resistant", ["Levier inter-appui", "Levier inter-moteur", "Plan incliné"]);
  Q("c9-levier-inter-resistant", "Dans un levier inter-résistant, qu'est-ce qui se trouve au milieu ?", "La force résistante (la charge)", ["Le point d'appui (le pivot)", "La force motrice (l'effort)", "La corde (le câble)"]);
  V("c9-levier-inter-resistant", "Dans le levier inter-résistant, le point d'appui est situé au milieu.", false, "Au milieu, c'est la force résistante (la charge).");
  E("c9-levier-inter-moteur", ["Levier inter-appui", "Levier inter-résistant", "Plan incliné"]);
  Q("c9-levier-inter-moteur", "Dans un levier inter-moteur, qu'est-ce qui se trouve au milieu ?", "La force motrice (l'effort)", ["Le point d'appui (le pivot)", "La force résistante (la charge)", "La poulie (roue rainurée)"]);
  V("c9-levier-inter-moteur", "Un bâton de hockey est un exemple de levier inter-moteur.", true, "Exemple du cours : une pince à épiler ou un bâton de hockey.");
  E("c9-roue", ["Poulie", "Levier", "Plan incliné"]);
  Q("c9-roue", "La roue (machine simple) utilise la différence de taille entre quoi et quoi ?", "L'axe et le tambour", ["Le pignon et la crémaillère", "La corde et la poulie", "Le coin et la vis"]);
  V("c9-roue", "La roue permet de multiplier la force ou la distance.", true);
  E("c9-poulie", ["Roue", "Levier", "Cabestan"]);
  Q("c9-poulie", "Qu'est-ce que la poulie change dans la force ?", "Sa direction", ["Son intensité seulement", "Sa durée", "Sa nature"]);
  V("c9-poulie", "Une poulie est une roue rainurée recevant une corde.", true);
  Q("c9-cabestan", "Que fait-on pour exercer une grande force sur l'essieu avec un cabestan ?", "On applique une force sur le contour de la roue", ["On pousse directement sur l'essieu", "On applique la force au centre de la roue", "On immobilise la roue pour la bloquer"]);
  Q("c9-cabestan", "Où voit-on un cabestan dans le cours ?", "Sur un bateau", ["Dans une montre", "Sous un tracteur", "Dans une brouette"]);
  V("c9-cabestan", "Avec le cabestan, on exerce indirectement une grande force sur l'essieu en appliquant une force sur le contour de la roue.", true);
  C("c9-cabestan", "En appliquant une force sur le ___ de la roue, on peut exercer indirectement une grande force sur l'essieu.", "contour", ["centre", "essieu", "sol"]);

  /* ---------- Chapitre 10 ---------- */
  Q("c10-transmission", "Un mécanisme de transmission transmet quoi d'une pièce à une autre ?", "Le même type de mouvement", ["Un autre type de mouvement", "De la chaleur", "De la lumière"]);
  Q("c10-transmission", "Lequel de ces mécanismes est un mécanisme de transmission ?", "Engrenages", ["Vis et écrou", "Bielle et manivelle", "Came et tige-poussoir"], "", "transmet");
  I("c10-transmission", "Trouve l'intrus : lequel n'est PAS un mécanisme de transmission ?", "Pignon et crémaillère", ["Engrenages", "Roues de friction", "Cardan"], "Pignon et crémaillère transforme une rotation en translation.");
  Q("c10-transmission", "Pour des engrenages, quel est le mouvement en entrée et en sortie ?", "Rotation → rotation", ["Rotation → translation", "Translation → rotation", "Translation → translation"], "", "mouvement");
  E("c10-roues-friction", ["Engrenages", "Roues dentées et chaîne", "Poulies et courroie"]);
  Q("c10-roues-friction", "Comment tournent les deux roues de friction ?", "En sens inverse, par adhérence", ["Dans le même sens, grâce à des dents", "En sens inverse, grâce à des dents", "Dans le même sens, grâce à une corde"]);
  Q("c10-roues-friction", "Dans le tableau du cours, quel exemple d'utilisation va avec les roues à friction ?", "Plateau de tourne-disque", ["Batteur à œufs", "Serre-joint", "Locomotive à vapeur"], "", "associer");
  E("c10-engrenages", ["Roues de friction", "Roues dentées et chaîne", "Cardan"]);
  Q("c10-engrenages", "Grâce à leurs dents, qu'est-ce que les engrenages évitent ?", "Le glissement", ["La rotation", "Le mouvement", "La chaleur"]);
  Q("c10-engrenages", "Dans le tableau du cours, quel exemple d'utilisation va avec les engrenages ?", "Batteur à œufs", ["Serre-joint", "Treuil (puits)", "Clé à mollette"], "", "associer");
  E("c10-roues-chaine", ["Engrenages", "Poulies et courroie", "Cardan"]);
  Q("c10-roues-chaine", "Que relie la chaîne dans ce mécanisme ?", "Des roues dentées éloignées", ["Des roues lisses éloignées", "Deux roues en contact direct", "Deux axes dont l'alignement change"]);
  Q("c10-roues-chaine", "Dans le tableau du cours, quel exemple d'utilisation va avec roue dentée / chaîne ?", "Moto", ["Montre", "Pressoir", "Treuil (puits)"], "", "associer");
  E("c10-poulies-courroie", ["Roues de friction", "Roues dentées et chaîne", "Cardan"]);
  Q("c10-poulies-courroie", "Avec une courroie droite, comment tournent les deux poulies ?", "Dans le même sens", ["Dans des sens opposés", "Une seule tourne", "Elles ne tournent pas"], "Selon le schéma du cours : courroie droite = même sens, courroie croisée = sens opposés.");
  V("c10-poulies-courroie", "Avec une courroie croisée, les deux poulies tournent dans des sens opposés.", true, "Schéma du cours : A horaire, B anti-horaire.");
  Q("c10-poulies-courroie", "Dans le tableau du cours, quel exemple d'utilisation va avec poulies / courroie ?", "Téléski", ["Bicyclette", "Montre", "Étau"], "", "associer");
  E("c10-cardan", ["Engrenages", "Roues dentées et chaîne", "Poulies et courroie"]);
  C("c10-cardan", "Le cardan transmet une rotation entre deux axes dont l'___ change.", "alignement", ["épaisseur", "longueur", "poids"]);
  V("c10-cardan", "Le cardan transforme une rotation en translation.", false, "Le cardan transmet une rotation : c'est un mécanisme de transmission.");

  /* ---------- Chapitre 11 ---------- */
  Q("c11-transformation", "Quelle est la différence entre un mécanisme de transmission et un mécanisme de transformation ?", "Transmission : même type de mouvement ; transformation : la nature du mouvement change",
    ["Transmission : la nature du mouvement change ; transformation : même type de mouvement", "Il n'y a aucune différence", "La transmission utilise toujours de l'électricité"]);
  Q("c11-transformation", "Lequel de ces mécanismes transforme le mouvement ?", "Bielle et manivelle", ["Engrenages", "Cardan", "Roues de friction"], "", "transmet");
  V("c11-transformation", "Un mécanisme de transformation peut transformer une rotation en translation.", true);
  C("c11-transformation", "Les mécanismes de transformation modifient la ___ du mouvement lorsqu'il passe d'une pièce à une autre.", "nature", ["taille", "durée", "masse"]);
  Q("c11-pignon-cremaillere", "Le mécanisme de direction d'une automobile utilise quel système ?", "Pignon et crémaillère", ["Vis et écrou", "Came et tige-poussoir", "Bielle et manivelle"], "Exemple du cours.", "associer");
  Q("c11-pignon-cremaillere", "Quand le pignon tourne, que fait la crémaillère ?", "Elle se déplace en ligne droite (translation)", ["Elle tourne sur elle-même dans le sens inverse", "Elle reste immobile, seul le pignon bouge", "Elle vibre sur place sans avancer"]);
  Q("c11-pignon-cremaillere", "Dans le tableau du cours, quel exemple d'utilisation va avec roue dentée / crémaillère ?", "Train à crémaillère", ["Serre-joint de menuisier", "Moulin à vent", "Moto de course"], "", "associer");
  Q("c11-vis-ecrou", "Un bâton de baume à lèvres qu'on tourne pour faire monter le produit utilise quel mécanisme ?", "Vis et écrou", ["Pignon et crémaillère", "Came et tige-poussoir", "Engrenages"], "Exemple du cours.", "associer");
  Q("c11-vis-ecrou", "Dans un système vis et écrou, que fait la rotation de la vis ?", "Elle déplace l'écrou en ligne droite (translation)", ["Elle fait tourner l'écrou en sens inverse", "Elle transforme l'écrou en came", "Rien : l'écrou reste immobile"]);
  Q("c11-vis-ecrou", "Dans le tableau du cours, quel exemple d'utilisation va avec vis / écrou ?", "Serre-joint", ["Batteur à œufs", "Train à crémaillère", "Locomotive à vapeur"], "", "associer");
  E("c11-bielle-manivelle", ["Came et tige-poussoir", "Pignon et crémaillère", "Vis et écrou"]);
  Q("c11-bielle-manivelle", "Que relie la bielle ?", "La manivelle à un piston", ["La came à une tige", "Le pignon à une crémaillère", "La vis à un écrou"]);
  Q("c11-bielle-manivelle", "Dans le tableau du cours, quel exemple d'utilisation va avec bielle / manivelle ?", "Locomotive à vapeur", ["Pressoir à raisins", "Moto de course", "Téléski de montagne"], "", "associer");
  E("c11-came", ["Bielle et manivelle", "Pignon et crémaillère", "Vis et écrou"]);
  Q("c11-came", "De quelle façon la came pousse-t-elle la tige-poussoir ?", "De façon intermittente", ["De façon continue sans arrêt", "Une seule fois pour toujours", "Jamais"]);
  Q("c11-came", "Dans le tableau du cours, quel exemple d'utilisation va avec came / tige guidée ?", "Martinet de forge", ["Étau de menuisier", "Montre à aiguilles", "Bicyclette de route"], "", "associer");
  E("c11-vis-sans-fin", ["Vis et écrou", "Pignon et crémaillère", "Came et tige-poussoir"]);
  Q("c11-vis-sans-fin", "Les filets d'une vis sans fin ressemblent à quoi ?", "Une spirale infinie", ["Un cercle fermé", "Une ligne droite", "Un triangle"]);
  Q("c11-vis-sans-fin", "Dans le tableau du cours, quel exemple d'utilisation va avec vis sans fin / crémaillère ?", "Clé à mollette", ["Batteur à œufs", "Train à crémaillère", "Locomotive à vapeur"], "", "associer");
  Q("c11-poulie-corde", "D'après le tableau du cours, comment sont les mouvements de poulie / corde ?", "Réversibles, entre rotation et translation", ["Non réversibles, de rotation en rotation", "De rotation en rotation seulement", "De translation en translation"]);
  Q("c11-poulie-corde", "Dans le tableau du cours, quel exemple d'utilisation va avec poulie / corde ?", "Treuil (puits)", ["Batteur à œufs", "Tire-bouchon à bras", "Serre-joint"], "", "associer");
  Q("c11-poulie-corde", "Un moulinet de pêche appartient, dans le tableau du cours, à quel système ?", "Poulie / corde", ["Engrenage", "Roue dentée / chaîne", "Came / tige guidée"], "", "associer");
  V("c11-poulie-corde", "Dans le tableau, poulie / corde fait partie des mouvements réversibles de rotation et de translation.", true);

  /* ---------- Accès ---------- */
  LM.savoir.toutesLesQuestions = Q_ALL;
  LM.savoir._questionsDe = function (id) { return Q_ALL.filter(function (q) { return q.notion === id; }); };
})();
