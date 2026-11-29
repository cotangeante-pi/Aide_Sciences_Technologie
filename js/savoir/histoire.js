/* C2 — Le journal de l'ingénieure : 6 pages d'histoire, une par étage (mystère léger, ton positif).
   La page n se lit quand l'étage n-1 a livré au moins une fiche (la page 1 est toujours lisible). */
window.LM = window.LM || {};
(function () {
  "use strict";
  var S = (LM.savoir = LM.savoir || {});
  /* chapitres du cours par étage (voir PLAN-DU-JEU.md) */
  S.etagesChapitres = { 1: [1, 2], 2: [3], 3: [4, 9], 4: [5, 6, 7], 5: [8], 6: [10, 11] };
  S.histoire = [
    { etage: 1, titre: "Jour 1 : le quai", date: "Printemps, 7 h 40",
      texte: ["Le hall est enfin à moi. Il sent la peinture fraîche et le café renversé.",
        "J'ai un plan fou : une machine géante qui part d'UNE seule bille et qui traverse six étages sans que personne n'y touche.",
        "On commence par le quai. Tout commence toujours par une petite poussée."],
      note: "Penser à acheter des caisses. Beaucoup de caisses." },
    { etage: 2, titre: "Jour 12 : la presse", date: "Printemps, 22 h 15",
      texte: ["Aujourd'hui, une tige a plié devant moi. Pas cassé : plié, et elle est restée pliée. Fascinant.",
        "Un bon ingénieur ne se fâche pas contre la matière. Il lui pose des questions : quelle force ? quelle contrainte ?",
        "J'ai noirci trois pages de croquis. Le robot, lui, a noirci le plancher en essayant de m'aider."],
      note: "BOULON a demandé s'il pouvait être « la tige ». Refusé." },
    { etage: 3, titre: "Jour 30 : le bras", date: "Été, 15 h 05",
      texte: ["Le bras articulé bouge enfin ! Une glissière pour guider, un levier pour soulever, une poulie pour tirer.",
        "Quand tout s'emboîte, on dirait que la machine respire.",
        "J'ai caché un petit secret dans le carnet. Si tu le lis un jour, c'est que tu as bien cherché."],
      note: "Secret : le robot rit quand on le chatouille sous le bras. Il le nie." },
    { etage: 4, titre: "Jour 51 : la chaîne", date: "Été, 19 h 30",
      texte: ["Un intrant, un procédé, un extrant, et quelqu'un (ou quelque chose) qui commande. C'est tout, un système.",
        "J'ai fabriqué ma première pièce de bout en bout : tracer, couper, poncer, dans cet ordre. La gamme de fabrication, quelle belle idée !",
        "Ce soir, le hall est silencieux. Mais je crois entendre quelqu'un sourire au fond."],
      note: "Ne jamais poncer avant de couper. Leçon apprise." },
    { etage: 5, titre: "Jour 74 : la centrale", date: "Automne, 6 h 50",
      texte: ["Une dynamo, une lampe, une pile : la lumière s'est allumée sur mon bureau et j'ai crié de joie.",
        "L'énergie ne disparaît jamais : elle change de forme, de la chute de l'eau jusqu'à l'ampoule.",
        "Un message est apparu sur le tableau, écrit à la craie : « Continue. Je t'attends en haut. » Je n'ai aucune idée de qui l'a écrit."],
      note: "À qui appartient cette écriture ? Elle ressemble à la mienne, en plus pressée." },
    { etage: 6, titre: "Dernière page : les engrenages", date: "Le grand jour",
      texte: ["Les engrenages tournent, la chaîne claque, la came pousse, la bielle danse. La salle entière fait sa musique.",
        "Je n'ai pas disparu : je suis simplement montée à l'étage au-dessus pour préparer une surprise.",
        "Si tu lis ceci, tu as compris comment tout fonctionne. Allume La Machine : la fête de la ville peut commencer !"],
      note: "P.-S. Merci d'avoir cherché, réparé et appris. Tu es devenue ou devenu ingénieur." }
  ];
  /* une page est-elle lisible ? */
  S.pageHistoireLisible = function (i) {
    if (i <= 0 || (S.demo && S.demo())) return true;
    var chs = S.etagesChapitres[i] || [];
    return S.notions.some(function (n) { return chs.indexOf(n.chapitre) >= 0 && S.estDebloquee(n.id); });
  };
})();
