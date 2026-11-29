/* bac-a-sable.js (C3-5) : le BAC À SABLE. On pose des pièces sur un plan quadrillé, on les relie, on lance, on regarde.
   Écran `bac-a-sable` (params {retour}). Sauvegardes sous meca.bac.* (actuel, slots.1..3, defis). Voir API.md (section Bac à sable).
   Tout est dessiné en code ; la boucle d'animation ne tourne que si l'écran est ouvert et visible. */
window.LM = window.LM || {};
LM.meca = LM.meca || {};
(function () {
  var D = LM.meca.dessin, C = D.C, PI = Math.PI, TAU = PI * 2;
  var W = 960, H = 600;           // taille du plan (monde logique)
  var CLE = 'meca.bac';

  /* ---------------------------------------------------------------- catalogue des pièces */
  var T = {}, ORDRE = [];
  function def(id, o) { o.id = id; T[id] = o; ORDRE.push(id); }
  var ROUE = ['engrenage', 'friction', 'poulie', 'chaine', 'sortie'];
  function pz(p) { var t = T[p.type]; return t.z ? t.z[p.taille % t.z.length] : 0; }
  function rayon(p) {
    var t = T[p.type]; if (t.rs) return t.rs[p.taille % t.rs.length];
    if (t.z) return t.z[p.taille % t.z.length] * 3.8;
    return t.r || 0;
  }
  function demi(p) { var t = T[p.type]; var r = rayon(p); if (r) return [r, r]; var h = t.box; return (p.rot % 2) ? [h[1], h[0]] : [h[0], h[1]]; }

  var COURS = {
    friction: 'Deux roues lisses en contact direct qui tournent en sens inverse par adhérence.',
    engrenage: 'Roues dentées s\'emboîtant directement pour éviter tout glissement.',
    chaine: 'Transmission de rotation entre des roues éloignées à l\'aide d\'une chaîne.',
    poulie: 'Transmission de rotation entre des roues lisses éloignées à l\'aide d\'une courroie flexible.',
    cardan: 'Permet de transmettre une rotation entre deux axes dont l\'alignement change.',
    cremaillere: 'Une roue dentée (le pignon) s\'enclenche dans une barre dentée droite (la crémaillère). La rotation du pignon se transforme en translation de la crémaillère. Ce système est réversible.',
    'vis-ecrou': 'La vis tourne à l\'intérieur d\'un écrou fixe (ou l\'inverse). La rotation de la vis entraîne le déplacement en ligne droite (translation) de l\'écrou. Ce système est non réversible.',
    bielle: 'Une pièce rotative (la manivelle) est reliée à une tige rigide (la bielle), elle-même connectée à un piston. Ce mécanisme transforme une rotation continue en une translation de va-et-vient (ou vice-versa). Ce système est réversible.',
    came: 'Une pièce de forme irrégulière (la came) tourne et pousse de façon intermittente sur une tige droite (la tige-poussoir). La rotation de la came se transforme en mouvement de va-et-vient linéaire de la tige. Ce système est non réversible.',
    'vis-sans-fin': 'Une vis sans fin (une vis dont les filets ressemblent à une spirale infinie) s\'engrène directement sur les dents d\'une crémaillère rectiligne. La rotation de la vis déplace la crémaillère en ligne droite. Ce système est non réversible.',
    'poulie-corde': 'Roue rainurée recevant une corde, facilitant le levage d\'une charge en changeant la direction de la force.',
    levier: 'Pièce rigide pivotant autour d\'un point d\'appui fixe.',
    plan: 'Surface en pente qui réduit l\'effort requis pour monter une charge.',
    coin: 'Machine simple formée de deux plans inclinés réunis en pointe (forme de V), qui sert à fendre, à séparer ou à soulever légèrement.',
    vis: 'Machine simple formée d\'un plan incliné enroulé autour d\'un cylindre.',
    roue: 'Utilise la différence de taille entre l\'axe et le tambour pour multiplier la force ou la distance.',
    cabestan: 'En appliquant une force sur le contour de la roue, on peut exercer indirectement une grande force sur l\'essieu. C\'est le principe du cabestan.'
  };

  /* --- sources --- */
  def('moteur', { nom: 'Moteur', fam: 'source', rot: true, ent: null, sor: 'rotation', r: 34, fac: 1,
    aide: 'Source de mouvement : fait tourner son arbre. Règle sa vitesse avec le curseur du haut.',
    dessiner: function (c, p) {
      D.rect(c, -30, -30, 60, 60, C.orange, 2, 'rgba(60,24,6,0.85)');
      for (var i = -2; i <= 2; i++) D.ligne(c, -30, i * 10, -22, i * 10, 'rgba(255,138,61,0.6)', 1.5, true);
      D.cercle(c, 0, 0, 15, C.orange, 2, 'rgba(8,20,36,0.95)');
      D.ligne(c, 0, 0, 12 * Math.cos(p.ph), 12 * Math.sin(p.ph), C.jaune, 3, true);
      D.etiquette(c, 'MOTEUR', 0, 44, { ancre: 'c', couleur: C.orange, taille: 11, sansFond: true });
    } });
  def('manivelle', { nom: 'Manivelle', fam: 'source', rot: true, ent: null, sor: 'rotation', r: 34, fac: 0.55,
    aide: 'Source à main : tu tournes toi-même la poignée (plus lent que le moteur).',
    dessiner: function (c, p) {
      D.cercle(c, 0, 0, 30, 'rgba(255,138,61,0.35)', 1.2);
      var x = 30 * Math.cos(p.ph), y = 30 * Math.sin(p.ph);
      D.ligne(c, 0, 0, x, y, C.orange, 5, true);
      D.cercle(c, x, y, 8, C.jaune, 2, 'rgba(60,40,6,0.9)');
      D.cercle(c, 0, 0, 9, C.orange, 2, 'rgba(8,20,36,0.95)');
      D.etiquette(c, 'MANIVELLE', 0, 48, { ancre: 'c', couleur: C.orange, taille: 11, sansFond: true });
    } });

  /* --- transmission --- */
  def('engrenage', { nom: 'Engrenage', fam: 'trans', rot: true, ent: 'rotation', sor: 'rotation', z: [8, 12, 16, 20], tailleNom: function (p) { return pz(p) + ' dents'; },
    dessiner: function (c, p) { D.engrenage(c, 0, 0, rayon(p), pz(p), p.ph); } });
  def('friction', { nom: 'Roue de friction', fam: 'trans', rot: true, ent: 'rotation', sor: 'rotation', rs: [26, 40, 56, 72], tailleNom: function (p) { return 'rayon ' + rayon(p); },
    dessiner: function (c, p) { D.roueLisse(c, 0, 0, rayon(p), p.ph, { pneu: true, rayons: 4 }); } });
  def('poulie', { nom: 'Poulie à courroie', fam: 'trans', rot: true, ent: 'rotation', sor: 'rotation', rs: [22, 34, 48, 62], tailleNom: function (p) { return 'rayon ' + rayon(p); },
    dessiner: function (c, p) { D.roueLisse(c, 0, 0, rayon(p), p.ph, { rainure: true, rayons: 6 }); } });
  def('chaine', { nom: 'Roue dentée à chaîne', fam: 'trans', rot: true, ent: 'rotation', sor: 'rotation', z: [8, 12, 18], tailleNom: function (p) { return pz(p) + ' dents'; },
    dessiner: function (c, p) { D.engrenage(c, 0, 0, rayon(p), pz(p), p.ph, { couleur: C.vert }); } });
  def('cardan', { nom: 'Cardan', fam: 'trans', rot: true, ent: 'rotation', sor: 'rotation', r: 34,
    dessiner: function (c, p) {
      D.ligne(c, -34, 0, -12, 0, C.cyan, 6, true); D.ligne(c, 12, 0, 30, -10, C.cyan, 6, true);
      c.save(); c.rotate(p.ph);
      D.chemin(c, [[-12, -14], [-12, 14]], false, C.cyan, 3); D.chemin(c, [[12, -14], [12, 14]], false, C.cyan, 3);
      D.ligne(c, -12, 0, 12, 0, C.orange, 3, true);
      c.restore();
      D.cercle(c, 0, 0, 5, C.jaune, 2, 'rgba(8,20,36,0.95)');
    } });
  def('sortie', { nom: 'Roue de sortie', fam: 'trans', rot: true, ent: 'rotation', sor: 'rotation', rs: [30, 44, 60], tailleNom: function (p) { return 'rayon ' + rayon(p); },
    aide: 'Une roue lisse qui sert de sortie : c\'est elle qu\'on regarde pour les défis. Elle se relie par friction, courroie ou arbre.',
    dessiner: function (c, p) {
      D.roueLisse(c, 0, 0, rayon(p), p.ph, { couleur: C.vert, rayons: 8 });
      D.etiquette(c, 'SORTIE', 0, -rayon(p) - 10, { ancre: 'c', couleur: C.vert, taille: 11, sansFond: true });
    } });

  /* --- transformation --- */
  function dents(c, x0, x1, y, pas, dec, h, couleur) {
    c.save(); c.beginPath(); c.rect(x0, y - h - 2, x1 - x0, h + 4); c.clip();
    var s = ((dec % pas) + pas) % pas;
    for (var x = x0 - pas + s; x < x1 + pas; x += pas) D.chemin(c, [[x, y], [x + pas * 0.2, y - h], [x + pas * 0.6, y - h], [x + pas * 0.8, y]], false, couleur || C.cyan, 1.6);
    c.restore();
  }
  def('cremaillere', { nom: 'Pignon et crémaillère', fam: 'transf', ent: 'rotation', sor: 'translation', rev: true, box: [88, 22], lin: 0.0042, osc: false,
    aide: 'Pose un engrenage sur les dents de la crémaillère : il la fait avancer (le pignon est cet engrenage).',
    dessiner: function (c, p) {
      D.rect(c, -85, -14, 170, 28, C.cyan, 2, C.metal);
      dents(c, -85, 85, -14, 12, p.ph, 9, C.cyan);
      var u = p.u; D.cercle(c, -60 + u * 120, 6, 4, C.orange, 2, 'rgba(8,20,36,0.9)');
      D.etiquette(c, 'crémaillère', 0, 25, { ancre: 'c', couleur: C.texte2, taille: 11, sansFond: true });
    } });
  def('vis-ecrou', { nom: 'Vis et écrou', fam: 'transf', ent: 'rotation', sor: 'translation', rev: false, box: [66, 30], lin: 0.06,
    dessiner: function (c, p) {
      D.rect(c, -60, -9, 120, 18, C.cyan, 2, C.metal);
      c.save(); c.beginPath(); c.rect(-60, -9, 120, 18); c.clip();
      for (var x = -70; x < 70; x += 12) { var xx = x + ((p.ph * 4) % 12); D.ligne(c, xx, -9, xx + 6, 9, 'rgba(53,224,255,0.7)', 1.5, true); }
      c.restore();
      var nx = -40 + p.u * 80; D.rect(c, nx - 11, -22, 22, 44, C.orange, 2, 'rgba(60,24,6,0.85)');
      D.etiquette(c, 'écrou', nx, -30, { ancre: 'c', couleur: C.orange, taille: 11, sansFond: true });
    } });
  def('bielle', { nom: 'Bielle et manivelle', fam: 'transf', ent: 'rotation', sor: 'translation', rev: true, osc: true, box: [92, 40],
    dessiner: function (c, p) {
      var R = 22, L = 74, ox = -58, a = p.ph, cx = ox + R * Math.cos(a), cy = R * Math.sin(a);
      var px = cx + Math.sqrt(Math.max(1, L * L - cy * cy));
      D.rect(c, 20, -16, 76, 32, 'rgba(53,224,255,0.45)', 1.5);
      D.cercle(c, ox, 0, R, 'rgba(255,138,61,0.4)', 1.2);
      D.ligne(c, ox, 0, cx, cy, C.orange, 4, true);
      D.ligne(c, cx, cy, px, 0, C.cyan, 4, true);
      D.rect(c, px - 4, -13, 16, 26, C.jaune, 2, 'rgba(60,50,6,0.8)');
      D.cercle(c, cx, cy, 4, C.jaune, 2, 'rgba(8,20,36,0.95)'); D.cercle(c, ox, 0, 5, C.orange, 2, 'rgba(8,20,36,0.95)');
    } });
  def('came', { nom: 'Came et tige-poussoir', fam: 'transf', ent: 'rotation', sor: 'translation', rev: false, osc: true, box: [40, 66],
    dessiner: function (c, p) {
      var e = 12, Rr = 26, a = p.ph, cx = e * Math.cos(a), cy = 24 + e * Math.sin(a);
      var yt = cy - Rr;
      D.cercle(c, cx, cy, Rr, C.cyan, 2, C.metal);
      D.ligne(c, cx, cy, cx + Rr * Math.cos(a + 1), cy + Rr * Math.sin(a + 1), C.orange, 2, true);
      D.cercle(c, 0, 24, 4, C.orange, 2, 'rgba(8,20,36,0.95)');
      D.ligne(c, 0, yt, 0, yt - 40, C.jaune, 5, true); D.ligne(c, -14, yt, 14, yt, C.jaune, 4, true);
      D.rect(c, -10, -62, 20, 12, 'rgba(53,224,255,0.4)', 1.2);
    } });
  def('vis-sans-fin', { nom: 'Vis sans fin et roue dentée (crémaillère)', fam: 'transf', ent: 'rotation', sor: 'translation', rev: false, box: [66, 36], lin: 0.05,
    dessiner: function (c, p) {
      D.rect(c, -50, -24, 100, 16, C.cyan, 2, C.metal);
      c.save(); c.beginPath(); c.rect(-50, -24, 100, 16); c.clip();
      for (var x = -60; x < 60; x += 10) { var xx = x + ((p.ph * 3) % 10); D.ligne(c, xx, -24, xx + 5, -8, C.orange, 1.6, true); }
      c.restore();
      D.rect(c, -60, 2, 120, 12, C.cyan, 2, C.metal);
      dents(c, -60, 60, 2, 10, p.ph * 3, 7, C.cyan);
      D.cercle(c, -40 + p.u * 80, 22, 4, C.orange, 2, 'rgba(8,20,36,0.9)');
    } });
  def('poulie-corde', { nom: 'Poulie et corde', fam: 'transf', ent: 'rotation', sor: 'translation', rev: true, box: [40, 66], lin: 0.05,
    dessiner: function (c, p) {
      D.rect(c, -26, -62, 52, 8, C.cyan, 1.5, C.metal);
      D.ligne(c, 0, -54, 0, -44, C.cyan, 2, true);
      D.roueLisse(c, 0, -26, 20, p.ph, { rainure: true, rayons: 4 });
      var ly = 6 + (1 - p.u) * 36;
      D.ligne(c, -20, -26, -20, ly, C.orange, 2, true);
      D.rect(c, -34, ly, 28, 22, C.jaune, 2, 'rgba(60,50,6,0.8)');
      D.ligne(c, 20, -26, 20, 14, C.orange, 2, true);
    } });

  /* --- machines simples (bout de chaîne : on peut leur envoyer le mouvement) --- */
  def('levier', { nom: 'Levier', fam: 'simple', ent: 'translation', sor: 'rotation', term: true, box: [66, 36],
    dessiner: function (c, p) {
      c.save(); c.rotate(-(p.u - 0.5) * 0.7);
      D.rect(c, -60, -6, 120, 12, C.cyan, 2, C.metal);
      D.rect(c, 38, -26, 20, 20, C.jaune, 2, 'rgba(60,50,6,0.8)');
      c.restore();
      D.chemin(c, [[-14, 30], [0, 6], [14, 30]], true, C.orange, 2, 'rgba(60,24,6,0.85)');
      D.etiquette(c, 'pousser ici', -48, -22, { ancre: 'c', couleur: C.texte2, taille: 11, sansFond: true });
    } });
  def('plan', { nom: 'Plan incliné', fam: 'simple', ent: 'translation', sor: 'translation', term: true, box: [50, 30],
    dessiner: function (c, p) {
      D.chemin(c, [[-44, 24], [44, 24], [44, -22]], true, C.cyan, 2, C.metal);
      var t = p.u, x = -34 + t * 66, y = 18 - t * 36;
      c.save(); c.translate(x, y); c.rotate(-0.42); D.rect(c, -12, -17, 24, 16, C.jaune, 2, 'rgba(60,50,6,0.8)'); c.restore();
    } });
  def('coin', { nom: 'Coin', fam: 'simple', ent: 'translation', sor: 'translation', term: true, box: [36, 40],
    dessiner: function (c, p) {
      var g = p.u * 8;
      D.rect(c, -34, 6, 30 - g, 26, C.cyan, 1.8, C.metal); D.rect(c, 4 + g, 6, 30 - g, 26, C.cyan, 1.8, C.metal);
      var y = -30 + p.u * 30; D.chemin(c, [[-16, y - 10], [16, y - 10], [0, y + 26]], true, C.orange, 2, 'rgba(60,24,6,0.85)');
    } });
  def('vis', { nom: 'Vis', fam: 'simple', ent: 'rotation', sor: 'hélicoïdal', term: true, lin: 0.05, box: [30, 44],
    dessiner: function (c, p) {
      D.rect(c, -28, 10, 56, 30, 'rgba(53,224,255,0.5)', 1.5); D.hachures(c, -28, 10, 56, 30, 8, 'rgba(53,224,255,0.25)');
      var y = -30 + p.u * 28;
      D.rect(c, -6, y, 12, 44, C.cyan, 2, C.metal);
      for (var k = 0; k < 6; k++) { var yy = y + 6 + k * 7 + ((p.ph * 2) % 7); if (yy < y + 42) D.ligne(c, -6, yy, 6, yy + 3, C.orange, 1.6, true); }
      D.rect(c, -16, y - 8, 32, 8, C.orange, 2, 'rgba(60,24,6,0.85)');
    } });
  def('roue', { nom: 'Roue (axe et tambour)', fam: 'simple', ent: 'rotation', sor: 'rotation', rot: true, r: 40, fac: 1,
    dessiner: function (c, p) { D.roueLisse(c, 0, 0, 40, p.ph, { rayons: 4 }); D.cercle(c, 0, 0, 12, C.orange, 2.4, 'rgba(60,24,6,0.9)'); } });
  def('cabestan', { nom: 'Cabestan', fam: 'simple', ent: 'rotation', sor: 'rotation', rot: true, r: 44, fac: 1,
    dessiner: function (c, p) {
      D.cercle(c, 0, 0, 24, C.cyan, 2, C.metal);
      for (var i = 0; i < 4; i++) { var a = p.ph + i * PI / 2; D.ligne(c, 0, 0, 44 * Math.cos(a), 44 * Math.sin(a), i === 0 ? C.orange : C.cyan, 4, true); D.cercle(c, 44 * Math.cos(a), 44 * Math.sin(a), 4, C.jaune, 1.5); }
    } });

  var DEFS_TXT = { moteur: ['Moteur', ''], manivelle: ['Manivelle', ''] };
  function nomPiece(p) { var t = T[p.type]; var s = t.nom; var tn = t.tailleNom ? t.tailleNom(p) : ''; return s + (tn && (t.z) ? ' ' + pz(p) + ' dents' : ''); }
  function infoTexte(id) {
    var t = T[id], c = COURS[id];
    return t.nom + ' — ' + (c || t.aide || '') + (c && t.aide ? '' : '');
  }
  function nature(t) { return t.fam === 'source' ? 'Source de mouvement' : t.fam === 'trans' ? 'Mécanisme de transmission' : t.fam === 'transf' ? 'Mécanisme de transformation' : 'Machine simple'; }

  /* ---------------------------------------------------------------- état du plan de travail */
  var S = null;          // état courant (null si l'écran est fermé)
  function neuf() { return { pieces: [], liens: [], idP: 1, idL: 1, vitesse: 2.4, enMarche: false, sel: null, relier: false, depart: null, arme: null, fleches: true, bloque: false, sale: true, ordre: [], messageErreur: '', fenetre: 'machine' }; }
  function piece(id) { for (var i = 0; i < S.pieces.length; i++) if (S.pieces[i].id === id) return S.pieces[i]; return null; }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function fmt(n, d) { return (Math.round(n * Math.pow(10, d || 2)) / Math.pow(10, d || 2)).toString().replace('.', ','); }

  /* ---------------------------------------------------------------- règles de liaison */
  function rotatif(p) { return !!T[p.type].rot; }
  function nonOk(raison) { return { ok: false, raison: raison }; }
  // renvoie {ok, genre, nature:'transmet'|'transforme', rev, rap, sgn, mode} ; rap = |ωB| / |ωA| de A vers B (rotation-rotation)
  function evaluer(A, B, croisee) {
    var ta = T[A.type], tb = T[B.type], d = dist(A, B), ra = rayon(A), rb = rayon(B);
    if (A.id === B.id) return nonOk('Une pièce ne peut pas se relier à elle-même.');
    if (ta.fam === 'source' && tb.fam === 'source') return nonOk('Deux sources de mouvement ne s\'entraînent pas entre elles : relie chacune à une pièce.');
    // rotation <-> rotation
    if (rotatif(A) && rotatif(B)) {
      if (d <= 16) return { ok: true, genre: 'Même arbre', nature: 'transmet', mode: 'rr', rap: 1, sgn: 1, def: 'Les deux roues sont fixées sur le même axe : elles tournent ensemble, à la même vitesse.' };
      var ia = ROUE.indexOf(A.type) >= 0, ib = ROUE.indexOf(B.type) >= 0;
      if (ia && ib) {
        var tg = Math.abs(d - (ra + rb));
        if (A.type === 'engrenage' && B.type === 'engrenage') {
          if (tg <= 16) return { ok: true, genre: 'Engrenages', nature: 'transmet', mode: 'rr', rap: pz(A) / pz(B), sgn: -1, def: COURS.engrenage, contact: true };
          return nonOk(d < ra + rb ? 'Les dents se chevauchent : écarte un peu les deux engrenages.' : 'Pour s\'engrener, les dents des deux engrenages doivent se toucher.');
        }
        var lisseA = (A.type === 'friction' || A.type === 'sortie'), lisseB = (B.type === 'friction' || B.type === 'sortie');
        if (lisseA && lisseB && tg <= 16) return { ok: true, genre: 'Roues de friction', nature: 'transmet', mode: 'rr', rap: ra / rb, sgn: -1, def: COURS.friction, contact: true };
        if ((A.type === 'poulie' || B.type === 'poulie') && (A.type === 'poulie' || lisseA) && (B.type === 'poulie' || lisseB) && A.type !== 'friction' && B.type !== 'friction') {
          if (d <= ra + rb + 8) return nonOk('Les poulies sont trop proches : une courroie a besoin de distance entre elles.');
          if (d > 560) return nonOk('Les poulies sont trop éloignées pour la courroie.');
          return { ok: true, genre: croisee ? 'Poulies et courroie croisée' : 'Poulies et courroie', nature: 'transmet', mode: 'rr', rap: ra / rb, sgn: croisee ? -1 : 1, def: COURS.poulie, courroie: true };
        }
        if (A.type === 'chaine' && B.type === 'chaine') {
          if (d <= ra + rb + 8) return nonOk('Les roues sont trop proches : une chaîne relie des roues éloignées.');
          if (d > 560) return nonOk('Les roues sont trop éloignées pour la chaîne.');
          return { ok: true, genre: 'Roues dentées et chaîne', nature: 'transmet', mode: 'rr', rap: pz(A) / pz(B), sgn: 1, def: COURS.chaine, chaine: true };
        }
        if (lisseA && lisseB) return nonOk('Deux roues lisses se touchent pour la friction ; sinon il leur faut une courroie (avec une poulie).');
        if ((A.type === 'engrenage') !== (B.type === 'engrenage')) return nonOk('Une roue dentée et une roue lisse ne s\'entraînent pas : il faut deux engrenages, ou deux roues lisses.');
        if (A.type === 'chaine' || B.type === 'chaine') return nonOk('Une chaîne relie deux roues dentées à chaîne.');
        return nonOk('Ces deux roues ne peuvent pas s\'entraîner directement : change de type de roue ou de mécanisme.');
      }
      // cardan, source, roue, cabestan : arbre
      if (ta.fam === 'source' || tb.fam === 'source' || A.type === 'cardan' || B.type === 'cardan') {
        if (d > 320) return nonOk('Trop loin : l\'arbre ne peut pas être aussi long.');
        var cd = (A.type === 'cardan' || B.type === 'cardan');
        return { ok: true, genre: cd ? 'Cardan' : 'Arbre d\'entraînement', nature: 'transmet', mode: 'rr', rap: 1, sgn: 1, def: cd ? COURS.cardan : 'Un arbre relie les deux axes : ils tournent ensemble.', arbre: true };
      }
      if (d > 320) return nonOk('Trop loin pour un arbre.');
      return { ok: true, genre: 'Arbre d\'accouplement', nature: 'transmet', mode: 'rr', rap: 1, sgn: 1, def: 'Un arbre relie les deux axes : ils tournent ensemble.', arbre: true };
    }
    // rotation -> machine/transformation (à entrée en rotation)
    var rA = ta.sor === 'rotation' && rotatif(A), rB = tb.sor === 'rotation' && rotatif(B);
    if ((rA && tb.ent === 'rotation') || (rB && ta.ent === 'rotation')) {
      var cible = rA ? B : A, src = rA ? A : B, tc = T[cible.type];
      if (cible.type === 'cremaillere') {
        if (src.type !== 'engrenage') return nonOk('La crémaillère se fait avancer par un pignon : pose un engrenage sur ses dents.');
        var lg = locale(cible, src), pr = rayon(src);
        if (Math.abs(lg.y + 14 + pr) <= 16 && Math.abs(lg.x) <= 90 + pr * 0.4) return { ok: true, genre: 'Pignon et crémaillère', nature: 'transforme', mode: 'rt', rev: true, def: COURS.cremaillere, contact: true, dirDe: src.id };
        return nonOk('L\'engrenage doit s\'engrener sur les dents de la crémaillère (côté des dents).');
      }
      if (d > 320) return nonOk('Trop loin : l\'arbre ne peut pas être aussi long.');
      var nat = tc.fam === 'transf' ? 'transforme' : (tc.sor === 'rotation' ? 'transmet' : 'transforme');
      return { ok: true, genre: tc.nom, nature: nat, mode: tc.sor === 'rotation' ? 'rr' : 'rt', rap: 1, sgn: 1, rev: tc.rev, def: COURS[cible.type] || tc.aide || '', arbre: true, dirDe: src.id };
    }
    // translation -> translation
    var tA = ta.sor === 'translation', tB = tb.sor === 'translation';
    if ((tA && tb.ent === 'translation') || (tB && ta.ent === 'translation')) {
      var cb = tA && tb.ent === 'translation' ? B : A, sc = cb === B ? A : B, tcb = T[cb.type];
      if (d > 300) return nonOk('Trop loin : la poussée ne porte pas aussi loin.');
      return { ok: true, genre: 'Poussée', nature: tcb.sor === 'rotation' ? 'transforme' : 'transmet', mode: 'tt', def: tcb.sor === 'rotation' ? 'La tige pousse le levier : la translation devient un pivotement autour du point d\'appui.' : 'Le mouvement en ligne droite pousse la pièce suivante.', dirDe: sc.id, rev: null };
    }
    // erreurs parlantes
    if (ta.sor === 'translation' && tb.ent === 'rotation' || tb.sor === 'translation' && ta.ent === 'rotation') return nonOk('Une translation n\'entraîne pas ce mécanisme (il attend une rotation).');
    if (ta.sor === 'rotation' && tb.ent === 'translation' || tb.sor === 'rotation' && ta.ent === 'translation') return nonOk('Il faut d\'abord transformer la rotation en translation (crémaillère, bielle, came, vis…).');
    return nonOk('Ces deux pièces ne peuvent pas se relier : ' + ta.nom + ' et ' + tb.nom + '.');
  }
  // position de la pièce q dans le repère de la crémaillère c (x le long de la barre, y vers le bas)
  function locale(c, q) {
    var dx = q.x - c.x, dy = q.y - c.y, a = -c.rot * PI / 2, ca = Math.cos(a), sa = Math.sin(a);
    return { x: dx * ca - dy * sa, y: dx * sa + dy * ca };
  }

  /* ---------------------------------------------------------------- calcul des mouvements */
  function calculer() {
    var i, p;
    for (i = 0; i < S.pieces.length; i++) { p = S.pieces[i]; p.mv = null; p.parent = null; p.lienParent = null; }
    var file = [], ordre = [];
    for (i = 0; i < S.pieces.length; i++) {
      p = S.pieces[i];
      if (T[p.type].fam === 'source') { p.mv = { k: 'rotation', w: p.sens * S.vitesse * T[p.type].fac, src: p.id, osc: false }; file.push(p); }
    }
    var evals = {};
    S.liens.forEach(function (l) { var A = piece(l.a), B = piece(l.b); l.ev = (A && B) ? evaluer(A, B, l.croisee) : nonOk('pièce absente'); evals[l.id] = l.ev; });
    while (file.length) {
      var P = file.shift(); ordre.push(P);
      for (var j = 0; j < S.liens.length; j++) {
        var l = S.liens[j]; if (!l.ev.ok) continue;
        var Q = l.a === P.id ? piece(l.b) : (l.b === P.id ? piece(l.a) : null);
        if (!Q || Q.mv || T[Q.type].fam === 'source' || !T[Q.type].ent) continue;
        var ev = l.ev, mv = null, kP = P.mv.k;
        if (ev.mode === 'rr') {
          if (kP !== 'rotation' || T[P.type].sor !== 'rotation') continue;
          var rap = (l.a === P.id) ? ev.rap : 1 / ev.rap;
          mv = { k: 'rotation', w: P.mv.w * rap * ev.sgn, src: P.mv.src };
        } else if (ev.mode === 'rt') {
          if (kP !== 'rotation' || ev.dirDe !== P.id) continue;
          var tq = T[Q.type], v;
          if (Q.type === 'cremaillere') v = -P.mv.w * rayon(P);
          else if (Q.type === 'vis') { v = P.mv.w; }
          else v = P.mv.w;
          mv = { k: tq.sor === 'hélicoïdal' ? 'hélicoïdal' : 'translation', w: (Q.type === 'cremaillere' ? v : P.mv.w), osc: !!tq.osc, src: P.mv.src };
        } else if (ev.mode === 'tt') {
          if (P.mv.k !== 'translation' || ev.dirDe !== P.id) continue;
          mv = { k: T[Q.type].sor === 'rotation' ? 'rotation' : 'translation', w: P.mv.w, osc: P.mv.osc, src: P.mv.src, poussee: true };
        }
        if (mv) { Q.mv = mv; Q.parent = P.id; Q.lienParent = l.id; file.push(Q); }
      }
    }
    // blocage : un cycle de roues qui se contredit
    var blq = false;
    S.liens.forEach(function (l) {
      l.bloque = false;
      if (!l.ev.ok || l.ev.mode !== 'rr') return;
      var A = piece(l.a), B = piece(l.b);
      if (!A.mv || !B.mv) return;
      var att = A.mv.w * l.ev.rap * l.ev.sgn;
      if (Math.abs(att - B.mv.w) > 1e-6 * (1 + Math.abs(att))) { l.bloque = true; blq = true; }
    });
    S.bloque = blq; S.ordre = ordre;
  }

  /* intégration (à chaque image si la machine tourne) */
  function integrer(dt) {
    var i, p;
    for (i = 0; i < S.ordre.length; i++) {
      p = S.ordre[i]; var t = T[p.type];
      if (!p.mv) continue;
      var w = p.mv.w;
      if (t.lin) { // course limitée
        var du = w * t.lin * (p.type === 'cremaillere' ? 1 : 1) * dt;
        if (p.type === 'cremaillere') du = w * t.lin * dt;
        var nu = p.u + du;
        if (nu >= 1 || nu <= 0) { p.butee = true; nu = Math.max(0, Math.min(1, nu)); p.mv.w = 0; p.mv.butee = true; }
        else p.butee = false;
        p.u = nu; p.ph += (p.butee ? 0 : w * dt);
      } else if (t.osc) { p.ph += w * dt; p.u = 0.5 - 0.5 * (p.type === 'came' ? Math.sin(p.ph) : Math.cos(p.ph)); }
      else if (p.mv.poussee) { p.ph += w * dt; }
      else p.ph += w * dt;
    }
    // niveaux d'entrée des pièces qui reçoivent une poussée : on lit l'avancement de la pièce amont
    for (i = 0; i < S.ordre.length; i++) {
      p = S.ordre[i];
      if (p.mv && p.mv.poussee) { var am = piece(p.parent); if (am) p.u = am.u; }
    }
    // engrenages : on recale l'angle des dents sur celui de la roue qui entraîne (les dents s'emboîtent vraiment)
    for (i = 0; i < S.ordre.length; i++) {
      p = S.ordre[i];
      if (p.type !== 'engrenage' || !p.lienParent) continue;
      var A = piece(p.parent); if (!A || A.type !== 'engrenage') continue;
      var th = Math.atan2(p.y - A.y, p.x - A.x), zA = pz(A), zB = pz(p), pA = (th - A.ph) * zA / TAU;
      p.ph = th + PI - TAU * (0.5 - pA) / zB;
    }
  }
  function remettreAZero() { S.pieces.forEach(function (p) { p.u = 0.5; p.butee = false; }); }

  /* ---------------------------------------------------------------- dessin du plan */
  var LEG = { rot: C.orange, tra: C.vert, hel: C.jaune };
  function dessinerPiece(c, p, opts) {
    var t = T[p.type]; opts = opts || {};
    c.save(); c.translate(p.x, p.y);
    if (!t.rot && p.rot) c.rotate(p.rot * PI / 2);
    t.dessiner(c, p);
    c.restore();
  }
  function fleches(c, p) {
    var m = p.mv, t = T[p.type]; if (!m || T[p.type].fam === 'source' && false) return;
    var r = rayon(p), s = m.w >= 0 ? 1 : -1;
    if (m.k === 'rotation' && t.rot) {
      var sig = m.w >= 0 ? 1 : -1;
      D.sensRotation(c, p.x, p.y, r + 12, sig, LEG.rot);
    } else if (m.k === 'rotation') { // levier oscillant
      D.flecheArc(c, p.x, p.y - 8, 44, -2.2, -0.9, LEG.rot);
    } else if (m.k === 'translation' || m.k === 'hélicoïdal') {
      var h = demi(p), ang = (t.rot ? 0 : p.rot * PI / 2);
      var vert = (p.type === 'came' || p.type === 'poulie-corde' || p.type === 'coin' || p.type === 'vis' || p.type === 'plan');
      var dx = Math.cos(ang), dy = Math.sin(ang);
      var long = 34, ox = p.x, oy = p.y - h[1] - 14;
      if (m.osc || (m.poussee && m.osc)) {
        D.fleche(c, ox - 28, oy, ox + 28, oy, LEG.tra, null, { ep: 3 }); D.fleche(c, ox + 28, oy, ox - 28, oy, LEG.tra, null, { ep: 3 });
      } else {
        var sx = (vert ? 0 : dx) * s * long, sy = vert ? ((p.type === 'poulie-corde' ? -1 : 1) * s * long * 0.0 + (p.type === 'poulie-corde' ? -s : s) * long) : dy * s * long;
        if (vert) { D.fleche(c, ox, oy + 20, ox, oy + 20 + (p.type === 'poulie-corde' ? -s : s) * 30, LEG.tra, null, { ep: 3 }); }
        else D.fleche(c, ox - sx / 2, oy - sy / 2, ox + sx / 2, oy + sy / 2, LEG.tra, null, { ep: 3 });
      }
      if (m.k === 'hélicoïdal') D.sensRotation(c, p.x, p.y - 20, 30, s, LEG.hel);
    }
  }
  function etiqMouv(p) {
    var m = p.mv; if (!m) return '';
    if (m.k === 'rotation') return (m.w >= 0 ? 'rotation horaire' : 'rotation anti-horaire') + (T[p.type].rot ? ' · ' + fmt(Math.abs(m.w) / TAU * 60, 0) + ' tr/min' : ' (pivote)');
    if (m.k === 'hélicoïdal') return 'mouvement hélicoïdal';
    return m.osc ? 'translation (va-et-vient)' : 'translation' + (m.butee ? ' · fin de course' : '');
  }
  function dessinerLien(c, l, t) {
    var A = piece(l.a), B = piece(l.b); if (!A || !B) return;
    var ev = l.ev, sel = S.sel && S.sel.t === 'l' && S.sel.id === l.id;
    var col = !ev.ok ? C.rouge : (l.bloque ? C.rouge : (sel ? C.orange : C.cyan));
    var mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
    c.save();
    if (ev.courroie || ev.chaine) {
      var tr = D.trajetCourroie(A.x, A.y, rayon(A), B.x, B.y, rayon(B), !!l.croisee && ev.courroie);
      c.lineJoin = 'round'; c.strokeStyle = sel ? 'rgba(255,138,61,0.3)' : 'rgba(53,224,255,0.22)'; c.lineWidth = 8; tr.tracer(c); c.stroke();
      c.strokeStyle = ev.chaine ? C.vert : col; c.lineWidth = 2.2; if (ev.chaine) c.setLineDash([6, 4]); tr.tracer(c); c.stroke(); c.setLineDash([]);
      var run = (A.mv ? A.mv.w : 0) * rayon(A), n = 16, pas = tr.longueur / n;
      for (var i = 0; i < n; i++) { var q = tr.pointEn(((i * pas + run * t) % tr.longueur + tr.longueur) % tr.longueur); D.ligne(c, q.x - Math.sin(q.a) * 5, q.y + Math.cos(q.a) * 5, q.x + Math.sin(q.a) * 5, q.y - Math.cos(q.a) * 5, i === 0 ? C.orange : 'rgba(53,224,255,0.8)', i === 0 ? 3 : 1.4, true); }
      var top = tr.pointEn(tr.longueur * 0.25); mx = top.x; my = top.y;
    } else if (ev.contact) {
      var ang = Math.atan2(B.y - A.y, B.x - A.x), ra = rayon(A);
      if (ev.mode === 'rt') { mx = (A.x + B.x) / 2; my = (A.y + B.y) / 2; }
      else { mx = A.x + Math.cos(ang) * ra; my = A.y + Math.sin(ang) * ra; }
      D.cercle(c, mx, my, 5, sel ? C.orange : C.jaune, 2, 'rgba(8,20,36,0.9)');
    } else if (ev.arbre) {
      var a2 = Math.atan2(B.y - A.y, B.x - A.x), dd = dist(A, B);
      c.strokeStyle = 'rgba(53,224,255,0.3)'; c.lineWidth = 9; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke();
      c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke();
      var ph = A.mv ? A.ph * 3 : 0; for (var k = 0; k < dd; k += 14) { var kk = k + ((ph % 14) + 14) % 14; if (kk < dd) D.ligne(c, A.x + Math.cos(a2) * kk - Math.sin(a2) * 4, A.y + Math.sin(a2) * kk + Math.cos(a2) * 4, A.x + Math.cos(a2) * kk + Math.sin(a2) * 4, A.y + Math.sin(a2) * kk - Math.cos(a2) * 4, 'rgba(255,138,61,0.7)', 1.2, true); }
    } else if (ev.mode === 'tt') {
      D.fleche(c, A.x, A.y, B.x, B.y, col, null, { pointille: true, ep: 2.4 });
    } else if (!ev.ok) {
      c.setLineDash([6, 5]); c.strokeStyle = C.rouge; c.lineWidth = 2; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke(); c.setLineDash([]);
    }
    // pastille numérotée (cliquable)
    var idx = S.liens.indexOf(l) + 1; l.mx = mx; l.my = my;
    c.beginPath(); c.arc(mx, my, 11, 0, TAU); c.fillStyle = 'rgba(6,14,28,0.92)'; c.fill();
    c.lineWidth = 2; c.strokeStyle = col; c.stroke();
    c.fillStyle = col; c.font = 'bold 12px ' + D.MONO; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(idx), mx, my + 0.5);
    c.restore();
  }

  function image(c, sc, ox, oy, cw, ch, t) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#060d1a'; c.fillRect(0, 0, cw, ch);
    c.setTransform(sc, 0, 0, sc, ox, oy);
    c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
    D.fond(c, W, H);
    var i, p;
    S.liens.forEach(function (l) { dessinerLien(c, l, t); });
    for (i = 0; i < S.pieces.length; i++) {
      p = S.pieces[i];
      if (S.sel && S.sel.t === 'p' && S.sel.id === p.id) { var h = demi(p), rr = Math.max(h[0], h[1]) + 8; c.save(); c.setLineDash([6, 4]); c.strokeStyle = C.orange; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y, rr, 0, TAU); c.stroke(); c.restore(); }
      if (S.depart === p.id) D.halo(c, p.x, p.y, rayon(p) + 30 || 80, 'rgba(255,138,61,0.45)');
      dessinerPiece(c, p);
      if (S.hover === p.id || (S.sel && S.sel.t === 'p' && S.sel.id === p.id)) { var tx = etiqMouv(p); var hh = demi(p); D.etiquette(c, T[p.type].nom + (tx ? ' · ' + tx : ''), p.x, p.y + Math.max(hh[1], 20) + 24, { ancre: 'c', couleur: C.texte, taille: 12 }); }
    }
    if (S.fleches) for (i = 0; i < S.pieces.length; i++) { p = S.pieces[i]; if (p.mv && !p.butee) fleches(c, p); }
    // fantôme de la pièce « en main »
    if (S.arme && S.fantome) { c.globalAlpha = 0.55; var fp = { id: 0, type: S.arme, x: S.fantome.x, y: S.fantome.y, taille: 1, rot: 0, ph: t, u: 0.5, mv: null }; if (T[S.arme].z) fp.taille = 1; dessinerPiece(c, fp); c.globalAlpha = 1; }
    // bandeau
    if (S.bloque) { c.fillStyle = 'rgba(40,6,12,0.92)'; c.fillRect(W / 2 - 230, 14, 460, 32); c.strokeStyle = C.rouge; c.lineWidth = 2; c.strokeRect(W / 2 - 230, 14, 460, 32); c.fillStyle = C.texte; c.font = 'bold 14px ' + D.POLICE; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MACHINE BLOQUÉE : les roues se contredisent', W / 2, 30); }
    if (!S.pieces.length) { D.etiquette(c, 'Choisis une pièce à gauche, puis clique ici pour la poser', W / 2, H / 2, { ancre: 'c', couleur: C.texte2, taille: 16, sansFond: true }); }
    // légende
    var lx = 18, ly = H - 20;
    D.fleche(c, lx, ly - 38, lx + 22, ly - 38, LEG.tra, null, { ep: 2.4 }); D.etiquette(c, 'translation', lx + 30, ly - 38, { couleur: LEG.tra, taille: 11, sansFond: true });
    D.sensRotation(c, lx + 10, ly - 12, 9, 1, LEG.rot); D.etiquette(c, 'rotation', lx + 30, ly - 20, { couleur: LEG.rot, taille: 11, sansFond: true });
    D.etiquette(c, 'hélicoïdal (rotation + translation)', lx + 30, ly - 2, { couleur: LEG.hel, taille: 11, sansFond: true });
    c.restore();
  }

  /* ---------------------------------------------------------------- défis */
  var DEFIS = [
    { id: 'tourne', nom: 'Première rotation', txt: 'Fais tourner la roue de sortie : relie un moteur à une roue de sortie, puis lance la machine.', or: 10,
      ok: function (a) { return a.sorties.some(function (s) { return s.w; }); } },
    { id: 'meme-sens', nom: 'Dans le même sens', txt: 'Fais tourner la roue de sortie dans le même sens que le moteur.', or: 15,
      ok: function (a) { return a.sorties.some(function (s) { return s.w && s.sgn > 0; }); } },
    { id: 'sens-inverse', nom: 'À contresens', txt: 'Fais tourner la roue de sortie dans le sens inverse du moteur.', or: 15,
      ok: function (a) { return a.sorties.some(function (s) { return s.w && s.sgn < 0; }); } },
    { id: 'plus-vite', nom: 'Plus vite !', txt: 'Fais tourner la roue de sortie plus vite que le moteur.', or: 20,
      ok: function (a) { return a.sorties.some(function (s) { return s.w && s.rap > 1.2; }); } },
    { id: 'plus-lent', nom: 'Tout doux', txt: 'Fais tourner la roue de sortie plus lentement que le moteur.', or: 20,
      ok: function (a) { return a.sorties.some(function (s) { return s.w && s.rap < 0.8; }); } },
    { id: 'rot-trans', nom: 'Rotation vers translation', txt: 'Transforme une rotation en translation et regarde-la avancer.', or: 20,
      ok: function (a) { return a.liens.some(function (l) { return l.nature === 'transforme' && l.sortie === 'translation' && l.marche; }); } },
    { id: 'cardan', nom: 'Un coup de cardan', txt: 'Utilise un cardan dans ta machine : le mouvement doit passer par lui et arriver à la roue de sortie.', or: 20,
      ok: function (a) { return a.sorties.some(function (s) { return s.w; }) && a.pieces.some(function (p) { return p.type === 'cardan' && p.mv && p.mv.w; }); } },
    { id: 'croisee', nom: 'Courroie croisée', txt: 'Utilise une courroie croisée entre deux poulies pour entraîner la roue de sortie.', or: 25,
      ok: function (a) { return a.sorties.some(function (s) { return s.w; }) && a.liens.some(function (l) { return l.genre === 'Poulies et courroie croisée' && l.marche; }); } },
    { id: 'reversible', nom: 'Réversible', txt: 'Fais marcher un mécanisme réversible (un de ceux qu\'on peut utiliser dans les deux sens).', or: 25,
      ok: function (a) { return a.liens.some(function (l) { return l.nature === 'transforme' && l.rev === true && l.marche; }); } },
    { id: 'machine', nom: 'Ma grande machine', txt: 'Construis une machine d\'au moins 6 pièces qui transmet ET transforme un mouvement.', or: 40,
      ok: function (a) { return a.pieces.length >= 6 && a.liens.some(function (l) { return l.nature === 'transmet' && l.marche; }) && a.liens.some(function (l) { return l.nature === 'transforme' && l.marche; }); } }
  ];
  function analyse() {
    var a = { pieces: S.pieces, sorties: [], liens: [] };
    S.pieces.forEach(function (p) {
      if (p.type !== 'sortie' || !p.mv) return;
      var src = piece(p.mv.src); if (!src || !src.mv) return;
      a.sorties.push({ p: p, w: Math.abs(p.mv.w) > 1e-6 && S.enMarche && !S.bloque, sgn: (p.mv.w * src.mv.w) >= 0 ? 1 : -1, rap: Math.abs(p.mv.w) / Math.abs(src.mv.w) });
    });
    S.liens.forEach(function (l) {
      if (!l.ev.ok) return;
      var A = piece(l.a), B = piece(l.b), r = B && A && (A.mv && B.mv);
      var cible = (l.ev.dirDe && piece(l.ev.dirDe) === A) ? B : (l.ev.dirDe ? A : B);
      a.liens.push({ genre: l.ev.genre, nature: l.ev.nature, rev: l.ev.rev, sortie: (cible && T[cible.type].sor) || '', marche: !!r && S.enMarche && !S.bloque && (Math.abs(A.mv.w) > 1e-6 || Math.abs(B.mv.w) > 1e-6) });
    });
    return a;
  }
  function etatDefis() { return LM.etat.lire(CLE + '.defis', {}) || {}; }
  function verifierDefis() {
    if (!S.enMarche || S.bloque) return;
    var a = analyse(), fait = etatDefis(), nouveau = [];
    DEFIS.forEach(function (d) { if (!fait[d.id] && d.ok(a)) nouveau.push(d); });
    nouveau.forEach(function (d) {
      var f = etatDefis(); f[d.id] = true; LM.etat.ecrire(CLE + '.defis', f);
      var n = Object.keys(f).length;
      if (LM.profil && LM.profil.ajouterOr) LM.profil.ajouterOr(d.or, 'bac:' + d.id);
      if (LM.ui && LM.ui.toast) LM.ui.toast('Défi réussi : ' + d.nom + ' (+' + d.or + ' pièces)', 'succes', 3000);
      if (LM.audio) LM.audio.jouer('victoire');
      if (LM.succes && LM.succes.signaler) { LM.succes.signaler('bac-defi', { id: d.id, nb: n }); if (n >= DEFIS.length) LM.succes.signaler('bac-complet', {}); }
      if (S.racine) majPanneaux();
    });
  }

  /* ---------------------------------------------------------------- sauvegarde */
  function exporter() {
    return { v: 1, vitesse: S.vitesse, idP: S.idP, idL: S.idL,
      pieces: S.pieces.map(function (p) { return { id: p.id, type: p.type, x: Math.round(p.x), y: Math.round(p.y), taille: p.taille, rot: p.rot, sens: p.sens }; }),
      liens: S.liens.map(function (l) { return { id: l.id, a: l.a, b: l.b, croisee: !!l.croisee }; }) };
  }
  function importer(d) {
    S.pieces = []; S.liens = []; S.sel = null; S.depart = null; S.enMarche = false;
    if (!d || !d.pieces) { S.idP = 1; S.idL = 1; calculer(); return; }
    S.vitesse = d.vitesse || 2.4; S.idP = d.idP || 1; S.idL = d.idL || 1;
    d.pieces.forEach(function (q) { if (!T[q.type]) return; S.pieces.push({ id: q.id, type: q.type, x: q.x, y: q.y, taille: q.taille || 0, rot: q.rot || 0, sens: q.sens || 1, ph: 0, u: 0.5, mv: null }); S.idP = Math.max(S.idP, q.id + 1); });
    (d.liens || []).forEach(function (l) { if (piece(l.a) && piece(l.b)) { S.liens.push({ id: l.id, a: l.a, b: l.b, croisee: !!l.croisee }); S.idL = Math.max(S.idL, l.id + 1); } });
    calculer();
  }
  var tempoSauve = 0;
  function sauverAuto() { S.sale = true; if (tempoSauve) clearTimeout(tempoSauve); tempoSauve = setTimeout(function () { tempoSauve = 0; if (S) LM.etat.ecrire(CLE + '.actuel', exporter()); }, 300); }
  function slots() { return LM.etat.lire(CLE + '.slots', {}) || {}; }

  /* ---------------------------------------------------------------- écran */
  var CSS = '' +
    '.bs{position:absolute;inset:0;display:flex;flex-direction:column;color:var(--texte);font-family:"Segoe UI",system-ui,sans-serif}' +
    '.bs-haut{flex:none;display:flex;align-items:center;gap:.6rem;padding:.45rem .8rem;background:linear-gradient(180deg,rgba(6,12,24,.96),rgba(6,12,24,.8));border-bottom:1px solid var(--ligne);box-shadow:0 4px 18px rgba(0,0,0,.45);z-index:3;flex-wrap:nowrap}' +
    '.bs-titre{font-size:1.05rem;letter-spacing:.14em;text-transform:uppercase;color:var(--cyan);font-weight:800;margin:0 .6rem 0 .2rem;white-space:nowrap}' +
    '.bs-or{font-family:ui-monospace,Menlo,Consolas,monospace;color:var(--jaune);font-weight:800;border:1px solid var(--jaune);border-radius:999px;padding:.2rem .7rem;background:rgba(255,210,61,.08);white-space:nowrap}' +
    '.bs-sep{width:1px;align-self:stretch;background:var(--ligne);opacity:.7;margin:0 .15rem}' +
    '.bs-vit{display:flex;align-items:center;gap:.45rem;font-size:.9rem;color:var(--texte2);white-space:nowrap}.bs-vit input{width:120px;accent-color:var(--orange)}' +
    '.bs-vit b{font-family:ui-monospace,Menlo,Consolas,monospace;color:var(--orange);min-width:3.6em;display:inline-block}' +
    '.bs-corps{flex:1;display:flex;min-height:0}' +
    '.bs-pal{flex:none;width:176px;overflow:auto;padding:.5rem;background:rgba(6,12,24,.86);border-right:1px solid var(--ligne)}' +
    '.bs-pal h4{margin:.5rem 0 .3rem;font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;color:var(--texte2)}' +
    '.bs-pal-g{display:grid;grid-template-columns:1fr 1fr;gap:.4rem}' +
    '.bs-it{position:relative;display:flex;flex-direction:column;align-items:center;gap:.1rem;padding:.25rem .15rem .2rem;border:1px solid rgba(43,110,166,.7);border-radius:8px;background:rgba(0,0,0,.3);color:var(--texte);cursor:pointer;font:inherit;font-size:.68rem;line-height:1.05;min-height:76px;transition:border-color .15s,transform .12s,background .15s}' +
    '.bs-it:hover{border-color:var(--cyan);transform:translateY(-1px);background:rgba(53,224,255,.08)}.bs-it.on{border-color:var(--orange);background:rgba(255,138,61,.14);box-shadow:0 0 12px rgba(255,138,61,.35)}' +
    '.bs-it canvas{width:64px;height:48px;display:block}.bs-it span{text-align:center;max-width:76px}' +
    '.bs-centre{flex:1;position:relative;min-width:0}' +
    '.bs-centre canvas.bs-plan{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:crosshair}' +
    '.bs-barre{position:absolute;left:0;right:0;margin:0 auto;width:fit-content;bottom:10px;display:flex;gap:.4rem;align-items:center;padding:.35rem .5rem;border:1px solid var(--ligne);border-radius:10px;background:rgba(6,12,24,.94);box-shadow:0 6px 22px rgba(0,0,0,.55);z-index:2;animation:lm-surgit .2s ease-out both;max-width:96%}' +
    '.bs-barre .lm-btn{min-height:40px;padding:.3rem .7rem}.bs-barre span{font-size:.85rem;color:var(--texte2);padding:0 .3rem}' +
    '.bs-aide{position:absolute;left:12px;top:10px;max-width:60%;padding:.35rem .7rem;border-radius:8px;background:rgba(6,12,24,.86);border:1px solid var(--ligne);font-size:.88rem;color:var(--texte2);pointer-events:none;z-index:2}' +
    '.bs-droite{flex:none;width:318px;display:flex;flex-direction:column;background:rgba(6,12,24,.88);border-left:1px solid var(--ligne);min-height:0}' +
    '.bs-onglets{flex:none;display:flex;border-bottom:1px solid var(--ligne)}' +
    '.bs-ong{flex:1;padding:.6rem .3rem;background:transparent;border:0;border-bottom:3px solid transparent;color:var(--texte2);font:inherit;font-size:.82rem;letter-spacing:.06em;text-transform:uppercase;font-weight:700;cursor:pointer;min-height:44px}' +
    '.bs-ong:hover{color:var(--texte)}.bs-ong.on{color:var(--cyan);border-bottom-color:var(--cyan);background:rgba(53,224,255,.07)}' +
    '.bs-contenu{flex:1;overflow:auto;padding:.7rem}' +
    '.bs-etat{display:flex;align-items:center;gap:.5rem;padding:.5rem .6rem;border-radius:9px;border:1px solid var(--ligne);background:rgba(0,0,0,.28);margin-bottom:.6rem;font-size:.92rem}' +
    '.bs-etat i{width:10px;height:10px;border-radius:50%;background:#4b5d7b;flex:none}.bs-etat.on i{background:var(--vert);box-shadow:0 0 10px var(--vert)}.bs-etat.bloque i{background:var(--rouge);box-shadow:0 0 10px var(--rouge)}' +
    '.bs-lien{padding:.5rem .6rem;border:1px solid rgba(43,110,166,.7);border-radius:9px;background:rgba(0,0,0,.25);margin-bottom:.5rem;font-size:.88rem;line-height:1.35;cursor:pointer}' +
    '.bs-lien.sel{border-color:var(--orange)}.bs-lien.mauvais{border-color:var(--rouge)}' +
    '.bs-lien b.n{display:inline-flex;width:22px;height:22px;border-radius:50%;border:2px solid var(--cyan);color:var(--cyan);align-items:center;justify-content:center;font-size:.78rem;margin-right:.4rem;font-family:ui-monospace,Menlo,Consolas,monospace}' +
    '.bs-tag{display:inline-block;padding:.05rem .45rem;border-radius:5px;font-size:.74rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase;margin-right:.3rem}' +
    '.bs-tag.transmet{background:rgba(53,224,255,.18);color:var(--cyan);border:1px solid var(--cyan)}.bs-tag.transforme{background:rgba(255,138,61,.18);color:var(--orange);border:1px solid var(--orange)}' +
    '.bs-sous{color:var(--texte2);font-size:.82rem}.bs-vide{color:var(--texte2);font-size:.92rem;padding:.4rem 0}' +
    '.bs-defi{display:flex;gap:.6rem;padding:.55rem .6rem;border:1px solid rgba(43,110,166,.7);border-radius:9px;background:rgba(0,0,0,.25);margin-bottom:.45rem;font-size:.88rem;line-height:1.3}' +
    '.bs-defi.fait{border-color:var(--vert);background:rgba(61,255,154,.07)}.bs-defi .coche{flex:none;width:26px;height:26px;border-radius:50%;border:2px solid var(--ligne);display:flex;align-items:center;justify-content:center;font-weight:800;color:var(--vert)}' +
    '.bs-defi.fait .coche{border-color:var(--vert);background:rgba(61,255,154,.15)}.bs-defi b{display:block;margin-bottom:.1rem}.bs-defi em{font-style:normal;color:var(--jaune);font-size:.8rem}' +
    '.bs-slot{padding:.6rem;border:1px solid rgba(43,110,166,.7);border-radius:10px;background:rgba(0,0,0,.25);margin-bottom:.55rem}.bs-slot h5{margin:0 0 .2rem;font-size:.95rem;color:var(--cyan)}' +
    '.bs-slot .rang{display:flex;gap:.4rem;margin-top:.45rem;flex-wrap:wrap}.bs-slot .lm-btn{min-height:38px;padding:.25rem .7rem}' +
    '.bs-slot input{width:100%;box-sizing:border-box;padding:.35rem .5rem;border-radius:6px;border:1px solid var(--ligne);background:rgba(0,0,0,.35);color:var(--texte);font:inherit;margin:.25rem 0}' +
    '@media (max-width:700px){' +
      '.bs-haut{flex-wrap:wrap;gap:.35rem .4rem;padding:.35rem .5rem}' +
      '.bs-haut>*{order:3}.bs-haut>.bs-r1{order:1}.bs-haut>.bs-cass{order:2;flex:0 0 100%;height:0;margin:0;padding:0}' +
      '.bs-haut .lm-btn{min-height:40px;padding:.25rem .5rem;font-size:.82rem;white-space:nowrap}' +
      '.bs-titre{display:none}.bs-sep{display:none}' +
      '.bs-or{padding:.15rem .5rem;font-size:.9rem}' +
      '.bs-vit{flex:1 1 90px;min-width:0}.bs-vit>span{display:none}.bs-vit input{flex:1;min-width:50px;width:auto;height:28px}.bs-vit b{min-width:2.8em;font-size:.85rem}' +
      '.bs-corps{flex-direction:column}' +
      '.bs-pal{order:1;flex:none;width:auto;display:flex;gap:.35rem;overflow-x:auto;overflow-y:hidden;padding:.3rem .4rem;border-right:0;border-bottom:1px solid var(--ligne);-webkit-overflow-scrolling:touch}' +
      '.bs-pal h4{display:none}.bs-pal-g{display:contents}' +
      '.bs-it{flex:none;width:76px;min-height:72px;touch-action:pan-x}.bs-it canvas{width:52px;height:38px}.bs-it span{max-width:72px}' +
      '.bs-centre{order:2;flex:1 1 0;min-height:200px}' +
      '.bs-aide{left:6px;right:6px;top:6px;max-width:none;font-size:.8rem;line-height:1.25;padding:.3rem .5rem}' +
      '.bs-barre{flex-wrap:wrap;justify-content:center;bottom:6px;left:6px;right:6px;margin:0;width:auto;transform:none;max-width:none}.bs-barre .lm-btn{min-height:44px}' +
      '.bs-droite{order:3;flex:0 0 32%;width:auto;max-height:260px;border-left:0;border-top:1px solid var(--ligne)}' +
      '.bs-ong{padding:.55rem .2rem;font-size:.75rem;min-height:44px}.bs-contenu{padding:.5rem}' +
      '.bs-slot .lm-btn{min-height:44px}' +
    '}' +
    '@media (max-width:1100px) and (min-width:701px){.bs-droite{width:270px}.bs-pal{width:150px}.bs-it canvas{width:54px;height:40px}}';

  var racineActuelle = null, ctxPlan = null, cvPlan = null, geo = { sc: 1, ox: 0, oy: 0, cw: 1, ch: 1 }, bouclePlan = 0, icones = [], derPal = 0, tZero = 0, derInfo = 0, derVerif = 0, ecouteurs = [];

  function ajouterEcouteur(cible, nom, fn, opt) { cible.addEventListener(nom, fn, opt); ecouteurs.push([cible, nom, fn, opt]); }
  function el(tag, cls, txt) { return LM.el ? LM.el(tag, cls, txt) : (function () { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; })(); }
  function bouton(texte, action, style, titre) {
    var b = (LM.ui && LM.ui.bouton) ? LM.ui.bouton(texte, action, { style: style }) : el('button', 'lm-btn', texte);
    if (!(LM.ui && LM.ui.bouton)) b.addEventListener('click', action);
    if (titre && LM.ui && LM.ui.infobulle) LM.ui.infobulle(b, titre);
    return b;
  }
  var tFlash = 0;
  function toast(t, type) {  // message court affiché sur le plan (pas de pile de toasts qui cache le panneau)
    S.messageErreur = t; if (!ui.aide) return;
    ui.aide.textContent = t; ui.aide.style.borderColor = type === 'erreur' ? 'var(--rouge)' : (type === 'ok' ? 'var(--vert)' : 'var(--ligne)'); ui.aide.style.color = 'var(--texte)';
    if (tFlash) clearTimeout(tFlash); tFlash = setTimeout(function () { tFlash = 0; if (S && ui.aide) { ui.aide.style.borderColor = ''; ui.aide.style.color = ''; majOutils(); } }, 4200);
  }

  var ui = {};
  function majOr() { if (ui.or) ui.or.textContent = '● ' + (LM.profil && LM.profil.or ? LM.profil.or() : 0); }
  function surOr() { majOr(); }
  function construire(racine) {
    var st = document.createElement('style'); st.textContent = CSS; racine.appendChild(st);
    if (LM.ui && LM.ui.fond) LM.ui.fond(racine);
    var bs = el('div', 'bs'); racine.appendChild(bs);
    var haut = el('div', 'bs-haut'); bs.appendChild(haut);
    ui.retour = bouton('Retour', function () { retour(); }, 'discret'); ui.retour.classList.add('bs-r1'); haut.appendChild(ui.retour);
    var ti = el('div', 'bs-titre bs-r1', 'Bac à sable'); haut.appendChild(ti);
    ui.lancer = bouton('Lancer', function () { basculer(); }, 'vert', 'Fait tourner la machine (barre d\'espace).'); ui.lancer.id = 'bs-lancer'; haut.appendChild(ui.lancer);
    var vit = el('div', 'bs-vit'); vit.appendChild(el('span', '', 'Vitesse du moteur'));
    ui.curseur = el('input'); ui.curseur.type = 'range'; ui.curseur.min = '0.6'; ui.curseur.max = '6'; ui.curseur.step = '0.1'; ui.curseur.value = String(S.vitesse); ui.curseur.id = 'bs-vitesse';
    ui.curseur.setAttribute('aria-label', 'Vitesse du moteur');
    ui.vitVal = el('b', '', ''); vit.appendChild(ui.curseur); vit.appendChild(ui.vitVal); haut.appendChild(vit);
    ui.curseur.addEventListener('input', function () { S.vitesse = parseFloat(ui.curseur.value); calculer(); S.sale = true; majVit(); majPanneaux(); sauverAuto(); });
    haut.appendChild(el('div', 'bs-sep'));
    ui.relier = bouton('Relier', function () { S.relier = !S.relier; S.depart = null; S.arme = null; majOutils(); }, 'discret', 'Clique sur une pièce, puis sur une deuxième : si c\'est possible, elles sont reliées.'); ui.relier.id = 'bs-relier'; haut.appendChild(ui.relier);
    ui.fl = bouton('Flèches', function () { S.fleches = !S.fleches; majOutils(); S.sale = true; }, 'discret', 'Montre ou cache les flèches de mouvement.'); haut.appendChild(ui.fl);
    var esp = el('div', 'bs-r1'); esp.style.flex = '1'; haut.appendChild(esp);
    ui.or = el('div', 'bs-or'); ui.or.setAttribute('data-lm-or', '1'); ui.or.title = 'Tes pièces d\'or'; ui.or.classList.add('bs-r1'); haut.appendChild(ui.or); haut.appendChild(el('div', 'bs-cass')); majOr();
    ui.effacer = bouton('Tout effacer', function () { toutEffacer(); }, 'danger', 'Vide le plan de travail (tes 3 emplacements restent).'); ui.effacer.id = 'bs-effacer'; ui.effacer.classList.add('bs-r1'); haut.appendChild(ui.effacer);

    var corps = el('div', 'bs-corps'); bs.appendChild(corps);
    var pal = el('div', 'bs-pal'); corps.appendChild(pal);
    var groupes = [['source', 'Sources'], ['trans', 'Transmission'], ['transf', 'Transformation'], ['simple', 'Machines simples']];
    icones = [];
    groupes.forEach(function (g) {
      pal.appendChild(el('h4', '', g[1])); var gr = el('div', 'bs-pal-g'); pal.appendChild(gr);
      ORDRE.forEach(function (id) {
        var t = T[id]; if (t.fam !== g[0]) return;
        var b = el('button', 'bs-it'); b.type = 'button'; b.setAttribute('data-type', id); b.setAttribute('aria-label', t.nom);
        var cv = el('canvas'); cv.width = 128; cv.height = 96; b.appendChild(cv);
        b.appendChild(el('span', '', t.nom.length > 22 ? t.nom.replace(' et roue dentée (crémaillère)', '') : t.nom));
        if (LM.ui && LM.ui.infobulle) LM.ui.infobulle(b, function () { return infoTexte(id); });
        b.addEventListener('pointerdown', function (e) { S.glisse = { type: id, x0: e.clientX, y0: e.clientY, bouge: false }; });
        b.addEventListener('click', function () {
          if (S.ignoreClic) { S.ignoreClic = false; return; }
          S.arme = (S.arme === id) ? null : id; S.relier = false; S.depart = null; S.fantome = null; majOutils(); S.sale = true;
        });
        gr.appendChild(b);
        var fp = { id: 0, type: id, x: 0, y: 0, taille: (id === 'engrenage' ? 1 : 1), rot: 0, ph: 0, u: 0.5, mv: null };
        icones.push({ b: b, cv: cv, p: fp });
      });
    });
    ui.pal = pal;

    var centre = el('div', 'bs-centre'); corps.appendChild(centre);
    cvPlan = el('canvas', 'bs-plan'); cvPlan.id = 'bs-plan'; centre.appendChild(cvPlan); ctxPlan = cvPlan.getContext('2d');
    ui.aide = el('div', 'bs-aide'); centre.appendChild(ui.aide);
    ui.barre = el('div', 'bs-barre'); ui.barre.style.display = 'none'; centre.appendChild(ui.barre);
    ui.centre = centre;

    var dr = el('div', 'bs-droite'); corps.appendChild(dr);
    var ong = el('div', 'bs-onglets'); dr.appendChild(ong); ui.onglets = {};
    [['machine', 'Ma machine'], ['defis', 'Défis'], ['sauve', 'Mes créations']].forEach(function (o) {
      var b = el('button', 'bs-ong', o[1]); b.type = 'button'; b.setAttribute('data-onglet', o[0]);
      b.addEventListener('click', function () { S.fenetre = o[0]; majPanneaux(); }); ong.appendChild(b); ui.onglets[o[0]] = b;
    });
    ui.contenu = el('div', 'bs-contenu'); dr.appendChild(ui.contenu);

    // souris sur le plan
    cvPlan.addEventListener('pointerdown', pointeurBas);
    cvPlan.addEventListener('pointermove', pointeurDeplace);
    cvPlan.addEventListener('pointerup', pointeurHaut);
    cvPlan.addEventListener('pointerleave', function () { S.hover = null; S.fantome = null; S.sale = true; });
    cvPlan.addEventListener('contextmenu', function (e) { e.preventDefault(); S.arme = null; S.relier = false; S.depart = null; majOutils(); });
    ajouterEcouteur(window, 'pointermove', function (e) {
      if (!S || !S.glisse) return; var g = S.glisse;
      if (Math.hypot(e.clientX - g.x0, e.clientY - g.y0) > 8) { g.bouge = true; var w = enMonde(e); S.arme = g.type; S.fantome = w; S.sale = true; majOutils(); }
    });
    ajouterEcouteur(window, 'pointerup', function (e) {
      if (!S || !S.glisse) return; var g = S.glisse; S.glisse = null;
      if (g.bouge) {
        S.ignoreClic = true; setTimeout(function () { if (S) S.ignoreClic = false; }, 60); var r = cvPlan.getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) { var w = enMonde(e); poser(g.type, w.x, w.y); }
        S.arme = null; majOutils();
      }
    });
    ajouterEcouteur(window, 'keydown', touche);
    ajouterEcouteur(window, 'resize', function () { if (S) { redim(); S.sale = true; } });
  }

  function enMonde(e) {
    var r = cvPlan.getBoundingClientRect();
    return { x: (e.clientX - r.left - geo.ox / geo.dpr) / (geo.sc / geo.dpr), y: (e.clientY - r.top - geo.oy / geo.dpr) / (geo.sc / geo.dpr) };
  }
  function redim() {
    var r = cvPlan.getBoundingClientRect(); var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var cw = Math.max(200, Math.round(r.width * dpr)), ch = Math.max(200, Math.round(r.height * dpr));
    if (cvPlan.width !== cw || cvPlan.height !== ch) { cvPlan.width = cw; cvPlan.height = ch; }
    var sc = Math.min(cw / W, ch / H); geo = { sc: sc, ox: (cw - W * sc) / 2, oy: (ch - H * sc) / 2, cw: cw, ch: ch, dpr: dpr };
  }
  // point écran (client) d'un point du plan : sert aux tests
  function pointEcran(x, y) { var r = cvPlan.getBoundingClientRect(); return { x: r.left + geo.ox / geo.dpr + x * geo.sc / geo.dpr, y: r.top + geo.oy / geo.dpr + y * geo.sc / geo.dpr }; }

  var marge = 4;
  function toucher(x, y) {
    for (var i = S.pieces.length - 1; i >= 0; i--) {
      var p = S.pieces[i], h = demi(p), dx = x - p.x, dy = y - p.y, m = marge;
      if (rayon(p)) { if (dx * dx + dy * dy <= (h[0] + m) * (h[0] + m)) return p; }
      else if (Math.abs(dx) <= h[0] + m && Math.abs(dy) <= h[1] + m) return p;
    }
    return null;
  }
  function toucherLien(x, y) { for (var i = 0; i < S.liens.length; i++) { var l = S.liens[i]; if (l.mx !== undefined && Math.hypot(x - l.mx, y - l.my) <= 14) return l; } return null; }

  var drag = null;
  function pointeurBas(e) {
    if (e.button === 2) return;
    marge = e.pointerType === 'touch' ? 14 : 4; var w = enMonde(e); cvPlan.setPointerCapture && cvPlan.setPointerCapture(e.pointerId);
    if (S.arme) { poser(S.arme, w.x, w.y); if (!e.shiftKey) { S.arme = null; S.fantome = null; } majOutils(); return; }
    var lien = toucherLien(w.x, w.y), p = lien ? null : toucher(w.x, w.y);
    if (S.relier) {
      if (p) {
        if (!S.depart) { S.depart = p.id; S.aide = 'Maintenant clique sur la pièce à relier à ' + T[p.type].nom + '.'; }
        else if (S.depart === p.id) { S.depart = null; }
        else { var a = S.depart; S.depart = null; essayerLien(a, p.id); }
        S.sel = { t: 'p', id: p.id }; majOutils(); majPanneaux(); S.sale = true; return;
      }
      if (lien) { S.sel = { t: 'l', id: lien.id }; majOutils(); majPanneaux(); S.sale = true; return; }
      S.depart = null; majOutils(); S.sale = true; return;
    }
    if (lien) { S.sel = { t: 'l', id: lien.id }; majOutils(); majPanneaux(); S.sale = true; return; }
    if (p) { S.sel = { t: 'p', id: p.id }; drag = { id: p.id, dx: p.x - w.x, dy: p.y - w.y, bouge: false }; majOutils(); majPanneaux(); S.sale = true; return; }
    S.sel = null; majOutils(); majPanneaux(); S.sale = true;
  }
  function pointeurDeplace(e) {
    var w = enMonde(e);
    if (S.arme) { S.fantome = w; S.sale = true; return; }
    if (drag) {
      var p = piece(drag.id); if (!p) { drag = null; return; }
      var nx = w.x + drag.dx, ny = w.y + drag.dy;
      if (!drag.bouge && Math.hypot(nx - p.x, ny - p.y) < 3) return;
      drag.bouge = true; p.x = Math.max(20, Math.min(W - 20, nx)); p.y = Math.max(20, Math.min(H - 20, ny)); calculer(); S.sale = true; return;
    }
    var h = toucher(w.x, w.y); var id = h ? h.id : null; if (id !== S.hover) { S.hover = id; S.sale = true; }
    cvPlan.style.cursor = S.relier ? 'alias' : (h ? 'grab' : 'crosshair');
  }
  function pointeurHaut() {
    if (!drag) return; var d = drag; drag = null;
    if (!d.bouge) return; var p = piece(d.id); if (!p) return;
    finirDeplacement(p, false);
  }

  /* aimants : dents qui se touchent, roues lisses au contact, pignon sur crémaillère, même arbre */
  function aimanter(p) {
    var i, q, snap = null, rp = rayon(p);
    for (i = 0; i < S.pieces.length; i++) {
      q = S.pieces[i]; if (q.id === p.id) continue; var rq = rayon(q), d = dist(p, q);
      if (rp && rq && d <= 16 && ROUE.indexOf(p.type) >= 0 && ROUE.indexOf(q.type) >= 0) { p.x = q.x; p.y = q.y; return { type: 'axe', q: q }; }
      var lisseP = (p.type === 'friction' || p.type === 'sortie'), lisseQ = (q.type === 'friction' || q.type === 'sortie');
      if ((p.type === 'engrenage' && q.type === 'engrenage') || (lisseP && lisseQ)) {
        var cible = rp + rq;
        if (Math.abs(d - cible) <= 16 && d > 1) { p.x = q.x + (p.x - q.x) * cible / d; p.y = q.y + (p.y - q.y) * cible / d; return { type: 'contact', q: q }; }
      }
      if (p.type === 'engrenage' && q.type === 'cremaillere') { var s = aimantCrem(q, p); if (s) return { type: 'contact', q: q }; }
      if (p.type === 'cremaillere' && q.type === 'engrenage') { var ox = q.x, oy = q.y, s2 = aimantCrem(p, q); if (s2) { var ddx = ox - q.x, ddy = oy - q.y; q.x = ox; q.y = oy; p.x += ddx; p.y += ddy; return { type: 'contact', q: q }; } }
    }
    return snap;
  }
  function aimantCrem(c, g) { // place le pignon g exactement sur les dents de la crémaillère c s'il est proche
    var lg = locale(c, g), pr = rayon(g);
    if (Math.abs(lg.y + 14 + pr) <= 16 && Math.abs(lg.x) <= 90 + pr * 0.4) {
      var a = c.rot * PI / 2, ca = Math.cos(a), sa = Math.sin(a), nx = lg.x, ny = -14 - pr;
      g.x = c.x + nx * ca - ny * sa; g.y = c.y + nx * sa + ny * ca; return true;
    }
    return false;
  }
  function finirDeplacement(p, nouvelle) {
    var s = aimanter(p);
    // liaisons devenues impossibles : on les défait
    var perdus = [];
    S.liens = S.liens.filter(function (l) {
      if (l.a !== p.id && l.b !== p.id) return true;
      var ev = evaluer(piece(l.a), piece(l.b), l.croisee);
      if (!ev.ok) { perdus.push(ev.raison); return false; } return true;
    });
    calculer();
    if (s && s.type === 'contact' && !liensEntre(p.id, s.q.id)) {
      var ev2 = evaluer(p, s.q, false);
      if (ev2.ok) { creerLien(p.id, s.q.id, false); toast(ev2.genre === 'Pignon et crémaillère' ? 'Le pignon s\'engrène sur la crémaillère : liaison créée.' : 'Les pièces se touchent : liaison « ' + ev2.genre + ' » créée.', 'ok'); }
    } else if (s && s.type === 'axe') toast('Les deux roues sont sur le même axe : utilise « Relier » pour les fixer ensemble.', 'info');
    if (perdus.length) toast('Liaison défaite : ' + perdus[0], 'info');
    calculer(); majPanneaux(); majOutils(); sauverAuto();
  }
  function liensEntre(a, b) { return S.liens.some(function (l) { return (l.a === a && l.b === b) || (l.a === b && l.b === a); }); }
  function creerLien(a, b, croisee) { var l = { id: S.idL++, a: a, b: b, croisee: !!croisee }; S.liens.push(l); calculer(); return l; }

  function poser(type, x, y) {
    var p = { id: S.idP++, type: type, x: Math.max(30, Math.min(W - 30, x)), y: Math.max(30, Math.min(H - 30, y)), taille: T[type].z || T[type].rs ? 1 : 0, rot: 0, sens: 1, ph: 0, u: 0.5, mv: null };
    S.pieces.push(p); S.sel = { t: 'p', id: p.id }; if (LM.audio) LM.audio.jouer('clic');
    finirDeplacement(p, true); S.sale = true; majPanneaux();
    return p;
  }
  function essayerLien(ida, idb) {
    var A = piece(ida), B = piece(idb); if (!A || !B) return null;
    if (liensEntre(ida, idb)) { toast('Ces deux pièces sont déjà reliées.', 'info'); return null; }
    var ev = evaluer(A, B, false);
    if (!ev.ok) { if (LM.audio) LM.audio.jouer('erreur'); toast(ev.raison, 'erreur'); if (LM.ui && LM.ui.secousse) { } return null; }
    var l = creerLien(ida, idb, false); if (LM.audio) LM.audio.jouer('ok');
    toast('Liaison créée : ' + ev.genre + ' (' + (ev.nature === 'transmet' ? 'transmet' : 'transforme') + ' le mouvement).', 'ok');
    S.sel = { t: 'l', id: l.id }; majPanneaux(); majOutils(); sauverAuto(); return l;
  }
  function supprimerSel() {
    if (!S.sel) return;
    if (S.sel.t === 'p') { var id = S.sel.id; S.pieces = S.pieces.filter(function (p) { return p.id !== id; }); S.liens = S.liens.filter(function (l) { return l.a !== id && l.b !== id; }); }
    else S.liens = S.liens.filter(function (l) { return l.id !== S.sel.id; });
    S.sel = null; calculer(); majOutils(); majPanneaux(); sauverAuto(); if (LM.audio) LM.audio.jouer('clic');
  }
  function toutEffacer() {
    if (!S.pieces.length) { toast('Le plan est déjà vide.', 'info'); return; }
    var ok = function () { S.pieces = []; S.liens = []; S.sel = null; S.depart = null; S.enMarche = false; S.idP = 1; S.idL = 1; calculer(); majOutils(); majPanneaux(); LM.etat.ecrire(CLE + '.actuel', exporter()); S.sale = true; };
    if (LM.ui && LM.ui.confirmer) LM.ui.confirmer({ titre: 'Tout effacer ?', texte: 'Toutes les pièces du plan de travail seront retirées. Tes 3 emplacements de sauvegarde ne sont pas touchés.', oui: 'Oui, tout effacer', non: 'Non, garder', danger: true }, ok);
    else if (window.confirm('Tout effacer ?')) ok();
  }
  function basculer(v) {
    S.enMarche = v === undefined ? !S.enMarche : v;
    if (S.enMarche) { S.pieces.forEach(function (p) { if (p.butee) { p.butee = false; p.u = 0.5; } }); if (!S.pieces.some(function (p) { return T[p.type].fam === 'source'; })) toast('Ajoute un moteur ou une manivelle : sans source, rien ne bouge.', 'info'); if (LM.audio) LM.audio.jouer('vrrr'); }
    majOutils(); majPanneaux(); S.sale = true; tZero = 0;
  }
  function touche(e) {
    if (!S || !racineActuelle || e.target && /INPUT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range') return;
    if (LM.ui && LM.ui.fenetresOuvertes && LM.ui.fenetresOuvertes()) return;
    if (e.key === 'Escape') { S.arme = null; S.relier = false; S.depart = null; S.sel = null; majOutils(); majPanneaux(); S.sale = true; }
    else if (e.key === 'Delete' || e.key === 'Backspace') { supprimerSel(); e.preventDefault(); }
    else if (e.key === ' ' && e.target === document.body) { basculer(); e.preventDefault(); }
    else if ((e.key === 'r' || e.key === 'R') && S.sel && S.sel.t === 'p') { tourner(); }
  }
  function tourner() { var p = S.sel && S.sel.t === 'p' ? piece(S.sel.id) : null; if (!p || T[p.type].rot) return; p.rot = (p.rot + 1) % 4; finirDeplacement(p, false); }
  function changerTaille() { var p = S.sel && S.sel.t === 'p' ? piece(S.sel.id) : null; if (!p) return; var t = T[p.type], n = (t.z || t.rs || []).length; if (!n) return; p.taille = (p.taille + 1) % n; finirDeplacement(p, false); }
  function inverserSens() { var p = S.sel && S.sel.t === 'p' ? piece(S.sel.id) : null; if (!p) return; p.sens = -p.sens; calculer(); majPanneaux(); majOutils(); sauverAuto(); }
  function croiser() { var l = S.sel && S.sel.t === 'l' ? S.liens.filter(function (x) { return x.id === S.sel.id; })[0] : null; if (!l) return; l.croisee = !l.croisee; calculer(); majPanneaux(); majOutils(); sauverAuto(); S.sale = true; }
  function retour() { var p = S && S.params && S.params.retour; if (LM.ecrans && LM.ecrans.aller) LM.ecrans.aller(p || 'hub'); }

  /* ---------------------------------------------------------------- panneaux */
  function majVit() { if (ui.vitVal) ui.vitVal.textContent = fmt(S.vitesse / TAU * 60, 0) + ' tr/min'; }
  function majOutils() {
    if (!ui.lancer) return;
    ui.lancer.textContent = S.enMarche ? 'Arrêter' : 'Lancer';
    ui.lancer.classList.toggle('lm-btn-danger', S.enMarche); ui.lancer.classList.toggle('lm-btn-vert', !S.enMarche);
    ui.relier.classList.toggle('lm-btn-principal', S.relier); ui.fl.classList.toggle('lm-btn-principal', S.fleches);
    icones.forEach(function (i) { i.b.classList.toggle('on', S.arme === i.p.type); });
    cvPlan.style.cursor = S.arme ? 'copy' : (S.relier ? 'alias' : 'crosshair');
    if (!tFlash) ui.aide.textContent = S.arme ? 'Clique sur le plan pour poser : ' + T[S.arme].nom + ' (Échap : annuler, Maj : en poser plusieurs)'
      : S.relier ? (S.depart ? 'Clique sur la deuxième pièce à relier.' : 'Mode RELIER : clique sur une première pièce, puis sur une deuxième.')
      : (S.pieces.length ? 'Clique une pièce pour la choisir, glisse-la pour la déplacer. Pastille numérotée = liaison.' : 'Choisis une pièce à gauche (ou glisse-la sur le plan).');
    // barre contextuelle
    ui.barre.innerHTML = '';
    var sel = S.sel, p = sel && sel.t === 'p' ? piece(sel.id) : null, l = sel && sel.t === 'l' ? S.liens.filter(function (x) { return x.id === sel.id; })[0] : null;
    if (p) {
      var t = T[p.type]; ui.barre.style.display = 'flex';
      ui.barre.appendChild(el('span', '', t.nom + (t.z ? ' · ' + pz(p) + ' dents' : '')));
      if (!t.rot) ui.barre.appendChild(bouton('Tourner', tourner, 'discret', 'Tourne la pièce d\'un quart de tour (touche R).'));
      if (t.z || t.rs) ui.barre.appendChild(bouton('Taille', changerTaille, 'discret', 'Change la taille de la roue.'));
      if (t.fam === 'source') ui.barre.appendChild(bouton('Inverser le sens', inverserSens, 'discret', 'Change le sens de rotation de la source.'));
      var sup = bouton('Supprimer', supprimerSel, 'danger', 'Retire la pièce (touche Suppr).'); sup.id = 'bs-suppr'; ui.barre.appendChild(sup);
    } else if (l) {
      ui.barre.style.display = 'flex';
      ui.barre.appendChild(el('span', '', 'Liaison ' + (S.liens.indexOf(l) + 1) + ' · ' + (l.ev && l.ev.ok ? l.ev.genre : 'impossible')));
      if (l.ev && l.ev.courroie) ui.barre.appendChild(bouton(l.croisee ? 'Courroie droite' : 'Croiser la courroie', croiser, 'discret', 'Une courroie croisée inverse le sens de la deuxième poulie.'));
      ui.barre.appendChild(bouton('Défaire la liaison', supprimerSel, 'danger'));
    } else ui.barre.style.display = 'none';
  }

  function ligneLien(l, i) {
    var A = piece(l.a), B = piece(l.b), d = el('div', 'bs-lien' + (S.sel && S.sel.t === 'l' && S.sel.id === l.id ? ' sel' : '') + (l.ev.ok ? '' : ' mauvais'));
    d.setAttribute('data-lien', String(l.id));
    var tete = el('div'); tete.appendChild(el('b', 'n', String(i + 1))); tete.appendChild(document.createTextNode(T[A.type].nom + (T[A.type].z ? ' ' + pz(A) : '') + ' ↔ ' + T[B.type].nom + (T[B.type].z ? ' ' + pz(B) : ''))); d.appendChild(tete);
    var ev = l.ev;
    if (!ev.ok) { d.appendChild(el('div', 'bs-sous', ev.raison)); return d; }
    var ligne = el('div'); ligne.style.marginTop = '.3rem';
    var tag = el('span', 'bs-tag ' + ev.nature, ev.nature === 'transmet' ? 'Transmet' : 'Transforme'); ligne.appendChild(tag); ligne.appendChild(document.createTextNode(ev.genre)); d.appendChild(ligne);
    var depuis = ev.dirDe ? piece(ev.dirDe) : A;
    var cible = ev.dirDe ? (depuis === A ? B : A) : B;
    var eM = T[A.type].sor === 'translation' ? 'translation' : 'rotation';
    var sM, mouvTxt;
    if (ev.mode === 'tt') { eM = 'translation'; sM = T[cible.type].sor === 'rotation' ? 'rotation (pivote)' : 'translation'; }
    else if (ev.mode === 'rt') { eM = 'rotation'; sM = T[cible.type].sor === 'hélicoïdal' ? 'hélicoïdal' : 'translation' + (T[cible.type].osc ? ' (va-et-vient)' : ''); }
    else { eM = 'rotation'; sM = 'rotation'; }
    d.appendChild(el('div', 'bs-sous', 'Le mouvement entre en ' + eM + ' et sort en ' + sM + '.'));
    var det = [];
    if (ev.mode === 'rr') {
      det.push(ev.sgn < 0 ? 'sens inversé' : 'même sens');
      var r = ev.rap; if (Math.abs(r - 1) > 0.005) det.push('vitesse × ' + fmt(r, 2) + (r > 1 ? ' (plus vite)' : ' (plus lent)'));
    }
    if (ev.nature === 'transforme' && ev.rev !== undefined && ev.rev !== null) det.push(ev.rev ? 'réversible' : 'non réversible');
    if (det.length) d.appendChild(el('div', 'bs-sous', det.join(' · ')));
    if (!A.mv || !B.mv) d.appendChild(el('div', 'bs-sous', 'Pas encore entraînée : relie ce mécanisme à une source.'));
    if (l.bloque) d.appendChild(el('div', 'bs-sous', 'BLOQUÉE : cette liaison contredit les autres roues du circuit.'));
    d.addEventListener('click', function () { S.sel = { t: 'l', id: l.id }; majOutils(); majPanneaux(); S.sale = true; });
    return d;
  }
  function majPanneaux() {
    if (!ui.contenu) return;
    ['machine', 'defis', 'sauve'].forEach(function (k) { ui.onglets[k].classList.toggle('on', S.fenetre === k); });
    var c = ui.contenu; c.innerHTML = '';
    if (S.fenetre === 'machine') {
      var src = S.pieces.filter(function (p) { return T[p.type].fam === 'source'; }).length;
      var cls = 'bs-etat' + (S.bloque ? ' bloque' : (S.enMarche ? ' on' : ''));
      var e = el('div', cls); e.appendChild(el('i')); e.appendChild(el('span', '', S.bloque ? 'Machine bloquée' : (S.enMarche ? 'En marche · ' + fmt(S.vitesse / TAU * 60, 0) + ' tr/min' : 'Arrêtée') + ' · ' + S.pieces.length + ' pièce' + (S.pieces.length > 1 ? 's' : '') + ' · ' + S.liens.length + ' liaison' + (S.liens.length > 1 ? 's' : ''))); c.appendChild(e);
      var h = el('h3', 'lm-titre', 'Ce que fait ta machine'); h.style.fontSize = '.95rem'; h.style.margin = '0 0 .5rem'; c.appendChild(h);
      if (!S.liens.length) c.appendChild(el('div', 'bs-vide', S.pieces.length ? 'Aucune liaison. Choisis RELIER en haut puis clique sur deux pièces : ici, tu verras si le mouvement est transmis ou transformé.' : 'Pose des pièces, relie-les, lance : ici, je t\'explique ce que fait chaque liaison.'));
      S.liens.forEach(function (l, i) { c.appendChild(ligneLien(l, i)); });
      // résumé des sorties
      S.pieces.filter(function (p) { return p.type === 'sortie'; }).forEach(function (p) {
        var m = p.mv; var d = el('div', 'bs-sous'); d.style.margin = '.2rem 0';
        d.textContent = 'Roue de sortie : ' + (m ? (m.w >= 0 ? 'horaire' : 'anti-horaire') + ', ' + fmt(Math.abs(m.w) / TAU * 60, 0) + ' tr/min' : 'pas entraînée'); c.appendChild(d);
      });
      if (src === 0 && S.pieces.length) c.appendChild(el('div', 'bs-vide', 'Il manque une source : ajoute un moteur ou une manivelle.'));
    } else if (S.fenetre === 'defis') {
      var f = etatDefis(), n = Object.keys(f).length;
      var h2 = el('h3', 'lm-titre', 'Défis (' + n + '/' + DEFIS.length + ')'); h2.style.fontSize = '.95rem'; h2.style.margin = '0 0 .3rem'; c.appendChild(h2);
      var ba = LM.ui && LM.ui.barre ? LM.ui.barre(n / DEFIS.length) : null; if (ba) { ba.style.marginBottom = '.6rem'; c.appendChild(ba); }
      c.appendChild(el('div', 'bs-sous', 'Facultatifs. Construis, lance la machine : un défi se valide tout seul.')); c.lastChild.style.marginBottom = '.5rem';
      DEFIS.forEach(function (d) {
        var fait = !!f[d.id], r = el('div', 'bs-defi' + (fait ? ' fait' : '')); r.setAttribute('data-defi', d.id);
        r.appendChild(el('div', 'coche', fait ? '✓' : ''));
        var tx = el('div'); tx.appendChild(el('b', '', d.nom)); tx.appendChild(document.createTextNode(d.txt)); tx.appendChild(el('br')); tx.appendChild(el('em', '', fait ? 'Réussi' : '+' + d.or + ' pièces d\'or')); r.appendChild(tx); c.appendChild(r);
      });
    } else {
      var h3 = el('h3', 'lm-titre', 'Mes créations'); h3.style.fontSize = '.95rem'; h3.style.margin = '0 0 .5rem'; c.appendChild(h3);
      var sl = slots();
      for (var k = 1; k <= 3; k++) (function (k) {
        var d = sl[k], b = el('div', 'bs-slot'); b.setAttribute('data-slot', String(k));
        b.appendChild(el('h5', '', 'Emplacement ' + k));
        if (d) { var nom = el('input'); nom.type = 'text'; nom.maxLength = 24; nom.value = d.nom || ''; nom.setAttribute('aria-label', 'Nom de la création'); nom.addEventListener('change', function () { var s2 = slots(); if (s2[k]) { s2[k].nom = nom.value; LM.etat.ecrire(CLE + '.slots', s2); } }); b.appendChild(nom);
          b.appendChild(el('div', 'bs-sous', (d.data.pieces || []).length + ' pièces · ' + (d.data.liens || []).length + ' liaisons · ' + (d.date || ''))); }
        else b.appendChild(el('div', 'bs-sous', 'Vide'));
        var r = el('div', 'rang');
        var bs = bouton('Sauver ici', function () { sauverSlot(k); }, 'principal'); bs.setAttribute('data-act', 'sauver'); r.appendChild(bs);
        if (d) { var bc = bouton('Charger', function () { chargerSlot(k); }, 'discret'); bc.setAttribute('data-act', 'charger'); r.appendChild(bc); }
        b.appendChild(r); c.appendChild(b);
      })(k);
      c.appendChild(el('div', 'bs-sous', 'Ton plan de travail est aussi gardé tout seul : tu le retrouves en revenant.'));
    }
  }
  function maintenant() { var d = new Date(); return d.getDate() + '/' + (d.getMonth() + 1) + ' ' + (d.getHours() < 10 ? '0' : '') + d.getHours() + 'h' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes(); }
  function sauverSlot(k) {
    if (!S.pieces.length) { toast('Le plan est vide : pose d\'abord quelques pièces.', 'info'); return; }
    var sl = slots(), faire = function () { sl = slots(); sl[k] = { nom: 'Ma machine ' + k, date: maintenant(), data: exporter() }; LM.etat.ecrire(CLE + '.slots', sl); LM.etat.sauvegarderMaintenant && LM.etat.sauvegarderMaintenant(); toast('Création sauvée dans l\'emplacement ' + k + '.', 'ok'); majPanneaux(); };
    if (sl[k] && LM.ui && LM.ui.confirmer) LM.ui.confirmer({ titre: 'Remplacer ?', texte: 'L\'emplacement ' + k + ' contient déjà une création. La remplacer ?', oui: 'Oui, remplacer', non: 'Non' }, faire); else faire();
  }
  function chargerSlot(k) {
    var d = slots()[k]; if (!d) return;
    importer(d.data); sauverAuto(); majOutils(); majPanneaux(); S.sale = true; toast('Création « ' + (d.nom || k) + ' » chargée.', 'ok');
  }

  /* ---------------------------------------------------------------- boucle d'animation */
  function boucle(ts) {
    bouclePlan = 0;
    if (!S || !racineActuelle || !document.body.contains(racineActuelle)) return;
    bouclePlan = requestAnimationFrame(boucle);
    if (document.hidden) { tZero = 0; return; }
    var t = ts / 1000, dt = tZero ? Math.min(0.05, t - tZero) : 0; tZero = t;
    var reduit = LM.animReduites && LM.animReduites();
    if (S.enMarche && !S.bloque) { calculer(); integrer(dt * (reduit ? 0.6 : 1)); S.sale = true; if (t - derVerif > 0.3) { derVerif = t; verifierDefis(); } }
    if (S.enMarche && t - derInfo > 1) { derInfo = t; }
    if (S.sale || S.enMarche || S.arme) { redim(); image(ctxPlan, geo.sc, geo.ox, geo.oy, geo.cw, geo.ch, t); S.sale = false; }
    // icônes de la palette : 15 images par seconde
    if (t - derPal > 0.066) {
      derPal = t;
      for (var i = 0; i < icones.length; i++) {
        var ic = icones[i], c = ic.cv.getContext('2d'), p = ic.p, tt = T[p.type];
        p.ph = t * 1.6; p.u = 0.5 + 0.35 * Math.sin(t * 1.3);
        c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 128, 96);
        var h = (tt.rot ? [rayon(p) + 10, rayon(p) + 10] : [tt.box[0] + 6, tt.box[1] + 14]); var k = Math.min(60 / h[0], 44 / h[1]);
        if (tt.id === 'moteur' || tt.id === 'manivelle') k = Math.min(k, 1);
        c.setTransform(k * 1, 0, 0, k * 1, 64, 46);
        c.save(); tt.dessiner(c, p); c.restore();
      }
    }
  }

  /* ---------------------------------------------------------------- écran */
  LM.ecrans.enregistrer('bac-a-sable', {
    ouvrir: function (racine, params) {
      S = neuf(); S.racine = racine; S.params = params || {}; racineActuelle = racine; ecouteurs = [];
      construire(racine); S.vitesse = 2.4;
      var d = LM.etat.lire(CLE + '.actuel', null); if (d && d.pieces) { importer(d); ui.curseur.value = String(S.vitesse); }
      redim(); calculer(); majVit(); majOutils(); majPanneaux();
      if (LM.succes && LM.succes.signaler) LM.succes.signaler('bac-ouvert', {});
      if (!LM.etat.lire(CLE + '.vu', false)) { LM.etat.ecrire(CLE + '.vu', true); if (LM.robot && LM.robot.dire) { var tel = window.innerWidth <= 700; LM.robot.dire(tel ? 'Pose des pièces, relie-les, lance !' : 'Ici, tu construis ta propre machine. Pose des pièces, relie-les, lance : je t\'explique tout dans le panneau de droite.', { humeur: 'content', duree: tel ? 3000 : 7000, position: 'droite' }); } }
      LM.sur('or-arrive', surOr); majOr();
      tZero = 0; if (!bouclePlan) bouclePlan = requestAnimationFrame(boucle);
      setTimeout(function () { if (S) { redim(); S.sale = true; } }, 120);
    },
    fermer: function () {
      if (S) LM.etat.ecrire(CLE + '.actuel', exporter());
      LM.hors('or-arrive', surOr); if (tFlash) { clearTimeout(tFlash); tFlash = 0; }
      if (bouclePlan) cancelAnimationFrame(bouclePlan); bouclePlan = 0;
      if (tempoSauve) { clearTimeout(tempoSauve); tempoSauve = 0; }
      ecouteurs.forEach(function (e) { e[0].removeEventListener(e[1], e[2], e[3]); }); ecouteurs = [];
      S = null; racineActuelle = null; ui = {}; icones = []; ctxPlan = null; cvPlan = null; drag = null;
    }
  });

  /* petite API pour les tests et pour les autres écrans */
  LM.meca.bac = {
    types: function () { return ORDRE.slice(); },
    etat: function () { return S ? { pieces: S.pieces.map(function (p) { return { id: p.id, type: p.type, x: p.x, y: p.y, w: p.mv ? p.mv.w : 0, k: p.mv ? p.mv.k : null }; }), liens: S.liens.map(function (l) { return { id: l.id, a: l.a, b: l.b, ok: l.ev && l.ev.ok, genre: l.ev && l.ev.genre, nature: l.ev && l.ev.nature }; }), enMarche: S.enMarche, bloque: S.bloque } : null; },
    pointEcran: pointEcran,
    defis: function () { return DEFIS.map(function (d) { return { id: d.id, fait: !!etatDefis()[d.id] }; }); },
    nbDefis: function () { return DEFIS.length; },
    debloque: function () { return true; }
  };
})();
