/* accueil.js : écran d'accueil spectaculaire (C1) */
window.LM = window.LM || {};
(function () {
  'use strict';
  var el = LM.el;
  var REPLIQUES = [
    'Bienvenue à l\'atelier. Ne touchez à rien qui fume.',
    'La Machine est en panne. Je suis en pleine forme, merci de demander.',
    'Je suis BOULON. Maintenance. Oui, c\'est mon vrai nom. Non, je n\'en veux pas un autre.',
    'Six étages, zéro clé à molette de rechange. Ça promet.',
    'Un boulon bien serré vaut mieux que mille excuses.',
    'L\'ingénieure a laissé un carnet. Et un énorme désordre. Surtout le désordre.',
    'Le plan incliné, c\'est juste une pente qui a réussi.',
    'Pas de panique. Enfin, un peu de panique, c\'est normal.'
  ];

  function dessinerEngrenage(c, x, y, r, dents, ang, couleur, ep) {
    var n = dents, p = Math.PI * 2 / n, ri = r * 0.8, ro = r;
    c.beginPath();
    for (var i = 0; i < n; i++) {
      var a = ang + i * p;
      c.lineTo(x + Math.cos(a - p * .30) * ri, y + Math.sin(a - p * .30) * ri);
      c.lineTo(x + Math.cos(a - p * .17) * ro, y + Math.sin(a - p * .17) * ro);
      c.lineTo(x + Math.cos(a + p * .17) * ro, y + Math.sin(a + p * .17) * ro);
      c.lineTo(x + Math.cos(a + p * .30) * ri, y + Math.sin(a + p * .30) * ri);
    }
    c.closePath();
    c.strokeStyle = couleur; c.lineWidth = ep || 2; c.stroke();
    c.beginPath(); c.arc(x, y, r * 0.22, 0, 7); c.stroke();
    c.beginPath();
    for (var k = 0; k < 3; k++) { var b = ang * 1 + k * Math.PI * 2 / 3; c.moveTo(x + Math.cos(b) * r * .22, y + Math.sin(b) * r * .22); c.lineTo(x + Math.cos(b) * ri * .9, y + Math.sin(b) * ri * .9); }
    c.stroke();
  }

  function ouvrir(racine, params) {
    LM.ui.fond(racine);
    var reduit = LM.animReduites();

    /* ---------- canvas : La Machine ---------- */
    var cv = el('canvas', 'ac-canvas'); cv.setAttribute('aria-hidden', 'true');
    racine.appendChild(cv);
    var c = cv.getContext('2d');
    var W = 0, H = 0, dpr = 1;
    function taille() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = racine.clientWidth; H = racine.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
    }
    taille();
    var onResize = function () { taille(); if (reduit) dessiner(0); };
    window.addEventListener('resize', onResize);

    var etincelles = [];
    function lancerEtincelle(x, y, couleur, fort) {
      if (etincelles.length > 70) return;
      var a = -Math.PI / 2 + LM.alea(-1.2, 1.2), v = LM.alea(30, fort ? 160 : 90);
      etincelles.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: LM.alea(.5, 1.2), max: 1.2, c: couleur });
    }

    var temps = 0, cycle = 0;
    var DUREE_CYCLE = 15; // secondes pour allumer les 6 étages puis revenir

    function geometrie() {
      var haut = H * 0.80, fh = Math.min(haut / 6, 150), tw = Math.min(W * 0.34, fh * 5.2);
      var cx = W > 900 ? W * 0.70 : W * 0.5;
      var y0 = (H - fh * 6) / 2 + 6;
      return { fh: fh, tw: tw, cx: cx, y0: y0, x0: cx - tw / 2, x1: cx + tw / 2 };
    }

    function avancement() { // 0..6 : étages allumés
      var p = (cycle % DUREE_CYCLE) / (DUREE_CYCLE - 3);
      return Math.min(6, p * 6);
    }

    function dessiner(dt) {
      var g = geometrie(), fh = g.fh;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      // halo derrière la tour
      var gr = c.createRadialGradient(g.cx, H / 2, 10, g.cx, H / 2, Math.max(W, H) * 0.5);
      gr.addColorStop(0, 'rgba(53,224,255,.16)'); gr.addColorStop(.5, 'rgba(14,42,71,.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gr; c.fillRect(0, 0, W, H);

      var prog = avancement();
      var finale = (cycle % DUREE_CYCLE) > DUREE_CYCLE - 3;
      var flash = finale ? Math.max(0, 1 - ((cycle % DUREE_CYCLE) - (DUREE_CYCLE - 3)) / 1.2) : 0;
      var sol = g.y0 + fh * 6;

      // socle
      c.lineWidth = 2; c.strokeStyle = '#2b6ea6'; c.fillStyle = 'rgba(14,42,71,.8)';
      c.beginPath(); c.rect(g.x0 - 30, sol, g.tw + 60, 12); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(g.x0 - 60, sol + 12); c.lineTo(g.x1 + 60, sol + 12); c.stroke();
      c.strokeStyle = 'rgba(43,110,166,.5)';
      for (var h = 0; h < 9; h++) { c.beginPath(); c.moveTo(g.x0 - 30 + h * (g.tw + 60) / 8, sol + 12); c.lineTo(g.x0 - 40 + h * (g.tw + 60) / 8, sol + 22); c.stroke(); }

      // antenne / cheminée
      var toit = g.y0;
      c.strokeStyle = '#2b6ea6'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(g.cx, toit); c.lineTo(g.cx, toit - 22); c.stroke();
      c.beginPath(); c.arc(g.cx, toit - 26, 5, 0, 7);
      var lumTop = prog >= 6 || flash > 0 ? 1 : .25;
      c.fillStyle = 'rgba(255,138,61,' + (.3 + lumTop * .7 * (.6 + .4 * Math.sin(temps * 6))) + ')'; c.fill();

      // étages (indice 0 = étage 6 en haut)
      for (var i = 0; i < 6; i++) {
        var e = 6 - i;               // numéro d'étage
        var fy = g.y0 + i * fh;
        var allume = Math.max(0, Math.min(1, prog - (e - 1)));  // 0..1 selon la progression
        var lum = .32 + allume * .68 + flash * .3;
        c.fillStyle = 'rgba(14,42,71,' + (.5 + allume * .25) + ')';
        c.fillRect(g.x0, fy, g.tw, fh);
        // cadre avec lueur
        c.strokeStyle = 'rgba(43,110,166,' + (.55 + allume * .45) + ')'; c.lineWidth = 2;
        c.strokeRect(g.x0, fy, g.tw, fh);
        if (allume > 0.05) {
          c.strokeStyle = 'rgba(53,224,255,' + (allume * .55) + ')'; c.lineWidth = 2;
          c.strokeRect(g.x0 + 1, fy + 1, g.tw - 2, fh - 2);
        }
        // hachures de plan
        c.save(); c.beginPath(); c.rect(g.x0, fy, g.tw, fh); c.clip();
        c.strokeStyle = 'rgba(43,110,166,.18)'; c.lineWidth = 1;
        for (var hx = -fh; hx < g.tw; hx += 14) { c.beginPath(); c.moveTo(g.x0 + hx, fy + fh); c.lineTo(g.x0 + hx + fh, fy); c.stroke(); }
        c.restore();
        // numéro d'étage
        c.fillStyle = 'rgba(159,179,207,' + (.5 + allume * .5) + ')';
        c.font = '600 ' + Math.max(10, fh * .13) + 'px ui-monospace, Menlo, Consolas, monospace';
        c.textBaseline = 'top'; c.textAlign = 'left';
        c.fillText('ÉTAGE ' + e, g.x0 + 8, fy + 6);
        // étiquette extérieure + trait de cote
        c.strokeStyle = 'rgba(159,179,207,.35)'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(g.x1 + 12, fy); c.lineTo(g.x1 + 12, fy + fh); c.moveTo(g.x1 + 8, fy); c.lineTo(g.x1 + 16, fy); c.moveTo(g.x1 + 8, fy + fh); c.lineTo(g.x1 + 16, fy + fh); c.stroke();

        var mx = g.cx, my = fy + fh * .58, u = fh / 100;
        var col = 'rgba(53,224,255,' + lum + ')', org = 'rgba(255,138,61,' + (.35 + allume * .65) + ')';
        c.lineWidth = 2; c.strokeStyle = col;
        if (e === 1) { // quai : tapis + caisses
          var bw = g.tw * .78, bx = mx - bw / 2, by = my + 14 * u;
          c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + bw, by); c.moveTo(bx, by + 8 * u); c.lineTo(bx + bw, by + 8 * u); c.stroke();
          for (var r = 0; r < 7; r++) { c.beginPath(); c.arc(bx + 6 + r * (bw - 12) / 6, by + 4 * u, 4 * u, 0, 7); c.stroke(); }
          var dec = (temps * 22 * allume) % 70;
          for (var q = 0; q < 3; q++) { var qx = bx + 10 + ((q * 70 + dec) % (bw - 36)); c.strokeStyle = org; c.strokeRect(qx, by - 22 * u, 24 * u, 22 * u); c.beginPath(); c.moveTo(qx, by - 22 * u); c.lineTo(qx + 24 * u, by); c.stroke(); }
        } else if (e === 2) { // presse
          var pr = Math.sin(temps * 2.4) * .5 + .5, py = fy + 16 * u + pr * 22 * u * allume;
          c.beginPath(); c.moveTo(mx, fy + 8 * u); c.lineTo(mx, py); c.stroke();
          c.strokeRect(mx - 26 * u, py, 52 * u, 8 * u);
          c.strokeStyle = org; c.beginPath(); c.moveTo(mx - 38 * u, my + 28 * u); c.lineTo(mx + 38 * u, my + 28 * u); c.stroke();
          c.beginPath(); for (var z = 0; z <= 8; z++) c.lineTo(mx + (z % 2 ? 9 : -9) * u, fy + fh * .55 + z * 2.6 * u * (1 - pr * .3 * allume)); c.stroke();
        } else if (e === 3) { // bras articulé
          var a1 = -1.0 + Math.sin(temps * 1.1) * .45 * allume, a2 = .9 + Math.cos(temps * 1.4) * .5 * allume;
          var bx0 = mx - 40 * u, by0 = my + 22 * u;
          var x1 = bx0 + Math.cos(a1) * 48 * u, y1 = by0 + Math.sin(a1) * 48 * u;
          var x2 = x1 + Math.cos(a1 + a2) * 38 * u, y2 = y1 + Math.sin(a1 + a2) * 38 * u;
          c.lineWidth = 5 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx0, by0); c.lineTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.lineCap = 'butt';
          c.lineWidth = 2; c.strokeStyle = org;
          [[bx0, by0], [x1, y1]].forEach(function (pp) { c.beginPath(); c.arc(pp[0], pp[1], 6 * u, 0, 7); c.stroke(); });
          c.strokeRect(bx0 - 14 * u, by0 + 8 * u, 28 * u, 8 * u);
        } else if (e === 4) { // chaîne de montage : petit robot + pièce
          var rx = mx - 28 * u;
          c.strokeRect(rx - 16 * u, my - 20 * u, 32 * u, 28 * u);
          c.fillStyle = 'rgba(53,224,255,' + (.3 + allume * .7 * (Math.sin(temps * 5) > 0 ? 1 : .5)) + ')'; c.fillRect(rx - 9 * u, my - 12 * u, 7 * u, 7 * u); c.fillRect(rx + 2 * u, my - 12 * u, 7 * u, 7 * u);
          c.beginPath(); c.moveTo(rx + 16 * u, my - 6 * u); c.lineTo(rx + 34 * u + Math.sin(temps * 3) * 6 * u * allume, my - 6 * u); c.stroke();
          c.strokeStyle = org; c.beginPath(); c.moveTo(mx + 6 * u, my + 14 * u); c.lineTo(mx + 66 * u, my + 14 * u); c.stroke();
          var px = mx + 14 * u + ((temps * 18 * allume) % (46 * u)); c.strokeRect(px, my + 2 * u, 12 * u, 12 * u);
        } else if (e === 5) { // centrale : ampoule + câble
          var pulse = .5 + .5 * Math.sin(temps * 3);
          var rad = 17 * u, ly = my - 4 * u;
          if (allume > .1) { var lg = c.createRadialGradient(mx, ly, 2, mx, ly, rad * 3); lg.addColorStop(0, 'rgba(255,210,61,' + (.5 * allume * (.6 + pulse * .4)) + ')'); lg.addColorStop(1, 'rgba(255,138,61,0)'); c.fillStyle = lg; c.fillRect(mx - rad * 3, ly - rad * 3, rad * 6, rad * 6); }
          c.strokeStyle = 'rgba(255,210,61,' + (.35 + allume * .65) + ')'; c.beginPath(); c.arc(mx, ly, rad, 0, 7); c.stroke();
          c.beginPath(); c.moveTo(mx - 6 * u, ly + rad); c.lineTo(mx - 6 * u, ly + rad + 8 * u); c.lineTo(mx + 6 * u, ly + rad + 8 * u); c.lineTo(mx + 6 * u, ly + rad); c.stroke();
          c.strokeStyle = col; c.beginPath(); c.moveTo(g.x0 + 8, fy + fh - 10 * u); for (var s = 0; s < 8; s++) c.lineTo(g.x0 + 8 + (s + 1) * (g.tw / 2 - 20 * u) / 8, fy + fh - 10 * u + (s % 2 ? -5 : 5) * u); c.stroke();
        } else { // étage 6 : trois engrenages
          var ag = temps * 1.0 * allume;
          c.lineWidth = 2; c.strokeStyle = col; dessinerEngrenage(c, mx - 36 * u, my + 4 * u, 26 * u, 12, ag, col, 2);
          c.strokeStyle = org; dessinerEngrenage(c, mx + 4 * u, my + 4 * u, 20 * u, 9, -ag * 12 / 9 + .22, org, 2);
          dessinerEngrenage(c, mx + 40 * u, my - 6 * u, 15 * u, 7, ag * 12 / 7 + .1, col, 2);
          if (allume > .5 && Math.random() < .05 * (1 + (reduit ? 0 : 1))) lancerEtincelle(mx - 10 * u, my - 18 * u, '#ffd23d', false);
        }
      }

      // balle lumineuse qui court de l'étage 1 vers le haut
      var bp = prog;
      if (!finale || flash > 0) {
        var k = Math.min(5, Math.floor(bp)), f = bp - k;
        var ky = g.y0 + (5 - k) * fh + fh * .5, kx;
        var dir = k % 2 === 0 ? 1 : -1;
        var gauche = g.x0 + 14, droite = g.x1 - 14;
        var t1 = Math.min(1, f / .75);
        kx = dir > 0 ? gauche + (droite - gauche) * t1 : droite - (droite - gauche) * t1;
        if (f > .75 && k < 5) { var t2 = (f - .75) / .25; ky = ky - fh * t2; kx = dir > 0 ? droite : gauche; }
        if (bp < 6) {
          var gb = c.createRadialGradient(kx, ky, 0, kx, ky, 22);
          gb.addColorStop(0, 'rgba(255,255,255,.95)'); gb.addColorStop(.25, 'rgba(255,138,61,.8)'); gb.addColorStop(1, 'rgba(255,138,61,0)');
          c.fillStyle = gb; c.fillRect(kx - 22, ky - 22, 44, 44);
          if (dt > 0 && Math.random() < .6) lancerEtincelle(kx, ky, '#ff8a3d', false);
        }
      }
      // feu d'artifice discret du final
      if (flash > 0.4 && dt > 0 && Math.random() < .5) lancerEtincelle(g.cx + LM.alea(-30, 30), toit - 26, Math.random() < .5 ? '#35e0ff' : '#ffd23d', true);

      // étincelles
      for (var j = etincelles.length - 1; j >= 0; j--) {
        var p = etincelles[j];
        p.vie -= dt; if (p.vie <= 0) { etincelles.splice(j, 1); continue; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 140 * dt;
        c.globalAlpha = Math.max(0, p.vie / p.max); c.fillStyle = p.c;
        c.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
      }
      c.globalAlpha = 1;
    }

    var raf = 0, dernier = 0, vivant = true, accumule = 0;
    function boucle(t) {
      if (!vivant) return;
      raf = requestAnimationFrame(boucle);
      if (document.hidden) { dernier = t; return; }
      var dt = Math.min(0.05, (t - dernier) / 1000 || 0.016); dernier = t;
      if (reduit) { accumule += dt; if (accumule < .5) return; accumule = 0; dt = 0; cycle = DUREE_CYCLE * .8; temps += 0; dessiner(0); return; }
      temps += dt; cycle += dt;
      dessiner(dt);
    }
    if (reduit) { cycle = DUREE_CYCLE * .8; dessiner(0); }
    raf = requestAnimationFrame(function (t) { dernier = t; boucle(t); });

    /* ---------- interface : titre + menu ---------- */
    var gauche = el('div', 'ac-gauche');
    gauche.appendChild(el('div', 'ac-sur lm-etiquette', 'Sciences et technologie · L\'univers technologique'));
    var h1 = el('h1', 'ac-titre'); h1.setAttribute('aria-label', 'Le Réveil de la Machine');
    function lettres(texte, classe, debut) {
      var l = el('span', 'ac-ligne ' + classe); l.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < texte.length; i++) {
        var s = el('span', 'ac-lettre', texte.charAt(i) === ' ' ? ' ' : texte.charAt(i));
        s.style.setProperty('--d', (debut + i * 0.07 + Math.random() * 0.12).toFixed(2) + 's');
        l.appendChild(s);
      }
      return l;
    }
    h1.appendChild(lettres('LE RÉVEIL', 'ac-l1', 0.5));
    h1.appendChild(lettres('DE LA MACHINE', 'ac-l2', 1.4));
    gauche.appendChild(h1);
    gauche.appendChild(el('p', 'ac-soustitre', 'Six étages en panne. Un carnet à moitié effacé. À toi de tout réparer.'));

    var menu = el('nav', 'ac-menu'); menu.setAttribute('aria-label', 'Menu principal');
    var commence = !!LM.etat.lire('profil.commence', false);
    function jouer() {
      LM.etat.ecrire('profil.commence', true);
      LM.ecrans.aller(LM.ecrans.existe('intro') ? 'intro' : 'hub', { intro: true });
    }
    var bContinuer = LM.ui.bouton('Continuer', function () { LM.ecrans.aller('hub'); }, { style: 'principal', grand: true, icone: 'continuer', desactive: !commence, titre: commence ? '' : 'Aucune partie en cours' });
    var bJouer = LM.ui.bouton(commence ? 'Nouvelle partie' : 'Jouer', function () {
      if (!commence) { jouer(); return; }
      LM.ui.confirmer({ titre: 'Nouvelle partie ?', texte: 'Ta partie actuelle sera effacée (tes options sont conservées). C\'est sûr ?', oui: 'Recommencer', non: 'Annuler', danger: true },
        function () { LM.etat.effacer(null, true); jouer(); });
    }, { style: commence ? null : 'principal', grand: true, icone: 'jouer' });
    var bOpt = LM.ui.bouton('Options', function () { LM.ecrans.aller('options'); }, { grand: true, icone: 'reglages' });
    var bCred = LM.ui.bouton('Crédits', credits, { grand: true, icone: 'info', style: 'discret' });
    if (commence) menu.appendChild(bContinuer);
    menu.appendChild(bJouer);
    if (!commence) menu.appendChild(bContinuer);
    menu.appendChild(bOpt); menu.appendChild(bCred);
    Array.prototype.forEach.call(menu.children, function (b, i) { b.style.setProperty('--d', (2.8 + i * .12) + 's'); b.classList.add('ac-bouton'); });
    gauche.appendChild(menu);
    racine.appendChild(gauche);

    racine.appendChild(el('div', 'ac-version lm-mono', 'v' + LM.version + ' · ' + (LM.etat.stockageDisponible() ? 'sauvegarde auto' : 'sauvegarde indisponible')));

    var focus = commence ? bContinuer : bJouer;
    setTimeout(function () { try { focus.focus({ preventScroll: true }); } catch (e) {} }, 3300);

    // allumage : son à l'apparition du titre
    var tSon = setTimeout(function () { LM.audio.jouer('allume'); }, reduit ? 0 : 500);

    // BOULON commente de temps en temps
    var ordre = REPLIQUES.slice().sort(function () { return Math.random() - .5; }), idx = 0, tRobot, humeurs = ['neutre', 'ennuye', 'malin', 'content'];
    function parler() {
      var h = idx === 0 ? 'content' : LM.piocher(humeurs);
      LM.robot.dire(ordre[idx % ordre.length], { humeur: h, duree: 5200 });
      idx++;
      tRobot = setTimeout(parler, 11000);
    }
    tRobot = setTimeout(parler, reduit ? 600 : 3800);

    function credits() {
      var c1 = el('div', 'ac-credits');
      [['Idée et direction', 'le propriétaire'], ['Programmation', 'Claude (Anthropic), en équipe de Codeurs'], ['Contenu', 'cours « L\'univers technologique »'], ['Technique', 'JavaScript écrit à la main · sons générés par le navigateur · aucun fichier externe'], ['Mascotte', 'BOULON, robot de maintenance (sec, mais sympa)']]
        .forEach(function (p) { var l = el('div', 'ac-cred-ligne'); l.appendChild(el('span', 'lm-etiquette', p[0])); l.appendChild(el('span', null, p[1])); c1.appendChild(l); });
      c1.appendChild(el('p', 'lm-texte2', 'Version ' + LM.version + '. Merci d\'avoir réveillé La Machine.'));
      var f = LM.ui.fenetre({ titre: 'Crédits', contenu: c1, boutons: [{ texte: 'Fermer', style: 'principal' }] });
      LM.robot.dire('Je ne figure pas dans les crédits en gras. Je note.', { humeur: 'ennuye', duree: 4500, position: 'droite' });
      return f;
    }

    racine._nettoyer = function () {
      vivant = false; cancelAnimationFrame(raf); clearTimeout(tRobot); clearTimeout(tSon);
      window.removeEventListener('resize', onResize);
    };
  }

  LM.ecrans.enregistrer('accueil', {
    ouvrir: ouvrir,
    fermer: function () { var r = LM.ecrans.racine(); if (r && r._nettoyer) r._nettoyer(); LM.robot.taire(); }
  });

  /* ---- style propre à l'accueil (injecté une fois) ---- */
  var st = el('style');
  st.textContent =
    '.ac-canvas{position:absolute;inset:0;z-index:1;pointer-events:none}' +
    '.ac-gauche{position:absolute;z-index:3;left:max(4vw,36px);top:50%;transform:translateY(-52%);width:min(760px,46vw)}' +
    '.ac-sur{margin-bottom:.8rem;animation:ac-fondu 1s .2s both}' +
    '.ac-titre{margin:0 0 .9rem;font-weight:900;line-height:1;text-transform:uppercase}' +
    '.ac-ligne{display:block;white-space:nowrap}' +
    '.ac-l1{font-size:clamp(2.2rem,5.6vw,6.2rem);letter-spacing:.1em;color:var(--cyan)}' +
    '.ac-l2{font-size:clamp(1.5rem,3.7vw,4.1rem);letter-spacing:.07em;color:var(--orange);margin-top:.15em}' +
    '.ac-lettre{display:inline-block;opacity:.07;animation:ac-allume 1.1s var(--d) both}' +
    '.ac-l1 .ac-lettre{--glow:rgba(53,224,255,.9)}.ac-l2 .ac-lettre{--glow:rgba(255,138,61,.9)}' +
    '@keyframes ac-allume{0%{opacity:.07;text-shadow:none}8%{opacity:1;text-shadow:0 0 22px var(--glow)}13%{opacity:.1;text-shadow:none}22%{opacity:.9;text-shadow:0 0 18px var(--glow)}27%{opacity:.25}40%,100%{opacity:1;text-shadow:0 0 6px var(--glow),0 0 26px var(--glow)}}' +
    '.ac-soustitre{margin:0 0 1.8rem;color:var(--texte2);font-size:1.125rem;max-width:30em;animation:ac-fondu 1s 2.4s both}' +
    '.ac-menu{display:flex;flex-direction:column;gap:.8rem;width:min(330px,100%)}' +
    '.ac-bouton{justify-content:flex-start;animation:ac-glisse .6s var(--d) cubic-bezier(.2,1.1,.4,1) both}' +
    '.ac-bouton:hover:not(:disabled){padding-left:2.2rem}' +
    '.ac-bouton{transition:padding .2s,transform .12s,box-shadow .2s,background .2s,color .2s}' +
    '.ac-version{position:absolute;z-index:3;right:16px;bottom:10px;font-size:.75rem;color:var(--texte2);opacity:.7}' +
    '@keyframes ac-fondu{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
    '@keyframes ac-glisse{from{opacity:0;transform:translateX(-40px)}to{opacity:1;transform:none}}' +
    '.ac-credits{display:flex;flex-direction:column;gap:.9rem}.ac-cred-ligne{display:flex;flex-direction:column;gap:.1rem;padding-bottom:.7rem;border-bottom:1px dashed rgba(43,110,166,.5)}' +
    '@media (max-width:900px){.ac-gauche{width:calc(100vw - 72px)}}';
  document.head.appendChild(st);
})();
