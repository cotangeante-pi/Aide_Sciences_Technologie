/* dessin.js (C3) : outils de dessin « plan technique » pour le canvas 2D.
   Tout est dessiné en code. Zone logique d'un mécanisme : 400 x 300 (y vers le bas). */
window.LM = window.LM || {};
LM.meca = LM.meca || {};
(function () {
  var C = {
    fond: '#0b1a2e', plan: '#0e2a47', plan2: '#0a1830', ligne: '#2b6ea6', cyan: '#35e0ff',
    orange: '#ff8a3d', vert: '#3dff9a', rouge: '#ff4d5e', jaune: '#ffd23d',
    texte: '#e8f1ff', texte2: '#9fb3cf', metal: 'rgba(16,44,76,0.92)', metalClair: 'rgba(30,80,120,0.55)'
  };
  var POLICE = '"Segoe UI", system-ui, sans-serif';
  var MONO = 'ui-monospace, Menlo, Consolas, monospace';
  var TAU = Math.PI * 2;

  function cheminLigne(ctx, pts, ferme) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (ferme) ctx.closePath();
  }
  // trait lumineux : trait large et pâle dessous, trait net dessus (pas de shadowBlur : trop lent)
  function lueur(ctx, tracer, couleur, ep, sansHalo) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = couleur;
    if (!sansHalo) { ctx.globalAlpha = 0.2; ctx.lineWidth = ep + 5; tracer(); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.lineWidth = ep; tracer(); ctx.stroke(); ctx.restore();
  }
  function ligne(ctx, x1, y1, x2, y2, couleur, ep, sansHalo) {
    lueur(ctx, function () { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }, couleur || C.cyan, ep || 2, sansHalo);
  }
  function chemin(ctx, pts, ferme, couleur, ep, remplissage) {
    if (remplissage) { ctx.save(); ctx.fillStyle = remplissage; cheminLigne(ctx, pts, true); ctx.fill(); ctx.restore(); }
    lueur(ctx, function () { cheminLigne(ctx, pts, ferme); }, couleur || C.cyan, ep || 2);
  }
  function rect(ctx, x, y, w, h, couleur, ep, remplissage) {
    chemin(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true, couleur, ep, remplissage);
  }
  function cercle(ctx, x, y, r, couleur, ep, remplissage) {
    if (remplissage) { ctx.save(); ctx.fillStyle = remplissage; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); }
    lueur(ctx, function () { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); }, couleur || C.cyan, ep || 2);
  }
  function point(ctx, x, y, r, couleur) {
    ctx.save(); ctx.fillStyle = couleur || C.cyan; ctx.beginPath(); ctx.arc(x, y, r || 3, 0, TAU); ctx.fill(); ctx.restore();
  }
  function halo(ctx, x, y, r, couleur) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, couleur || 'rgba(53,224,255,0.35)'); g.addColorStop(1, 'rgba(53,224,255,0)');
    ctx.save(); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
  }

  // fond quadrillé (mis en cache)
  var cacheFond = {};
  function fond(ctx, w, h, temps) {
    var cle = w + 'x' + h, c = cacheFond[cle];
    if (!c) {
      c = document.createElement('canvas'); c.width = w; c.height = h;
      var g = c.getContext('2d');
      var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, C.plan); gr.addColorStop(1, C.plan2);
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.lineWidth = 1;
      for (var x = 0; x <= w; x += 20) { g.strokeStyle = x % 100 === 0 ? 'rgba(53,224,255,0.16)' : 'rgba(53,224,255,0.06)'; g.beginPath(); g.moveTo(x + .5, 0); g.lineTo(x + .5, h); g.stroke(); }
      for (var y = 0; y <= h; y += 20) { g.strokeStyle = y % 100 === 0 ? 'rgba(53,224,255,0.16)' : 'rgba(53,224,255,0.06)'; g.beginPath(); g.moveTo(0, y + .5); g.lineTo(w, y + .5); g.stroke(); }
      g.strokeStyle = 'rgba(53,224,255,0.45)'; g.lineWidth = 1.5; g.strokeRect(3, 3, w - 6, h - 6);
      g.strokeStyle = 'rgba(53,224,255,0.25)'; g.strokeRect(8, 8, w - 16, h - 16);
      cacheFond[cle] = c;
    }
    ctx.drawImage(c, 0, 0);
    if (temps !== undefined) { // petit balayage lumineux discret
      var bx = ((temps * 40) % (w + 80)) - 40;
      var g2 = ctx.createLinearGradient(bx - 40, 0, bx + 40, 0);
      g2.addColorStop(0, 'rgba(53,224,255,0)'); g2.addColorStop(0.5, 'rgba(53,224,255,0.05)'); g2.addColorStop(1, 'rgba(53,224,255,0)');
      ctx.fillStyle = g2; ctx.fillRect(bx - 40, 0, 80, h);
    }
  }

  // ----- engrenage avec vraies dents -----
  // r = rayon primitif ; z = nombre de dents ; ang = angle (rad) d'une dent « repère ».
  function chemDents(ctx, x, y, r, z, ang, seulementUne) {
    var m = 2 * r / z, ra = r + m * 0.9, rr = r - m * 1.1, p = TAU / z;
    ctx.beginPath();
    var debut = true;
    for (var k = 0; k < z; k++) {
      if (seulementUne && k !== 0) break;
      var c = ang + k * p;
      var p1x = x + rr * Math.cos(c - .30 * p), p1y = y + rr * Math.sin(c - .30 * p);
      if (debut) { ctx.moveTo(p1x, p1y); debut = false; } else ctx.lineTo(p1x, p1y);
      ctx.lineTo(x + ra * Math.cos(c - .15 * p), y + ra * Math.sin(c - .15 * p));
      ctx.lineTo(x + ra * Math.cos(c + .15 * p), y + ra * Math.sin(c + .15 * p));
      ctx.lineTo(x + rr * Math.cos(c + .30 * p), y + rr * Math.sin(c + .30 * p));
      if (!seulementUne) ctx.arc(x, y, rr, c + .30 * p, c + .70 * p);
    }
    if (!seulementUne) ctx.closePath();
  }
  function engrenage(ctx, x, y, r, z, ang, o) {
    o = o || {};
    var col = o.couleur || C.cyan, m = 2 * r / z, rr = r - m * 1.1;
    ctx.save();
    ctx.fillStyle = o.remplir || C.metal;
    chemDents(ctx, x, y, r, z, ang); ctx.fill();
    // cercle primitif en pointillé
    ctx.save(); ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(53,224,255,0.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.restore();
    lueur(ctx, function () { chemDents(ctx, x, y, r, z, ang); }, o.surligne ? C.orange : col, 2);
    // dent repère orange
    if (o.marque !== false) lueur(ctx, function () { chemDents(ctx, x, y, r, z, ang, true); }, C.orange, 2.6, true);
    // allègements (trous) qui tournent avec la roue
    var nt = rr > 30 ? 5 : (rr > 18 ? 3 : 0);
    if (nt) {
      var rh = rr * 0.52, rt = rr * 0.17;
      for (var i = 0; i < nt; i++) {
        var a = ang + (i + 0.5) * TAU / nt;
        ctx.beginPath(); ctx.arc(x + rh * Math.cos(a), y + rh * Math.sin(a), rt, 0, TAU);
        ctx.strokeStyle = 'rgba(53,224,255,0.55)'; ctx.lineWidth = 1.3; ctx.stroke();
      }
    }
    ctx.restore();
    var rm = Math.max(4, rr * 0.22);
    cercle(ctx, x, y, rm, o.surligne ? C.orange : col, 1.6, 'rgba(8,20,36,0.95)');
    // rayon repère
    ligne(ctx, x, y, x + rm * Math.cos(ang), y + rm * Math.sin(ang), C.orange, 2, true);
  }

  // roue lisse (friction, poulie, volant) : jante, rayons qui tournent, moyeu, repère orange
  function roueLisse(ctx, x, y, r, ang, o) {
    o = o || {}; var col = o.surligne ? C.orange : (o.couleur || C.cyan), nr = o.rayons || 5;
    cercle(ctx, x, y, r, col, 2, o.remplir || C.metal);
    if (o.pneu) { // bande de caoutchouc
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 1, 0, TAU); ctx.arc(x, y, r - 9, 0, TAU, true);
      ctx.fillStyle = 'rgba(160,190,230,0.22)'; ctx.fill('evenodd'); ctx.restore();
      cercle(ctx, x, y, r - 9, 'rgba(53,224,255,0.6)', 1.2);
    }
    if (o.rainure) cercle(ctx, x, y, r - 6, 'rgba(53,224,255,0.65)', 1.4);
    var ri = r - (o.pneu ? 9 : 6);
    for (var i = 0; i < nr; i++) {
      var a = ang + i * TAU / nr;
      ligne(ctx, x + Math.cos(a) * r * 0.2, y + Math.sin(a) * r * 0.2, x + Math.cos(a) * ri, y + Math.sin(a) * ri, 'rgba(53,224,255,0.7)', 1.6, true);
    }
    ligne(ctx, x + Math.cos(ang) * r * 0.2, y + Math.sin(ang) * r * 0.2, x + Math.cos(ang) * ri, y + Math.sin(ang) * ri, C.orange, 2.6, true);
    cercle(ctx, x, y, Math.max(4, r * 0.2), col, 1.6, 'rgba(8,20,36,0.95)');
  }
  // crémaillère (dents vers le haut, ligne primitive en yp) ; x0 = bord gauche ; P = pas
  function cremaillere(ctx, x0, yp, longueur, P, m, o) {
    o = o || {};
    var tip = yp - 0.9 * m, root = yp + 1.1 * m, bas = root + (o.corps || 22);
    var col = o.couleur || C.cyan;
    var pts = [[x0, bas], [x0, root]];
    var n = Math.floor(longueur / P);
    var marge = (longueur - n * P) / 2;
    var dents = [];
    for (var k = 0; k < n; k++) {
      var c = x0 + marge + P * (k + 0.5);
      pts.push([c - .30 * P, root], [c - .15 * P, tip], [c + .15 * P, tip], [c + .30 * P, root]);
      dents.push(c);
    }
    pts.push([x0 + longueur, root], [x0 + longueur, bas]);
    chemin(ctx, pts, true, o.surligne ? C.orange : col, 2, C.metal);
    // hachures dans le corps
    ctx.save(); ctx.beginPath(); ctx.rect(x0 + 1, root + 3, longueur - 2, bas - root - 4); ctx.clip();
    ctx.strokeStyle = 'rgba(53,224,255,0.25)'; ctx.lineWidth = 1;
    for (var hx = x0 - 30; hx < x0 + longueur; hx += 9) { ctx.beginPath(); ctx.moveTo(hx, bas); ctx.lineTo(hx + 22, root + 3); ctx.stroke(); }
    ctx.restore();
    return { marge: marge, dents: dents, tip: tip, root: root, bas: bas };
  }

  // ----- flèches -----
  function tete(ctx, x, y, ang, taille, couleur) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = couleur;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-taille, -taille * 0.5); ctx.lineTo(-taille * 0.7, 0); ctx.lineTo(-taille, taille * 0.5); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  // flèche de mouvement (fine, pointillée en option)
  function fleche(ctx, x1, y1, x2, y2, couleur, texte, o) {
    o = o || {}; couleur = couleur || C.orange;
    var a = Math.atan2(y2 - y1, x2 - x1), ep = o.ep || 2;
    var L = Math.hypot(x2 - x1, y2 - y1), t = o.tete || 9;
    ctx.save();
    if (o.pointille) ctx.setLineDash([6, 4]);
    lueur(ctx, function () { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * t * 0.6, y2 - Math.sin(a) * t * 0.6); }, couleur, ep, true);
    ctx.restore();
    tete(ctx, x2, y2, a, t, couleur);
    if (texte) etiquette(ctx, texte, (x1 + x2) / 2 + (o.dx || 0), (y1 + y2) / 2 + (o.dy || -10), { couleur: couleur, ancre: 'c', sansFond: o.sansFond });
  }
  // flèche de force (épaisse, jaune par défaut), part de (x,y) et va de (dx,dy)
  function flecheForce(ctx, x, y, dx, dy, texte, couleur, o) {
    o = o || {}; couleur = couleur || C.jaune;
    var a = Math.atan2(dy, dx), x2 = x + dx, y2 = y + dy;
    ctx.save(); ctx.strokeStyle = couleur; ctx.lineCap = 'round';
    ctx.globalAlpha = .25; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2 - Math.cos(a) * 8, y2 - Math.sin(a) * 8); ctx.stroke();
    ctx.globalAlpha = 1; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2 - Math.cos(a) * 8, y2 - Math.sin(a) * 8); ctx.stroke();
    ctx.restore();
    tete(ctx, x2, y2, a, 13, couleur);
    if (texte) etiquette(ctx, texte, o.tx !== undefined ? o.tx : x, o.ty !== undefined ? o.ty : y, { couleur: couleur, ancre: o.ancre || 'c' });
  }
  // flèche en arc (sens de rotation). sens : 1 = horaire (à l'écran), -1 = anti-horaire
  function flecheArc(ctx, x, y, r, a0, a1, couleur, texte, o) {
    o = o || {}; couleur = couleur || C.orange;
    ctx.save();
    lueur(ctx, function () { ctx.beginPath(); ctx.arc(x, y, r, a0, a1, a1 < a0); }, couleur, o.ep || 2, true);
    ctx.restore();
    var s = a1 >= a0 ? 1 : -1;
    var ex = x + r * Math.cos(a1), ey = y + r * Math.sin(a1);
    tete(ctx, ex, ey, a1 + s * Math.PI / 2, o.tete || 9, couleur);
    if (texte) { var am = (a0 + a1) / 2; etiquette(ctx, texte, x + (r + 14) * Math.cos(am), y + (r + 14) * Math.sin(am), { couleur: couleur, ancre: 'c' }); }
  }
  // petite flèche circulaire de sens, pour une roue de centre (x,y) : sens +1 horaire, -1 anti-horaire
  function sensRotation(ctx, x, y, r, sens, couleur, texte) {
    var a0 = sens > 0 ? -2.4 : -0.74, a1 = sens > 0 ? -0.8 : -2.34;
    flecheArc(ctx, x, y, r, a0, a1, couleur || C.orange, texte);
  }

  // ----- hachures, cotes, étiquettes -----
  function hachures(ctx, x, y, w, h, esp, couleur) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.strokeStyle = couleur || 'rgba(53,224,255,0.35)'; ctx.lineWidth = 1; ctx.beginPath();
    esp = esp || 8;
    for (var i = -h; i < w; i += esp) { ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + h, y); }
    ctx.stroke(); ctx.restore();
  }
  function sol(ctx, x, y, w, h) { // sol / bâti : ligne + hachures dessous
    ligne(ctx, x, y, x + w, y, C.cyan, 2);
    hachures(ctx, x, y, w, h || 14, 8);
  }
  function cote(ctx, x1, y1, x2, y2, texte, decal, couleur) {
    couleur = couleur || C.texte2;
    var a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a) * (decal || 0), ny = Math.cos(a) * (decal || 0);
    var ax = x1 + nx, ay = y1 + ny, bx = x2 + nx, by = y2 + ny;
    ctx.save(); ctx.strokeStyle = couleur; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(ax + Math.sign(decal || 1) * -Math.sin(a) * 4, ay + Math.sign(decal || 1) * Math.cos(a) * 4);
    ctx.moveTo(x2, y2); ctx.lineTo(bx + Math.sign(decal || 1) * -Math.sin(a) * 4, by + Math.sign(decal || 1) * Math.cos(a) * 4);
    ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.restore();
    tete(ctx, ax, ay, a + Math.PI, 7, couleur); tete(ctx, bx, by, a, 7, couleur);
    if (texte) etiquette(ctx, texte, (ax + bx) / 2, (ay + by) / 2, { couleur: couleur, ancre: 'c', taille: 11 });
  }
  // étiquette : texte avec fond sombre ; o.vise=[x,y] trace un trait vers la pièce
  function etiquette(ctx, texte, x, y, o) {
    o = o || {}; var t = o.taille || 12;
    ctx.save(); ctx.font = (o.gras ? 'bold ' : '') + t + 'px ' + (o.mono ? MONO : POLICE);
    var w = ctx.measureText(texte).width, ancre = o.ancre || 'g';
    var x0 = ancre === 'c' ? x - w / 2 : (ancre === 'd' ? x - w : x);
    var y0 = y - t / 2 - 2;
    if (o.vise) {
      var cx = Math.max(x0, Math.min(o.vise[0], x0 + w)), cy = y0 + (o.vise[1] < y ? 0 : t + 4);
      ctx.strokeStyle = o.couleur || C.texte2; ctx.lineWidth = 1; ctx.globalAlpha = .8;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(o.vise[0], o.vise[1]); ctx.stroke();
      ctx.globalAlpha = 1; ctx.fillStyle = o.couleur || C.texte2; ctx.beginPath(); ctx.arc(o.vise[0], o.vise[1], 2.5, 0, TAU); ctx.fill();
    }
    if (!o.sansFond) { ctx.fillStyle = 'rgba(8,20,38,0.82)'; ctx.fillRect(x0 - 3, y0, w + 6, t + 4); }
    ctx.fillStyle = o.couleur || C.texte; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fillText(texte, x0, y);
    ctx.restore();
    return w;
  }

  // arbre (cylindre vu de côté) de (x1,y1) à (x2,y2), épaisseur e ; marqueur qui montre la rotation
  function arbre(ctx, x1, y1, x2, y2, e, couleur, phase) {
    var a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a) * e / 2, ny = Math.cos(a) * e / 2;
    chemin(ctx, [[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny]], true, couleur || C.cyan, 2, C.metal);
    if (phase !== undefined) { // trait repère qui oscille sur la largeur du cylindre
      var s = Math.sin(phase), L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.floor(L / 34));
      for (var i = 0; i < n; i++) {
        var f = (i + 0.5) / n, px = x1 + (x2 - x1) * f, py = y1 + (y2 - y1) * f;
        ligne(ctx, px + nx * s * 0.9 - Math.cos(a) * 5, py + ny * s * 0.9 - Math.sin(a) * 5, px + nx * s * 0.9 + Math.cos(a) * 5, py + ny * s * 0.9 + Math.sin(a) * 5, C.orange, 2, true);
      }
    }
  }
  // ressort (coil) entre deux points
  function ressort(ctx, x1, y1, x2, y2, spires, larg, couleur) {
    var a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1), n = spires * 2, pts = [[x1, y1]];
    var bout = Math.min(10, L * 0.15);
    pts.push([x1 + Math.cos(a) * bout, y1 + Math.sin(a) * bout]);
    for (var i = 0; i < n; i++) {
      var f = bout + (L - 2 * bout) * (i + 0.5) / n, s = (i % 2 ? -1 : 1) * larg / 2;
      pts.push([x1 + Math.cos(a) * f - Math.sin(a) * s, y1 + Math.sin(a) * f + Math.cos(a) * s]);
    }
    pts.push([x2 - Math.cos(a) * bout, y2 - Math.sin(a) * bout]); pts.push([x2, y2]);
    chemin(ctx, pts, false, couleur || C.cyan, 2);
  }
  // caisse/charge
  function charge(ctx, x, y, w, h, texte, couleur) {
    rect(ctx, x, y, w, h, couleur || C.orange, 2, 'rgba(255,138,61,0.15)');
    ligne(ctx, x, y, x + w, y + h, 'rgba(255,138,61,0.5)', 1, true); ligne(ctx, x + w, y, x, y + h, 'rgba(255,138,61,0.5)', 1, true);
    if (texte) etiquette(ctx, texte, x + w / 2, y + h / 2, { ancre: 'c', couleur: C.texte, sansFond: true, taille: 11 });
  }
  function etincelles(ctx, x, y, t, couleur, n) {
    n = n || 8; ctx.save(); ctx.strokeStyle = couleur || C.jaune; ctx.lineWidth = 2;
    for (var i = 0; i < n; i++) {
      var a = i * TAU / n + 0.3, d = (t * 60 + i * 7) % 30;
      ctx.globalAlpha = Math.max(0, 1 - d / 30);
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (6 + d), y + Math.sin(a) * (6 + d)); ctx.lineTo(x + Math.cos(a) * (12 + d), y + Math.sin(a) * (12 + d)); ctx.stroke();
    }
    ctx.restore();
  }
  function titre(ctx, texte, sous) {
    etiquette(ctx, texte.toUpperCase(), 14, 22, { couleur: C.cyan, gras: true, taille: 13, sansFond: true });
    if (sous) etiquette(ctx, sous, 14, 38, { couleur: C.texte2, taille: 11, sansFond: true });
  }

  // ----- trajet de courroie / chaîne autour de deux cercles -----
  // retourne { longueur, pointEn(s) -> {x,y,a}, tracer(ctx) }
  function trajetCourroie(x1, y1, r1, x2, y2, r2, croisee) {
    var d = Math.hypot(x2 - x1, y2 - y1), th = Math.atan2(y2 - y1, x2 - x1);
    var seg = [];
    function R(v) { return th + v; } // rotation dans le repère du plan
    function nrm(nx, ny) { return [nx * Math.cos(th) - ny * Math.sin(th), nx * Math.sin(th) + ny * Math.cos(th)]; }
    var pieces = [];
    function ligneP(ax, ay, bx, by) { pieces.push({ t: 'l', ax: ax, ay: ay, bx: bx, by: by, len: Math.hypot(bx - ax, by - ay), a: Math.atan2(by - ay, bx - ax) }); }
    function arcP(cx, cy, r, a0, a1) { pieces.push({ t: 'a', cx: cx, cy: cy, r: r, a0: a0, a1: a1, len: Math.abs(a1 - a0) * r }); }
    if (!croisee) {
      var b = Math.asin((r2 - r1) / d);
      var nu = nrm(-Math.sin(b), -Math.cos(b)), nd = nrm(-Math.sin(b), Math.cos(b));
      var au = Math.atan2(nu[1], nu[0]), ad = Math.atan2(nd[1], nd[0]);
      while (ad < au) ad += TAU;
      ligneP(x1 + r1 * nu[0], y1 + r1 * nu[1], x2 + r2 * nu[0], y2 + r2 * nu[1]);
      arcP(x2, y2, r2, au, ad);
      ligneP(x2 + r2 * nd[0], y2 + r2 * nd[1], x1 + r1 * nd[0], y1 + r1 * nd[1]);
      arcP(x1, y1, r1, ad, au + TAU);
    } else {
      var q = (r1 + r2) / d, s = Math.sqrt(1 - q * q);
      var na = nrm(q, -s), nb = nrm(q, s);
      var aa = Math.atan2(na[1], na[0]), ab = Math.atan2(nb[1], nb[0]);
      ligneP(x1 + r1 * na[0], y1 + r1 * na[1], x2 - r2 * na[0], y2 - r2 * na[1]);
      // autour de c2, sens anti-horaire : de angle(-na) à angle(-nb)
      var e0 = aa + Math.PI, e1 = ab + Math.PI;
      while (e1 > e0) e1 -= TAU;
      arcP(x2, y2, r2, e0, e1);
      ligneP(x2 - r2 * nb[0], y2 - r2 * nb[1], x1 + r1 * nb[0], y1 + r1 * nb[1]);
      var f1 = aa; while (f1 < ab) f1 += TAU;
      arcP(x1, y1, r1, ab, f1);
    }
    var L = 0; pieces.forEach(function (p) { L += p.len; });
    function pointEn(s) {
      s = ((s % L) + L) % L;
      for (var i = 0; i < pieces.length; i++) {
        var p = pieces[i];
        if (s <= p.len) {
          var f = p.len ? s / p.len : 0;
          if (p.t === 'l') return { x: p.ax + (p.bx - p.ax) * f, y: p.ay + (p.by - p.ay) * f, a: p.a };
          var an = p.a0 + (p.a1 - p.a0) * f, sg = p.a1 >= p.a0 ? 1 : -1;
          return { x: p.cx + p.r * Math.cos(an), y: p.cy + p.r * Math.sin(an), a: an + sg * Math.PI / 2 };
        }
        s -= p.len;
      }
      return { x: x1, y: y1, a: 0 };
    }
    function tracer(ctx) {
      ctx.beginPath();
      pieces.forEach(function (p, i) {
        if (p.t === 'l') { if (i === 0) ctx.moveTo(p.ax, p.ay); ctx.lineTo(p.bx, p.by); }
        else ctx.arc(p.cx, p.cy, p.r, p.a0, p.a1, p.a1 < p.a0);
      });
      ctx.closePath();
    }
    return { longueur: L, pointEn: pointEn, tracer: tracer };
  }

  LM.meca.dessin = {
    C: C, TAU: TAU, POLICE: POLICE, MONO: MONO,
    lueur: lueur, ligne: ligne, chemin: chemin, rect: rect, cercle: cercle, point: point, halo: halo, fond: fond,
    engrenage: engrenage, roueLisse: roueLisse, cremaillere: cremaillere, fleche: fleche, flecheForce: flecheForce, flecheArc: flecheArc,
    sensRotation: sensRotation, tete: tete, hachures: hachures, sol: sol, cote: cote, etiquette: etiquette,
    arbre: arbre, ressort: ressort, charge: charge, etincelles: etincelles, titre: titre, trajetCourroie: trajetCourroie
  };
})();
