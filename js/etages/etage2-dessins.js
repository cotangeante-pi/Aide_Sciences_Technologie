/* etage2-dessins.js : dessins de l'étage 2 « La presse » (fond de l'atelier, palan au câble cédé, mètre, presse aux piliers écrasés,
   canette écrasée, poutre pliée, arbre tordu, cisaille aux lames écartées, frein graissé, bande du test de fin d'étage). Chargé AVANT etage2.js. C3. */
window.LM = window.LM || {};
(function () {
  var E = LM.enquete = LM.enquete || {};
  var D = E.dessins = E.dessins || {};
  var TAU = Math.PI * 2;
  var CYAN = '#35e0ff', ORANGE = '#ff8a3d', VERT = '#3dff9a', ROUGE = '#ff4d5e', JAUNE = '#ffd23d', LIGNE = '#2b6ea6', ROSE = '#ff7aa2', ALU = '#d6e6f5', ACIER = '#9fb3cf';
  function rr(c, x, y, w, h, r) { E.arrondi(c, x, y, w, h, r); }
  function T(c, s, x, y, px, col, al) {
    c.save(); c.font = 'bold ' + px + 'px system-ui,sans-serif'; c.fillStyle = col || '#e8f1ff';
    c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); c.restore();
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lisse(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }
  function ton(hex, k) { // k > 0 : vers le blanc, k < 0 : vers le noir
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255, cible = k > 0 ? 255 : 0, a = Math.abs(k);
    return 'rgb(' + Math.round(r + (cible - r) * a) + ',' + Math.round(g + (cible - g) * a) + ',' + Math.round(b + (cible - b) * a) + ')';
  }
  function barreV(c, x, y, w, h, col) { // barre « cylindre » (ombrée en largeur)
    var g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, ton(col, -0.5)); g.addColorStop(0.3, ton(col, 0.25)); g.addColorStop(1, ton(col, -0.55));
    c.fillStyle = g; c.fillRect(x, y, w, h);
  }
  function cote(c, x1, y1, x2, y2, txt, col, dx, dy) { // trait de cote avec flèches aux deux bouts
    col = col || '#e8f1ff'; c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    var a = Math.atan2(y2 - y1, x2 - x1);
    [[x1, y1, a], [x2, y2, a + Math.PI]].forEach(function (p) { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + Math.cos(p[2] - 0.4) * 10, p[1] + Math.sin(p[2] - 0.4) * 10); c.lineTo(p[0] + Math.cos(p[2] + 0.4) * 10, p[1] + Math.sin(p[2] + 0.4) * 10); c.closePath(); c.fill(); });
    if (txt) T(c, txt, (x1 + x2) / 2 + (dx || 0), (y1 + y2) / 2 + (dy || 0), 14, col);
    c.restore();
  }

  /* ---------- le fond : l'atelier de la presse ---------- */
  E.fonds.presse2 = function (c, W, H, t, sc) {
    E.fonds.plan(c, W, H, t, sc);
    var sol = (sc && sc.sol) || 430;
    // grande presse en filigrane : deux montants, une traverse, un vérin qui monte et descend doucement
    c.save(); c.globalAlpha = 0.13; c.strokeStyle = CYAN; c.lineWidth = 3; c.fillStyle = '#0f2540';
    c.fillRect(40, 20, 34, sol - 20); c.strokeRect(40, 20, 34, sol - 20); c.fillRect(886, 20, 34, sol - 20); c.strokeRect(886, 20, 34, sol - 20);
    c.fillRect(40, 20, 880, 40); c.strokeRect(40, 20, 880, 40);
    var d = 30 + Math.sin(t * 0.8) * 22;
    c.fillRect(430, 60, 100, 40 + d); c.strokeRect(430, 60, 100, 40 + d); c.fillRect(380, 100 + d, 200, 26); c.strokeRect(380, 100 + d, 200, 26);
    c.restore();
    var gs = c.createLinearGradient(0, sol, 0, H); gs.addColorStop(0, '#13243e'); gs.addColorStop(1, '#070d18');
    c.fillStyle = gs; c.fillRect(0, sol, W, H - sol);
    c.strokeStyle = CYAN; c.lineWidth = 3; c.beginPath(); c.moveTo(0, sol); c.lineTo(W, sol); c.stroke();
    c.save(); c.beginPath(); c.rect(0, sol + 4, W, 14); c.clip(); c.fillStyle = '#ffb02e';
    for (var x = -40; x < W + 40; x += 50) { c.beginPath(); c.moveTo(x, sol + 18); c.lineTo(x + 25, sol + 4); c.lineTo(x + 50, sol + 4); c.lineTo(x + 25, sol + 18); c.fill(); }
    c.restore();
    c.fillStyle = 'rgba(159,179,207,.12)'; c.font = 'bold 50px system-ui'; c.textAlign = 'right'; c.textBaseline = 'alphabetic';
    c.fillText('LA PRESSE', W - 30, H - 30);
  };

  /* ---------- le palan : portique, poulie, câble (élastique) cédé, étiquette ---------- */
  D.palan2 = function (c, o, t) {
    var x = o.x, y = o.y, w = o.w, h = o.h, px = x + w * 0.72, py = y + 56, cx = px - 24;
    c.save();
    // montant et bras
    barreV(c, x, y + 20, 26, h - 20, '#2a4a76'); c.strokeStyle = CYAN; c.lineWidth = 2; c.strokeRect(x, y + 20, 26, h - 20);
    c.fillStyle = '#16294a'; rr(c, x, y, w, 34, 5); c.fill(); c.stroke();
    c.fillStyle = ORANGE; for (var k = 0; k < 6; k++) c.fillRect(x + 40 + k * ((w - 80) / 5), y + 8, 10, 18);
    c.fillStyle = '#16294a'; c.beginPath(); c.moveTo(x + 26, y + 34); c.lineTo(x + 26, y + 100); c.lineTo(x + 100, y + 34); c.closePath(); c.fill(); c.stroke();
    // chariot et poulie
    c.fillStyle = '#243a57'; rr(c, px - 34, y + 34, 68, 14, 4); c.fill(); c.stroke();
    c.beginPath(); c.arc(px, py, 24, 0, TAU); c.fillStyle = '#16294a'; c.fill(); c.strokeStyle = ORANGE; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.arc(px, py, 8, 0, TAU); c.fillStyle = ORANGE; c.fill();
    c.save(); c.translate(px, py); c.rotate(t * 0.4); c.strokeStyle = ORANGE; c.lineWidth = 2; for (k = 0; k < 4; k++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(8, 0); c.lineTo(22, 0); c.stroke(); } c.restore();
    // câble : du bras à la poulie, puis vers le bas jusqu'au bout effiloché
    var fin = o.fin || 150, yEnd = py + fin, sw = Math.sin(t * 1.5) * 3 * (fin / 100), col = o.couleur || ROSE;
    c.lineCap = 'round';
    c.strokeStyle = '#0a1426'; c.lineWidth = 11; c.beginPath(); c.moveTo(px + 24, y + 48); c.lineTo(px + 24, py); c.stroke();
    c.strokeStyle = col; c.lineWidth = 7; c.beginPath(); c.moveTo(px + 24, y + 48); c.lineTo(px + 24, py); c.stroke();
    c.beginPath(); c.moveTo(cx, py); c.quadraticCurveTo(cx + sw, (py + yEnd) / 2, cx + sw * 1.6, yEnd);
    c.strokeStyle = '#0a1426'; c.lineWidth = 11; c.stroke(); c.strokeStyle = col; c.lineWidth = 7; c.stroke();
    c.strokeStyle = 'rgba(80,10,40,.55)'; c.lineWidth = 7; c.setLineDash([3, 10]); c.stroke(); c.setLineDash([]);
    // bout effiloché
    c.strokeStyle = col; c.lineWidth = 2;
    for (k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(cx + sw * 1.6 + k * 1.2, yEnd); c.lineTo(cx + sw * 1.6 + k * 4.5 + Math.sin(t * 5 + k) * 1.5, yEnd + 12 + Math.abs(k) * 1.5); c.stroke(); }
    c.lineCap = 'butt';
    // étiquette accrochée au câble
    if (o.etiquette) {
      var ty = py + Math.max(fin * 0.45, 92), tx = cx + sw * 0.9 + 12;
      c.fillStyle = '#f2e6a8'; c.fillRect(tx, ty, 92, 36); c.strokeStyle = '#6b5a33'; c.lineWidth = 2; c.strokeRect(tx, ty, 92, 36);
      c.strokeStyle = '#6b5a33'; c.beginPath(); c.moveTo(cx + sw * 0.9 + 2, ty + 4); c.lineTo(tx, ty + 8); c.stroke();
      String(o.etiquette).split('\n').forEach(function (l, i, a) { T(c, l, tx + 46, ty + 18 + (i - (a.length - 1) / 2) * 13, 11, '#3b2c0a'); });
    }
    // reste du câble par terre
    if (o.reste) {
      c.strokeStyle = '#0a1426'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(o.reste.x, o.reste.y);
      for (k = 1; k <= 12; k++) c.lineTo(o.reste.x - k * 9, o.reste.y + Math.sin(k * 1.1) * 6); c.stroke();
      c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(o.reste.x, o.reste.y);
      for (k = 1; k <= 12; k++) c.lineTo(o.reste.x - k * 9, o.reste.y + Math.sin(k * 1.1) * 6); c.stroke(); c.lineCap = 'butt';
    }
    c.restore();
  };

  /* ---------- un mètre-ruban vertical avec deux repères (avant / après) ---------- */
  D.metre2 = function (c, o, t) {
    var x = o.x, y = o.y, h = o.h, w = 34;
    c.save();
    c.fillStyle = JAUNE; c.fillRect(x, y, w, h); c.strokeStyle = '#6b5a33'; c.lineWidth = 2; c.strokeRect(x, y, w, h);
    c.strokeStyle = '#3b2c0a'; c.lineWidth = 1.5;
    for (var k = 0; k <= h; k += 10) { c.beginPath(); c.moveTo(x + w, y + k); c.lineTo(x + w - (k % 50 === 0 ? 18 : 9), y + k); c.stroke(); }
    var a = y + (o.yA || 60), b = y + (o.yB || 200);
    [[a, o.txtA || 'AVANT', VERT], [b, o.txtB || 'APRÈS', ROUGE]].forEach(function (p) {
      c.strokeStyle = p[2]; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(x - (o.gauche || 70), p[0]); c.lineTo(x + w + 6, p[0]); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#0a1426'; rr(c, x + w + 10, p[0] - 13, 112, 26, 6); c.fill(); c.strokeStyle = p[2]; c.stroke(); T(c, p[1], x + w + 66, p[0], 14, p[2]);
    });
    cote(c, x - 24, a, x - 24, b, o.txtD || '', '#e8f1ff', -2, 0);
    c.restore();
  };

  /* ---------- la presse : plateau, vérin, piliers (écrasés, bombés, fissurés) ---------- */
  D.presse2 = function (c, o, t) {
    var x = o.x, y = o.y, w = o.w, h = o.h, haut = y + h, n = o.n || 3, desc = o.desc || 0, col = o.couleur || '#6ee7c8', pw = 38;
    var pulse = o.arret ? 0 : Math.sin(t * 2.2) * 1.5;
    var yp = y + 70 + desc + pulse, base = haut - 26;
    c.save();
    // cadre extérieur
    barreV(c, x, y, 18, h, '#2a4a76'); barreV(c, x + w - 18, y, 18, h, '#2a4a76');
    c.strokeStyle = CYAN; c.lineWidth = 2; c.strokeRect(x, y, 18, h); c.strokeRect(x + w - 18, y, 18, h);
    c.fillStyle = '#16294a'; rr(c, x, y, w, 44, 6); c.fill(); c.stroke();
    c.fillStyle = ORANGE; for (var k = 0; k < 8; k++) c.fillRect(x + 36 + k * ((w - 90) / 7), y + 12, 12, 20);
    // vérin
    barreV(c, x + w / 2 - 22, y + 44, 44, yp - y - 44, ACIER); c.strokeStyle = '#0a1426'; c.lineWidth = 2; c.strokeRect(x + w / 2 - 22, y + 44, 44, yp - y - 44);
    // base
    c.fillStyle = '#16294a'; rr(c, x, base, w, 26, 4); c.fill(); c.strokeStyle = CYAN; c.stroke();
    // piliers
    var hp = base - (yp + 34);
    for (k = 0; k < n; k++) {
      var cx = x + 70 + k * ((w - 140) / (n - 1)), b = (o.bombe || 0) * (k === 1 ? 1 : 0.8) * 16;
      var g = c.createLinearGradient(cx - pw / 2 - b, 0, cx + pw / 2 + b, 0); g.addColorStop(0, ton(col, -0.5)); g.addColorStop(0.35, ton(col, 0.2)); g.addColorStop(1, ton(col, -0.55));
      c.beginPath(); c.moveTo(cx - pw / 2, yp + 34); c.quadraticCurveTo(cx - pw / 2 - b * 2, yp + 34 + hp / 2, cx - pw / 2, base);
      c.lineTo(cx + pw / 2, base); c.quadraticCurveTo(cx + pw / 2 + b * 2, yp + 34 + hp / 2, cx + pw / 2, yp + 34); c.closePath();
      c.fillStyle = g; c.fill(); c.strokeStyle = '#0a1426'; c.lineWidth = 2; c.stroke();
      if (o.bombe) { // plis de l'écrasement
        c.strokeStyle = 'rgba(10,20,38,.6)'; c.lineWidth = 2;
        for (var j = 1; j <= 3; j++) { var yy = yp + 34 + hp * j / 4; c.beginPath(); c.moveTo(cx - pw / 2 - b * 1.3 + 3, yy); c.quadraticCurveTo(cx, yy + 4, cx + pw / 2 + b * 1.3 - 3, yy); c.stroke(); }
      }
      if (o.fissure && k === 1) {
        c.strokeStyle = '#0a1426'; c.lineWidth = 3; c.beginPath(); var fx = cx - 6, fy = yp + 34 + hp * 0.25; c.moveTo(fx, fy);
        [[8, 14], [-6, 16], [7, 14], [-5, 16]].forEach(function (d) { fx += d[0]; fy += d[1]; c.lineTo(fx, fy); }); c.stroke();
      }
    }
    // plateau
    barreV(c, x + 20, yp, w - 40, 34, '#ffb02e'); c.strokeStyle = '#6b4a0a'; c.lineWidth = 2; c.strokeRect(x + 20, yp, w - 40, 34);
    c.save(); c.beginPath(); c.rect(x + 20, yp, w - 40, 34); c.clip(); c.fillStyle = 'rgba(0,0,0,.35)';
    for (k = 0; k < 40; k++) { c.beginPath(); c.moveTo(x + 20 + k * 30, yp + 34); c.lineTo(x + 20 + k * 30 + 15, yp); c.lineTo(x + 20 + k * 30 + 30, yp); c.lineTo(x + 20 + k * 30 + 15, yp + 34); c.fill(); }
    c.restore();
    // éclats au pied du pilier
    if (o.bombe) { c.fillStyle = col; [[-26, 4], [-14, 8], [30, 6], [44, 3], [58, 9]].forEach(function (p) { c.fillRect(x + w / 2 + p[0], base - p[1], 5, 4); }); }
    if (o.etiquette) { c.fillStyle = '#f2e6a8'; c.fillRect(x + w / 2 - 100, base + 5, 200, 16); T(c, o.etiquette, x + w / 2, base + 13, 11, '#3b2c0a'); }
    c.restore();
  };

  /* ---------- une canette écrasée ---------- */
  D.canette2 = function (c, o, t) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    c.save(); c.fillStyle = ALU; c.strokeStyle = '#0a1426'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x + 4, y + h * 0.7); c.lineTo(x + w * 0.12, y + h * 0.35); c.lineTo(x + w * 0.38, y + h * 0.55); c.lineTo(x + w * 0.6, y + h * 0.2);
    c.lineTo(x + w * 0.85, y + h * 0.5); c.lineTo(x + w - 3, y + h * 0.3); c.lineTo(x + w - 5, y + h - 4); c.lineTo(x + w * 0.5, y + h); c.lineTo(x + 3, y + h - 3); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(10,20,38,.45)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + w * 0.2, y + h * 0.5); c.lineTo(x + w * 0.45, y + h * 0.85); c.moveTo(x + w * 0.62, y + h * 0.3); c.lineTo(x + w * 0.7, y + h * 0.8); c.stroke();
    c.fillStyle = ROUGE; c.fillRect(x + w * 0.3, y + h * 0.6, w * 0.25, h * 0.14);
    c.fillStyle = '#9aa9bd'; c.beginPath(); c.ellipse(x + w * 0.82, y + h * 0.42, 7, 4, 0.4, 0, TAU); c.fill(); c.stroke();
    c.restore();
  };

  /* ---------- une poutre pliée (reste courbée) ---------- */
  D.poutre2 = function (c, o, t) {
    var x = o.x, y = o.y, w = o.w, h = o.h, f = o.fleche == null ? 40 : o.fleche, yb = y + h - 50, xa = x + 36, xb = x + w - 36;
    c.save();
    // appuis
    [xa, xb].forEach(function (ax) {
      c.fillStyle = '#16294a'; c.strokeStyle = CYAN; c.lineWidth = 2; c.beginPath(); c.moveTo(ax, yb + 12); c.lineTo(ax - 28, y + h); c.lineTo(ax + 28, y + h); c.closePath(); c.fill(); c.stroke();
    });
    // niveau d'origine
    c.strokeStyle = CYAN + '99'; c.lineWidth = 2; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(xa - 20, yb); c.lineTo(xb + 20, yb); c.stroke(); c.setLineDash([]);
    // poutre
    c.lineCap = 'round'; c.beginPath(); c.moveTo(xa - 14, yb); c.quadraticCurveTo(x + w / 2, yb + 2 * f, xb + 14, yb);
    c.strokeStyle = '#0a1426'; c.lineWidth = 24; c.stroke(); c.strokeStyle = o.couleur || ALU; c.lineWidth = 18; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(xa - 14, yb - 5); c.quadraticCurveTo(x + w / 2, yb + 2 * f - 5, xb + 14, yb - 5); c.stroke(); c.lineCap = 'butt';
    // cote de la flèche
    cote(c, x + w / 2 + 70, yb, x + w / 2 + 70, yb + f, o.txtFleche || '', JAUNE, 0, -f / 2 - 14);
    if (o.etiquette) { c.fillStyle = '#f2e6a8'; c.fillRect(x + w / 2 - 90, yb - 90, 180, 22); c.strokeStyle = '#6b5a33'; c.strokeRect(x + w / 2 - 90, yb - 90, 180, 22); T(c, o.etiquette, x + w / 2, yb - 79, 12, '#3b2c0a'); }
    c.restore();
  };

  /* ---------- un arbre tordu : la raie peinte s'est vrillée ---------- */
  D.arbre2 = function (c, o, t) {
    var x = o.x, y = o.y, w = o.w, h = o.h, cy = y + h / 2, r = h / 2, tors = o.tors == null ? 2.4 : o.tors;
    c.save();
    // mur de fixation
    c.fillStyle = '#16294a'; c.strokeStyle = CYAN; c.lineWidth = 2; c.fillRect(x - 24, cy - 62, 24, 124); c.strokeRect(x - 24, cy - 62, 24, 124);
    c.strokeStyle = LIGNE; for (var k = 0; k < 6; k++) { c.beginPath(); c.moveTo(x - 24, cy - 56 + k * 22); c.lineTo(x - 6, cy - 38 + k * 22 - 22); c.stroke(); }
    // corps du cylindre
    var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, ton(ACIER, -0.5)); g.addColorStop(0.3, ton(ACIER, 0.35)); g.addColorStop(1, ton(ACIER, -0.55));
    c.fillStyle = g; c.fillRect(x, y, w, h); c.strokeStyle = '#0a1426'; c.lineWidth = 2; c.strokeRect(x, y, w, h);
    // raies peintes (4 génératrices) qui s'enroulent
    var cols = [ROUGE, ROUGE, ROUGE, ROUGE];
    for (var s = 0; s < 4; s++) {
      c.strokeStyle = cols[s]; c.lineWidth = s === 0 ? 5 : 2.5; c.lineCap = 'round'; var on = false;
      for (var i = 0; i <= 60; i++) {
        var u = i / 60, a = s * Math.PI / 2 + u * tors, px = x + u * w, py = cy + r * 0.92 * Math.sin(a);
        if (Math.cos(a) > 0.05) { if (!on) { c.beginPath(); c.moveTo(px, py); on = true; } else c.lineTo(px, py); } else if (on) { c.stroke(); on = false; }
      }
      if (on) c.stroke();
    }
    c.lineCap = 'butt';
    // bout et levier
    c.fillStyle = '#243a57'; c.fillRect(x + w, cy - r - 6, 14, h + 12); c.strokeStyle = CYAN; c.strokeRect(x + w, cy - r - 6, 14, h + 12);
    var lx = x + w + 7, ly = cy - 66;
    c.strokeStyle = '#0a1426'; c.lineWidth = 12; c.beginPath(); c.moveTo(lx, cy); c.lineTo(lx, ly); c.stroke(); c.strokeStyle = ORANGE; c.lineWidth = 7; c.beginPath(); c.moveTo(lx, cy); c.lineTo(lx, ly); c.stroke();
    c.fillStyle = ORANGE; c.beginPath(); c.arc(lx, ly, 10, 0, TAU); c.fill(); c.strokeStyle = '#0a1426'; c.lineWidth = 2; c.stroke();
    if (o.etiquette) { c.fillStyle = '#f2e6a8'; c.fillRect(x + w / 2 - 80, y - 44, 160, 22); c.strokeStyle = '#6b5a33'; c.strokeRect(x + w / 2 - 80, y - 44, 160, 22); T(c, o.etiquette, x + w / 2, y - 33, 12, '#3b2c0a'); }
    c.restore();
  };

  /* ---------- la cisaille : lames trop écartées, la tôle plie au lieu de se couper ---------- */
  D.cisaille2 = function (c, o, t) {
    var x = o.x, y = o.y, w = o.w, h = o.h, ecart = o.ecart == null ? 26 : o.ecart, yt = y + h - 70, lbx = x + w * 0.42, mv = o.arret ? 0 : Math.sin(t * 1.4) * 3;
    c.save();
    // colonne et bras
    barreV(c, x + w - 54, y, 54, h, '#2a4a76'); c.strokeStyle = CYAN; c.lineWidth = 2; c.strokeRect(x + w - 54, y, 54, h);
    c.fillStyle = '#16294a'; rr(c, lbx - 30, y, x + w - lbx + 30, 60, 6); c.fill(); c.stroke();
    // table
    c.fillStyle = '#16294a'; c.fillRect(x, yt, w, 70); c.strokeStyle = CYAN; c.strokeRect(x, yt, w, 70);
    c.fillStyle = ORANGE; c.fillRect(x + 8, yt + 20, w - 16, 6);
    // tôle d'aluminium : plate sur la table puis pliée vers le bas
    c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + 22, yt - 8); c.lineTo(lbx, yt - 8); c.lineTo(lbx + 54, yt + 34); c.strokeStyle = '#0a1426'; c.lineWidth = 14; c.stroke();
    c.strokeStyle = ALU; c.lineWidth = 9; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 22, yt - 11); c.lineTo(lbx, yt - 11); c.stroke(); c.lineJoin = 'miter';
    // lame fixe (bord de la table)
    c.fillStyle = ACIER; c.beginPath(); c.moveTo(lbx - 40, yt - 4); c.lineTo(lbx, yt - 4); c.lineTo(lbx, yt + 20); c.lineTo(lbx - 40, yt + 20); c.closePath(); c.fill(); c.strokeStyle = '#0a1426'; c.lineWidth = 2; c.stroke();
    // lame mobile : décalée de « ecart »
    var bx = lbx + ecart, by = y + 60 + mv;
    barreV(c, bx + 27, by, 18, yt - 74 - by, '#6c7a90'); c.strokeStyle = '#0a1426'; c.lineWidth = 2; c.strokeRect(bx + 27, by, 18, yt - 74 - by);
    barreV(c, bx, yt - 74, 72, 62, ACIER); c.strokeRect(bx, yt - 74, 72, 62);
    c.fillStyle = ROUGE; c.beginPath(); c.moveTo(bx, yt - 12); c.lineTo(bx + 12, yt - 12); c.lineTo(bx, yt - 1); c.closePath(); c.fill();
    // cote de l'écart (entre le bord de la lame fixe et celui de la lame mobile)
    c.strokeStyle = ROUGE + 'cc'; c.lineWidth = 1.5; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(lbx, yt - 60); c.lineTo(lbx, yt - 8); c.stroke(); c.setLineDash([]);
    cote(c, lbx, yt - 40, bx, yt - 40, '', ROUGE);
    c.fillStyle = '#0a1426'; rr(c, lbx - 130, yt - 52, 112, 24, 6); c.fill(); c.strokeStyle = ROUGE; c.lineWidth = 1.5; c.stroke(); T(c, o.txtEcart || 'ÉCART', lbx - 74, yt - 40, 13, ROUGE);
    if (o.etiquette) { c.fillStyle = '#f2e6a8'; c.fillRect(x + 14, y + 12, 150, 22); c.strokeStyle = '#6b5a33'; c.strokeRect(x + 14, y + 12, 150, 22); T(c, o.etiquette, x + 89, y + 23, 12, '#3b2c0a'); }
    c.restore();
  };

  /* ---------- le frein : disque tournant, étrier, plaquettes graissées ---------- */
  D.frein2 = function (c, o, t) {
    var x = o.x, y = o.y, w = o.w, h = o.h, cx = x + w * 0.4, cy = y + h * 0.5, R = Math.min(w * 0.38, h / 2 - 8), vit = o.vit == null ? 2.2 : o.vit;
    c.save();
    // disque
    var g = c.createRadialGradient(cx, cy, 10, cx, cy, R); g.addColorStop(0, '#5b6c86'); g.addColorStop(0.7, '#8396b0'); g.addColorStop(1, '#4a5a72');
    c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fillStyle = g; c.fill(); c.strokeStyle = '#0a1426'; c.lineWidth = 3; c.stroke();
    c.save(); c.translate(cx, cy); c.rotate(t * vit); c.fillStyle = '#0a1426';
    for (var k = 0; k < 10; k++) { c.rotate(TAU / 10); c.beginPath(); c.arc(R * 0.62, 0, R * 0.075, 0, TAU); c.fill(); }
    c.restore();
    c.beginPath(); c.arc(cx, cy, R * 0.3, 0, TAU); c.fillStyle = '#243a57'; c.fill(); c.strokeStyle = CYAN; c.lineWidth = 2; c.stroke();
    c.save(); c.translate(cx, cy); c.rotate(t * vit); for (k = 0; k < 5; k++) { c.rotate(TAU / 5); c.beginPath(); c.arc(R * 0.17, 0, 4, 0, TAU); c.fillStyle = ACIER; c.fill(); } c.restore();
    // étrier + plaquette (à droite du disque)
    var a0 = -0.42, a1 = 0.42;
    c.beginPath(); c.arc(cx, cy, R + 22, a0, a1); c.arc(cx, cy, R - 24, a1, a0, true); c.closePath(); c.fillStyle = '#7a2330'; c.fill(); c.strokeStyle = ROUGE; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.arc(cx, cy, R + 4, a0 + 0.06, a1 - 0.06); c.arc(cx, cy, R - 14, a1 - 0.06, a0 + 0.06, true); c.closePath(); c.fillStyle = '#2a2a2e'; c.fill(); c.strokeStyle = '#555'; c.lineWidth = 2; c.stroke();
    // graisse : taches jaunes luisantes sur la plaquette et le disque
    if (o.graisse) {
      c.fillStyle = 'rgba(232,206,70,.85)';
      [[R + 0, -0.28, 12, 6], [R - 8, 0.05, 15, 8], [R + 2, 0.3, 10, 5], [R - 22, -0.12, 11, 5], [R - 34, 0.18, 9, 4]].forEach(function (p) { c.beginPath(); c.ellipse(cx + Math.cos(p[1]) * p[0], cy + Math.sin(p[1]) * p[0], p[2], p[3], p[1], 0, TAU); c.fill(); });
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(cx + Math.cos(0.05) * (R - 12), cy + Math.sin(0.05) * (R - 12) - 2, 5, 2, 0, 0, TAU); c.fill();
      var gx = cx + R + 6, gy = cy + 30, dg = (t * 18) % 40; c.fillStyle = 'rgba(232,206,70,.9)';
      c.beginPath(); c.moveTo(gx, gy + dg - 8); c.quadraticCurveTo(gx + 6, gy + dg + 4, gx, gy + dg + 6); c.quadraticCurveTo(gx - 6, gy + dg + 4, gx, gy + dg - 8); c.fill();
    }
    // chariot qui continue de rouler
    if (o.chariot) {
      var kx = x + w - 120 + (o.arret ? 0 : ((t * 22) % 18)), ky = y + h - 46;
      c.fillStyle = '#16294a'; rr(c, kx, ky, 110, 32, 6); c.fill(); c.strokeStyle = CYAN; c.lineWidth = 2; c.stroke();
      [kx + 22, kx + 88].forEach(function (wx) { c.beginPath(); c.arc(wx, ky + 36, 12, 0, TAU); c.fillStyle = '#243a57'; c.fill(); c.strokeStyle = ORANGE; c.stroke(); });
      T(c, 'CHARIOT', kx + 55, ky + 16, 12, '#9fb3cf');
      c.strokeStyle = JAUNE; c.lineWidth = 3; for (var q = 0; q < 3; q++) { c.beginPath(); c.moveTo(kx - 10 - q * 14, ky + 8 + q * 7); c.lineTo(kx - 34 - q * 14, ky + 8 + q * 7); c.stroke(); }
    }
    if (o.etiquette) { c.fillStyle = '#f2e6a8'; c.fillRect(x + 4, y + 4, 140, 22); c.strokeStyle = '#6b5a33'; c.strokeRect(x + 4, y + 4, 140, 22); T(c, o.etiquette, x + 74, y + 15, 12, '#3b2c0a'); }
    c.restore();
  };

  /* ---------- test de fin d'étage : la presse refait un cycle complet (6 stations) ---------- */
  var XS = [100, 240, 380, 520, 660, 800];
  // icônes des stations : (c, i, tt, ok, pop) dans un repère centré sur (0, 0), zone d'environ 100 x 66
  var ICONES = [
    function (c, tt, ok) { // câble : poulie, câble qui s'étire, masse
      var d = ok ? Math.sin(tt * 3) * 3 : 0; c.strokeStyle = ok ? ROSE : '#6c7a90'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(0, -30); c.lineTo(0, 10 + d); c.stroke(); c.beginPath(); c.arc(0, -30, 9, 0, TAU); c.fillStyle = '#243a57'; c.fill(); c.strokeStyle = ORANGE; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#2a4a76'; c.strokeStyle = ORANGE; rr(c, -15, 10 + d, 30, 24, 3); c.fill(); c.stroke();
      if (ok) E.fleche(c, 26, -6, 26, -28, ORANGE, 3);
    },
    function (c, tt, ok) { // piliers : plateau qui descend
      var d = ok ? 6 + Math.sin(tt * 3) * 4 : 0;
      c.fillStyle = '#6ee7c8'; [-26, 0, 26].forEach(function (px) { c.fillRect(px - 5, -4 + d, 10, 36 - d); });
      c.fillStyle = '#ffb02e'; c.fillRect(-40, -14 + d, 80, 10); if (ok) E.fleche(c, 0, -34 + d, 0, -16 + d, CYAN, 3);
    },
    function (c, tt, ok) { // poutre qui plie
      var f = ok ? 6 + Math.sin(tt * 3) * 4 : 0; c.fillStyle = '#16294a'; c.beginPath(); c.moveTo(-34, 6); c.lineTo(-44, 34); c.lineTo(-24, 34); c.closePath(); c.fill(); c.beginPath(); c.moveTo(34, 6); c.lineTo(24, 34); c.lineTo(44, 34); c.closePath(); c.fill();
      c.strokeStyle = ok ? ALU : '#6c7a90'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-36, 0); c.quadraticCurveTo(0, 2 * f, 36, 0); c.stroke(); c.lineCap = 'butt';
      if (ok) E.fleche(c, 0, -28, 0, f - 10, JAUNE, 3);
    },
    function (c, tt, ok) { // arbre qui tourne
      c.fillStyle = '#243a57'; c.fillRect(-40, -12, 80, 24); c.strokeStyle = ok ? ACIER : '#6c7a90'; c.lineWidth = 1; c.strokeRect(-40, -12, 80, 24);
      c.strokeStyle = ROUGE; c.lineWidth = 3; var ph = ok ? tt * 2 : 0; c.beginPath();
      for (var i = 0; i <= 20; i++) { var u = i / 20, y = 9 * Math.sin(ph + u * 2.4); if (i) c.lineTo(-40 + u * 80, y); else c.moveTo(-40, y); } c.stroke();
      if (ok) { E.fleche(c, 46, -26, 46, -4, '#c58bff', 3); E.fleche(c, -46, 26, -46, 4, '#c58bff', 3); }
    },
    function (c, tt, ok) { // cisaille
      var d = ok ? Math.abs(Math.sin(tt * 2.5)) * 14 : 0; c.fillStyle = ALU; c.fillRect(-40, 8, 40, 7); c.fillStyle = '#243a57'; c.fillRect(-40, 15, 44, 18);
      c.fillStyle = ok ? ACIER : '#6c7a90'; c.fillRect(2, -26 + d, 24, 38); c.strokeStyle = '#ff7fbf'; c.lineWidth = 2; c.strokeRect(2, -26 + d, 24, 38);
      if (ok) { E.fleche(c, 14, -34 + d, 14, -26 + d, '#ff7fbf', 3); }
    },
    function (c, tt, ok) { // frein : disque et plaquette
      c.beginPath(); c.arc(-4, 0, 28, 0, TAU); c.fillStyle = ok ? '#8396b0' : '#59687d'; c.fill(); c.strokeStyle = '#0a1426'; c.lineWidth = 2; c.stroke();
      c.save(); c.translate(-4, 0); c.rotate(ok ? tt * Math.max(0.4, 4 - tt * 2) : tt); c.fillStyle = '#0a1426'; for (var k = 0; k < 6; k++) { c.rotate(TAU / 6); c.beginPath(); c.arc(17, 0, 3.5, 0, TAU); c.fill(); } c.restore();
      c.fillStyle = '#7a2330'; c.fillRect(26, -14, 12, 28); c.fillStyle = '#2a2a2e'; c.fillRect(24, -10, 5, 20);
    }
  ];
  E.etage2Final = {
    depart: { x: 40 }, fin: { x: 915 }, arret: 50,
    rail: function (x) { return 214 + Math.sin(x / 80) * 2.5; },
    dessiner: function (c, t, S) {
      var W = 960, Hh = 300;
      var g = c.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#0b1830'); g.addColorStop(1, '#0a1220'); c.fillStyle = g; c.fillRect(0, 0, W, Hh);
      c.strokeStyle = 'rgba(53,224,255,.07)'; c.lineWidth = 1; c.beginPath(); for (var x = 0; x <= W; x += 40) { c.moveTo(x, 0); c.lineTo(x, Hh); } for (var y = 0; y <= Hh; y += 40) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
      var fait = S.fait.filter(Boolean).length, vit = fait / 6;
      // la grande presse en filigrane : le vérin s'active à mesure que les stations repartent
      c.save(); c.globalAlpha = 0.12; c.fillStyle = '#0f2540'; c.strokeStyle = CYAN; c.lineWidth = 2;
      var dd = 14 + Math.sin(t * 2) * 12 * vit; c.fillRect(440, 0, 80, 20 + dd); c.strokeRect(440, 0, 80, 20 + dd); c.fillRect(400, 20 + dd, 160, 16); c.strokeRect(400, 20 + dd, 160, 16); c.restore();
      var R = E.etage2Final.rail;
      c.strokeStyle = '#2b6ea6'; c.lineWidth = 6; c.beginPath(); for (x = 0; x <= W; x += 10) { var yy = R(x) + 18; if (x) c.lineTo(x, yy); else c.moveTo(x, yy); } c.stroke();
      c.strokeStyle = '#35e0ff66'; c.lineWidth = 2; c.beginPath(); for (x = 0; x <= W; x += 10) { yy = R(x) + 15; if (x) c.lineTo(x, yy); else c.moveTo(x, yy); } c.stroke();
      c.fillStyle = '#16294a'; for (x = 30; x < W; x += 90) c.fillRect(x, R(x) + 22, 8, 60);
      var NOMS = ['Câble du palan', 'Piliers', 'Poutre', 'Arbre', 'Cisaille', 'Frein'];
      XS.forEach(function (sx, i) {
        var ok = !!S.fait[i], act = S.i === i && S.mode === 'question', an = S.anim[i] != null ? S.t - S.anim[i] : -1, pop = an >= 0 && an < 0.8 ? Math.sin(an / 0.8 * Math.PI) : 0;
        c.save(); if (act) { c.shadowColor = '#ffd23d'; c.shadowBlur = 24 + Math.sin(t * 8) * 8; }
        rr(c, sx - 62, 52 - pop * 8, 124, 118, 14); c.fillStyle = ok ? '#0d3a2a' : '#0f1f36'; c.fill(); c.strokeStyle = ok ? '#3dff9a' : act ? '#ffd23d' : '#2b6ea6'; c.lineWidth = 3; c.stroke(); c.restore();
        c.save(); c.translate(sx, 102 - pop * 8); if (!ok) c.globalAlpha = 0.75; ICONES[i](c, t, ok); c.restore();
        T(c, NOMS[i], sx, 152 - pop * 8, 12, ok ? '#3dff9a' : '#9fb3cf');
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
      if (al > 0.5) { for (k = 0; k < 24; k++) { var ca = k * 2.4 + t * 0.4, cr = (S.t - S.allume) * 90 + k * 4; c.fillStyle = ['#ff4d5e', '#ffd23d', '#3dff9a', '#35e0ff', '#ff8a3d'][k % 5]; c.fillRect(lx - 420 * ((k % 7) / 7) - 20 + Math.cos(ca) * cr * 0.5, 150 + Math.sin(ca) * cr * 0.3 - ((S.t - S.allume) * 30) % 90, 5, 5); } }
      // bille
      var sh = S.t - S.erreur < 0.5 ? Math.sin((S.t - S.erreur) * 60) * 5 : 0;
      c.save(); c.translate(S.x + sh, S.y); c.shadowColor = '#ff8a3d'; c.shadowBlur = 16; var gb = c.createRadialGradient(-5, -6, 2, 0, 0, 16); gb.addColorStop(0, '#fff'); gb.addColorStop(.4, '#ffb27d'); gb.addColorStop(1, '#e0581a');
      c.fillStyle = gb; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); c.restore();
      if (S.t - S.erreur < 0.5) { c.fillStyle = '#ff4d5e'; for (k = 0; k < 6; k++) c.fillRect(S.x + Math.cos(k + S.t * 30) * 24, S.y + Math.sin(k * 2) * 18 - 10, 4, 4); }
    }
  };
  E.etage2Final.xs = XS;
})();
