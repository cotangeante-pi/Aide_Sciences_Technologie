/* Pièces simples : tige, câble, ressort, poutre, boulon, glissière. */
window.LM = window.LM || {}; LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C, TAU = D.TAU, def = LM.meca.definir;

  // ---------- tige ----------
  def('tige', {
    nom: 'Tige', nature: 'piece', reversible: null,
    entree: function (o) { return { mouvement: 'aucun', sens: o.mode === 'compression' ? 'compression' : 'traction', texte: 'Une force tire (ou pousse) sur la tige' }; },
    sortie: { mouvement: 'aucun', sens: '', texte: 'Pas de mouvement : la tige s\'allonge un peu puis reprend sa forme' },
    resume: 'Pièce droite et rigide. Sous traction elle s\'allonge (déformation élastique) ; trop de force et elle se rompt.',
    defauts: { mode: 'traction' }, contrainte: 'traction',
    mesure: function (b) { return [e(b)]; },
    pointFaible: function () { return { x: 170, y: 160 }; },
    dessiner: function (ctx, b) {
      var tr = b.opts.mode !== 'compression', ee = e(b), x1 = 32, x2 = 300 + (tr ? 1 : -1) * 14 * ee, y = 160;
      D.titre(ctx, 'Tige', tr ? 'Traction : la tige s\'allonge (élastique)' : 'Compression : la tige se raccourcit');
      D.rect(ctx, 10, y - 40, 22, 80, C.cyan, 2, C.metal); D.hachures(ctx, 10, y - 40, 22, 80, 7);
      D.rect(ctx, x1, y - 9, x2 - x1, 18, C.orange, 2.4, 'rgba(255,138,61,0.14)');
      D.hachures(ctx, x1, y - 9, x2 - x1, 18, 9, 'rgba(255,138,61,0.25)');
      D.rect(ctx, x2, y - 22, 16, 44, C.cyan, 2, C.metal);
      var n = 4 + Math.round(ee * 1);
      if (tr) D.flecheForce(ctx, x2 + 16, y, 52 + 12 * ee, 0, null, C.jaune); else D.flecheForce(ctx, x2 + 70, y, -52 - 12 * ee, 0, null, C.jaune);
      D.etiquette(ctx, tr ? 'Force de traction' : 'Force de compression', 360, y - 44, { couleur: C.jaune, ancre: 'd' });
      D.cote(ctx, x1, y + 36, x2, y + 36, 'L = ' + Math.round(x2 - x1) + ' mm', 14, C.texte2);
      D.etiquette(ctx, 'Déformation élastique : elle reprend sa forme', 200, 262, { couleur: C.texte2, ancre: 'c' });
    },
    dessinerCasse: function (ctx, b) {
      var a = b.casse.age, y = 160 + Math.min(60, 80 * a * a), dx = Math.min(70, a * 110);
      D.titre(ctx, 'Tige', 'Rupture');
      D.rect(ctx, 10, 120, 22, 80, C.cyan, 2, C.metal); D.hachures(ctx, 10, 120, 22, 80, 7);
      D.chemin(ctx, [[32, 151], [166, 151], [172, 156], [166, 161], [172, 166], [166, 169], [32, 169]], true, C.orange, 2.4, 'rgba(255,138,61,0.14)');
      ctx.save(); ctx.translate(dx, y - 160); ctx.rotate(Math.min(0.5, a * 0.8) * 0.4);
      D.chemin(ctx, [[176, 151], [300, 151], [300, 169], [176, 169], [182, 164], [176, 159], [182, 155]], true, C.orange, 2.4, 'rgba(255,138,61,0.14)');
      D.rect(ctx, 300, 138, 16, 44, C.cyan, 2, C.metal);
      ctx.restore();
    }
  });
  function e(b) { return 0.5 - 0.5 * Math.cos(b.t * 1.3); }

  // ---------- câble ----------
  def('cable', {
    nom: 'Câble', nature: 'piece', reversible: null,
    entree: { mouvement: 'aucun', sens: 'traction', texte: 'Le poids de la charge tire sur le câble' },
    sortie: { mouvement: 'aucun', sens: '', texte: 'Le câble reste tendu ; seule la charge se balance' },
    resume: 'Pièce souple qui ne résiste qu\'à la traction : il porte une charge en restant tendu.',
    defauts: {}, contrainte: 'traction',
    mesure: function (b) { return [ang(b)]; },
    pointFaible: function (b) { return { x: 200 + Math.sin(ang(b)) * 70, y: 40 + Math.cos(ang(b)) * 70 }; },
    dessiner: function (ctx, b) {
      var a = ang(b), L = 150, ox = 200, oy = 48, mx = ox + Math.sin(a) * L, my = oy + Math.cos(a) * L;
      D.titre(ctx, 'Câble', 'Traction : toujours tendu');
      D.sol(ctx, 150, 40, 100, 8); D.ligne(ctx, 150, 40, 250, 40, C.cyan, 2);
      D.cercle(ctx, ox, oy, 4, C.cyan, 2, 'rgba(8,20,36,1)');
      D.ligne(ctx, ox, oy, mx, my, C.cyan, 4);
      ctx.save(); ctx.setLineDash([5, 5]); D.ligne(ctx, ox, oy, mx, my, C.metal, 2, true); ctx.restore();
      ctx.save(); ctx.translate(mx, my); ctx.rotate(-a);
      D.charge(ctx, -26, 0, 52, 40, 'charge');
      ctx.restore();
      var ux = -Math.sin(a), uy = -Math.cos(a);
      D.flecheForce(ctx, mx, my - 2, ux * 54, uy * 54, null, C.jaune);
      D.etiquette(ctx, 'Tension (traction)', mx + 16, my - 30, { couleur: C.jaune, ancre: 'g', sansFond: false });
      D.flecheForce(ctx, mx, my + 40, 0, 40, null, C.rouge);
      D.etiquette(ctx, 'Poids', mx + 14, my + 74, { couleur: C.rouge, ancre: 'g' });
    },
    dessinerCasse: function (ctx, b) {
      var a = b.casse.age, ox = 200, oy = 48, y = Math.min(238, 48 + 150 + 0.5 * 500 * a * a);
      D.titre(ctx, 'Câble', 'Rupture par traction');
      D.sol(ctx, 150, 40, 100, 8); D.ligne(ctx, 150, 40, 250, 40, C.cyan, 2);
      D.chemin(ctx, [[ox, oy], [ox, oy + 50], [ox - 6, oy + 58], [ox + 5, oy + 64], [ox - 4, oy + 70]], false, C.cyan, 3);
      D.ligne(ctx, 20, 282, 380, 282, C.cyan, 2);
      D.charge(ctx, ox - 26, y, 52, 40, 'charge');
    }
  });
  function ang(b) { return 0.3 * Math.sin(b.t * 1.2); }

  // ---------- ressort ----------
  def('ressort', {
    nom: 'Ressort', nature: 'piece', reversible: null,
    entree: { mouvement: 'translation', sens: 'vers le bas', texte: 'Le poids étire le ressort' },
    sortie: { mouvement: 'translation', sens: 'va-et-vient', texte: 'Le ressort se détend et remonte la masse' },
    resume: 'Pièce élastique : elle se déforme sous une force puis reprend sa forme (déformation élastique).',
    defauts: {}, contrainte: 'traction',
    mesure: function (b) { return [len(b)]; },
    pointFaible: function (b) { return { x: 200, y: 60 + len(b) / 2 }; },
    dessiner: function (ctx, b) {
      var L = len(b), y2 = 62 + L, k = (L - 100) / 34;
      D.titre(ctx, 'Ressort', 'Déformation élastique : il reprend sa forme');
      D.sol(ctx, 140, 54, 120, 8); D.ligne(ctx, 140, 54, 260, 54, C.cyan, 2);
      D.ressort(ctx, 200, 54, 200, y2, 9, 36, C.cyan);
      D.charge(ctx, 172, y2, 56, 38, 'masse');
      D.flecheForce(ctx, 252, y2 + 18, 0, 36, null, C.rouge);
      D.etiquette(ctx, 'Poids', 260, y2 + 40, { couleur: C.rouge, ancre: 'g' });
      D.flecheForce(ctx, 150, y2 + 18, 0, -26 - 14 * k, null, C.vert);
      D.etiquette(ctx, 'Rappel du ressort', 142, y2 - 20, { couleur: C.vert, ancre: 'd' });
      D.cote(ctx, 310, 54, 310, y2, 'L', 0, C.texte2);
    }
  });
  function len(b) { return 120 + 36 * Math.sin(b.t * 2.0); }

  // ---------- poutre ----------
  def('poutre', {
    nom: 'Poutre', nature: 'piece', reversible: null,
    entree: { mouvement: 'aucun', sens: 'flexion', texte: 'Une charge pèse au milieu de la poutre' },
    sortie: { mouvement: 'aucun', sens: '', texte: 'La poutre plie (flexion) puis se redresse' },
    resume: 'Pièce longue posée sur deux appuis. Une charge au milieu la plie : le dessus est comprimé, le dessous est tendu.',
    defauts: {}, contrainte: 'flexion',
    mesure: function (b) { return [fl(b)]; },
    pointFaible: function () { return { x: 200, y: 168 }; },
    dessiner: function (ctx, b) {
      var d = fl(b), x1 = 40, x2 = 360, y = 150, n = 24, top = [], bot = [], i;
      D.titre(ctx, 'Poutre', 'Flexion : le dessus se comprime, le dessous s\'étire');
      for (i = 0; i <= n; i++) { var x = x1 + (x2 - x1) * i / n, yy = y + d * Math.sin(Math.PI * i / n); top.push([x, yy - 9]); bot.push([x, yy + 9]); }
      D.chemin(ctx, top.concat(bot.reverse()), true, C.orange, 2.4, 'rgba(255,138,61,0.15)');
      [x1, x2].forEach(function (x) { D.chemin(ctx, [[x, y + 12], [x - 18, y + 54], [x + 18, y + 54]], true, C.cyan, 2, C.metal); D.sol(ctx, x - 28, y + 54, 56, 10); });
      var my = y + d;
      D.charge(ctx, 178, my - 9 - 40, 44, 34, 'charge');
      D.flecheForce(ctx, 200, my - 98 + 0, 0, 48, null, C.jaune);
      D.etiquette(ctx, 'Force', 214, my - 90, { couleur: C.jaune, ancre: 'g' });
      var k = d / 22;
      D.fleche(ctx, 150, my - 4, 150 + 20 * k, my - 4, C.cyan, null, { ep: 2, tete: 6 }); D.fleche(ctx, 250, my - 4, 250 - 20 * k, my - 4, C.cyan, null, { ep: 2, tete: 6 });
      D.fleche(ctx, 160, my + 14, 160 - 20 * k, my + 14, C.rouge, null, { ep: 2, tete: 6 }); D.fleche(ctx, 240, my + 14, 240 + 20 * k, my + 14, C.rouge, null, { ep: 2, tete: 6 });
      D.etiquette(ctx, 'compression', 100, y - 40, { couleur: C.cyan, ancre: 'c', vise: [145, my - 6] });
      D.etiquette(ctx, 'traction', 310, y + 38, { couleur: C.rouge, ancre: 'c', vise: [255, my + 14] });
    },
    dessinerCasse: function (ctx, b) {
      var a = Math.min(0.55, b.casse.age * 0.9), x1 = 40, x2 = 360, y = 150;
      D.titre(ctx, 'Poutre', 'Rupture par flexion');
      [x1, x2].forEach(function (x) { D.chemin(ctx, [[x, y + 12], [x - 18, y + 54], [x + 18, y + 54]], true, C.cyan, 2, C.metal); D.sol(ctx, x - 28, y + 54, 56, 10); });
      ctx.save(); ctx.translate(x1, y); ctx.rotate(a);
      D.chemin(ctx, [[0, -9], [158, -9], [152, 0], [160, 5], [156, 9], [0, 9]], true, C.orange, 2.4, 'rgba(255,138,61,0.15)'); ctx.restore();
      ctx.save(); ctx.translate(x2, y); ctx.rotate(-a);
      D.chemin(ctx, [[0, -9], [-158, -9], [-152, 0], [-160, 5], [-156, 9], [0, 9]], true, C.orange, 2.4, 'rgba(255,138,61,0.15)'); ctx.restore();
      var fy = Math.min(236, 100 + 600 * b.casse.age * b.casse.age);
      D.charge(ctx, 178, fy, 44, 34, 'charge');
    }
  });
  function fl(b) { return 22 * (0.5 - 0.5 * Math.cos(b.t * 1.2)); }

  // ---------- boulon ----------
  def('boulon', {
    nom: 'Boulon', nature: 'piece', reversible: null,
    entree: { mouvement: 'rotation', sens: 'horaire', texte: 'On serre l\'écrou avec une clé' },
    sortie: { mouvement: 'hélicoïdal', sens: 'vers le haut', texte: 'L\'écrou monte en tournant et presse les plaques' },
    resume: 'Liaison fixe et non permanente : on peut séparer les pièces facilement, sans rien briser.',
    defauts: {}, contrainte: 'cisaillement',
    mesure: function (b) { return [ser(b)]; },
    pointFaible: function () { return { x: 200, y: 170 }; },
    dessiner: function (ctx, b) {
      var s = ser(b), cx = 200, nutTop = 192 + 26 * (1 - s), ang = s * TAU * 3, pb = nutTop - 20;
      D.titre(ctx, 'Boulon', 'Liaison fixe, non permanente (démontable)');
      D.rect(ctx, 110, 150, 180, 20, C.cyan, 2, C.metal); D.hachures(ctx, 110, 150, 180, 20, 8);
      D.rect(ctx, 110, pb, 180, 20, C.cyan, 2, C.metal); D.hachures(ctx, 110, pb, 180, 20, 8);
      // tige filetée
      ctx.save(); ctx.beginPath(); ctx.rect(cx - 9, 150, 18, 120); ctx.fillStyle = C.metal; ctx.fill(); ctx.clip();
      for (var y = 120; y < 280; y += 8) D.ligne(ctx, cx - 10, y + ((ang / TAU * 8) % 8) + 8, cx + 10, y + ((ang / TAU * 8) % 8), C.orange, 1.6, true);
      ctx.restore();
      D.rect(ctx, cx - 9, 150, 18, 120, C.cyan, 2);
      D.chemin(ctx, [[cx - 26, 128], [cx + 26, 128], [cx + 30, 150], [cx - 30, 150]], true, C.cyan, 2, C.metal);
      // écrou : faces hexagonales qui défilent
      D.rect(ctx, cx - 25, nutTop, 50, 22, C.orange, 2.6, 'rgba(14,42,71,0.9)');
      for (var k = 0; k < 6; k++) { var q = ang + k * Math.PI / 3; if (Math.cos(q) > 0) D.ligne(ctx, cx + 25 * Math.sin(q), nutTop, cx + 25 * Math.sin(q), nutTop + 22, 'rgba(255,138,61,0.7)', 1.4, true); }
      D.flecheArc(ctx, cx, nutTop + 36, 40, 2.4, 0.6, C.orange);
      D.etiquette(ctx, 'Écrou (rotation)', cx + 62, nutTop + 36, { couleur: C.orange, ancre: 'g' });
      D.etiquette(ctx, 'Boulon', cx - 50, 124, { couleur: C.cyan, ancre: 'd', vise: [cx - 30, 134] });
      D.etiquette(ctx, 'Plaques', 300, 160, { couleur: C.texte2, ancre: 'g' });
      if (s > 0.85) { D.fleche(ctx, 150, pb - 22, 150, pb - 2, C.jaune, null, { ep: 2.4 }); D.fleche(ctx, 250, pb - 22, 250, pb - 2, C.jaune, null, { ep: 2.4 }); }
      D.etiquette(ctx, s > 0.85 ? 'Serré : les pièces tiennent ensemble' : 'Desserré : on peut séparer les pièces', 200, 288, { couleur: C.texte2, ancre: 'c' });
    }
  });
  function ser(b) { return 0.5 - 0.5 * Math.cos(b.t * 0.9); }

  // ---------- glissière ----------
  def('glissiere', {
    nom: 'Glissière', nature: 'piece', reversible: true,
    entree: { mouvement: 'translation', sens: 'va-et-vient', texte: 'On pousse le chariot le long du rail' },
    sortie: { mouvement: 'translation', sens: 'va-et-vient', texte: 'Le chariot glisse sur le rail' },
    resume: 'Guidage en translation : le rail force la pièce mobile à suivre une trajectoire en ligne droite.',
    defauts: {}, contrainte: 'compression',
    mesure: function (b) { return [px(b)]; },
    pointFaible: function (b) { return { x: px(b), y: 160 }; },
    dessiner: function (ctx, b) {
      var x = px(b), y = 170;
      D.titre(ctx, 'Glissière', 'Guidage en translation (mobile)');
      D.rect(ctx, 30, y + 22, 340, 26, C.cyan, 2, C.metal); D.hachures(ctx, 30, y + 22, 340, 26, 8);
      D.ligne(ctx, 30, y + 22, 370, y + 22, C.cyan, 3);
      D.chemin(ctx, [[x - 40, y + 12], [x - 40, y - 34], [x + 40, y - 34], [x + 40, y + 12]], false, C.orange, 2.6, 'rgba(255,138,61,0.14)');
      D.rect(ctx, x - 46, y + 12, 92, 10, C.orange, 2.4, 'rgba(255,138,61,0.2)');
      D.fleche(ctx, x - 20, y - 56, x - 70, y - 56, C.cyan, null, { ep: 2.2 }); D.fleche(ctx, x + 20, y - 56, x + 70, y - 56, C.cyan, null, { ep: 2.2 });
      D.etiquette(ctx, 'Chariot (translation)', x, y - 76, { couleur: C.orange, ancre: 'c' });
      D.etiquette(ctx, 'Rail (guidage)', 120, y + 72, { couleur: C.cyan, ancre: 'c', vise: [120, y + 46] });
      // mouvements interdits
      ctx.save(); ctx.setLineDash([4, 4]);
      D.fleche(ctx, 366, y - 10, 366, y - 50, 'rgba(255,77,94,0.8)', null, { ep: 1.6, pointille: true, tete: 7 });
      ctx.restore();
      D.ligne(ctx, 357, y - 36, 375, y - 24, C.rouge, 2.4, true); D.ligne(ctx, 375, y - 36, 357, y - 24, C.rouge, 2.4, true);
      D.etiquette(ctx, 'bloqué', 366, y + 4, { couleur: C.rouge, ancre: 'c', taille: 11 });
      D.etiquette(ctx, 'Une seule direction possible', 200, 288, { couleur: C.texte2, ancre: 'c' });
    }
  });
  function px(b) { return 200 + 100 * Math.sin(b.t * 1.1); }
})();
