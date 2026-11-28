/* etage3-dessins.js : dessins de l'étage 3 « Le bras articulé » (fond du hangar, portique à trois mouvements, bras, pince,
   levier, palier du 3e étage, mécanismes animés de C3 dans les scènes, tests animés, type de réparation « placer »,
   test de fin d'étage). Chargé AVANT etage3.js. C4. */
window.LM = window.LM || {};
(function () {
  var E = LM.enquete = LM.enquete || {};
  var D = E.dessins = E.dessins || {};
  var u = E.u;
  var TAU = Math.PI * 2;
  var rr = function (c, x, y, w, h, r) { E.arrondi(c, x, y, w, h, r); };
  function T(c, s, x, y, px, col, al) {
    c.save(); c.font = 'bold ' + px + 'px system-ui,sans-serif'; c.fillStyle = col || '#e8f1ff';
    c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); c.restore();
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lisse(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }
  function bandeau(c, txt, col) {
    c.save(); c.font = 'bold 20px system-ui'; var w = c.measureText(txt).width + 40; rr(c, 480 - w / 2, 22, w, 40, 10);
    c.fillStyle = '#06101cdd'; c.fill(); c.strokeStyle = col || '#35e0ff'; c.lineWidth = 2; c.stroke(); c.restore();
    T(c, txt, 480, 43, 20, '#e8f1ff');
  }
  function etiq(c, txt, x, y, col, al) {
    c.save(); c.font = 'bold 14px system-ui'; var w = c.measureText(txt).width + 16, x0 = al === 'right' ? x - w : al === 'left' ? x : x - w / 2;
    rr(c, x0, y - 13, w, 26, 7); c.fillStyle = '#06101ce6'; c.fill(); c.strokeStyle = col || '#35e0ff'; c.lineWidth = 1.5; c.stroke(); c.restore();
    T(c, txt, x0 + w / 2, y + 1, 14, col || '#e8f1ff');
  }
  function liste(c, titreCoche, t0, items, x, y) {
    items.forEach(function (l, i) {
      var a = lisse((t0 - l[1]) / 0.5), yy = y + i * 40; if (a <= 0) return;
      c.save(); c.globalAlpha = a; rr(c, x, yy, 280, 32, 8); c.fillStyle = '#06101ce8'; c.fill(); c.strokeStyle = '#3dff9a'; c.lineWidth = 2; c.stroke();
      T(c, '✓', x + 20, yy + 16, 20, '#3dff9a'); T(c, l[0], x + 40, yy + 16, 14, '#e8f1ff', 'left'); c.restore();
    });
  }
  function MD() { return LM.meca && LM.meca.dessin; }

  /* ---------- pièces de dessin communes ---------- */
  function seg(c, x1, y1, x2, y2, w, fill, line) {
    var a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
    c.save(); c.translate(x1, y1); c.rotate(a); rr(c, -w / 2, -w / 2, L + w, w, w / 2.4); c.fillStyle = fill || '#16294a'; c.fill();
    c.strokeStyle = line || '#35e0ff'; c.lineWidth = 2.5; c.stroke(); c.strokeStyle = '#ffffff30'; c.lineWidth = 2; c.beginPath(); c.moveTo(5, -w / 4); c.lineTo(Math.max(5, L - 5), -w / 4); c.stroke(); c.restore();
  }
  function joint(c, x, y, r, col) {
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = '#0a1426'; c.fill(); c.strokeStyle = col || '#ff8a3d'; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.arc(x, y, r * 0.38, 0, TAU); c.fillStyle = col || '#ff8a3d'; c.fill();
  }

  /* =========================================================
     FOND : le hangar du bras
     ========================================================= */
  E.fonds.hangar3 = function (c, W, Hh, t, sc) {
    var sol = sc.sol || 440, g = c.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#13233f'); g.addColorStop(1, '#0a1220');
    c.fillStyle = g; c.fillRect(0, 0, W, Hh);
    c.fillStyle = '#0d1b30'; c.fillRect(30, 52, W - 60, sol - 72); c.strokeStyle = '#2b6ea6'; c.lineWidth = 3; c.strokeRect(30, 52, W - 60, sol - 72);
    c.strokeStyle = 'rgba(53,224,255,.07)'; c.lineWidth = 1; c.beginPath();
    for (var x = 30; x <= W - 30; x += 40) { c.moveTo(x, 52); c.lineTo(x, sol - 20); } for (var y = 52; y <= sol - 20; y += 40) { c.moveTo(30, y); c.lineTo(W - 30, y); } c.stroke();
    // poutre du plafond avec croisillons
    c.fillStyle = '#16294a'; c.fillRect(0, 0, W, 36); c.strokeStyle = '#2b6ea6'; c.lineWidth = 3; c.strokeRect(-2, -2, W + 4, 38);
    c.strokeStyle = '#35e0ff55'; c.lineWidth = 2; c.beginPath(); for (x = 0; x < W; x += 60) { c.moveTo(x, 34); c.lineTo(x + 30, 4); c.lineTo(x + 60, 34); } c.stroke();
    // lampes suspendues
    [170, 480, 790].forEach(function (lx, i) {
      var sw = Math.sin(t * 1.2 + i) * 0.03; c.save(); c.translate(lx, 36); c.rotate(sw);
      c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 16); c.stroke();
      c.fillStyle = '#16294a'; c.beginPath(); c.moveTo(-18, 32); c.lineTo(-6, 16); c.lineTo(6, 16); c.lineTo(18, 32); c.closePath(); c.fill(); c.stroke();
      var gl = c.createRadialGradient(0, 36, 2, 0, 56, 120); gl.addColorStop(0, 'rgba(255,210,61,.30)'); gl.addColorStop(1, 'rgba(255,210,61,0)');
      c.fillStyle = gl; c.beginPath(); c.moveTo(-18, 32); c.lineTo(-110, 250); c.lineTo(110, 250); c.lineTo(18, 32); c.fill();
      c.fillStyle = '#ffd23d'; c.beginPath(); c.arc(0, 32, 5, 0, TAU); c.fill(); c.restore();
    });
    // repères peints sur le mur
    c.fillStyle = 'rgba(159,179,207,.18)'; c.font = 'bold 15px ui-monospace,monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (x = 120; x < W - 60; x += 160) c.fillText('A' + Math.round(x / 160), x, 70);
    var gs = c.createLinearGradient(0, sol, 0, Hh); gs.addColorStop(0, '#13243e'); gs.addColorStop(1, '#070d18'); c.fillStyle = gs; c.fillRect(0, sol, W, Hh - sol);
    c.strokeStyle = '#35e0ff'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, sol); c.lineTo(W, sol); c.stroke();
    c.save(); c.beginPath(); c.rect(0, sol + 4, W, 14); c.clip(); c.fillStyle = '#ffb02e';
    for (x = -40; x < W + 40; x += 50) { c.beginPath(); c.moveTo(x, sol + 18); c.lineTo(x + 25, sol + 4); c.lineTo(x + 50, sol + 4); c.lineTo(x + 25, sol + 18); c.fill(); }
    c.restore();
    c.fillStyle = 'rgba(159,179,207,.12)'; c.font = 'bold 50px system-ui'; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.fillText('LE BRAS ARTICULÉ', W - 30, Hh - 30);
  };

  /* =========================================================
     LE BRAS : épaule (x,y), segments l1 et l2 (angles en degrés, négatif = vers le haut), pince
     ========================================================= */
  D.bras3 = function (c, o, t) {
    var k = o.ech == null ? 1 : o.ech, a1 = (o.a1 == null ? -40 : o.a1) * Math.PI / 180, a2 = (o.a2 == null ? -5 : o.a2) * Math.PI / 180;
    var l1 = o.l1 || 120, l2 = o.l2 || 96, x = o.x, y = o.y;
    var ex = x + Math.cos(a1) * l1 * k, ey = y + Math.sin(a1) * l1, wx = ex + Math.cos(a2) * l2 * k, wy = ey + Math.sin(a2) * l2;
    seg(c, x, y, ex, ey, 24, '#16294a', '#35e0ff'); seg(c, ex, ey, wx, wy, 20, '#16294a', '#35e0ff');
    joint(c, x, y, 13, '#ff8a3d'); joint(c, ex, ey, 11, '#ff8a3d');
    var d0 = a2 + (o.poignet || 0) * Math.PI / 180, ouv = o.pince == null ? 0.5 : o.pince;
    c.save(); c.translate(wx, wy); c.rotate(d0); rr(c, -6, -11, 18, 22, 4); c.fillStyle = '#243a5c'; c.fill(); c.strokeStyle = '#ffd23d'; c.lineWidth = 2.5; c.stroke();
    [-1, 1].forEach(function (s) {
      var ang = s * (0.08 + ouv * 0.5), bx = 12, by = s * 7, tx = bx + Math.cos(ang) * 38, ty = by + Math.sin(ang) * 38;
      seg(c, bx, by, tx, ty, 8, '#2a3b55', '#ffd23d'); seg(c, tx, ty, tx + 9, ty - s * 9, 7, '#2a3b55', '#ffd23d');
    });
    c.restore();
    return { x: wx, y: wy, ang: d0 };
  };

  /* =========================================================
     PANNE 1 : le portique : rail + chariot (translation), tourelle (rotation), colonne filetée (hélicoïdal)
     o : { x, y, w, h, pos 0..1, rot (deg), hauteur 0..1, guides:{rail,axe,filets}, derive 0..1, etiquettes }
     ========================================================= */
  D.portique3 = function (c, o, t) {
    var g = o.guides || {}, gy = o.y + o.h, railY = gy - 24, derive = o.derive || 0, pos = o.pos == null ? 0.4 : o.pos;
    var cw = 130, ch = 34, cx0 = o.x + 14 + pos * (o.w - cw - 28), osc = Math.sin(t * 2.3);
    // rail
    rr(c, o.x, railY, o.w, 24, 5); c.fillStyle = '#12233f'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.stroke();
    if (g.rail) {
      c.strokeStyle = '#ffd23d'; c.lineWidth = 4; [railY + 5, railY + 19].forEach(function (yy) { c.beginPath(); c.moveTo(o.x + 10, yy); c.lineTo(o.x + o.w - 10, yy); c.stroke(); });
      c.fillStyle = '#ffd23d'; c.fillRect(o.x + 2, railY - 8, 8, 32); c.fillRect(o.x + o.w - 10, railY - 8, 8, 32);
    } else {
      c.strokeStyle = '#2b6ea6aa'; c.lineWidth = 2; for (var q = o.x + 14; q < o.x + o.w - 10; q += 22) { c.beginPath(); c.moveTo(q, railY + 6); c.lineTo(q + 10, railY + 18); c.stroke(); }
    }
    if (derive > 0) { // trajectoire voulue (pointillés verts) et trajectoire réelle
      c.save(); c.setLineDash([8, 6]); c.strokeStyle = '#3dff9a'; c.lineWidth = 2; c.beginPath(); c.moveTo(o.x + 14, railY - ch / 2); c.lineTo(o.x + o.w - 14, railY - ch / 2); c.stroke(); c.restore();
    }
    var cyOff = -derive * (8 + 8 * osc), ang = derive * 0.09 * Math.sin(t * 2.3 + 1);
    c.save(); c.translate(cx0 + cw / 2, railY - ch / 2 + cyOff); c.rotate(ang);
    // chariot
    rr(c, -cw / 2, -ch / 2, cw, ch, 7); c.fillStyle = '#16294a'; c.fill(); c.strokeStyle = '#ff8a3d'; c.lineWidth = 3; c.stroke();
    [-cw / 2 + 22, cw / 2 - 22].forEach(function (wx) { c.beginPath(); c.arc(wx, ch / 2 - 2, 9, 0, TAU); c.fillStyle = '#0a1426'; c.fill(); c.strokeStyle = '#9fb3cf'; c.lineWidth = 2; c.stroke(); var a = pos * 40; c.beginPath(); c.moveTo(wx, ch / 2 - 2); c.lineTo(wx + Math.cos(a) * 8, ch / 2 - 2 + Math.sin(a) * 8); c.stroke(); });
    // tourelle (plateau tournant) et son axe
    var ty0 = -ch / 2 - 13, tilt = g.axe ? 0 : (derive || 0.6) * 0.07 * Math.sin(t * 3.7);
    c.save(); c.translate(0, ty0 + 6); c.rotate(tilt); c.translate(0, -(ty0 + 6));
    rr(c, -52, ty0, 104, 13, 5); c.fillStyle = '#243a5c'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.stroke();
    var rot = (o.rot || 0) * Math.PI / 180; c.strokeStyle = '#ffd23d'; c.lineWidth = 3; // repère qui tourne sur le plateau
    c.beginPath(); c.moveTo(Math.sin(rot) * 40, ty0 + 3); c.lineTo(Math.sin(rot) * 40, ty0 + 10); c.stroke();
    c.restore();
    if (g.axe) { rr(c, -7, ty0 - 32, 14, 50, 3); c.fillStyle = '#cfd9e8'; c.fill(); c.strokeStyle = '#ffd23d'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#ffd23d'; c.fillRect(-11, ty0 - 36, 22, 6); }
    // colonne
    var H = 160, top = ty0 - H, hh = (o.hauteur == null ? 0.2 : o.hauteur), collY = ty0 - 30 - hh * 100;
    c.save(); c.translate(0, tilt * 0);
    rr(c, -8, top, 16, H, 3); c.fillStyle = '#7f93b3'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.stroke();
    if (g.filets) { c.strokeStyle = '#1b2638'; c.lineWidth = 2; var dec = ((o.rot || 0) / 6 + hh * 40) % 10; for (var yy = top + 4 + dec; yy < ty0 - 2; yy += 10) { c.beginPath(); c.moveTo(-8, yy + 5); c.lineTo(8, yy - 1); c.stroke(); } }
    // collier + bras
    rr(c, -17, collY - 14, 34, 16, 4); c.fillStyle = '#243a5c'; c.fill(); c.strokeStyle = '#ff8a3d'; c.lineWidth = 3; c.stroke(); c.restore();
    var kk = Math.cos(rot); D.bras3(c, { x: 0, y: collY - 16, a1: -42, a2: -6, l1: 112, l2: 90, pince: o.pince == null ? 0.5 : o.pince, ech: Math.abs(kk) < 0.25 ? 0.25 : kk }, t);
    c.restore();
    if (o.etiquettes) {
      var lab = o.etiquettes;
      if (lab.rail) etiq(c, lab.rail, o.x + o.w / 2, gy + 16, '#ffd23d');
      if (lab.axe) etiq(c, lab.axe, cx0 + cw / 2 + 120, railY - 40, '#ff8a3d', 'left');
      if (lab.filets) etiq(c, lab.filets, cx0 + cw / 2 + 24, railY - 150, '#35e0ff', 'left');
    }
  };

  /* =========================================================
     PANNE 2 : la pince et ses liaisons
     o : { x, y, w, h, ouv 0..1, pivot:'soude'|'axe', fixation:'soudure'|'boulons', sticker, decolle 0..1 (la pince se détache), vis 0..1 (les boulons sortent) }
     ========================================================= */
  D.pince3 = function (c, o, t) {
    var px = o.x + o.w * 0.5, py = o.y + o.h / 2, ouv = o.ouv == null ? 0 : o.ouv, dec = o.decolle || 0, soude = o.pivot !== 'axe';
    c.save();
    // poignet du bras (cylindre) + bride
    var bx = o.x, bw = o.w * 0.22, bh = o.h * 0.5;
    rr(c, bx, py - bh / 2, bw, bh, 8); c.fillStyle = '#16294a'; c.fill(); c.strokeStyle = '#35e0ff'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = '#2b6ea6'; c.lineWidth = 2; for (var i = 1; i < 4; i++) { c.beginPath(); c.moveTo(bx + 8, py - bh / 2 + i * bh / 4); c.lineTo(bx + bw - 8, py - bh / 2 + i * bh / 4); c.stroke(); }
    T(c, 'POIGNET', bx + bw / 2, py, 12, '#9fb3cf');
    // bride + fixation de la pince
    var fx = bx + bw, off = dec * 90;
    c.save(); c.translate(off, 0);
    rr(c, fx, py - bh * 0.42, 26, bh * 0.84, 5); c.fillStyle = '#243a5c'; c.fill(); c.strokeStyle = '#ff8a3d'; c.lineWidth = 3; c.stroke();
    // mors (deux branches reliées au pivot)
    var pivx = px + o.w * 0.04, L = o.w * 0.34;
    function mors(s) {
      var a = s * (ouv * 0.42), tx = pivx + Math.cos(a) * L, ty = py + Math.sin(a) * L + s * 6;
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#0a1426'; c.lineWidth = 24; c.beginPath(); c.moveTo(fx + 26, py + s * 12); c.lineTo(pivx, py + s * 5); c.lineTo(tx, ty); c.stroke();
      c.strokeStyle = '#7f93b3'; c.lineWidth = 17; c.stroke(); c.strokeStyle = '#ffffff40'; c.lineWidth = 3; c.stroke();
      c.strokeStyle = '#ffd23d'; c.lineWidth = 8; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + 14, ty - s * 18); c.stroke(); c.restore();
    }
    mors(-1); mors(1);
    // pivot : soudé (masse orange) ou axe avec écrou
    if (soude) {
      c.save(); var gl = c.createRadialGradient(pivx, py, 3, pivx, py, 34); gl.addColorStop(0, 'rgba(255,170,60,.85)'); gl.addColorStop(1, 'rgba(255,138,61,0)'); c.fillStyle = gl; c.beginPath(); c.arc(pivx, py, 34, 0, TAU); c.fill();
      c.fillStyle = '#ff8a3d'; c.strokeStyle = '#7a3a0c'; c.lineWidth = 2; c.beginPath(); for (var k = 0; k < 12; k++) { var a = k * TAU / 12, rd = 14 + (k % 2) * 5; c.lineTo(pivx + Math.cos(a) * rd, py + Math.sin(a) * rd); } c.closePath(); c.fill(); c.stroke();
      if (o.etincelles !== false) { c.fillStyle = '#ffe9a0'; for (k = 0; k < 6; k++) { var ph = (t * 1.3 + k / 6) % 1; c.globalAlpha = 1 - ph; c.fillRect(pivx + Math.cos(k * 2.3) * (14 + ph * 34), py + Math.sin(k * 2.3) * (14 + ph * 30) - ph * 8, 3.5, 3.5); } }
      c.restore();
    } else {
      joint(c, pivx, py, 11, '#3dff9a'); c.fillStyle = '#e8f1ff'; c.font = 'bold 11px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('axe', pivx, py - 22);
    }
    if (o.sticker) { c.save(); c.translate(pivx + L * 0.55, py - 20); c.rotate(-0.12); c.fillStyle = '#f2e6a8'; c.fillRect(-32, -11, 64, 22); c.strokeStyle = '#6b5a33'; c.lineWidth = 1.5; c.strokeRect(-32, -11, 64, 22); c.fillStyle = '#3b2c0a'; c.font = 'bold 14px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.sticker, 0, 1); c.restore(); }
    c.restore();
    // fixation au poignet : cordon de soudure, ou quatre boulons
    if (o.fixation === 'soudure') {
      c.strokeStyle = '#ff8a3d'; c.lineWidth = 7; c.lineCap = 'round'; c.setLineDash([9, 5]); c.beginPath(); c.moveTo(fx + 1, py - bh * 0.4); c.lineTo(fx + 1, py + bh * 0.4); c.stroke(); c.setLineDash([]); c.lineCap = 'butt';
      c.fillStyle = '#ffd23d'; for (k = 0; k < 4; k++) { var ph2 = (t * 1.1 + k / 4) % 1; c.globalAlpha = 1 - ph2; c.fillRect(fx + 4 + ph2 * 20, py - bh * 0.4 + k * bh * 0.27 - ph2 * 10, 3, 3); } c.globalAlpha = 1;
    } else if (o.fixation === 'boulons') {
      var sortie = (o.vis || 0) * 46;
      [-0.3, -0.1, 0.1, 0.3].forEach(function (f, q) {
        var yy = py + f * bh * 1.3 + (q % 2 ? 0 : 0), bxx = fx + 13 + off;
        c.save(); c.translate(sortie * (q % 2 ? 0.8 : 1) * 0 + 0, 0); c.fillStyle = '#cfd9e8'; c.strokeStyle = '#4f6788'; c.lineWidth = 1.5; c.fillRect(bxx - 3 - sortie, yy - 3, 14, 6); c.strokeRect(bxx - 3 - sortie, yy - 3, 14, 6);
        c.beginPath(); for (var h = 0; h < 6; h++) { var aa = h * TAU / 6; c.lineTo(bxx - 4 - sortie + Math.cos(aa) * 6, yy + Math.sin(aa) * 6); } c.closePath(); c.fill(); c.stroke(); c.restore();
      });
    }
    c.restore();
  };

  /* ---------- petits objets de l'atelier de la pince ---------- */
  D.boiteOutils3 = function (c, o, t) {
    c.save(); rr(c, o.x, o.y + 14, o.w, o.h - 14, 6); c.fillStyle = '#7a1f2b'; c.fill(); c.strokeStyle = '#ff4d5e'; c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = '#ff4d5e'; c.lineWidth = 4; c.beginPath(); c.moveTo(o.x + o.w * 0.3, o.y + 14); c.lineTo(o.x + o.w * 0.3, o.y + 2); c.lineTo(o.x + o.w * 0.7, o.y + 2); c.lineTo(o.x + o.w * 0.7, o.y + 14); c.stroke();
    c.fillStyle = '#cfd9e8'; c.save(); c.translate(o.x + o.w * 0.28, o.y + 26); c.rotate(-0.4); c.fillRect(-3, -22, 6, 30); rr(c, -9, -30, 18, 12, 3); c.fill(); c.restore();
    [0.55, 0.7, 0.85].forEach(function (f) { c.beginPath(); c.arc(o.x + o.w * f, o.y + o.h * 0.65, 5, 0, TAU); c.fillStyle = '#9fb3cf'; c.fill(); c.strokeStyle = '#4f6788'; c.lineWidth = 1.5; c.stroke(); });
    T(c, 'OUTILS', o.x + o.w / 2, o.y + o.h - 12, 12, '#ffd2d8'); c.restore();
  };
  D.chrono3 = function (c, o, t) { // la facture de découpe : « scier = cher »
    c.save(); c.translate(o.x + o.w / 2, o.y + o.h / 2); c.rotate(-0.04); c.fillStyle = '#f2ecd8'; c.fillRect(-o.w / 2, -o.h / 2, o.w, o.h); c.strokeStyle = '#6b5a33'; c.lineWidth = 2; c.strokeRect(-o.w / 2, -o.h / 2, o.w, o.h);
    c.fillStyle = '#3b2c0a'; c.font = 'bold 13px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
    (o.lignes || []).forEach(function (l, i) { c.fillText(l, 0, -o.h / 2 + 18 + i * 17); }); c.restore();
  };
  D.caissePose3 = function (c, o, t) { D.caisse(c, { x: o.x, y: o.y, w: o.w, h: o.h, etiquette: o.etiquette }, t); };

  /* =========================================================
     PANNE 3 : le levier de chargement du bras (vérin au milieu) - vue de côté
     o : { x, y, w, h, haut 0..1 (inclinaison), vérin au milieu, caisse au bout }
     ========================================================= */
  D.levier3 = function (c, o, t) {
    var px = o.x + 40, py = o.y + o.h - 40, L = o.w - 60, ang = -(o.haut || 0) * 0.28 + (o.tremble ? Math.sin(t * 30) * 0.004 : 0);
    c.save();
    // appui (triangle) fixé au sol
    c.beginPath(); c.moveTo(px, py + 4); c.lineTo(px - 34, py + 40); c.lineTo(px + 34, py + 40); c.closePath(); c.fillStyle = '#243a5c'; c.fill(); c.strokeStyle = '#3dff9a'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#16294a'; c.fillRect(px - 60, py + 40, 120, 14);
    c.translate(px, py); c.rotate(ang);
    // vérin sous la planche, au milieu
    // planche
    rr(c, -14, -13, L + 28, 26, 8); c.fillStyle = '#9a6b3a'; c.fill(); c.strokeStyle = '#4a2f12'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = '#4a2f1255'; c.lineWidth = 2; for (var i = 1; i < 7; i++) { c.beginPath(); c.moveTo(i * L / 7, -10); c.lineTo(i * L / 7 + 8, 10); c.stroke(); }
    joint(c, 0, 0, 12, '#3dff9a');
    // caisse au bout
    D.caisse(c, { x: L * 0.82 - 40, y: -13 - 70, w: 80, h: 70, etiquette: o.charge || '40 kg' }, t);
    c.restore();
    // vérin (piston) : pied au sol, tête sous la planche au milieu
    var tx = px + Math.cos(ang) * L * 0.5, ty = py + Math.sin(ang) * L * 0.5 + 13, by = py + 44;
    c.fillStyle = '#0a1830'; rr(c, tx - 14, by - 38, 28, 38, 5); c.fill(); c.strokeStyle = '#ff8a3d'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#cfd9e8'; c.fillRect(tx - 5, ty, 10, by - 38 - ty + 4); joint(c, tx, ty, 8, '#ff8a3d');
    if (o.etiquette) T(c, o.etiquette, px + L * 0.5, o.y + 14, 15, '#ff8a3d');
  };

  /* ---------- un mécanisme du jeu (C3) vivant dans la scène : { type, options, x, y, w, h, arret } ---------- */
  D.meca3 = function (c, o, t) {
    if (!LM.meca || !LM.meca.creer) return;
    if (!o._m) { o._m = LM.meca.creer(o.type, Object.assign({ fond: false }, o.options || {})); o._tn = performance.now(); if (o.arret) o._m.pause(true); }
    var now = performance.now(), dt = (now - o._tn) / 1000; o._tn = now;
    if (dt > 0 && dt < 0.2 && !o.arret && !LM.animReduiteScene) o._m.maj(dt);
    c.save(); rr(c, o.x - 4, o.y - 4, o.w + 8, o.h + 8, 10); c.fillStyle = 'rgba(6,16,32,.78)'; c.fill(); c.strokeStyle = o.bord || '#2b6ea6'; c.lineWidth = 2; c.stroke();
    c.translate(o.x, o.y); c.scale(o.w / 400, o.h / 300); o._m.dessiner(c); c.restore();
  };

  /* =========================================================
     PANNE 4 : le palier du 3e étage, la rampe trop courte, la hache, la poutre au crochet
     ========================================================= */
  D.palier3 = function (c, o, t) {
    c.save();
    c.fillStyle = '#16294a'; c.fillRect(o.x, o.y, o.w, 22); c.strokeStyle = '#35e0ff'; c.lineWidth = 3; c.strokeRect(o.x, o.y, o.w, 22);
    c.fillStyle = '#ffb02e'; for (var x = o.x + 6; x < o.x + o.w - 12; x += 30) { c.beginPath(); c.moveTo(x, o.y + 20); c.lineTo(x + 12, o.y + 3); c.lineTo(x + 22, o.y + 3); c.lineTo(x + 10, o.y + 20); c.fill(); }
    c.fillStyle = '#12233f'; c.fillRect(o.x + o.w - 14, o.y + 22, 14, o.h); c.strokeRect(o.x + o.w - 14, o.y + 22, 14, o.h);
    c.strokeStyle = '#ff8a3d'; c.lineWidth = 4; c.beginPath(); c.moveTo(o.x + 4, o.y - 30); c.lineTo(o.x + 4, o.y); c.moveTo(o.x + 4, o.y - 28); c.lineTo(o.x + o.w - 40, o.y - 28); c.moveTo(o.x + 4, o.y - 12); c.lineTo(o.x + o.w - 40, o.y - 12); c.stroke();
    rr(c, o.x + o.w / 2 - 38, o.y + 3, 76, 16, 4); c.fillStyle = '#0a1426'; c.fill(); T(c, '3e ÉTAGE', o.x + o.w / 2, o.y + 11, 12, '#e8f1ff');
    c.restore();
  };
  D.rampe3 = function (c, o, t) {
    c.save(); c.beginPath(); c.moveTo(o.x, o.y + o.h); c.lineTo(o.x + o.w, o.y + o.h); c.lineTo(o.x + o.w, o.y + o.h * 0.55); c.closePath();
    c.fillStyle = '#243a5c'; c.fill(); c.strokeStyle = '#9fb3cf'; c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = '#ffb02e'; c.lineWidth = 3; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(o.x, o.y + o.h); c.lineTo(o.x + o.w, o.y + o.h * 0.55); c.stroke(); c.setLineDash([]);
    c.restore();
  };
  D.hache3 = function (c, o, t) {
    c.save(); rr(c, o.x, o.y + o.h - 30, o.w, 30, 4); c.fillStyle = '#7a5229'; c.fill(); c.strokeStyle = '#4a2f12'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.arc(o.x + o.w * 0.5, o.y + o.h - 30, o.w * 0.18, Math.PI, 0); c.fillStyle = '#c69a62'; c.fill(); c.stroke();
    c.translate(o.x + o.w * 0.5, o.y + o.h - 32); c.rotate(-0.12); c.fillStyle = '#9a6b3a'; c.fillRect(-4, -o.h + 32, 8, o.h - 32); c.strokeStyle = '#4a2f12'; c.strokeRect(-4, -o.h + 32, 8, o.h - 32);
    c.fillStyle = '#cfd9e8'; c.beginPath(); c.moveTo(-4, -o.h + 36); c.quadraticCurveTo(-30, -o.h + 30, -34, -o.h + 54); c.lineTo(-4, -o.h + 52); c.closePath(); c.fill(); c.strokeStyle = '#4f6788'; c.stroke();
    c.restore();
  };
  D.poutre3 = function (c, o, t) { // poutre du plafond avec un crochet et une corde sans poulie
    c.save(); c.fillStyle = '#243a5c'; c.fillRect(o.x, o.y, o.w, 18); c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.strokeRect(o.x, o.y, o.w, 18);
    var sw = Math.sin(t * 1.3) * 0.04, cx = o.x + o.w * o.crochetX; c.translate(cx, o.y + 18); c.rotate(sw);
    c.strokeStyle = '#ffd23d'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 22); c.arc(-9, 22, 9, 0, Math.PI * 0.95); c.stroke(); c.lineCap = 'butt';
    c.setLineDash([6, 6]); c.strokeStyle = '#ff4d5e'; c.lineWidth = 2; c.beginPath(); c.arc(0, 62, 30, 0, TAU); c.stroke(); c.setLineDash([]); T(c, '?', 0, 62, 26, '#ff4d5e');
    c.restore();
  };

  /* ---------- le canard en caoutchouc (faux ami de la panne 1) et l'emplacement vide de l'étagère (panne 4) ---------- */
  D.canard3 = function (c, o, t) {
    var cx = o.x + o.w / 2, cy = o.y + o.h / 2, sx = o.w / 50, sy = o.h / 40; c.save(); c.translate(cx, cy); c.scale(sx, sy);
    c.fillStyle = '#ffd23d'; c.strokeStyle = '#a87a00'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(-2, 7, 20, 11, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.arc(10, -7, 9, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#ff8a3d'; c.beginPath(); c.moveTo(18, -8); c.lineTo(27, -5); c.lineTo(18, -3); c.closePath(); c.fill();
    c.fillStyle = '#0b1220'; c.beginPath(); c.arc(12, -9, 1.6, 0, TAU); c.fill(); c.restore();
  };
  D.videMaquette3 = function (c, o, t) {
    c.save(); c.setLineDash([9, 7]); c.strokeStyle = '#9fb3cf'; c.lineWidth = 2; rr(c, o.x, o.y, o.w, o.h, 10); c.stroke(); c.setLineDash([]);
    T(c, 'EMPLACEMENT', o.x + o.w / 2, o.y + o.h / 2 - 8, 14, '#9fb3cf'); T(c, 'LIBRE', o.x + o.w / 2, o.y + o.h / 2 + 12, 14, '#9fb3cf'); c.restore();
  };

  /* =========================================================
     TESTS ANIMÉS (panneaux de 960 x 540)
     ========================================================= */
  var TS = E.tests3 = {};
  // panne 1 : le bras se déplace droit, tourne et monte, chaque mouvement guidé
  TS.guidage = function (c, t, TT) {
    E.fonds.hangar3(c, 960, 540, TT, { sol: 440 });
    var pos = 0.15 + 0.7 * lisse((t - 0.8) / 2.2), rot = 70 * Math.sin(lisse((t - 3.4) / 1.6) * Math.PI) * (t > 3.4 && t < 5.2 ? 1 : 0), haut = 0.1 + 0.9 * lisse((t - 5.6) / 1.8);
    var spin = t > 5.6 ? (t - 5.6) * 160 : (t > 3.4 && t < 5.2 ? rot * 3 : 0);
    var ph = t < 0.8 ? 0 : t < 3.2 ? 1 : t < 5.4 ? 2 : t < 7.6 ? 3 : 4;
    D.portique3(c, { x: 50, y: 150, w: 600, h: 290, pos: pos, rot: spin ? rot : 0, hauteur: haut, guides: { rail: 1, axe: 1, filets: 1 }, derive: 0, pince: 0.2 + 0.3 * Math.sin(t) * (ph ? 1 : 0),
      etiquettes: { rail: ph === 1 ? 'RAINURES LATÉRALES : guidage en translation' : '', axe: ph === 2 ? 'AXE CENTRAL : guidage en rotation' : '', filets: ph === 3 ? 'FILETS : guidage hélicoïdal' : '' } }, TT);
    if (ph === 2) { c.save(); c.strokeStyle = '#ff8a3d'; c.lineWidth = 4; c.beginPath(); c.arc(560, 330, 60, -2.6, 0.6); c.stroke(); c.restore(); }
    liste(c, '', t, [['Translation : rainures latérales', 3.2], ['Rotation : axe central', 5.4], ['Hélicoïdal : filets', 7.6]], 670, 100);
    bandeau(c, t <= 0 ? 'PRÊT : le bras est guidé aux trois endroits' : ph === 1 ? 'TRANSLATION : le chariot avance droit' : ph === 2 ? 'ROTATION : la tourelle tourne autour de son axe' : ph === 3 ? 'HÉLICOÏDAL : la colonne monte en tournant' : ph === 4 ? 'LE BRAS SE DÉPLACE DROIT : TOUT EST GUIDÉ' : 'Le bras se met en route…', ph === 4 ? '#3dff9a' : '#ff8a3d');
  };
  // panne 2 : la pince s'ouvre, saisit une caisse, puis se démonte sans rien casser
  TS.pince = function (c, t, TT) {
    E.fonds.hangar3(c, 960, 540, TT, { sol: 440 });
    var ph = t < 0.8 ? 0 : t < 3.4 ? 1 : t < 5.6 ? 2 : 3;
    var ouv = ph === 0 ? 0 : t < 1.6 ? lisse((t - 0.8) / 0.8) : t < 2.4 ? 1 : t < 3.4 ? 1 - 0.75 * lisse((t - 2.4) / 0.8) : 0.25;
    var vis = lisse((t - 4.0) / 0.8), dec = lisse((t - 4.9) / 0.9);
    D.pince3(c, { x: 70, y: 180, w: 580, h: 230, ouv: ouv, pivot: 'axe', fixation: 'boulons', vis: vis, decolle: dec }, TT);
    var cx = 70 + 580 * 0.5 + 580 * 0.04 + 580 * 0.34 * 0.82;
    if (ph >= 1 && ph <= 2) { var m = t < 2.4 ? 0 : 0; D.caisse(c, { x: cx - 10, y: 270, w: 56, h: 52, etiquette: '5 kg' }, TT); }
    if (ph === 1) etiq(c, 'LIAISON MOBILE : les mors bougent', 350, 150, '#3dff9a');
    if (ph === 2) etiq(c, 'LIAISON NON PERMANENTE : on dévisse', 350, 150, '#35e0ff');
    liste(c, '', t, [['Mors : liaison mobile', 3.4], ['Fixation : non permanente', 5.8]], 670, 100);
    bandeau(c, ph === 0 ? 'PRÊT : la pince a un axe et quatre boulons' : ph === 1 ? 'La pince s’ouvre, saisit la caisse, la serre' : ph === 2 ? 'On dévisse : la pince se détache sans rien casser' : 'PINCE REMPLAÇABLE : MOBILE ET NON PERMANENTE', ph === 3 ? '#3dff9a' : '#ff8a3d');
  };

  /* =========================================================
     TYPE DE RÉPARATION « placer » : mettre les trois éléments d'un levier au bon endroit
     etape : { elements:[{id, texte, detail}], noms:['À gauche','Au milieu','À droite'], evaluer(place) -> {ok, pourquoi, notions} }
     ========================================================= */
  function svgElement(id, vide) {
    var p = '<rect x="0" y="96" width="200" height="16" fill="#9a6b3a" stroke="#4a2f12" stroke-width="2"/>';
    var g = '';
    if (vide) g = '<circle cx="100" cy="104" r="22" fill="none" stroke="#9fb3cf" stroke-width="3" stroke-dasharray="6 6"/><text x="100" y="112" text-anchor="middle" fill="#9fb3cf" font-size="26" font-weight="800">?</text>';
    else if (id === 'appui') g = '<polygon points="100,114 68,162 132,162" fill="#3dff9a33" stroke="#3dff9a" stroke-width="4"/><circle cx="100" cy="104" r="9" fill="#0a1426" stroke="#3dff9a" stroke-width="4"/>';
    else if (id === 'motrice') g = '<line x1="100" y1="164" x2="100" y2="128" stroke="#ff8a3d" stroke-width="8"/><polygon points="100,116 84,138 116,138" fill="#ff8a3d"/>';
    else if (id === 'resistante') g = '<rect x="68" y="50" width="64" height="46" rx="4" fill="#16294a" stroke="#ff4d5e" stroke-width="3"/><line x1="68" y1="50" x2="132" y2="96" stroke="#ff4d5e88" stroke-width="2"/><line x1="132" y1="50" x2="68" y2="96" stroke="#ff4d5e88" stroke-width="2"/><line x1="100" y1="4" x2="100" y2="36" stroke="#ff4d5e" stroke-width="8"/><polygon points="100,48 84,28 116,28" fill="#ff4d5e"/>';
    return '<svg viewBox="0 0 200 170" xmlns="http://www.w3.org/2000/svg">' + p + g + '</svg>';
  }
  if (E.reparation && E.reparation.types) E.reparation.types.placer = function (zone, etape, ctx, api) {
    var els = etape.elements, N = els.length, noms = etape.noms || ['À gauche', 'Au milieu', 'À droite'], place = {}, sel = null, erreurs = 0, fini = false;
    function el(id) { for (var i = 0; i < N; i++) if (els[i].id === id) return els[i]; }
    var racine = u.el('div', 'en-placer', null, zone);
    var scene = u.el('div', 'en-pl-scene', null, racine), slots = [];
    for (var i = 0; i < N; i++) {
      var s = u.el('div', 'en-pl-slot', null, scene); s.dataset.i = i; slots.push(s);
      u.el('div', 'en-pl-dessin', null, s); u.el('div', 'en-pl-nom', noms[i], s);
      (function (i, s) { s.addEventListener('click', function () { if (fini) return; if (sel) { var id = sel; sel = null; poser(id, i); } else if (place[i]) { delete place[i]; u.son('clic'); rendre(); } }); })(i, s);
    }
    var pool = u.el('div', 'en-pl-pool', null, racine), ordreEls = u.melanger(els);   // ordre mélangé : jamais la bonne réponse dans l'ordre
    function poser(id, i) {
      Object.keys(place).forEach(function (k) { if (place[k] === id) delete place[k]; });
      place[i] = id; u.son('clic'); rendre();
    }
    function puce(e) {
      var t = u.el('div', 'en-tuile en-puce' + (sel === e.id ? ' sel' : ''), null); t.dataset.id = e.id;
      u.el('b', '', e.texte, t); if (e.detail) u.el('span', '', e.detail, t);
      u.glisser(t, {
        actif: function () { return !fini; },
        bouge: function (ev) { var cc = document.elementFromPoint(ev.clientX, ev.clientY); slots.forEach(function (s) { s.classList.toggle('cible', !!cc && s.contains(cc)); }); },
        fin: function (ev, cc) { slots.forEach(function (s) { s.classList.remove('cible'); }); var s = cc && cc.closest && cc.closest('.en-pl-slot'); if (s) { sel = null; poser(e.id, +s.dataset.i); } },
        clic: function () { sel = sel === e.id ? null : e.id; u.son('clic'); rendre(); }
      });
      return t;
    }
    function rendre() {
      pool.innerHTML = '';
      var utilises = Object.keys(place).map(function (k) { return place[k]; });
      ordreEls.forEach(function (e) { if (utilises.indexOf(e.id) < 0) pool.appendChild(puce(e)); });
      if (!pool.children.length) u.el('div', 'en-vide', 'Tout est en place. Vérifie, puis valide.', pool);
      slots.forEach(function (s, i) {
        s.querySelector('.en-pl-dessin').innerHTML = svgElement(place[i], !place[i]);
        s.querySelector('.en-pl-nom').textContent = place[i] ? el(place[i]).texte : noms[i];
        s.classList.toggle('plein', !!place[i]); s.classList.toggle('attend', !!sel && !place[i]);
      });
      api.etat(Object.keys(place).length === N);
    }
    rendre();
    api.valider = function () {
      if (fini) return;
      if (Object.keys(place).length < N) { ctx.boulon.dire('Place les trois éléments avant de valider.', { humeur: 'pense' }); return; }
      var r = etape.evaluer(place);
      if (r.ok) {
        fini = true; u.son('ok'); (etape.notions || []).forEach(function (n) { u.reussi(n); }); slots.forEach(function (s) { s.classList.add('ok'); });
        ctx.boulon.dire(etape.reussite || 'Bien placé !', { humeur: 'content' }); api.fini(erreurs); return;
      }
      erreurs++; u.son('erreur'); (r.notions || etape.notions || []).forEach(function (n) { u.rate(n); });
      slots.forEach(function (s) { s.classList.add('faux'); s.classList.remove('secoue'); void s.offsetWidth; s.classList.add('en-secoue'); });
      ctx.boulon.dire(r.pourquoi + (r.notions && r.notions[0] ? ' Rappel du cours : ' + u.definition(r.notions[0]) : ''), { humeur: 'triste' });
      setTimeout(function () { place = {}; slots.forEach(function (s) { s.classList.remove('faux'); }); rendre(); }, u.reduit() ? 0 : 1400);
      if (ctx.surErreur) ctx.surErreur();
    };
  };

  /* =========================================================
     TEST DE FIN D'ÉTAGE : le bras articulé fait une séquence complète (bande 960 x 300)
     ========================================================= */
  var XS = [170, 330, 490, 650, 810], NOMS = ['STATION 1', 'STATION 2', 'STATION 3', 'STATION 4', 'STATION 5'], TYPES = ['glissiere', null, 'levier', 'roue', 'cabestan'];
  var inst = [];
  function mecaStation(i) {
    if (!LM.meca || !LM.meca.creer || !TYPES[i]) return null;
    if (!inst[i]) { inst[i] = LM.meca.creer(TYPES[i], Object.assign({ fond: false }, i === 2 ? { genre: 'inter-resistant' } : {})); inst[i]._tn = performance.now(); }
    return inst[i];
  }
  E.etage3Final = {
    depart: { x: 40 }, fin: { x: 915 }, arret: 50,
    rail: function (x) { return 214 + Math.sin(x / 80) * 2.5; },
    dessiner: function (c, t, S) {
      var W = 960, Hh = 300, M = MD();
      var g = c.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#0b1830'); g.addColorStop(1, '#0a1220'); c.fillStyle = g; c.fillRect(0, 0, W, Hh);
      c.strokeStyle = 'rgba(53,224,255,.07)'; c.lineWidth = 1; c.beginPath(); for (var x = 0; x <= W; x += 40) { c.moveTo(x, 0); c.lineTo(x, Hh); } for (var y = 0; y <= Hh; y += 40) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
      var R = E.etage3Final.rail, nb = S.fait.filter(Boolean).length;
      c.strokeStyle = '#2b6ea6'; c.lineWidth = 6; c.beginPath(); for (x = 0; x <= W; x += 10) { var yy = R(x) + 18; if (x) c.lineTo(x, yy); else c.moveTo(x, yy); } c.stroke();
      c.strokeStyle = '#35e0ff66'; c.lineWidth = 2; c.beginPath(); for (x = 0; x <= W; x += 10) { yy = R(x) + 15; if (x) c.lineTo(x, yy); else c.moveTo(x, yy); } c.stroke();
      c.fillStyle = '#16294a'; for (x = 30; x < W; x += 90) c.fillRect(x, R(x) + 22, 8, 60);
      // un petit bras articulé qui suit l'avancement (en haut à gauche) : il se lève à chaque station réussie
      D.bras3(c, { x: 34, y: 150, a1: -50 - nb * 7, a2: -10 + nb * 6, l1: 30, l2: 24, pince: 0.2 + 0.25 * Math.sin(t * 2) * (nb > 0 ? 1 : 0) }, t);
      XS.forEach(function (sx, i) {
        var ok = !!S.fait[i], act = S.i === i && S.mode === 'question', an = S.anim[i] != null ? S.t - S.anim[i] : -1, pop = an >= 0 && an < 0.8 ? Math.sin(an / 0.8 * Math.PI) : 0;
        c.save(); if (act) { c.shadowColor = '#ffd23d'; c.shadowBlur = 24 + Math.sin(t * 8) * 8; }
        rr(c, sx - 62, 70 - pop * 8, 124, 100, 14); c.fillStyle = ok ? '#0d3a2a' : '#0f1f36'; c.fill(); c.strokeStyle = ok ? '#3dff9a' : act ? '#ffd23d' : '#2b6ea6'; c.lineWidth = 3; c.stroke(); c.restore();
        var m = mecaStation(i), bx = sx - 56, by = 76 - pop * 8;
        c.save(); rr(c, bx, by, 112, 66, 8); c.clip();
        if (m) { var now = performance.now(), dt = (now - m._tn) / 1000; m._tn = now; if (ok && dt > 0 && dt < 0.2) m.maj(dt * (pop > 0 ? 2 : 1)); c.translate(bx, by); c.scale(0.4, 0.4); c.translate(-60, -92); m.dessiner(c); }
        else { c.translate(bx, by); c.scale(0.3, 0.3); D.pince3(c, { x: 20, y: 30, w: 360, h: 170, ouv: ok ? 0.5 + 0.5 * Math.sin(t * 3) : 0.1, pivot: 'axe', fixation: 'boulons', etincelles: false }, t); }
        c.restore();
        if (!ok) { c.save(); c.globalAlpha = 0.5; c.fillStyle = '#0a1220'; rr(c, bx, by, 112, 66, 8); c.fill(); c.restore(); }
        T(c, NOMS[i], sx, 156 - pop * 8, 11, ok ? '#3dff9a' : '#9fb3cf');
        if (act) T(c, '?', sx, 50, 30, '#ffd23d');
        if (ok) T(c, '✓', sx + 50, 84 - pop * 8, 22, '#3dff9a');
        if (pop > 0) { c.fillStyle = '#ffd23d'; for (var k = 0; k < 8; k++) { var a = k * 0.8 + an * 3, r = 40 + an * 70; c.fillRect(sx + Math.cos(a) * r, 118 + Math.sin(a) * r * .7, 4, 4); } }
      });
      var lx = 915, ly = 100, al = S.allume != null ? lisse((S.t - S.allume) / 1.2) : 0;
      c.strokeStyle = '#35e0ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(lx, 0); c.lineTo(lx, ly - 24); c.stroke();
      if (al > 0) { var gl = c.createRadialGradient(lx, ly, 6, lx, ly, 150 * al); gl.addColorStop(0, 'rgba(255,230,120,.9)'); gl.addColorStop(1, 'rgba(255,210,61,0)'); c.fillStyle = gl; c.beginPath(); c.arc(lx, ly, 150 * al, 0, TAU); c.fill(); }
      c.beginPath(); c.arc(lx, ly, 20, 0, TAU); c.fillStyle = al > 0 ? '#fff6b0' : '#243a57'; c.fill(); c.strokeStyle = '#ffd23d'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#16294a'; c.fillRect(lx - 12, ly - 28, 24, 10);
      if (al > 0.5) { for (k = 0; k < 24; k++) { var ca = k * 2.4 + t * 0.4, cr = (S.t - S.allume) * 90 + k * 4; c.fillStyle = ['#ff4d5e', '#ffd23d', '#3dff9a', '#35e0ff', '#ff8a3d'][k % 5]; c.fillRect(lx - 420 * ((k % 7) / 7) - 20 + Math.cos(ca) * cr * 0.4, ly + Math.sin(ca) * cr * 0.6, 5, 5); } }
      var sh = S.t - S.erreur < 0.5 ? Math.sin((S.t - S.erreur) * 60) * 5 : 0;
      c.save(); c.translate(S.x + sh, S.y); c.shadowColor = '#ff8a3d'; c.shadowBlur = 16; var gb = c.createRadialGradient(-5, -6, 2, 0, 0, 16); gb.addColorStop(0, '#fff'); gb.addColorStop(.4, '#ffb27d'); gb.addColorStop(1, '#e0581a');
      c.fillStyle = gb; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); c.restore();
      if (S.t - S.erreur < 0.5) { c.fillStyle = '#ff4d5e'; for (k = 0; k < 6; k++) c.fillRect(S.x + Math.cos(k + S.t * 30) * 24, S.y + Math.sin(k * 2) * 18 - 10, 4, 4); }
    }
  };
})();
