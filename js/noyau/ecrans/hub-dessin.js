/* hub-dessin.js : les dessins de La Machine (6 étages, toit, sol) en canvas, style plan technique (C1).
   Chaque étage se dessine dans un repère local de 1400 x 220. S = { k (trait), f (remplissage), hi (reflet), t (temps), ph (phase, avance
   seulement quand l'étage tourne), lum (0 éteint .. 1 allumé), lw (épaisseur de trait), on }. */
window.LM = window.LM || {};
(function () {
  'use strict';
  var FW = 1400, FH = 220, B = 198;     // largeur, hauteur d'un étage, ligne de sol des machines
  var PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos;

  /* ---------- outils ---------- */
  function hex(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function mix(a, b, t) { var A = hex(a), Bc = hex(b); return 'rgb(' + Math.round(A[0] + (Bc[0] - A[0]) * t) + ',' + Math.round(A[1] + (Bc[1] - A[1]) * t) + ',' + Math.round(A[2] + (Bc[2] - A[2]) * t) + ')'; }
  function rgba(h, a) { var A = hex(h); return 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',' + a + ')'; }

  /* trait avec lueur quand c'est allumé : le chemin est déjà construit */
  function tr(c, S, k) {
    k = k || 1;
    if (S.lum > .08) { c.save(); c.globalAlpha = .24 * S.lum; c.lineWidth = S.lw * (k + 3.5); c.stroke(); c.restore(); }
    c.lineWidth = S.lw * k; c.stroke();
  }
  function remp(c, S, couleur) { c.fillStyle = couleur || S.f; c.fill(); }
  function rect(c, S, x, y, w, h, plein, k) { c.beginPath(); c.rect(x, y, w, h); if (plein !== false) remp(c, S, typeof plein === 'string' ? plein : null); tr(c, S, k); }
  function cercle(c, S, x, y, r, plein, k) { c.beginPath(); c.arc(x, y, r, 0, TAU); if (plein !== false) remp(c, S, typeof plein === 'string' ? plein : null); tr(c, S, k); }
  function ligne(c, S, x1, y1, x2, y2, k) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); tr(c, S, k); }
  function etiquette(c, S, txt, x, y, taille, couleur) {
    c.save(); c.fillStyle = couleur || S.k; c.font = 'bold ' + (taille || 14) + 'px "Segoe UI", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(txt, x, y); c.restore();
  }
  function engrenage(c, S, x, y, r, n, ang, plein) {
    var p = TAU / n, ri = r * .8, i, a;
    c.beginPath();
    for (i = 0; i < n; i++) {
      a = ang + i * p;
      c.lineTo(x + cos(a - p * .30) * ri, y + sin(a - p * .30) * ri); c.lineTo(x + cos(a - p * .17) * r, y + sin(a - p * .17) * r);
      c.lineTo(x + cos(a + p * .17) * r, y + sin(a + p * .17) * r); c.lineTo(x + cos(a + p * .30) * ri, y + sin(a + p * .30) * ri);
    }
    c.closePath(); if (plein !== false) remp(c, S); tr(c, S);
    cercle(c, S, x, y, r * .2, true);
    c.beginPath(); for (i = 0; i < 4; i++) { a = ang + i * PI / 2; c.moveTo(x + cos(a) * r * .2, y + sin(a) * r * .2); c.lineTo(x + cos(a) * ri * .85, y + sin(a) * ri * .85); } tr(c, S, .7);
  }
  function ressort(c, S, x1, y1, x2, y2, n, amp) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L, i;
    c.beginPath(); c.moveTo(x1, y1);
    for (i = 1; i < n * 2; i++) { var t = i / (n * 2), s = (i % 2 ? 1 : -1) * amp; c.lineTo(x1 + dx * t + nx * s, y1 + dy * t + ny * s); }
    c.lineTo(x2, y2); tr(c, S);
  }
  function caisse(c, S, x, y, w, h, incl) {
    c.save(); c.translate(x + w / 2, y + h); c.rotate(incl || 0);
    c.beginPath(); c.rect(-w / 2, -h, w, h); c.fillStyle = S.f; c.fill(); tr(c, S);
    c.beginPath(); c.moveTo(-w / 2, -h); c.lineTo(w / 2, 0); c.moveTo(w / 2, -h); c.lineTo(-w / 2, 0); c.globalAlpha = .45; tr(c, S, .7); c.globalAlpha = 1;
    c.restore();
  }
  function boulon(c, S, x, y, r) { cercle(c, S, x, y, r || 3, true, .8); }
  function pointille(c, d) { c.setLineDash(d || [6, 6]); }
  function fleche(c, S, x1, y1, x2, y2) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 9;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.moveTo(x2, y2); c.lineTo(x2 - cos(a - .45) * h, y2 - sin(a - .45) * h); c.moveTo(x2, y2); c.lineTo(x2 - cos(a + .45) * h, y2 - sin(a + .45) * h); tr(c, S, .9);
  }

  /* ---------- cadre commun d'un étage ---------- */
  function cadre(c, S, n, nom) {
    var g = c.createLinearGradient(0, 0, 0, FH);
    g.addColorStop(0, mix('#0a1526', '#0e2a47', S.lum * .8)); g.addColorStop(1, mix('#0b1424', '#10304f', S.lum * .8));
    c.fillStyle = g; c.fillRect(0, 0, FW, FH);
    // quadrillage de plan
    c.strokeStyle = rgba(S.on ? S.base : '#3b5578', .10 + .08 * S.lum); c.lineWidth = S.lw * .5;
    c.beginPath(); for (var x = 0; x <= FW; x += 40) { c.moveTo(x, 0); c.lineTo(x, FH); } for (var y = 0; y <= FH; y += 40) { c.moveTo(0, y); c.lineTo(FW, y); } c.stroke();
    // lueur d'un étage allumé
    if (S.lum > .02) { var r = c.createRadialGradient(FW / 2, FH * .6, 20, FW / 2, FH * .6, FW * .55); r.addColorStop(0, rgba(S.base, .16 * S.lum)); r.addColorStop(1, rgba(S.base, 0)); c.fillStyle = r; c.fillRect(0, 0, FW, FH); }
    // tuyaux au plafond
    c.strokeStyle = S.k; c.globalAlpha = .55;
    for (var k = 0; k < 2; k++) { c.beginPath(); c.moveTo(0, 10 + k * 9); c.lineTo(FW, 10 + k * 9); c.lineWidth = S.lw * .9; c.stroke(); }
    c.globalAlpha = 1;
    for (var b = 90; b < FW; b += 180) { c.beginPath(); c.rect(b - 5, 6, 10, 16); c.fillStyle = S.f; c.fill(); c.lineWidth = S.lw * .7; c.stroke(); }
    // dalle
    c.fillStyle = mix('#13233b', '#17375a', S.lum); c.fillRect(0, B + 2, FW, FH - B - 2);
    c.strokeStyle = S.k; c.lineWidth = S.lw * 1.2; c.beginPath(); c.moveTo(0, B + 2); c.lineTo(FW, B + 2); c.stroke();
    c.globalAlpha = .35; c.lineWidth = S.lw * .6; c.beginPath(); for (var h = -20; h < FW; h += 22) { c.moveTo(h + 20, B + 2); c.lineTo(h, FH); } c.stroke(); c.globalAlpha = 1;
  }

  function plaque(c, S, n, nom) {
    c.save(); c.translate(26, 34);
    c.font = 'bold 27px "Segoe UI", system-ui, sans-serif'; var txt = nom.toUpperCase(), w = c.measureText(txt).width + 78;
    c.beginPath(); c.rect(0, 0, w, 40); c.fillStyle = 'rgba(5,10,20,.8)'; c.fill(); c.strokeStyle = S.k; c.lineWidth = S.lw; c.stroke();
    c.fillStyle = S.k; c.fillRect(0, 0, 42, 40); c.fillStyle = '#07101e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 28px ui-monospace, Menlo, monospace'; c.fillText(String(n), 21, 21);
    c.fillStyle = S.on ? '#fff' : '#a8bbd6'; c.font = 'bold 25px "Segoe UI", system-ui, sans-serif'; c.textAlign = 'left'; c.fillText(txt, 54, 21);
    c.restore();
  }

  /* ============ ÉTAGE 1 : le quai de chargement ============ */
  function quai(c, S) {
    var t = S.t, ph = S.ph, i;
    // tapis roulant
    var x0 = 60, x1 = 600, yT = B - 26;
    c.beginPath(); c.moveTo(x0 + 14, yT); c.lineTo(x1 - 14, yT); c.arc(x1 - 14, yT + 13, 13, -PI / 2, PI / 2); c.lineTo(x0 + 14, yT + 26); c.arc(x0 + 14, yT + 13, 13, PI / 2, PI * 1.5); remp(c, S, S.f); tr(c, S);
    for (i = 0; i <= 12; i++) { var rx = x0 + 14 + i * (x1 - x0 - 28) / 12; cercle(c, S, rx, yT + 13, 7, true, .7); var a = ph * 4 + i; ligne(c, S, rx + cos(a) * 5, yT + 13 + sin(a) * 5, rx - cos(a) * 5, yT + 13 - sin(a) * 5, .6); }
    ligne(c, S, x0 + 40, B, x0 + 40, yT + 26); ligne(c, S, x1 - 40, B, x1 - 40, yT + 26); ligne(c, S, x0 + 180, B, x0 + 180, yT + 26); ligne(c, S, x1 - 180, B, x1 - 180, yT + 26);
    // caisses qui avancent (arrêtées et de travers quand c'est en panne)
    var cx = [0, 150, 300, 430], tailles = [[56, 44], [44, 36], [64, 52], [50, 40]];
    for (i = 0; i < 4; i++) {
      var px = S.on ? x0 + 10 + ((ph * 38 + cx[i]) % 520) : x0 + 40 + cx[i] * 1.12, w = tailles[i][0], h = tailles[i][1];
      if (px + w < x1) caisse(c, S, px, yT - h, w, h, S.on ? 0 : (i === 2 ? .12 : 0));
    }
    // trémie de départ
    c.beginPath(); c.moveTo(x0 - 32, yT - 70); c.lineTo(x0 + 28, yT - 70); c.lineTo(x0 + 18, yT - 6); c.lineTo(x0 - 22, yT - 6); c.closePath(); remp(c, S); tr(c, S);
    etiquette(c, S, 'ENTRÉE', x0 - 2, yT - 40, 11);
    // plan incliné + bloc qui glisse
    var px0 = 660, px1 = 880, py1 = B, py0 = B - 92;
    c.beginPath(); c.moveTo(px0, py1); c.lineTo(px1, py1); c.lineTo(px1, py0); c.closePath(); remp(c, S); tr(c, S);
    ligne(c, S, px0 + 30, py1, px0 + 30, py1); c.beginPath(); c.arc(px0, py1, 40, -Math.atan2(92, 220), 0); tr(c, S, .6); etiquette(c, S, 'α', px0 + 56, py1 - 7, 14);
    var th = Math.atan2(92, 220), u = S.on ? (ph * .3) % 1 : .6, ux = px1 - 30 - u * 170, uy = py0 + (px1 - 30 - ux) * (92 / 220) + (ux > px1 - 30 ? 0 : 0);
    uy = py1 - (ux - px0) * (92 / 220);
    c.save(); c.translate(ux, uy); c.rotate(-th); c.beginPath(); c.rect(-17, -28, 34, 28); c.fillStyle = S.f; c.fill(); tr(c, S); c.restore();
    fleche(c, S, ux, uy - 40, ux - 34 * cos(th), uy - 40 + 34 * sin(th));
    // étiquettes de matériaux suspendues
    var noms = ['BOIS', 'ACIER', 'VERRE', 'ALU'];
    for (i = 0; i < 4; i++) {
      var tx = 960 + i * 62, bal = S.on ? sin(t * 1.6 + i) * .12 : (i % 2 ? .35 : -.2);
      c.save(); c.translate(tx, 26); c.rotate(bal);
      ligne(c, S, 0, 0, 0, 34); c.beginPath(); c.rect(-24, 34, 48, 30); remp(c, S); tr(c, S, .9); etiquette(c, S, noms[i], 0, 49, 11); c.restore();
    }
    // quai de chargement : porte à rideau, lampe
    var dx = 1130, dw = 200, dh = 150;
    rect(c, S, dx, B - dh, dw, dh, '#050a14', 1.2);
    var ouv = S.on ? .55 + .35 * sin(ph * .6) : .15;
    c.save(); c.beginPath(); c.rect(dx + 4, B - dh + 4, dw - 8, (dh - 8) * (1 - ouv)); c.clip();
    c.fillStyle = S.f; c.fillRect(dx, B - dh, dw, dh); for (i = 0; i < 12; i++) ligne(c, S, dx + 4, B - dh + 4 + i * 13, dx + dw - 4, B - dh + 4 + i * 13, .7); c.restore();
    if (S.on) { c.save(); c.globalAlpha = .18 * S.lum; c.fillStyle = S.base; c.fillRect(dx + 4, B - dh + 4 + (dh - 8) * (1 - ouv), dw - 8, (dh - 8) * ouv); c.restore(); caisse(c, S, dx + 40 + ((ph * 20) % 80), B - 40, 44, 40); }
    cercle(c, S, dx + dw / 2, B - dh - 14, 8, S.on ? S.base : '#33445f', 1);
    etiquette(c, S, 'QUAI 1', dx + dw / 2, B - dh + 24, 13, S.on ? '#fff' : null);
  }

  /* ============ ÉTAGE 2 : la presse ============ */
  function presse(c, S) {
    var t = S.t, ph = S.ph, i;
    // presse hydraulique
    var px = 110, pw = 270;
    rect(c, S, px, 52, 26, B - 52, true); rect(c, S, px + pw - 26, 52, 26, B - 52, true); rect(c, S, px - 10, 52, pw + 20, 28, true);
    rect(c, S, px + 26, B - 30, pw - 52, 30, true);
    var d = S.on ? (sin(ph * 1.7) * .5 + .5) : .35, y = 82 + d * 62;
    rect(c, S, px + pw / 2 - 11, 80, 22, y - 80, '#0a1526', .9);
    rect(c, S, px + pw / 2 - 50, y, 100, 16, true);
    // pièce écrasée sur l'enclume
    var h = S.on ? Math.max(8, B - 30 - (y + 16)) : 22;
    c.beginPath(); c.rect(px + pw / 2 - 40, B - 30 - Math.max(6, Math.min(h, 40)), 80, Math.max(6, Math.min(h, 40))); remp(c, S); tr(c, S, .8);
    cercle(c, S, px + 52, 66, 12, true, .9); ligne(c, S, px + 52, 66, px + 52 + cos(S.on ? -.8 + d * 1.6 : .3) * 9, 66 + sin(S.on ? -.8 + d * 1.6 : .3) * 9, .9);
    // ressort avec masse
    var rx = 470, comp = S.on ? sin(ph * 2.4) * 16 : 0, ytop = 74 + comp + (S.on ? 0 : 36);
    rect(c, S, rx - 36, B - 8, 72, 8, true); ressort(c, S, rx, B - 8, rx, ytop + 22, 7, 14); rect(c, S, rx - 34, ytop, 68, 22, true); etiquette(c, S, '50 kg', rx, ytop + 11, 12);
    // poutre qui plie
    var bx0 = 590, bx1 = 900, by = 120, fl = S.on ? (sin(ph * 1.4) * .5 + .5) * 20 : 30;
    ligne(c, S, bx0 - 20, by, bx0 - 20, B); ligne(c, S, bx1 + 20, by, bx1 + 20, B); c.beginPath(); c.moveTo(bx0 - 36, by + 6); c.lineTo(bx0 - 4, by + 6); c.moveTo(bx1 + 4, by + 6); c.lineTo(bx1 + 36, by + 6); tr(c, S, 1.2);
    c.beginPath(); c.moveTo(bx0 - 20, by); for (i = 1; i <= 24; i++) { var u = i / 24; c.lineTo(bx0 - 20 + (bx1 - bx0 + 40) * u, by + sin(u * PI) * fl); } for (i = 24; i >= 0; i--) { var u2 = i / 24; c.lineTo(bx0 - 20 + (bx1 - bx0 + 40) * u2, by + 14 + sin(u2 * PI) * fl); } c.closePath(); remp(c, S); tr(c, S);
    caisse(c, S, (bx0 + bx1) / 2 - 28, by + fl - 44, 56, 44);
    if (!S.on) { c.globalAlpha = .6; ligne(c, S, (bx0 + bx1) / 2 - 8, by + 24 + fl - 4, (bx0 + bx1) / 2 + 4, by + 14 + fl); c.globalAlpha = 1; }
    fleche(c, S, (bx0 + bx1) / 2 + 60, by - 52, (bx0 + bx1) / 2 + 60, by + fl - 6);
    // câble, poulie, crochet
    var kx = 1010, sw = S.on ? sin(t * 1.5) * 9 : 0, hy = 100 + (S.on ? sin(ph * 1.1) * 18 : 24);
    cercle(c, S, kx, 50, 17, true); cercle(c, S, kx, 50, 4, true, .8); ligne(c, S, kx - 17, 50, kx - 17, hy); ligne(c, S, kx + 17, 50, kx + 17, 26);
    c.beginPath(); c.arc(kx - 17 + sw * .3, hy + 8, 8, -.2, PI + .5); tr(c, S, 1.2); rect(c, S, kx - 46 + sw, hy + 16, 58, 38, true); etiquette(c, S, '20 kg', kx - 17 + sw, hy + 35, 12);
    fleche(c, S, kx + 56, hy + 50, kx + 56, hy + 94);
    // tiges
    for (i = 0; i < 3; i++) {
      var ty = 76 + i * 34, courbe = (!S.on && i === 1) ? 26 : (S.on ? sin(ph * 1.5 + i) * 3 : 0);
      c.beginPath(); c.moveTo(1170, ty); c.quadraticCurveTo(1255, ty + courbe, 1340, ty); c.lineWidth = S.lw * 7; c.strokeStyle = S.f; c.lineCap = 'round'; c.stroke(); c.lineWidth = S.lw * 7 - S.lw * 3; c.strokeStyle = S.k; c.globalAlpha = .55; c.stroke(); c.globalAlpha = 1; c.lineCap = 'butt';
    }
    c.strokeStyle = S.k;
  }

  /* ============ ÉTAGE 3 : le bras articulé ============ */
  function bras(c, S) {
    var t = S.t, ph = S.ph, i;
    // bras articulé
    var bx = 170, by = B - 26;
    rect(c, S, bx - 70, B - 24, 140, 24, true); rect(c, S, bx - 28, by - 22, 56, 22, true);
    var a1 = S.on ? -1.15 + sin(ph * 1.2) * .5 : -1.9, a2 = S.on ? 1.15 + sin(ph * 1.2 + 1) * .6 : 2.4;
    var x1 = bx + cos(a1) * 112, y1 = by - 22 + sin(a1) * 112;
    c.save(); c.translate(bx, by - 22); c.rotate(a1); c.beginPath(); c.rect(-12, -11, 124, 22); remp(c, S); tr(c, S); c.restore();
    var x2 = x1 + cos(a1 + a2) * 100, y2 = y1 + sin(a1 + a2) * 100;
    c.save(); c.translate(x1, y1); c.rotate(a1 + a2); c.beginPath(); c.rect(-10, -9, 110, 18); remp(c, S); tr(c, S); c.restore();
    cercle(c, S, bx, by - 22, 13, true); boulon(c, S, bx, by - 22, 4); cercle(c, S, x1, y1, 11, true); boulon(c, S, x1, y1, 4);
    var pince = S.on ? .35 + .3 * sin(ph * 2.4) : .1, ag = a1 + a2;
    c.save(); c.translate(x2, y2); c.rotate(ag); for (var s = -1; s <= 1; s += 2) { c.beginPath(); c.moveTo(0, s * 5); c.lineTo(22, s * (12 + pince * 22)); c.lineTo(34, s * (8 + pince * 20)); tr(c, S, 1.1); } c.restore();
    etiquette(c, S, 'liaison pivot', bx - 6, by + 6 - 78, 11);
    // glissière + chariot
    var gx0 = 400, gx1 = 660, gy = B - 56;
    rect(c, S, gx0 - 12, gy, gx1 - gx0 + 24, 14, true); ligne(c, S, gx0 - 12, gy + 6, gx1 + 12, gy + 6, .6); rect(c, S, gx0 - 8, B - 42, 16, 42, true); rect(c, S, gx1 - 8, B - 42, 16, 42, true);
    var cxp = gx0 + 20 + (S.on ? (sin(ph * 1.3) * .5 + .5) * (gx1 - gx0 - 100) : 80);
    rect(c, S, cxp, gy - 34, 64, 34, true); cercle(c, S, cxp + 14, gy + 3, 6, true, .8); cercle(c, S, cxp + 50, gy + 3, 6, true, .8); ligne(c, S, cxp + 32, gy - 34, cxp + 32, gy - 62); rect(c, S, cxp + 18, gy - 72, 28, 12, true);
    etiquette(c, S, 'glissière', (gx0 + gx1) / 2, gy - 30, 12);
    // levier (balançoire)
    var lx = 800, ly = B - 14, la = S.on ? sin(ph * 1.3) * .22 : -.26;
    c.beginPath(); c.moveTo(lx - 22, B); c.lineTo(lx + 22, B); c.lineTo(lx, ly - 4); c.closePath(); remp(c, S); tr(c, S);
    c.save(); c.translate(lx, ly - 10); c.rotate(la); c.beginPath(); c.rect(-120, -7, 240, 14); remp(c, S); tr(c, S); caisse(c, S, 74, -50, 40, 36, 0); c.beginPath(); c.arc(-110, -7, 8, PI, TAU); tr(c, S, .9); fleche(c, S, -108, -48, -108, -14); c.restore();
    cercle(c, S, lx, ly - 10, 5, true);
    // poulie mobile + charge
    var qx = 990, mont = S.on ? (sin(ph * 1.1) * .5 + .5) * 60 : 12;
    cercle(c, S, qx, 52, 20, true); cercle(c, S, qx, 52, 5, true, .8); ligne(c, S, qx, 20, qx, 32); ligne(c, S, qx - 20, 52, qx - 20, 150 - mont); ligne(c, S, qx + 20, 52, qx + 60, 52); ligne(c, S, qx + 60, 52, qx + 60, 92 + mont * .2);
    cercle(c, S, qx - 20, 150 - mont + 12, 12, true); ligne(c, S, qx - 20, 150 - mont + 24, qx - 20, 150 - mont + 34); caisse(c, S, qx - 46, 150 - mont + 34, 52, 40);
    rect(c, S, qx + 46, 92 + mont * .2, 28, 24, true); etiquette(c, S, 'poulie', qx + 2, 28, 12);
    // vis (cric)
    var vx = 1210, vy = B - 14, mh = S.on ? (sin(ph * .9) * .5 + .5) * 70 : 14;
    rect(c, S, vx - 56, B - 14, 112, 14, true); c.beginPath(); c.rect(vx - 12, vy - 130, 24, 116); remp(c, S, '#07101e'); tr(c, S, .9);
    c.save(); c.beginPath(); c.rect(vx - 12, vy - 130, 24, 116); c.clip(); for (i = -2; i < 14; i++) { var yy = vy - 4 - i * 9 + (S.on ? (ph * 9) % 9 : 0); ligne(c, S, vx - 12, yy, vx + 12, yy - 6, .9); } c.restore();
    rect(c, S, vx - 52, vy - 40 - mh, 104, 14, true); caisse(c, S, vx - 28, vy - 80 - mh, 56, 40); etiquette(c, S, 'vis', vx + 38, vy - 100, 12);
  }

  /* ============ ÉTAGE 4 : la chaîne de montage ============ */
  function chaine(c, S) {
    var t = S.t, ph = S.ph, i;
    var x0 = 50, x1 = 760, yT = B - 24;
    c.beginPath(); c.rect(x0, yT, x1 - x0, 24); remp(c, S); tr(c, S);
    for (i = 0; i <= 18; i++) { var rx = x0 + 14 + i * (x1 - x0 - 28) / 18; cercle(c, S, rx, yT + 12, 6, true, .7); var a = ph * 4 + i; ligne(c, S, rx + cos(a) * 4, yT + 12 + sin(a) * 4, rx - cos(a) * 4, yT + 12 - sin(a) * 4, .5); }
    // pièces : brute -> percée -> peinte
    for (i = 0; i < 5; i++) {
      var px = S.on ? x0 + 12 + ((ph * 40 + i * 140) % 700) : x0 + 36 + i * 140, avanc = (px - x0) / (x1 - x0);
      if (px > x1 - 40) continue;
      c.beginPath(); c.rect(px, yT - 26, 40, 26); c.fillStyle = avanc > .66 ? rgba('#ffd23d', S.on ? .85 : .3) : S.f; c.fill(); tr(c, S, .9);
      if (avanc > .3) cercle(c, S, px + 20, yT - 13, 6, '#07101e', .8);
    }
    // postes : perceuse, bras soudeur, peinture
    var gx = 190; rect(c, S, gx - 26, 70, 12, yT - 70, true); rect(c, S, gx + 14, 70, 12, yT - 70, true); rect(c, S, gx - 26, 62, 52 + 0, 14, true);
    var dr = S.on ? (sin(ph * 4) * .5 + .5) * 22 : 4; rect(c, S, gx - 6, 76, 12, 34 + dr, true); cercle(c, S, gx, 76, 6, true, .8); etiquette(c, S, 'perçage', gx, 52, 12);
    var wx = 400, wa = S.on ? -1.2 + sin(ph * 1.6) * .35 : -2.3, wa2 = S.on ? 1.2 + sin(ph * 1.6 + 1) * .3 : 2.1;
    rect(c, S, wx - 30, yT - 22 - 40, 40, 40, true); cercle(c, S, wx - 10, yT - 62, 10, true);
    var ex = wx - 10 + cos(wa) * 80, ey = yT - 62 + sin(wa) * 80; ligne(c, S, wx - 10, yT - 62, ex, ey, 2.2); cercle(c, S, ex, ey, 7, true);
    var fx = ex + cos(wa + wa2) * 70, fy = ey + sin(wa + wa2) * 70; ligne(c, S, ex, ey, fx, fy, 2.2);
    if (S.on && sin(ph * 12) > .2) { c.save(); c.strokeStyle = '#fff'; for (var s = 0; s < 6; s++) { var ang = s * 1.1 + ph * 9; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + cos(ang) * 14, fy + sin(ang) * 14 - 2); c.lineWidth = S.lw; c.stroke(); } cercle(c, S, fx, fy, 4, '#fff'); c.restore(); }
    etiquette(c, S, 'soudage', wx - 8, 52, 12);
    var gp = 590; ligne(c, S, gp - 30, yT - 100, gp + 30, yT - 100, 2); ligne(c, S, gp - 30, yT - 100, gp - 30, yT - 4); ligne(c, S, gp + 30, yT - 100, gp + 30, yT - 4); rect(c, S, gp - 10, yT - 130, 20, 30, true);
    if (S.on) { c.fillStyle = rgba('#ffd23d', .5); for (i = 0; i < 6; i++) { c.beginPath(); c.arc(gp + sin(ph * 5 + i * 2) * 5, yT - 90 + ((ph * 40 + i * 9) % 54), 2.3, 0, TAU); c.fill(); } }
    etiquette(c, S, 'peinture', gp, 52, 12);
    // pupitre de commande
    var dx = 880;
    c.beginPath(); c.moveTo(dx, B); c.lineTo(dx, B - 62); c.lineTo(dx + 70, B - 62); c.lineTo(dx + 110, B - 100); c.lineTo(dx + 200, B - 100); c.lineTo(dx + 200, B); c.closePath(); remp(c, S); tr(c, S);
    rect(c, S, dx + 116, B - 150, 78, 48, '#06101d', 1);
    for (i = 0; i < 5; i++) { var bh = S.on ? 6 + (sin(ph * 2 + i * 1.7) * .5 + .5) * 24 : 6 + i * 3; c.fillStyle = S.on ? rgba(S.base, .8) : rgba('#6a7f9d', .4); c.fillRect(dx + 124 + i * 14, B - 104 - bh, 9, bh); }
    for (i = 0; i < 4; i++) cercle(c, S, dx + 22 + i * 18, B - 40, 6, S.on && Math.floor(ph * 2 + i) % 4 === i ? S.base : '#1a2c46', .8);
    ligne(c, S, dx + 100, B - 50, dx + 150, B - 50, .8); etiquette(c, S, 'COMMANDE', dx + 155, B - 20, 11);
    // bac de sortie + tour de signalisation
    var bx = 1170; rect(c, S, bx, B - 56, 150, 56, true); for (i = 0; i < (S.on ? 3 + Math.floor(ph * .7) % 4 : 2); i++) caisse(c, S, bx + 10 + (i % 3) * 44, B - 56 - 28 * (1 + Math.floor(i / 3)), 36, 28);
    etiquette(c, S, 'EXTRANT', bx + 75, B - 28, 12);
    rect(c, S, 1355, 70, 18, B - 70, true); cercle(c, S, 1364, 52, 10, S.on ? '#3dff9a' : '#33445f', 1); cercle(c, S, 1364, 26, 10, !S.on && sin(t * 4) > 0 ? '#ff4d5e' : '#33445f', 1);
    etiquette(c, S, 'INTRANT', x0 + 40, yT - 46, 12);
  }

  /* ============ ÉTAGE 5 : la centrale ============ */
  function centrale(c, S) {
    var t = S.t, ph = S.ph, i;
    // dynamo (turbine + bobines)
    var dx = 190, dy = 112;
    cercle(c, S, dx, dy, 74, true); cercle(c, S, dx, dy, 56, '#07101e', .8);
    for (i = 0; i < 6; i++) { var a = i * PI / 3 + PI / 6; c.save(); c.translate(dx + cos(a) * 65, dy + sin(a) * 65); c.rotate(a); rect(c, S, -9, -10, 18, 20, true, .8); ligne(c, S, -9, -4, 9, -4, .5); ligne(c, S, -9, 4, 9, 4, .5); c.restore(); }
    c.save(); c.translate(dx, dy); c.rotate(ph * 3.4);
    for (i = 0; i < 4; i++) { c.rotate(PI / 2); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(24, -8, 46, 6); c.quadraticCurveTo(26, 16, 0, 10); c.closePath(); remp(c, S); tr(c, S, .9); }
    c.restore(); cercle(c, S, dx, dy, 8, true);
    rect(c, S, dx - 60, B - 14, 120, 14, true); ligne(c, S, dx - 30, dy + 74, dx - 40, B - 14); ligne(c, S, dx + 30, dy + 74, dx + 40, B - 14);
    etiquette(c, S, 'DYNAMO', dx, 36 + 12 + 20, 12);
    // fils d'énergie
    var chemin = [[dx + 74, dy, 330, dy], [330, dy, 330, 60], [330, 60, 640, 60], [640, 60, 640, 90]];
    c.beginPath(); c.moveTo(dx + 74, dy); c.lineTo(330, dy); c.lineTo(330, 60); c.lineTo(1000, 60); tr(c, S, 1.1);
    c.beginPath(); c.moveTo(330, 60); c.lineTo(330, 60); c.moveTo(330, dy); c.lineTo(330, dy); c.stroke();
    // pile
    var px = 380, py = B - 100;
    rect(c, S, px, py, 76, 100, true); rect(c, S, px + 22, py - 12, 32, 12, true); etiquette(c, S, '+', px + 38, py - 22, 16);
    for (i = 0; i < 4; i++) { var nv = S.on ? Math.min(1, .35 + (ph * .2 + i * .15) % .65) : .12; c.fillStyle = rgba(S.on ? S.base : '#6a7f9d', S.on ? .75 : .35); c.fillRect(px + 10, py + 86 - i * 22 - 18 * nv + 18, 56, Math.max(2, 18 * nv)); rect(c, S, px + 8, py + 68 - i * 22, 60, 18, false, .5); }
    etiquette(c, S, 'PILE', px + 38, B - 8, 11);
    ligne(c, S, px + 38, py - 24, px + 38, 60);
    // lampe
    var lx = 640, ly = 130;
    ligne(c, S, lx, 60, lx, ly - 36); c.beginPath(); c.rect(lx - 10, ly - 38, 20, 14); remp(c, S); tr(c, S, .9);
    c.beginPath(); c.arc(lx, ly, 26, PI * .7, PI * 2.3 + 0, false); c.closePath(); c.fillStyle = S.on ? rgba('#ffe9a8', .55 + .25 * sin(t * 6)) : S.f; c.fill(); tr(c, S);
    if (S.on) { var g = c.createRadialGradient(lx, ly, 6, lx, ly, 110); g.addColorStop(0, rgba('#ffe9a8', .5 * S.lum)); g.addColorStop(1, rgba('#ffe9a8', 0)); c.fillStyle = g; c.beginPath(); c.arc(lx, ly, 110, 0, TAU); c.fill(); for (i = 0; i < 8; i++) { var r = i * PI / 4 + t * .4; ligne(c, S, lx + cos(r) * 38, ly + sin(r) * 38, lx + cos(r) * 54, ly + sin(r) * 54, .8); } }
    else { c.beginPath(); c.moveTo(lx - 8, ly + 6); c.lineTo(lx - 3, ly - 2); c.lineTo(lx + 3, ly + 6); c.lineTo(lx + 8, ly - 2); tr(c, S, .7); }
    etiquette(c, S, 'LAMPE', lx, B - 30 + 18, 11);
    // radiateur
    var rx = 780;
    for (i = 0; i < 7; i++) { rect(c, S, rx + i * 22, 90, 14, 96, true, .9); }
    ligne(c, S, rx - 8, 100, rx + 156, 100, 1.1); ligne(c, S, rx - 8, 176, rx + 156, 176, 1.1);
    for (i = 0; i < 6; i++) { if (!S.on) break; c.beginPath(); var bx = rx + 14 + i * 24, o = (t * .8 + i * .37) % 1; c.moveTo(bx, 84 - o * 36); c.bezierCurveTo(bx - 8, 74 - o * 36, bx + 8, 66 - o * 36, bx, 56 - o * 36); c.globalAlpha = (1 - o) * S.lum; c.strokeStyle = '#ff8a3d'; c.lineWidth = S.lw * 1.6; c.stroke(); c.globalAlpha = 1; c.strokeStyle = S.k; }
    etiquette(c, S, 'RADIATEUR', rx + 76, 186 + 0, 11);
    // pylône + soleil / panneau solaire
    var sx = 1100;
    c.beginPath(); c.moveTo(sx - 30, B); c.lineTo(sx, 70); c.lineTo(sx + 30, B); tr(c, S); c.beginPath(); c.moveTo(sx - 20, B - 36); c.lineTo(sx + 20, B - 36); c.moveTo(sx - 12, B - 80); c.lineTo(sx + 12, B - 80); c.moveTo(sx - 20, B - 36); c.lineTo(sx + 12, B - 80); c.moveTo(sx + 20, B - 36); c.lineTo(sx - 12, B - 80); tr(c, S, .8);
    ligne(c, S, sx - 44, 84, sx + 44, 84, 1.3); cercle(c, S, sx - 40, 90, 4, true, .7); cercle(c, S, sx + 40, 90, 4, true, .7);
    c.save(); c.translate(1260, 120); c.rotate(-.5); rect(c, S, -70, -40, 140, 80, true); for (i = 1; i < 4; i++) ligne(c, S, -70 + i * 35, -40, -70 + i * 35, 40, .6); ligne(c, S, -70, 0, 70, 0, .6); c.restore();
    cercle(c, S, 1340, 52, 17, S.on ? '#ffd23d' : '#33445f', 1); if (S.on) for (i = 0; i < 8; i++) { var q = i * PI / 4 + t * .5; ligne(c, S, 1340 + cos(q) * 24, 52 + sin(q) * 24, 1340 + cos(q) * 34, 52 + sin(q) * 34, 1); }
    // impulsions d'énergie qui circulent
    if (S.on) { c.fillStyle = '#fff'; var L1 = (330 - (dx + 74)) + (dy - 60) + (1000 - 330); for (i = 0; i < 7; i++) { var d = ((ph * 90 + i * L1 / 7) % L1), px2, py2; if (d < 330 - (dx + 74)) { px2 = dx + 74 + d; py2 = dy; } else if (d < (330 - (dx + 74)) + (dy - 60)) { px2 = 330; py2 = dy - (d - (330 - (dx + 74))); } else { px2 = 330 + d - (330 - (dx + 74)) - (dy - 60); py2 = 60; } c.beginPath(); c.arc(px2, py2, 3.5, 0, TAU); c.fill(); } }
  }

  /* ============ ÉTAGE 6 : la salle des engrenages ============ */
  function engrenages(c, S) {
    var t = S.t, ph = S.ph, i;
    // train d'engrenages
    var g1 = [120, 118, 52, 14], g2 = [120 + 52 + 38 + 3, 118, 38, 10], g3 = [g2[0] + 38 + 26 + 3, 118 + 0, 26, 7];
    var w1 = ph * 1.6, w2 = -w1 * g1[2] / g2[2] + (PI / g2[3]), w3 = -w2 * g2[2] / g3[2] + (PI / g3[3]);
    engrenage(c, S, g1[0], g1[1], g1[2], g1[3], w1); engrenage(c, S, g2[0], g2[1], g2[2], g2[3], w2); engrenage(c, S, g3[0], g3[1], g3[2], g3[3], w3);
    ligne(c, S, g1[0], g1[1] + 52, g1[0], B, 1.4); ligne(c, S, g2[0], g2[1] + 38, g2[0], B); ligne(c, S, g3[0], g3[1] + 26, g3[0], B);
    var g4 = [g3[0] + 26 + 44 + 3, 82, 44, 12], w4 = -w3 * g3[2] / g4[2] + PI / g4[3];
    // le 4e engrenage s'engrène en haut-droite de g3
    var ang = -.9; g4[0] = g3[0] + cos(ang) * (26 + 44 + 3); g4[1] = g3[1] + sin(ang) * (26 + 44 + 3); w4 = -w3 * g3[2] / g4[2] + PI / g4[3] * 1.0;
    engrenage(c, S, g4[0], g4[1], g4[2], g4[3], w4);
    etiquette(c, S, 'engrenages', 190, 188 - 0, 12);
    // chaîne entre deux pignons
    var cx1 = 470, cx2 = 640, cy = 110, r1 = 38, r2 = 26;
    c.beginPath(); c.moveTo(cx1, cy - r1); c.lineTo(cx2, cy - r2); c.arc(cx2, cy, r2, -PI / 2 - .13, PI / 2 + .13); c.lineTo(cx1, cy + r1); c.arc(cx1, cy, r1, PI / 2 + .13, PI * 1.5 - .13); c.setLineDash([9, 5]); c.lineDashOffset = -ph * 40; tr(c, S, 1.6); c.setLineDash([]); c.lineDashOffset = 0;
    engrenage(c, S, cx1, cy, r1 - 5, 14, ph * 1.3); engrenage(c, S, cx2, cy, r2 - 4, 10, ph * 1.3 * (r1 - 5) / (r2 - 4));
    ligne(c, S, cx1, cy + r1, cx1, B); ligne(c, S, cx2, cy + r2, cx2, B); etiquette(c, S, 'chaîne', (cx1 + cx2) / 2, cy + 56, 12);
    // courroie
    var bx1 = 740, bx2 = 920, by = 100, br1 = 34, br2 = 22;
    c.beginPath(); c.moveTo(bx1, by - br1); c.lineTo(bx2, by - br2); c.lineTo(bx2, by + br2); c.lineTo(bx1, by + br1); tr(c, S, 1.4);
    cercle(c, S, bx1, by, br1, true); cercle(c, S, bx2, by, br2, true);
    for (var p = 0; p < 2; p++) { var bb = p ? [bx2, br2, 1.6 * br1 / br2] : [bx1, br1, 1.6]; var an = ph * bb[2]; ligne(c, S, bb[0] + cos(an) * bb[1] * .9, by + sin(an) * bb[1] * .9, bb[0] - cos(an) * bb[1] * .9, by - sin(an) * bb[1] * .9, .8); ligne(c, S, bb[0] + cos(an + 1.57) * bb[1] * .9, by + sin(an + 1.57) * bb[1] * .9, bb[0] - cos(an + 1.57) * bb[1] * .9, by - sin(an + 1.57) * bb[1] * .9, .8); }
    ligne(c, S, bx1, by + br1, bx1, B); ligne(c, S, bx2, by + br2, bx2, B); etiquette(c, S, 'courroie', (bx1 + bx2) / 2, by + 62, 12);
    // pignon et crémaillère
    var pr = 30, py = 70, pxx = 1030, rack = (S.on ? (ph * 1.5) : .8) * pr;
    engrenage(c, S, pxx, py, pr, 12, ph * 1.5);
    rect(c, S, 960, py + pr - 6, 150, 18, true); for (i = 0; i < 12; i++) { var tx = 960 + ((i * 14 + rack) % 150); ligne(c, S, tx, py + pr - 6, tx, py + pr - 12, 1); }
    c.save(); c.beginPath(); c.rect(950, py + pr - 20, 170, 40); c.clip(); c.restore();
    ligne(c, S, pxx, py + pr, pxx, py + pr, 1); etiquette(c, S, 'pignon-crémaillère', pxx + 4, py + pr + 36, 11);
    // bielle-manivelle
    var mx = 1200, my = 150, mr = 24, ma = ph * 2.2, hx = mx + cos(ma) * mr, hy = my + sin(ma) * mr, L = 80, sxv = hx + Math.sqrt(Math.max(1, L * L - (hy - my) * (hy - my)));
    rect(c, S, mx + 36, my - 6, 140, 20, '#07101e', .8); cercle(c, S, mx, my, mr + 6, true); ligne(c, S, mx, my, hx, hy, 1.5); cercle(c, S, hx, hy, 4, true);
    ligne(c, S, hx, hy, sxv, my, 1.5); rect(c, S, sxv - 2, my - 14, 36, 28, true); etiquette(c, S, 'bielle-manivelle', mx + 78, my + 40, 11);
    // came + poussoir
    var kx = 1180, ky = 70, ka = ph * 1.4, lev = 10 + (S.on ? (sin(ka * 2) * .5 + .5) * 8 : 6);
    c.save(); c.translate(1330, 110); c.rotate(ka); c.beginPath(); c.moveTo(24, 0); c.quadraticCurveTo(10, 36, -20, 20); c.quadraticCurveTo(-34, 0, -20, -20); c.quadraticCurveTo(10, -36, 24, 0); remp(c, S); tr(c, S); cercle(c, S, 0, 0, 4, true, .8); c.restore();
    ligne(c, S, 1330, 40 + lev * .0, 1330, 76 + 0, 1.2); rect(c, S, 1320, 70 + (S.on ? lev - 16 : 0), 20, 14, true); etiquette(c, S, 'came', 1330, 58 + 0, 11);
  }

  /* ---------- le toit (bandeau, fanions) et le sol ---------- */
  function toit(c, S, W0, t) {
    var top = 0, y = 110;
    // base du toit
    c.beginPath(); c.moveTo(-30, y); c.lineTo(FW + 30, y); c.lineTo(FW - 40, 30); c.lineTo(40, 30); c.closePath(); c.fillStyle = '#0d1a2f'; c.fill(); c.strokeStyle = '#3b5578'; c.lineWidth = S.lw * 1.4; c.stroke();
    // enseigne
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 44px "Segoe UI", system-ui, sans-serif';
    var on = S.tous; c.fillStyle = on ? '#35e0ff' : '#6d86ab'; c.shadowColor = on ? '#35e0ff' : 'transparent'; c.shadowBlur = on ? 18 : 0;
    c.fillText('LA MACHINE', FW / 2, 72); c.shadowBlur = 0; c.restore();
    // fanions de la fête
    var COUL = ['#35e0ff', '#ff8a3d', '#3dff9a', '#ffd23d', '#ff5fc8', '#b48cff'];
    c.strokeStyle = '#9fb3cf'; c.lineWidth = S.lw * .8; c.beginPath();
    for (var x = 60; x <= FW - 60; x += 12) { var yy = 40 + sin((x - 60) / (FW - 120) * PI) * 34; if (x === 60) c.moveTo(x, yy); else c.lineTo(x, yy); } c.stroke();
    for (var x2 = 80, i = 0; x2 < FW - 70; x2 += 52, i++) { var y2 = 40 + sin((x2 - 60) / (FW - 120) * PI) * 34, sw = sin(t * 2.2 + i) * 3; c.beginPath(); c.moveTo(x2 - 11, y2); c.lineTo(x2 + 11, y2); c.lineTo(x2 + sw, y2 + 24); c.closePath(); c.fillStyle = COUL[i % 6]; c.globalAlpha = .9; c.fill(); c.globalAlpha = 1; }
    c.save(); c.font = 'bold 18px ui-monospace, Menlo, monospace'; c.textAlign = 'left'; c.fillStyle = '#ffd23d'; c.fillText('FÊTE DE LA VILLE · J-' + (S.jours == null ? 6 : S.jours), 64, 98); c.restore();
    // antenne + balise
    c.strokeStyle = '#9fb3cf'; c.lineWidth = S.lw * 1.2; c.beginPath(); c.moveTo(FW - 120, 30); c.lineTo(FW - 120, -30); c.stroke();
    c.beginPath(); c.arc(FW - 120, -34, 6, 0, TAU); c.fillStyle = sin(t * 3) > 0 ? '#ff8a3d' : '#6a3d1f'; c.fill();
  }
  function sol(c, S) {
    c.fillStyle = '#0a1424'; c.fillRect(-60, 0, FW + 120, 120);
    c.strokeStyle = '#3b5578'; c.lineWidth = S.lw * 1.6; c.beginPath(); c.moveTo(-60, 0); c.lineTo(FW + 60, 0); c.stroke();
    c.globalAlpha = .4; c.lineWidth = S.lw * .7; c.beginPath(); for (var x = -60; x < FW + 60; x += 26) { c.moveTo(x + 26, 0); c.lineTo(x, 60); } c.stroke(); c.globalAlpha = 1;
    c.fillStyle = '#9fb3cf'; c.font = 'bold 22px ui-monospace, Menlo, monospace'; c.textAlign = 'center'; c.fillText('FONDATIONS', FW / 2, 94);
  }

  LM.hubDessin = {
    LARGEUR: FW, HAUTEUR: FH, mix: mix, rgba: rgba,
    etages: [quai, presse, bras, chaine, centrale, engrenages],
    cadre: cadre, plaque: plaque, toit: toit, sol: sol, tr: tr, ligne: ligne, rect: rect,
    /* points où jaillissent les étincelles de panne (repère local de l'étage) */
    pannes: [
      [[150, 150], [330, 160], [770, 150], [1180, 110]],
      [[245, 120], [470, 120], [740, 130], [1250, 100]],
      [[170, 100], [520, 140], [800, 150], [1210, 130]],
      [[190, 120], [400, 120], [560, 160], [950, 120]],
      [[190, 112], [418, 130], [640, 130], [880, 120]],
      [[170, 118], [555, 110], [830, 100], [1200, 150]]
    ]
  };
})();
