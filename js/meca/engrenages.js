/* Engrenages : deux roues dentées qui s'emboîtent. Sens inverse, rapport = z1/z2. */
window.LM = window.LM || {}; LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C, PI = Math.PI;
  LM.meca.definir('engrenages', {
    nom: 'Engrenages', nature: 'transmet', reversible: true,
    entree: { mouvement: 'rotation', sens: 'horaire', texte: 'Rotation de la roue menante' },
    sortie: { mouvement: 'rotation', sens: 'anti-horaire', texte: 'Rotation de la roue menée, en sens inverse' },
    resume: 'Roues dentées qui s\'emboîtent directement : pas de glissement, sens inverse. Rapport = dents menante / dents menée.',
    defauts: { z1: 12, z2: 20 },
    contrainte: 'cisaillement',
    init: function (b) {
      var z1 = b.opts.z1, z2 = b.opts.z2, m = Math.min(9, 380 / (z1 + z2));
      b.etat.r1 = m * z1 / 2; b.etat.r2 = m * z2 / 2;
      b.etat.x1 = 200 - b.etat.r2; b.etat.x2 = b.etat.x1 + b.etat.r1 + b.etat.r2; b.etat.y = 160;
    },
    angles: function (b) { var z1 = b.opts.z1, z2 = b.opts.z2, th = b.t * 1.1; return [th, PI + PI / z2 - th * z1 / z2, th]; },
    maj: function () {},
    mesure: function (b) { var a = LM.meca.definition('engrenages').angles(b); return [a[0], a[1]]; },
    pointFaible: function (b) { return { x: b.etat.x1 + b.etat.r1, y: b.etat.y }; },
    dessiner: function (ctx, b) {
      var e = b.etat, z1 = b.opts.z1, z2 = b.opts.z2, a = LM.meca.definition('engrenages').angles(b);
      D.titre(ctx, 'Engrenages', 'Transmet la rotation · sens inverse');
      D.engrenage(ctx, e.x1, e.y, e.r1, z1, a[0]);
      D.engrenage(ctx, e.x2, e.y, e.r2, z2, a[1]);
      D.sensRotation(ctx, e.x1, e.y, e.r1 + 14, 1, C.orange);
      D.sensRotation(ctx, e.x2, e.y, e.r2 + 14, -1, C.orange);
      D.etiquette(ctx, 'Menante (entrée) · ' + z1 + ' dents', 14, 62, { couleur: C.orange, ancre: 'g', vise: [e.x1 - e.r1 * 0.7, e.y - e.r1 * 0.7] });
      D.etiquette(ctx, 'Menée (sortie) · ' + z2 + ' dents', e.x2 + e.r2 - 4, e.y - e.r2 - 12, { couleur: C.cyan, ancre: 'd' });
      var t1 = a[0] / (2 * PI), t2 = Math.abs(t1 * z1 / z2);
      D.etiquette(ctx, 'A : ' + t1.toFixed(1) + ' tr   B : ' + t2.toFixed(1) + ' tr', 200, 284, { ancre: 'c', mono: true, couleur: C.texte2 });
    }
  });
})();
