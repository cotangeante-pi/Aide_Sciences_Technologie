/* deroule.js : l'écran « etage » : enchaîne les pannes (intro, fouille, tableau, réparation, test, fiche, bilan). C4. */
window.LM = window.LM || {};
(function () {
  var E = LM.enquete = LM.enquete || {};
  var u = E.u;

  /* ---------- registre des étages ---------- */
  LM.etages = LM.etages || {};
  var reg = LM.etages._reg = LM.etages._reg || {};
  if (!LM.etages.definir) LM.etages.definir = function (e) { reg[e.id] = e; return e; };
  if (!LM.etages.obtenir) LM.etages.obtenir = function (id) { return reg[id] || null; };
  if (!LM.etages.liste) LM.etages.liste = function () { return Object.keys(reg).map(function (k) { return reg[k]; }).sort(function (a, b) { return (a.numero || 0) - (b.numero || 0); }); };

  function fmt(s) { s = Math.floor(s); var m = Math.floor(s / 60), r = s % 60; return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r; }

  /* ---------- test au banc (repli si LM.meca.banc absent) ---------- */
  function dessinTige(c, t, T, info) {
    var W = 960, Hh = 540, cp = c;
    E.fonds.quai(c, W, Hh, T, { sol: 470 });
    var r = info.rigidite != null ? info.rigidite : 85;
    var phase = t < 1.2 ? 0 : t < 3.2 ? 1 : t < 4.4 ? 2 : 3;
    var ch = t < 1.2 ? Math.max(0, 1 - t / 1.2) : 1;           // chute de la caisse
    var charge = t < 1.2 ? 0 : t < 3.2 ? Math.min(1, (t - 1.2) / .8) : t < 4.4 ? Math.max(0, 1 - (t - 3.2) / .6) : 0;
    var amp = (60 * (1 - r / 100) + 16) * charge;
    var o = { x: 200, y: 240, w: 560, h: 1, epaisseur: 16, couleur: info.couleur || '#cfd9e8' };
    o.pliure = amp; c.save(); E.dessins.tige(c, { x: o.x, y: o.y, w: o.w, h: 1, pliure: amp, epaisseur: 16, couleur: o.couleur }, T); c.restore();
    var ex = o.x + o.w, ey = o.y + amp;
    if (phase < 3) {
      var cy = t < 1.2 ? ey - 90 - ch * 200 : ey - 90, cx = ex - 70;
      E.dessins.caisse(c, { x: cx, y: cy, w: 100, h: 90, etiquette: info.charge || '80 kg' }, T);
      if (charge > .3) { E.fleche(c, cx + 50, cy + 60, cx + 50, cy + 150, '#ff4d5e', 5); c.fillStyle = '#ff4d5e'; c.font = 'bold 16px system-ui'; c.textAlign = 'left'; c.fillText('poids', cx + 62, cy + 135); }
      if (charge > .3) { E.fleche(c, o.x + 10, o.y + 80, o.x + 10, o.y + 20, '#35e0ff', 5); c.fillStyle = '#35e0ff'; c.fillText('appui du mur', o.x + 22, o.y + 70); }
    }
    c.fillStyle = '#e8f1ff'; c.font = 'bold 20px system-ui'; c.textAlign = 'center';
    c.fillText(phase === 0 ? 'On pose la caisse…' : phase === 1 ? 'La tige plie sous la charge (flexion)…' : phase === 2 ? 'On retire la caisse…' : 'La tige est de nouveau droite !', 480, 90);
    return phase;
  }
  function dessinGenerique(c, t, T, info) {
    E.fonds.plan(c, 960, 540, T);
    var on = t > 1.5;
    E.dessins.engrenage(c, { x: 300, y: 180, w: 160, h: 160, dents: 12, vitesse: on ? 1.5 : 0 }, on ? T : 0);
    E.dessins.engrenage(c, { x: 440, y: 230, w: 120, h: 120, dents: 9, vitesse: on ? 1.5 * 160 / 120 : 0, sens: -1 }, on ? T : 0);
    c.fillStyle = on ? '#3dff9a' : '#ff4d5e'; c.beginPath(); c.arc(700, 260, 30, 0, 6.3); c.fill();
    c.fillStyle = '#e8f1ff'; c.font = 'bold 20px system-ui'; c.textAlign = 'center'; c.fillText(on ? 'Ça tourne !' : 'Mise en route…', 480, 90);
    return on ? 3 : 1;
  }

  /* ---------- session d'un étage ---------- */
  E.jouer = function (racine, etage, opts) {
    opts = opts || {};
    if (typeof etage === 'string') etage = LM.etages.obtenir(etage);
    if (!etage) { racine.textContent = 'Étage introuvable.'; return { detruire: function () {} }; }
    var pannes = etage.pannes, P = pannes.length;
    var sansIndice = !!(opts.sansIndice || u.lire('options.sansIndice', false));
    var ecran = u.el('div', 'en-ecran', null, racine);
    var hud = u.el('div', 'en-hud', null, ecran);
    var centre = u.el('div', 'en-centre', null, ecran);
    var bas = u.el('div', 'en-bas', null, ecran);
    var boulon = u.creerBoulon(bas);
    var zoneAction = u.el('div', 'en-action', null, bas);

    var bQuit = u.el('button', 'en-btn petit', '‹ Quitter', hud);
    var t1 = u.el('div', 'en-titre', 'Étage ' + (etage.numero || '') + ' · ' + etage.nom, hud);
    var tPanne = u.el('div', 'en-sous', '', hud);
    var pills = u.el('div', 'en-etapes', null, hud), pl = {};
    [['fouille', 'Fouille'], ['tableau', 'Diagnostic'], ['repar', 'Réparation'], ['test', 'Test']].forEach(function (x) { pl[x[0]] = u.el('div', 'en-etape', x[1], pills); });
    var tIndices = u.el('div', 'en-sous', '', hud);
    var tChrono = u.el('div', 'en-chrono', '00:00', hud);
    var bCarnet = u.el('button', 'en-btn petit', 'Carnet', hud);
    var bAide = u.el('button', 'en-btn petit', '?', hud); bAide.title = 'Aide';
    if (etage.couleur) t1.style.color = etage.couleur;
    if (sansIndice) {   // mode sans indice : pas d'aide de BOULON, pièces d'or ×2
      var bx2 = u.el('span', 'en-x2', '×2', hud); bx2.title = 'Mode sans indice : pas d’aide, pièces d’or ×2';
      bAide.disabled = true; bAide.title = 'Mode sans indice : pas d’aide';
    }

    var module = null, idx = 0, p = null, t0 = 0, enPause = false, chronoOn = false, ferme = false, timers = [];
    var total = { etoiles: 0, pieces: 0, erreurs: 0 };
    var chronoInt = setInterval(function () { if (chronoOn) tChrono.textContent = fmt((performance.now() - t0) / 1000); }, 250);

    function vider() { tutoEnlever(); if (module && module.detruire) module.detruire(); module = null; centre.innerHTML = ''; zoneAction.innerHTML = ''; }
    function action(txt, fn, o) {
      o = o || {}; var b = u.el('button', 'en-btn' + (o.secondaire ? '' : ' principal'), txt, zoneAction); b.disabled = !!o.desactive;
      b.addEventListener('click', function () { if (!b.disabled) fn(b); }); return b;
    }
    function phase(nom) { var ordre = ['fouille', 'tableau', 'repar', 'test']; var k = ordre.indexOf(nom); ordre.forEach(function (n, i) { pl[n].className = 'en-etape' + (i < k ? ' fait' : i === k ? ' actif' : ''); }); }
    function modale(titre, corps, boutons) {
      var v = u.el('div', 'en-voile', null, ecran); v.style.zIndex = 40;
      var m = u.el('div', 'en-modale', null, v); u.el('h3', '', titre, m);
      if (typeof corps === 'string') u.el('p', '', corps, m); else m.appendChild(corps);
      var b = u.el('div', 'en-btns', null, m);
      boutons.forEach(function (x) { var e = u.el('button', 'en-btn' + (x.principal ? ' principal' : x.danger ? ' danger' : ''), x.texte, b); e.addEventListener('click', function () { v.remove(); if (x.fn) x.fn(); }); });
      return v;
    }


    /* ----- tutoriel guidé : toute première panne du jeu (étage 1, panne 1), une seule fois (enquete.tutoFait) ----- */
    var TUTO = {
      fouille: [
        { cible: '.en-scene-zone .en-canvas-cadre', texte: 'Voici la scène de la panne. Survole les objets, puis clique sur ce qui te semble louche : un zoom s’ouvre et tu peux ajouter l’indice à ton dossier.' },
        { cible: '.en-inv', texte: 'Ici, c’est ton dossier d’indices. Chaque indice ajouté s’y range. Clique sur une carte pour la relire.' },
        { cible: '.en-barre .en-btn', texte: 'Le scanner montre ce que l’œil ne voit pas, comme les forces. Allume-le, puis promène le cercle sur les pièces.' }
      ],
      tableau: [{ cible: '.en-planche', texte: 'Voici le tableau d’enquête. Tire un fil rouge depuis la punaise d’un indice jusqu’à l’explication qu’il prouve, puis valide. Les faux amis restent sans fil !' }],
      repar: [{ cible: '.en-etabli', texte: 'À l’atelier, c’est toi qui répares : choisis, range ou relie, avec les mots du cours. Le bouton « Valider » s’allume quand tout est rempli.' }],
      test: [{ cible: '.en-test .en-canvas-cadre', texte: 'Dernière étape : le banc d’essai. On vérifie que ta réparation tient. Regarde bien !', dernier: true }]
    };
    var tuto = { file: [], n: 0, total: 6, cour: null, timer: 0, passe: false };
    function tutoPossible() { return !tuto.passe && etage.id === 'etage1' && idx === 0 && !u.lire('enquete.tutoFait', false); }
    function tutoEnlever() { clearTimeout(tuto.timer); var o = ecran.querySelector('.en-tuto'); if (o) o.remove(); tuto.cour = null; }
    function tutoTerminer() { tuto.passe = true; tuto.file = []; tutoEnlever(); u.ecrire('enquete.tutoFait', true); }
    function tutoPhase(nom) {
      tutoEnlever(); tuto.file = [];
      if (!tutoPossible() || !TUTO[nom]) return;
      tuto.file = TUTO[nom].slice();
      tuto.timer = setTimeout(tutoSuivant, u.reduit() ? 80 : 650);
    }
    function tutoSuivant() {
      var st = tuto.file.shift();
      if (!st) { var fin = tuto.cour && tuto.cour.dernier; tutoEnlever(); if (fin) tutoTerminer(); return; }
      tuto.n++; tuto.cour = st; tutoMontrer(st);
    }
    function tutoMontrer(st) {
      var cible = ecran.querySelector(st.cible), ancien = ecran.querySelector('.en-tuto'); if (ancien) ancien.remove();
      if (!cible) { tutoSuivant(); return; }
      var o = u.el('div', 'en-tuto', null, ecran), E0 = ecran.getBoundingClientRect(), R = cible.getBoundingClientRect();
      var L = R.left - E0.left, T = R.top - E0.top, W = R.width, Hh = R.height, EW = E0.width, EH = E0.height;
      var an = u.el('div', 'en-tuto-anneau', null, o);
      an.style.left = (L - 5) + 'px'; an.style.top = (T - 5) + 'px'; an.style.width = (W + 10) + 'px'; an.style.height = (Hh + 10) + 'px';
      var b = u.el('div', 'en-tuto-bulle', null, o), rob = u.el('div', 'en-tuto-robot', null, b);
      var svgB = boulon.el.querySelector('.en-boulon svg'); if (svgB) rob.appendChild(svgB.cloneNode(true));
      var tx = u.el('div', '', null, b);
      u.el('small', '', 'BOULON · ' + tuto.n + ' / ' + tuto.total, tx); u.el('p', '', st.texte, tx);
      var bt = u.el('div', 'en-btns', null, tx);
      var dernier = !!st.dernier;
      if (!dernier) { var bp = u.el('button', 'en-btn petit', 'Passer le tutoriel', bt); bp.addEventListener('click', function () { tutoTerminer(); }); }
      var bs = u.el('button', 'en-btn principal petit', dernier ? 'Compris' : 'Suivant ▸', bt); bs.addEventListener('click', function () { u.son('clic'); tutoSuivant(); });
      var BW = b.offsetWidth, BH = b.offsetHeight, bx, by, grand = W * Hh > 0.3 * EW * EH;
      if (grand) { bx = L + W / 2 - BW / 2; by = T + Hh - BH - 16; }
      else if (T < EH * 0.2) { bx = L; by = T + Hh + 16; }
      else if (L + W / 2 > EW / 2) { bx = L - BW - 16; by = T + Hh / 2 - BH / 2; }
      else { bx = L + W + 16; by = T + Hh / 2 - BH / 2; }
      b.style.left = Math.max(8, Math.min(EW - BW - 8, bx)) + 'px'; b.style.top = Math.max(8, Math.min(EH - BH - 8, by)) + 'px';
      u.son('dzing');
    }
    window.addEventListener('resize', tutoRedessiner);
    function tutoRedessiner() { if (tuto.cour) { tuto.n--; tutoMontrer(tuto.cour); } }

    bQuit.addEventListener('click', function () {
      modale('Quitter l’étage ?', 'La panne en cours sera à recommencer. Les pannes déjà réparées restent réparées.', [
        { texte: 'Continuer l’enquête' }, { texte: 'Quitter', danger: true, fn: quitter }]);
    });
    bAide.addEventListener('click', function () {
      var ul = u.el('ul'); ['Fouille : survole les objets, clique sur ce qui est louche. Le scanner montre les forces.', 'Diagnostic : relie chaque indice utile à l’explication qu’il prouve. Les faux amis restent sans fil.', 'Réparation : choisis la bonne solution avec les mots du cours.', 'Test : on vérifie que la réparation tient.'].forEach(function (s) { u.el('li', '', s, ul); });
      modale('Comment jouer', ul, [{ texte: 'Compris', principal: true }]);
    });
    bCarnet.addEventListener('click', function () {
      // règle §9 : les mots du cours de la panne EN COURS n'y sont pas (ils donneraient la réponse) ; seulement ceux des pannes déjà réparées
      var d = u.el('div'); var ids = [];
      for (var k = 0; k < idx; k++) (pannes[k].fiches || pannes[k].notionsDebloquees || []).forEach(function (n) { if (ids.indexOf(n) < 0) ids.push(n); });
      if (!ids.length) u.el('p', '', 'Ton carnet de cette enquête est vide pour l’instant : les mots du cours s’y ajoutent quand une panne est réparée.', d);
      else u.el('p', '', 'Les mots du cours des pannes déjà réparées :', d);
      ids.forEach(function (n) { var no = u.notion(n); var q = u.el('p', '', '', d); u.el('b', '', no.terme + ' : ', q); q.appendChild(document.createTextNode(no.definition || '')); });
      modale('Carnet de l’inventeur', d, [{ texte: 'Fermer', principal: true }]);
    });

    function quitter() {
      if (opts.surQuitter) { opts.surQuitter(); return; }
      if (LM.ecrans && LM.ecrans.aller && !opts.local) LM.ecrans.aller('hub'); else { vider(); boulon.dire('À bientôt !'); }
    }

    /* ----- déroulé d'une panne ----- */
    function ctxBase() { return { boulon: boulon, sansIndice: sansIndice }; }
    function demarrerPanne(i) {
      idx = i; var pa = pannes[i];
      p = { erreurs: 0, indices: 0, trouves: [], choix: [] };
      tPanne.textContent = 'Panne ' + (i + 1) + ' / ' + P; tIndices.textContent = '';
      chronoOn = false; tChrono.textContent = '00:00';
      ['fouille', 'tableau', 'repar', 'test'].forEach(function (n) { pl[n].className = 'en-etape'; });
      vider();
      var v = u.el('div', 'en-vue en-intro', null, centre);
      u.el('div', 'num', 'PANNE ' + (i + 1) + ' SUR ' + P, v);
      u.el('h1', '', pa.titre, v);
      var pis = u.el('div', 'en-pistes', null, v);
      pannes.forEach(function (_, k) { u.el('i', k < i ? 'fait' : k === i ? 'cour' : '', null, pis); });
      u.el('p', '', pa.intro || '', v);
      // BOULON ne parle qu'au 1er passage de chaque panne (mémorisé sous enquete.introVue ; ancienne sauvegarde sans erreur)
      var cleVue = (etage.id || 'etage') + '/' + (pa.id || i), dejaVue = false;
      try {
        var vues = (LM.etat && LM.etat.lire && LM.etat.lire('enquete.introVue', null)) || {};
        if (typeof vues !== 'object') vues = {};
        dejaVue = !!vues[cleVue];
        if (!dejaVue) { vues[cleVue] = 1; LM.etat.ecrire('enquete.introVue', vues); }
      } catch (e) { dejaVue = false; }
      if (!dejaVue) boulon.dire(pa.boulonIntro || 'Une nouvelle panne. Les mains dans les poches, on regarde d’abord, on touche après.');
      action('Enquêter ▸', function () { t0 = performance.now(); chronoOn = true; fouille(); });
    }
    function fouille() {
      vider(); phase('fouille'); var pa = pannes[idx];
      var c = ctxBase(); c.deja = p.trouves;
      c.surIndice = function () { p.indices++; };
      var bSuite = null;
      c.surCompte = function (n, tot, req) { tIndices.textContent = 'Indices ' + n + '/' + tot; p.trouves = module ? module.trouves() : p.trouves; if (bSuite) { bSuite.disabled = n < req; bSuite.textContent = n >= req ? 'Ouvrir le tableau d’enquête ▸' : 'Encore ' + (req - n) + ' indice' + (req - n > 1 ? 's' : '') + ' à trouver'; } };
      c.surTrouve = function () { p.trouves = module.trouves(); };
      module = E.fouille.creer(centre, pa, c);
      bSuite = action('Encore ' + module.requis + ' indice' + (module.requis > 1 ? 's' : '') + ' à trouver', function () { p.trouves = module.trouves(); tableau(); }, { desactive: true });
      c.surCompte(module.trouves().length, module.total, module.requis);
      tutoPhase('fouille');
    }
    function tableau() {
      var pa = pannes[idx]; var tr = p.trouves.slice(); vider(); phase('tableau');
      var bV, mod;
      var c = ctxBase(); c.trouves = tr;
      c.surErreur = function (n) { p.erreurs += n; };
      c.surFin = function (info) { zoneAction.innerHTML = ''; action('Direction l’atelier ▸', function () { reparation(0); }); };
      c.surManque = function () { };
      module = mod = E.tableau.creer(centre, pa, c);
      action('‹ Retourner fouiller', function () { fouille(); }, { secondaire: true });
      bV = action('Valider le diagnostic', function () { mod.valider(); });
      tutoPhase('tableau');
    }
    function reparation(k) {
      var pa = pannes[idx], liste = pa.reparations || [pa.reparation]; vider(); phase('repar');
      var c = ctxBase();
      c.surErreur = function () { p.erreurs++; };
      c.surFin = function (info) { if (info.choix && info.choix.length) p.choix = p.choix.concat(info.choix); if (k + 1 < liste.length) reparation(k + 1); else test(); };
      var et = liste[k]; if (liste.length > 1) { et = Object.assign({}, et); et.titre = (et.titre || 'Atelier') + '  (' + (k + 1) + '/' + liste.length + ')'; }
      module = E.reparation.creer(centre, et, c);
      if (k === 0) tutoPhase('repar');
    }
    function test() {
      var pa = pannes[idx], te = pa.test || { type: 'generique' }; vider(); phase('test');
      var v = u.el('div', 'en-vue en-test', null, centre);
      u.el('h2', '', te.titre || 'Test au banc d’essai', v);
      var cadre = u.el('div', 'en-canvas-cadre', null, v);
      var cv = u.el('canvas', '', null, cadre); cv.width = 960; cv.height = 540;
      var verdict = u.el('div', 'en-verdict', '', v);
      function ajusterTest() {   // le cadre garde le rapport 16/9 et tient dans la zone, à toute taille d'écran
        var cs = getComputedStyle(v), px = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight), py = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), g = parseFloat(cs.rowGap) || 10;
        var h2 = v.querySelector('h2'), libre = v.clientHeight - py - h2.offsetHeight - verdict.offsetHeight - 2 * g, larg = v.clientWidth - px;
        var max = 50 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16);   // 50 rem au plus
        var k = Math.min(larg / 960, libre / 540, max / 960); if (k > 0) { cadre.style.width = Math.floor(960 * k) + 'px'; cadre.style.height = Math.floor(540 * k) + 'px'; }
      }
      ajusterTest(); window.addEventListener('resize', ajusterTest);
      var roTest = window.ResizeObserver ? new ResizeObserver(ajusterTest) : null; if (roTest) roTest.observe(v);
      var raf = 0, actif = true, c = cv.getContext('2d');
      module = { detruire: function () { actif = false; cancelAnimationFrame(raf); window.removeEventListener('resize', ajusterTest); if (roTest) roTest.disconnect(); } };
      var rig = te.rigidite; var optChoisie = null;
      if (rig == null) { (pa.reparations || [pa.reparation]).forEach(function (r) { if (r.options) r.options.forEach(function (o) { if (p.choix.indexOf(o.id) >= 0 && o.rigidite != null) rig = o.rigidite; }); }); }
      var info = { rigidite: rig, charge: te.charge, couleur: (function () { var cc; (pa.reparations || [pa.reparation]).forEach(function (r) { if (r.options) r.options.forEach(function (o) { if (p.choix.indexOf(o.id) >= 0 && o.couleur) cc = o.couleur; }); }); return cc; })() };
      var fait = false, tDebut = 0;
      function fin(ok) {
        if (fait) return; fait = true;
        verdict.className = 'en-verdict ' + (ok ? 'ok' : 'ko'); verdict.textContent = ok ? (te.reussite || 'TEST RÉUSSI') : 'TEST RATÉ'; if (te.surReussite) { try { te.surReussite(); } catch (e) {} }
        u.son(ok ? 'victoire' : 'casse');
        ecran.appendChild(u.el('div', 'en-flash'));
        setTimeout(function () { var f = ecran.querySelector('.en-flash'); if (f) f.remove(); }, 900);
        boulon.dire(te.boulonReussite || 'Ça tient ! Joli travail, apprenti.', { humeur: 'content' });
        zoneAction.innerHTML = ''; action('Continuer ▸', function () { fiche(); });
      }
      var bancOk = false, perso = te.type === 'perso' && typeof te.scene === 'function';
      if (te.banc && LM.meca && LM.meca.banc) {
        try { LM.meca.banc(cv, { pieces: te.banc.pieces || te.banc, duree: te.duree || 6, surFin: function (r) { fin(!r || r.ok !== false); } }); bancOk = true; } catch (e) { bancOk = false; }
      }
      boulon.dire(te.boulonAvant || 'Banc d’essai prêt. On vérifie que la réparation tient.');
      function boucle(now) {
        if (!actif) return;
        if (!bancOk && tDebut) {
          var t = (now - tDebut) / 1000;
          if (perso) te.scene(c, t, now / 1000, info); else (te.type === 'flexion' ? dessinTige : dessinGenerique)(c, t, now / 1000, info);
          if (t > (te.duree || 5) && !fait) fin(true);
        } else if (!bancOk) { if (perso) te.scene(c, 0, now / 1000, info); else (te.type === 'flexion' ? dessinTige : dessinGenerique)(c, 4.6, now / 1000, info); }
        raf = requestAnimationFrame(boucle);
      }
      raf = requestAnimationFrame(boucle);
      if (!bancOk) action('Lancer le test', function (b) { b.disabled = true; tDebut = performance.now(); u.son('vrrr'); boulon.dire(te.boulonPendant || 'Test en cours… regarde bien la tige.', { humeur: 'pense' }); });
      tutoPhase('test');
    }
    function fiche() {
      var pa = pannes[idx], ids = pa.fiches || pa.notionsDebloquees || []; vider();
      var v = u.el('div', 'en-vue en-bilan', null, centre);
      boulon.dire('Une fiche vient de se recoller dans ton carnet.', { humeur: 'content' });
      var fait = false;
      function suite() { if (fait) return; fait = true; bilan(); }
      var S = LM.savoir || {}, animee = !!S.ficheAnimee, aMontrer = [];
      ids.forEach(function (id) {
        var deja = false; try { deja = !!(S.estDebloquee && S.estDebloquee(id)); } catch (e) {}
        if (!animee || deja) aMontrer.push(id);
      });
      try { ids.forEach(function (id) { if (S.ficheDebloquee) S.ficheDebloquee(id); }); } catch (e) {}
      if (animee && aMontrer.length < ids.length) u.el('h1', '', 'Fiche' + (ids.length - aMontrer.length > 1 ? 's' : '') + ' recollée' + (ids.length - aMontrer.length > 1 ? 's' : '') + ' dans le carnet', v);
      var rangee = u.el('div', 'en-fiches', null, v);
      aMontrer.forEach(function (id) {
        var n = u.notion(id), f = u.el('div', 'en-fiche', null, rangee);
        u.el('div', 'en-ruban', null, f); u.el('small', '', 'FICHE DU CARNET', f); u.el('h2', '', n.terme, f); u.el('p', '', n.definition || '', f);
        if (n.exemple) u.el('p', 'ex', 'Exemple : ' + n.exemple, f);
        u.el('div', 'en-recolle', 'RECOLLÉE', f); u.son('page');
      });
      if (!ids.length) u.el('h1', '', 'Panne réparée', v);
      action('Continuer ▸', suite);
    }
    function bilan() {
      if (tutoPossible()) tutoTerminer();
      chronoOn = false; var pa = pannes[idx], secondes = (performance.now() - t0) / 1000;
      var fautes = p.erreurs + p.indices, et = fautes === 0 ? 3 : fautes <= 2 ? 2 : 1;
      var pieces = 20 + et * 15 + (pa.pieces || 0);
      total.etoiles += et; total.pieces += pieces; total.erreurs += p.erreurs;
      try { if (LM.profil && LM.profil.ajouterOr) LM.profil.ajouterOr(pieces, etage.id + ':' + pa.id); } catch (e) {}
      vider(); var v = u.el('div', 'en-vue en-bilan', null, centre);
      u.el('h1', '', 'Panne réparée !', v);
      var st = u.el('div', 'en-etoiles', null, v);
      for (var k = 0; k < 3; k++) { (function (k) { var s = u.el('div', 'en-etoile', '★', st); if (k < et) setTimeout(function () { s.classList.add('on'); u.son('dzing'); }, u.reduit() ? 0 : 500 + k * 450); })(k); }
      var rc = u.el('div', 'en-recomp', null, v);
      [['Pièces d’or', '+' + pieces], ['Temps', fmt(secondes)], ['Erreurs', String(p.erreurs)], ['Indices demandés', String(p.indices)]].forEach(function (x) { var d = u.el('div', '', null, rc); u.el('small', '', x[0], d); u.el('strong', '', x[1], d); });
      if (!u.reduit()) for (var q = 0; q < 14; q++) { var pc = u.el('div', 'en-pieces', '●', v); pc.style.color = '#ffd23d'; pc.style.left = (45 + Math.random() * 10) + '%'; pc.style.top = '60%'; pc.style.setProperty('--dx', (Math.random() * 400 - 200) + 'px'); pc.style.setProperty('--dy', (-80 - Math.random() * 200) + 'px'); pc.style.animationDelay = (q * 0.05) + 's'; }
      // sauvegarde
      var cle = 'etages.' + etage.id + '.pannes.' + pa.id, ancien = u.lire(cle, null);
      u.ecrire(cle, { etoiles: Math.max(et, ancien && ancien.etoiles || 0), temps: ancien && ancien.temps ? Math.min(ancien.temps, Math.round(secondes)) : Math.round(secondes), erreurs: p.erreurs });
      if (opts.surPanne) { try { opts.surPanne({ etage: etage.id, panne: pa.id, etoiles: et, pieces: pieces, temps: secondes, erreurs: p.erreurs }); } catch (e) {} }
      boulon.dire(et === 3 ? 'Zéro faute. Je vais devoir te trouver un vrai défi.' : 'Panne réparée. ' + (p.erreurs ? 'On peut faire plus propre, mais ça tourne.' : 'Propre !'), { humeur: 'content' });
      if (idx + 1 < P) action('Panne suivante ▸', function () { demarrerPanne(idx + 1); });
      else if (etage.testFinal && E.chaineFinale) action('Test de fin d’étage ▸', testFinal);
      else action('Terminer l’étage ▸', finEtage);
      action('Rejouer cette panne', function () { demarrerPanne(idx); }, { secondaire: true });
    }
    function testFinal() {
      var tf = etage.testFinal; vider(); chronoOn = false;
      ['fouille', 'tableau', 'repar', 'test'].forEach(function (n) { pl[n].className = 'en-etape fait'; });
      tPanne.textContent = 'Test de fin d’étage'; tIndices.textContent = '';
      var v = u.el('div', 'en-vue en-final-intro', null, centre);
      u.el('div', 'num', 'TEST DE FIN D’ÉTAGE', v); u.el('h1', '', tf.titre || 'La réaction en chaîne', v); u.el('p', '', tf.intro || '', v);
      boulon.dire(tf.boulonIntro || 'Dernier test : la bille doit aller jusqu’au bout.');
      action('C’est parti ▸', function () {
        vider();
        var c = ctxBase();
        c.surFin = function (info) {
          total.erreurs += info.erreurs; total.bonus = (total.bonus || 0) + info.bonus; total.pieces += info.bonus;
          u.ecrire('etages.' + etage.id + '.testFinal', { erreurs: info.erreurs });
          try { var P2 = LM.profil; if (P2) { if (P2.ajouterOr) P2.ajouterOr(info.bonus, etage.id + ':test'); else if (P2.gagner) P2.gagner(info.bonus); } } catch (e) {}
          zoneAction.innerHTML = ''; action('Terminer l’étage ▸', finEtage);
        };
        module = E.chaineFinale.creer(centre, tf, c);
      });
    }
    function finEtage() {
      u.ecrire('etages.' + etage.id + '.termine', true);
      if (etage.numero) u.ecrire('etages.e' + etage.numero + '.repare', true);
      if (opts.surFin) { opts.surFin(total); return; }
      vider(); var v = u.el('div', 'en-vue en-bilan', null, centre);
      u.el('h1', '', 'Étage réparé !', v);
      var rc = u.el('div', 'en-recomp', null, v);
      [['Étoiles', total.etoiles + ' / ' + (P * 3)], ['Pièces d’or', '+' + total.pieces], ['Erreurs', String(total.erreurs)]].concat(total.bonus ? [['Bonus du test', '+' + total.bonus]] : []).forEach(function (x) { var d = u.el('div', '', null, rc); u.el('small', '', x[0], d); u.el('strong', '', x[1], d); });
      u.son('victoire'); boulon.dire('L’étage s’allume. La Machine ronronne un peu plus fort.', { humeur: 'content' });
      if (LM.ecrans && LM.ecrans.aller && !opts.local) action('Retour à La Machine ▸', function () { LM.ecrans.aller('hub'); });
      else action('Rejouer l’étage', function () { total = { etoiles: 0, pieces: 0, erreurs: 0 }; demarrerPanne(0); });
    }

    var depart = opts.panne;
    if (depart == null) { depart = 0; for (var q = 0; q < P; q++) { if (!u.lire('etages.' + etage.id + '.pannes.' + pannes[q].id, null)) { depart = q; break; } if (q === P - 1) depart = 0; } }
    demarrerPanne(depart);
    return {
      detruire: function () { ferme = true; clearInterval(chronoInt); window.removeEventListener('resize', tutoRedessiner); vider(); boulon.detruire(); ecran.remove(); },
      etat: function () { return { panne: idx, erreurs: p && p.erreurs }; },
      // pour les tests : saute directement à une phase de la panne en cours (fouille, tableau, repar, test, fiche, bilan)
      aller: function (ph, k) {
        if (!p) return false;
        if (ph === 'fouille') fouille();
        else if (ph === 'tableau') { p.trouves = (pannes[idx].indices || []).map(function (i) { return i.id; }); tableau(); }
        else if (ph === 'repar') reparation(k || 0);
        else if (ph === 'test') test();
        else if (ph === 'final') testFinal();
        else if (ph === 'fiche') fiche();
        else if (ph === 'bilan') bilan();
        else return false;
        return true;
      }
    };
  };

  /* ---------- l'écran « etage » (C1) ---------- */
  var session = null, enregistre = false;
  function enregistrer() {
    if (enregistre || !(LM.ecrans && LM.ecrans.enregistrer)) return;
    enregistre = true;
    LM.ecrans.enregistrer('etage', {
      ouvrir: function (racine, params) {
        params = params || {};
        racine.innerHTML = '';
        session = E.jouer(racine, params.etage || params.id || (params.numero ? 'etage' + params.numero : null) || (LM.etages.liste()[0] || {}).id, { panne: params.panne });
      },
      fermer: function () { if (session) session.detruire(); session = null; }
    });
  }
  E.enregistrerEcran = enregistrer;
  E.sessionCourante = function () { return session; };
  enregistrer();
  document.addEventListener('DOMContentLoaded', enregistrer);
  setTimeout(enregistrer, 0);
})();
