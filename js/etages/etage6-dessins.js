/* etage6-dessins.js : dessins de l'étage 6 « La salle des engrenages » (fond, moteur, mécanismes animés dans la scène,
   porte, pompe, courroie qui patine, réaction en chaîne finale). Chargé AVANT etage6.js. C3. */
window.LM = window.LM || {};
(function () {
  var E = LM.enquete = LM.enquete || {};
  var D = E.dessins = E.dessins || {};
  var TAU = Math.PI * 2;
  function rr(c, x, y, w, h, r) { E.arrondi(c, x, y, w, h, r); }
  function T(c, s, x, y, px, col, al) {
    c.save(); c.font = 'bold ' + px + 'px system-ui,sans-serif'; c.fillStyle = col || '#e8f1ff';
    c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); c.restore();
  }
  function MD() { return LM.meca && LM.meca.dessin; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lisse(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }

  /* ---------- le fond : la salle, avec de grands engrenages en filigrane ---------- */
  E.fonds.salle6 = function (c, W, H, t, sc) {
    E.fonds.plan(c, W, H, t, sc);
    var M = MD(), sol = (sc && sc.sol) || 430;
    if (M) {
      var G = [[70, 70, 70, 16, 0.5], [190, 36, 36, 9, -0.9], [880, 60, 80, 18, -0.4], [770, 22, 40, 10, 0.8], [500, 18, 30, 8, 0.7]];
      G.forEach(function (g) { c.save(); c.globalAlpha = 0.13; M.engrenage(c, g[0], g[1], g[2], g[3], t * g[4], { marque: false }); c.restore(); });
    }
    c.strokeStyle = '#2b6ea6'; c.lineWidth = 8; c.beginPath(); c.moveTo(330, 40); c.lineTo(700, 40); c.stroke();
    c.strokeStyle = '#35e0ff44'; c.lineWidth = 2; c.beginPath(); c.moveTo(330, 37); c.lineTo(700, 37); c.stroke();
    var gs = c.createLinearGradient(0, sol, 0, H); gs.addColorStop(0, '#13243e'); gs.addColorStop(1, '#070d18');
    c.fillStyle = gs; c.fillRect(0, sol, W, H - sol);
    c.strokeStyle = '#35e0ff'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, sol); c.lineTo(W, sol); c.stroke();
    c.save(); c.beginPath(); c.rect(0, sol + 4, W, 14); c.clip(); c.fillStyle = '#ffb02e';
    for (var x = -40; x < W + 40; x += 50) { c.beginPath(); c.moveTo(x, sol + 18); c.lineTo(x + 25, sol + 4); c.lineTo(x + 50, sol + 4); c.lineTo(x + 25, sol + 18); c.fill(); }
    c.restore();
    c.fillStyle = 'rgba(159,179,207,.12)'; c.font = 'bold 50px system-ui'; c.textAlign = 'right'; c.textBaseline = 'alphabetic';
    c.fillText('SALLE DES ENGRENAGES', W - 30, H - 30);
  };

  /* ---------- un mécanisme du jeu (C3) vivant dans la scène : { type, options, x, y, w, h, arret } ---------- */
  D.meca = function (c, o, t) {
    if (!LM.meca || !LM.meca.creer) return;
    if (!o._m) {
      o._m = LM.meca.creer(o.type, Object.assign({ fond: false }, o.options || {}));
      o._tn = performance.now();
      if (o.arret) o._m.pause(true);
    }
    var now = performance.now(), dt = (now - o._tn) / 1000; o._tn = now;
    if (dt > 0 && dt < 0.2 && !o.arret && !LM.animReduiteScene) o._m.maj(dt);
    c.save();
    rr(c, o.x - 4, o.y - 4, o.w + 8, o.h + 8, 10); c.fillStyle = 'rgba(6,16,32,.78)'; c.fill(); c.strokeStyle = o.bord || '#2b6ea6'; c.lineWidth = 2; c.stroke();
    c.translate(o.x, o.y); c.scale(o.w / 400, o.h / 300);
    o._m.dessiner(c);
    c.restore();
  };

  /* ---------- le moteur : un arbre qui tourne ---------- */
  D.moteur6 = function (c, o, t) {
    var sens = o.sens || 1, x = o.x, y = o.y, w = o.w, h = o.h, cy = y + h / 2;
    c.save();
    // pieds
    c.fillStyle = '#16294a'; c.fillRect(x - 6, y + h, w + 12, 12);
    rr(c, x, y, w, h, 12); c.fillStyle = '#0f2540'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = '#2b6ea6'; c.lineWidth = 2; for (var i = 1; i < 6; i++) { c.beginPath(); c.moveTo(x + 14 + i * (w - 28) / 6, y + 10); c.lineTo(x + 14 + i * (w - 28) / 6, y + h - 10); c.stroke(); }
    T(c, 'MOTEUR', x + w / 2, y + h / 2, 17, '#ffd23d');
    // arbre qui tourne
    var L = o.arbre || 60, ph = t * 5 * sens;
    c.fillStyle = '#7f93b3'; c.fillRect(x + w, cy - 7, L, 14);
    c.strokeStyle = '#e8f1ff'; c.lineWidth = 2;
    for (var k = 0; k < 6; k++) { var yy = Math.sin(ph + k * 1.05) * 6, vis = Math.cos(ph + k * 1.05); if (vis > 0) { c.beginPath(); c.moveTo(x + w + 8 + k * (L - 14) / 6, cy + yy - 1.2); c.lineTo(x + w + 8 + k * (L - 14) / 6 + 6, cy + yy - 1.2); c.stroke(); } }
    c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.strokeRect(x + w, cy - 7, L, 14);
    // sens de rotation
    c.strokeStyle = '#ff8a3d'; c.lineWidth = 3; c.beginPath();
    var cx = x + w + L * 0.5; c.arc(cx, cy, 22, sens > 0 ? -2.6 : -0.54, sens > 0 ? -0.54 : -2.6, sens < 0); c.stroke();
    var ax = cx + Math.cos(sens > 0 ? -0.54 : -2.6) * 22, ay = cy + Math.sin(sens > 0 ? -0.54 : -2.6) * 22;
    c.fillStyle = '#ff8a3d'; c.beginPath(); c.arc(ax, ay, 4.5, 0, TAU); c.fill();
    if (o.etiquette) T(c, o.etiquette, x + w / 2, y + h + 30, 14, '#ff8a3d');
    c.restore();
  };

  /* ---------- une étagère de roues de rechange : o.roues = [{z, etiquette}] ---------- */
  D.etagere6 = function (c, o, t) {
    var M = MD(), x = o.x, y = o.y, w = o.w, h = o.h;
    c.save(); c.fillStyle = '#0d1b30'; c.strokeStyle = '#2b6ea6'; c.lineWidth = 3; rr(c, x, y, w, h, 8); c.fill(); c.stroke();
    var n = o.roues.length, ph = h / n;
    o.roues.forEach(function (r, i) {
      var cy = y + ph * i + ph / 2 - 6, rad = Math.min(ph / 2 - 12, 4 + r.z * 0.72);
      c.strokeStyle = '#35e0ff55'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 6, y + ph * (i + 1) - 4); c.lineTo(x + w - 6, y + ph * (i + 1) - 4); c.stroke();
      if (M) M.engrenage(c, x + w * 0.3, cy, rad, r.z, 0.3 + i, { marque: false });
      T(c, r.etiquette || (r.z + ' dents'), x + w * 0.66, cy, 15, '#ffd23d');
    });
    c.restore();
  };

  /* ---------- un pot de graisse (faux ami) ---------- */
  D.pot6 = function (c, o) {
    c.save(); rr(c, o.x, o.y, o.w, o.h, 6); c.fillStyle = '#3a4a63'; c.fill(); c.strokeStyle = '#9fb3cf'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#ffd23d'; c.fillRect(o.x + 4, o.y + o.h * 0.35, o.w - 8, o.h * 0.3); T(c, o.etiquette || 'GRAISSE', o.x + o.w / 2, o.y + o.h * 0.5, Math.max(9, o.w / 6), '#1b2638');
    c.fillStyle = '#9fb3cf'; c.fillRect(o.x - 2, o.y - 5, o.w + 4, 8); c.restore();
  };

  /* ---------- la porte coulissante (panne B) ---------- */
  D.porte6 = function (c, o, t) {
    var x = o.x, y = o.y, w = o.w, h = o.h, ouv = o.ouverture || 0;
    c.save();
    c.fillStyle = '#0a1426'; c.fillRect(x, y, w, h);
    c.strokeStyle = '#35e0ff'; c.lineWidth = 3; c.strokeRect(x, y, w, h);
    // rail du haut et crémaillère fixée sur la porte
    c.fillStyle = '#2b6ea6'; c.fillRect(x - 14, y - 14, w + 28, 12);
    var dx = ouv * (w * 0.78) + (o.tremble ? Math.sin(t * 40) * 1.5 : 0), pw = w * 0.6;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.translate(dx, 0);
    c.fillStyle = '#1a3358'; c.fillRect(x + 6, y + 8, pw, h - 8); c.strokeStyle = '#7fb4ff'; c.lineWidth = 2; c.strokeRect(x + 6, y + 8, pw, h - 8);
    c.save(); c.beginPath(); c.rect(x + 6, y + h - 26, pw, 18); c.clip(); c.fillStyle = '#ffb02e';
    for (var s = x - 20; s < x + pw + 40; s += 34) { c.beginPath(); c.moveTo(s, y + h - 8); c.lineTo(s + 17, y + h - 26); c.lineTo(s + 34, y + h - 26); c.lineTo(s + 17, y + h - 8); c.fill(); }
    c.restore();
    c.fillStyle = '#ffd23d'; c.fillRect(x + pw - 14, y + h * 0.4, 8, 46);
    T(c, 'SALLE DES\nENGRENAGES'.split('\n')[0], x + 6 + pw / 2, y + 44, 15, '#9fb3cf'); T(c, 'ENGRENAGES', x + 6 + pw / 2, y + 64, 15, '#9fb3cf');
    c.restore();
    // crémaillère (barre dentée) au-dessus de la porte, qui suit la porte
    var P = 16, bx = x - 14 + dx - 6;
    c.save(); c.beginPath(); c.rect(x - 14, y - 40, w + 28, 40); c.clip();
    c.fillStyle = '#7f93b3'; c.fillRect(bx, y - 30, pw + 40, 12);
    c.fillStyle = '#9fb3cf'; for (var q = bx; q < bx + pw + 40; q += P) { c.beginPath(); c.moveTo(q, y - 18); c.lineTo(q + 4, y - 4); c.lineTo(q + P - 4, y - 4); c.lineTo(q + P, y - 18); c.closePath(); c.fill(); }
    c.restore();
    if (o.manque) { c.save(); c.setLineDash([6, 5]); c.strokeStyle = '#ff4d5e'; c.lineWidth = 2; c.beginPath(); c.arc(x + w * 0.5, y - 62, 30, 0, TAU); c.stroke(); c.restore(); T(c, '?', x + w * 0.5, y - 62, 30, '#ff4d5e'); }
    T(c, o.etiquette || '', x + w / 2, y + h + 28, 15, '#ff8a3d');
    c.restore();
  };

  /* ---------- la pompe (panne D) : cylindre, piston, réservoir ---------- */
  D.pompe6 = function (c, o, t) {
    var x = o.x, y = o.y, w = o.w, h = o.h, mv = o.piston === 'libre' ? (0.5 + 0.5 * Math.sin(t * 5)) : (o.piston || 0.25);
    var jit = o.coince ? Math.sin(t * 38) * 1.2 : 0;
    c.save();
    // réservoir
    rr(c, x + w * 0.55, y + h * 0.5, w * 0.45, h * 0.5, 8); c.fillStyle = '#0d2a4a'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#35e0ff55'; c.fillRect(x + w * 0.57, y + h * 0.7, w * 0.41, h * 0.28);
    T(c, 'EAU', x + w * 0.775, y + h * 0.86, 13, '#bfe9ff');
    // cylindre
    rr(c, x, y, w * 0.42, h * 0.78, 6); c.fillStyle = '#0a1830'; c.fill(); c.strokeStyle = '#7fb4ff'; c.lineWidth = 3; c.stroke();
    var py = y + 14 + mv * (h * 0.78 - 60) + jit;
    c.fillStyle = '#7f93b3'; c.fillRect(x + w * 0.21 - 5, y - 30, 10, py - y + 30);
    c.fillStyle = '#ffb02e'; rr(c, x + 6, py, w * 0.42 - 12, 24, 4); c.fill(); c.strokeStyle = '#1b2638'; c.lineWidth = 2; c.stroke();
    // tuyau
    c.strokeStyle = '#2b6ea6'; c.lineWidth = 10; c.beginPath(); c.moveTo(x + w * 0.42, y + h * 0.7); c.lineTo(x + w * 0.55, y + h * 0.7); c.stroke();
    if (o.coince) { T(c, 'PISTON COINCÉ', x + w * 0.21, y - 46, 14, '#ff4d5e'); }
    T(c, o.etiquette || 'POMPE', x + w * 0.21, y + h * 0.78 + 20, 15, '#ff8a3d');
    c.restore();
  };

  /* ---------- l'arbre rigide soudé entre deux axes qui ne sont plus alignés (panne D) ---------- */
  D.arbreSoude6 = function (c, o, t) {
    var x = o.x, y = o.y, L1 = o.l1 || 120, L2 = o.l2 || 130, a = (o.angle || 22) * Math.PI / 180, e = 12;
    c.save(); c.translate(x, y);
    c.fillStyle = '#7f93b3'; c.fillRect(0, -e / 2, L1, e); c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.strokeRect(0, -e / 2, L1, e);
    c.save(); c.translate(L1, 0); c.rotate(a);
    c.fillStyle = '#7f93b3'; c.fillRect(0, -e / 2, L2, e); c.strokeStyle = '#35e0ff'; c.strokeRect(0, -e / 2, L2, e); c.restore();
    c.fillStyle = '#ff8a3d'; c.beginPath(); c.arc(L1, 0, 13, 0, TAU); c.fill(); c.strokeStyle = '#1b2638'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#ffd23d'; for (var k = 0; k < 7; k++) { var aa = k * 2.1 + t * 22, rr2 = 8 + (k * 7 + Math.floor(t * 20)) % 14; c.fillRect(L1 + Math.cos(aa) * rr2 - 1.5, Math.sin(aa) * rr2 - 1.5, 3, 3); }
    c.setLineDash([5, 5]); c.strokeStyle = '#ffffff66'; c.lineWidth = 1; c.beginPath(); c.moveTo(L1, 0); c.lineTo(L1 + 90, 0); c.stroke();
    T(c, o.angleTexte || '22°', L1 + 56, 18, 14, '#ffd23d');
    c.restore();
  };

  /* ---------- la courroie qui patine, entre deux arbres éloignés (panne C) ---------- */
  D.courroie6 = function (c, o, t) {
    var M = MD(); if (!M) return;
    var x1 = o.x1, y1 = o.y, r1 = o.r1, x2 = o.x2, r2 = o.r2, glisse = o.glisse == null ? 0.55 : o.glisse;
    var th = t * 2.2, tr = M.trajetCourroie(x1, y1, r1, x2, y1, r2, false);
    c.save();
    // bâti
    c.fillStyle = '#16294a'; c.fillRect(x1 - 10, y1, 20, 110); c.fillRect(x2 - 10, y1, 20, 110);
    // courroie
    c.lineJoin = 'round'; c.strokeStyle = 'rgba(53,224,255,0.25)'; c.lineWidth = 11; tr.tracer(c); c.stroke();
    c.strokeStyle = '#35e0ff'; c.lineWidth = 2.4; tr.tracer(c); c.stroke();
    var n = 16, pas = tr.longueur / n, v = th * r1;
    for (var i = 0; i < n; i++) {
      var p = tr.pointEn(((i * pas + v) % tr.longueur + tr.longueur) % tr.longueur);
      M.ligne(c, p.x - Math.sin(p.a) * 6, p.y + Math.cos(p.a) * 6, p.x + Math.sin(p.a) * 6, p.y - Math.cos(p.a) * 6, i === 0 ? '#ff8a3d' : 'rgba(53,224,255,0.8)', i === 0 ? 3.4 : 1.6, true);
    }
    // poulies lisses : B prend du retard (elle glisse)
    M.roueLisse(c, x1, y1, r1, th, { rainure: true, rayons: 6 });
    M.roueLisse(c, x2, y1, r2, th * r1 / r2 * glisse, { rainure: true, rayons: 4 });
    // arbre vers la meule
    if (o.meule) {
      var mx = o.meule.x, mr = o.meule.r, ang = th * r1 / r2 * glisse;
      c.fillStyle = '#7f93b3'; c.fillRect(x2, y1 - 6, mx - x2, 12);
      c.save(); c.translate(mx, y1); c.rotate(ang); c.fillStyle = '#6b6f7d'; c.beginPath(); c.arc(0, 0, mr, 0, TAU); c.fill(); c.strokeStyle = '#c3c9d6'; c.lineWidth = 3; c.stroke();
      c.strokeStyle = '#4d515e'; c.lineWidth = 3; for (var k = 0; k < 8; k++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(k * 0.785) * mr, Math.sin(k * 0.785) * mr); c.stroke(); }
      c.fillStyle = '#ff8a3d'; c.beginPath(); c.arc(mr * 0.8, 0, 6, 0, TAU); c.fill(); c.restore();
      T(c, 'MEULE LOURDE', mx, y1 + mr + 22, 14, '#ff8a3d');
    }
    // fumée de frottement
    c.fillStyle = '#e8f1ff'; for (var s = 0; s < 7; s++) { var ph = ((t * 0.7 + s / 7) % 1), px = x2 - 30 + s * 9 + Math.sin(ph * 6 + s) * 8, py = y1 - r2 - 8 - ph * 70; c.globalAlpha = (1 - ph) * 0.45; c.beginPath(); c.arc(px, py, 5 + ph * 11, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
    T(c, 'ARBRE MOTEUR', x1, y1 + 128, 14, '#35e0ff'); T(c, 'ARBRE DE LA MEULE', x2, y1 + 128, 14, '#35e0ff');
    c.restore();
  };

  /* =========================================================
     LE TEST DE FIN D'ÉTAGE : la salle se remet en marche en cascade (bande 960 x 300)
     ========================================================= */
  var STATIONS = [
    { nom: 'DEUX ROUES', type: 'roues-friction' }, { nom: 'UN AXE', type: 'cardan' }, { nom: 'UNE PIÈCE', type: 'came' },
    { nom: 'UNE BARRE', type: 'pignon-cremaillere' }, { nom: 'UNE SPIRALE', type: 'vis-sans-fin', options: { variante: 'cremaillere' } }
  ];
  var XS = [130, 300, 470, 640, 810];
  var inst = [];
  function mecaStation(i) {
    if (!inst[i]) { inst[i] = LM.meca.creer(STATIONS[i].type, Object.assign({ fond: false }, STATIONS[i].options || {})); inst[i]._tn = performance.now(); }
    return inst[i];
  }
  E.etage6Final = {
    depart: { x: 40 }, fin: { x: 915 }, arret: 50,
    rail: function (x) { return 214 + Math.sin(x / 80) * 2.5; },
    dessiner: function (c, t, S) {
      var W = 960, Hh = 300, M = MD();
      var g = c.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#0b1830'); g.addColorStop(1, '#0a1220'); c.fillStyle = g; c.fillRect(0, 0, W, Hh);
      c.strokeStyle = 'rgba(53,224,255,.07)'; c.lineWidth = 1; c.beginPath(); for (var x = 0; x <= W; x += 40) { c.moveTo(x, 0); c.lineTo(x, Hh); } for (var y = 0; y <= Hh; y += 40) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
      // grands engrenages du fond qui tournent seulement quand la salle est relancée
      var fait = S.fait.filter(Boolean).length, vit = fait / 5;
      if (M) [[40, 20, 56, 14], [520, 8, 34, 9], [930, 270, 56, 14]].forEach(function (gg, i) { c.save(); c.globalAlpha = 0.12; M.engrenage(c, gg[0], gg[1], gg[2], gg[3], t * (i % 2 ? -1 : 1) * vit * 1.2, { marque: false }); c.restore(); });
      var R = E.etage6Final.rail;
      c.strokeStyle = '#2b6ea6'; c.lineWidth = 6; c.beginPath(); for (x = 0; x <= W; x += 10) { var yy = R(x) + 18; if (x) c.lineTo(x, yy); else c.moveTo(x, yy); } c.stroke();
      c.strokeStyle = '#35e0ff66'; c.lineWidth = 2; c.beginPath(); for (x = 0; x <= W; x += 10) { yy = R(x) + 15; if (x) c.lineTo(x, yy); else c.moveTo(x, yy); } c.stroke();
      c.fillStyle = '#16294a'; for (x = 30; x < W; x += 90) c.fillRect(x, R(x) + 22, 8, 60);
      // les 5 stations
      XS.forEach(function (sx, i) {
        var ok = !!S.fait[i], act = S.i === i && S.mode === 'question', an = S.anim[i] != null ? S.t - S.anim[i] : -1, pop = an >= 0 && an < 0.8 ? Math.sin(an / 0.8 * Math.PI) : 0;
        c.save(); if (act) { c.shadowColor = '#ffd23d'; c.shadowBlur = 24 + Math.sin(t * 8) * 8; }
        rr(c, sx - 62, 52 - pop * 8, 124, 118, 14); c.fillStyle = ok ? '#0d3a2a' : '#0f1f36'; c.fill(); c.strokeStyle = ok ? '#3dff9a' : act ? '#ffd23d' : '#2b6ea6'; c.lineWidth = 3; c.stroke(); c.restore();
        if (M) {
          var m = mecaStation(i), now = performance.now(), dt = (now - m._tn) / 1000; m._tn = now;
          if (ok && dt > 0 && dt < 0.2) m.maj(dt * (pop > 0 ? 2 : 1));
          c.save(); rr(c, sx - 56, 58 - pop * 8, 112, 78, 8); c.clip(); c.translate(sx - 56, 58 - pop * 8); c.scale(0.4, 0.4); c.translate(-60, -92); m.dessiner(c); c.restore();
          c.save(); if (!ok) { c.globalAlpha = 0.55; c.fillStyle = '#0a1220'; rr(c, sx - 56, 58 - pop * 8, 112, 78, 8); c.fill(); } c.restore();
        }
        T(c, STATIONS[i].nom, sx, 152 - pop * 8, 10.5, ok ? '#3dff9a' : '#9fb3cf');
        if (act) T(c, '?', sx, 34, 30, '#ffd23d');
        if (ok) T(c, '✓', sx + 50, 66 - pop * 8, 22, '#3dff9a');
        if (pop > 0) { c.fillStyle = '#ffd23d'; for (var k = 0; k < 8; k++) { var a = k * 0.8 + an * 3, r = 40 + an * 70; c.fillRect(sx + Math.cos(a) * r, 108 + Math.sin(a) * r * .7, 4, 4); } }
      });
      // lampe finale
      var lx = 915, ly = 100, al = S.allume != null ? lisse((S.t - S.allume) / 1.2) : 0;
      c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(lx, 0); c.lineTo(lx, ly - 24); c.stroke();
      if (al > 0) { var gl = c.createRadialGradient(lx, ly, 6, lx, ly, 150 * al); gl.addColorStop(0, 'rgba(255,230,120,.9)'); gl.addColorStop(1, 'rgba(255,210,61,0)'); c.fillStyle = gl; c.beginPath(); c.arc(lx, ly, 150 * al, 0, TAU); c.fill(); }
      c.beginPath(); c.arc(lx, ly, 20, 0, TAU); c.fillStyle = al > 0 ? '#fff6b0' : '#243a57'; c.fill(); c.strokeStyle = '#ffd23d'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#16294a'; c.fillRect(lx - 12, ly - 28, 24, 10);
      if (al > 0.5) { for (k = 0; k < 24; k++) { var ca = k * 2.4 + t * 0.4, cr = (S.t - S.allume) * 90 + k * 4; c.fillStyle = ['#ff4d5e', '#ffd23d', '#3dff9a', '#35e0ff', '#ff8a3d'][k % 5]; c.fillRect(lx - 420 * ((k % 7) / 7) - 20 + Math.cos(ca) * cr * 0.4, ly + Math.sin(ca) * cr * 0.6, 5, 5); } }
      // bille
      var sh = S.t - S.erreur < 0.5 ? Math.sin((S.t - S.erreur) * 60) * 5 : 0;
      c.save(); c.translate(S.x + sh, S.y); c.shadowColor = '#ff8a3d'; c.shadowBlur = 16; var gb = c.createRadialGradient(-5, -6, 2, 0, 0, 16); gb.addColorStop(0, '#fff'); gb.addColorStop(.4, '#ffb27d'); gb.addColorStop(1, '#e0581a');
      c.fillStyle = gb; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); c.restore();
      if (S.t - S.erreur < 0.5) { c.fillStyle = '#ff4d5e'; for (k = 0; k < 6; k++) c.fillRect(S.x + Math.cos(k + S.t * 30) * 24, S.y + Math.sin(k * 2) * 18 - 10, 4, 4); }
    }
  };
})();
