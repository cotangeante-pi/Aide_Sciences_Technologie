/* reparation.js : l'ATELIER. Types : choisir (cartes), ordre (gamme), relier (paires), chaine (chaîne d'énergie). C4. */
window.LM = window.LM || {};
(function () {
  var E = LM.enquete = LM.enquete || {};
  var u = E.u;

  function secouer(e) { e.classList.remove('en-secoue'); void e.offsetWidth; e.classList.add('en-secoue'); }
  function notionsRate(etape, extra) { (extra || etape.notions || []).forEach(function (n) { u.rate(n); }); }
  function notionsReussi(etape, extra) { (extra || etape.notions || []).forEach(function (n) { u.reussi(n); }); }
  function defDe(ids) { return ids && ids.length ? ' Rappel du cours — ' + u.definition(ids[0]) : ''; }

  var types = {};

  /* ---------- CHOISIR parmi des cartes ---------- */
  types.choisir = function (zone, etape, ctx, api) {
    var opts = etape.options, nombre = etape.nombre || 1, sel = [], erreurs = 0, fini = false;
    var grille = u.el('div', 'en-grille', null, zone), cartes = {};
    var ordre = etape.melanger === false ? opts : u.melanger(opts);
    ordre.forEach(function (o) {
      var k = u.el('div', 'en-opt', null, grille); cartes[o.id] = k;
      if (o.couleur && String(o.couleur).indexOf('url(') >= 0) { var p = u.el('div', 'en-pastille', null, k); p.style.background = o.couleur; }   // seulement une vraie vignette (icône du matériau) ; une simple couleur pourrait donner la réponse
      u.el('b', '', o.titre, k);
      if (o.detail) u.el('div', 'en-det', o.detail, k);
      if (o.stats) for (var s in o.stats) {
        var l = u.el('div', 'en-stat', null, k); u.el('span', 'l', s, l);
        var b = u.el('span', 'b', null, l), i = u.el('i', '', null, b); i.style.width = '0%';
        (function (i, v) { setTimeout(function () { i.style.width = v + '%'; }, 60); })(i, o.stats[s]);
      }
      // (pas de puces de notions : elles donneraient la réponse avant que le joueur réponde)
      k.addEventListener('click', function (ev) {
        if (fini || k.classList.contains('mauvais')) return;
        if ((ev.target.className || '') === 'en-chip') return;
        var i = sel.indexOf(o.id);
        if (i >= 0) sel.splice(i, 1); else { sel.push(o.id); if (sel.length > nombre) { cartes[sel.shift()].classList.remove('sel'); } }
        k.classList.toggle('sel', sel.indexOf(o.id) >= 0); u.son('clic');
        api.etat(sel.length === nombre);
      });
    });
    api.valider = function () {
      if (fini || sel.length !== nombre) { ctx.boulon.dire(nombre > 1 ? 'Choisis ' + nombre + ' cartes.' : 'Choisis une carte avant de valider.', { humeur: 'pense' }); return; }
      var mauvais = sel.filter(function (id) { return !opts.filter(function (o) { return o.id === id; })[0].bon; });
      var manque = opts.filter(function (o) { return o.bon && sel.indexOf(o.id) < 0; });
      if (!mauvais.length && !manque.length) {
        fini = true; sel.forEach(function (id) { cartes[id].classList.remove('sel'); cartes[id].classList.add('bon'); u.el('div', 'en-coche', '✓', cartes[id]); });
        u.son('ok'); sel.forEach(function (id) { notionsReussi(etape, opts.filter(function (o) { return o.id === id; })[0].notions); }); notionsReussi(etape);
        ctx.boulon.dire(etape.reussite || 'Bon choix !', { humeur: 'content' });
        api.dernierChoix = sel.slice(); api.fini(erreurs);
      } else {
        erreurs++; u.son('erreur');
        var m = opts.filter(function (o) { return o.id === (mauvais[0] || sel[0]); })[0];
        (mauvais.length ? mauvais : sel).forEach(function (id) { var k = cartes[id]; secouer(k); k.classList.remove('sel'); k.classList.add('mauvais'); });
        sel = sel.filter(function (id) { return mauvais.indexOf(id) < 0; });
        notionsRate(etape, m.notions && m.notions.length ? m.notions : null); notionsRate(etape);
        ctx.boulon.dire((m.pourquoi || 'Ce n’est pas le bon choix.') + defDe(m.notions || etape.notions), { humeur: 'triste' });
        api.etat(sel.length === nombre); if (ctx.surErreur) ctx.surErreur();
      }
    };
  };

  /* ---------- ORDRE (gamme) et CHAINE (énergie) : même moteur ---------- */
  function moteurOrdre(zone, etape, ctx, api, horizontal) {
    var els = etape.elements, N = els.length, erreurs = 0, fini = false;
    var slots = [], verrou = {};
    for (var q0 = 0; q0 < N; q0++) slots.push(undefined);
    function plein() { for (var q = 0; q < N; q++) if (!slots[q]) return false; return true; }   // (Array.every saute les cases vides : piège)
    var pool = els.map(function (e) { return e.id; });
    pool = (function () { var m, k = 0; do { m = u.melanger(pool); k++; } while (m.every(function (id, i) { return id === els[i].id; }) && k < 20); return m; })();
    function elem(id) { for (var i = 0; i < N; i++) if (els[i].id === id) return els[i]; }

    var racine = u.el('div', horizontal ? '' : 'en-ordre', null, zone), zonePool, zoneSlots, zs = [];
    if (horizontal) {
      var ch = u.el('div', 'en-chaine', null, racine);
      u.el('div', 'en-bout', etape.depart || 'DÉPART', ch);
      for (var i = 0; i < N; i++) {
        u.el('div', 'en-fleche', '➜', ch);
        var z = u.el('div', 'z', null, ch); z.dataset.i = i; zs.push(z);
      }
      u.el('div', 'en-fleche', '➜', ch);
      u.el('div', 'en-bout fin', etape.arrivee || 'ARRIVÉE', ch);
      zonePool = u.el('div', 'en-pile', null, racine); zonePool.style.cssText = 'margin-top:24px;flex-direction:row;flex-wrap:wrap;justify-content:center';
      u.el('h4', '', etape.titrePile || 'Maillons disponibles', zonePool).style.width = '100%';
    } else {
      zonePool = u.el('div', 'en-pile', null, racine); u.el('h4', '', etape.titrePile || 'Étapes à remettre en ordre', zonePool);
      zoneSlots = u.el('div', 'en-slots', null, racine); u.el('h4', '', etape.titreOrdre || 'Gamme de fabrication', zoneSlots);
      for (var j = 0; j < N; j++) {
        var s = u.el('div', 'en-slot', null, zoneSlots); u.el('div', 'n', String(j + 1), s);
        var zz = u.el('div', 'z', null, s); zz.dataset.i = j; zs.push(zz);
      }
    }
    function tuile(id, lock) {
      var e = elem(id), t = u.el('div', 'en-tuile' + (lock ? ' ok' : ''));
      u.el('b', '', e.texte, t); if (e.detail) u.el('span', '', e.detail, t);
      t.dataset.id = id;
      if (!lock) u.glisser(t, {
        actif: function () { return !fini; },
        bouge: function (ev) { var c = document.elementFromPoint(ev.clientX, ev.clientY); zs.forEach(function (z) { z.classList.toggle('cible', !!c && (z === c || z.contains(c))); }); },
        fin: function (ev, c) {
          zs.forEach(function (z) { z.classList.remove('cible'); });
          var z = c && c.closest && c.closest('.z');
          if (z) placer(id, +z.dataset.i); else if (c && c.closest && c.closest('.en-pile')) retirer(id);
        },
        clic: function () { if (slots.indexOf(id) >= 0) retirer(id); else { var f = slots.indexOf(undefined); for (var q = 0; q < N; q++) if (!slots[q]) { f = q; break; } placer(id, f); } }
      });
      return t;
    }
    function retirer(id) { var i = slots.indexOf(id); if (i >= 0 && !verrou[id]) { slots[i] = undefined; pool.push(id); u.son('clic'); rendre(); } }
    function placer(id, i) {
      if (i < 0 || verrou[slots[i]]) return;
      var d = slots.indexOf(id); if (d >= 0) slots[d] = undefined; else pool.splice(pool.indexOf(id), 1);
      var occ = slots[i]; if (occ) pool.push(occ);
      slots[i] = id; u.son('clic'); rendre();
    }
    function rendre() {
      Array.prototype.slice.call(zonePool.querySelectorAll('.en-tuile')).forEach(function (t) { t.remove(); });
      pool.forEach(function (id) { zonePool.appendChild(tuile(id)); });
      zs.forEach(function (z, i) { z.innerHTML = ''; if (slots[i]) z.appendChild(tuile(slots[i], verrou[slots[i]])); });
      api.etat(plein());
    }
    rendre();
    api.valider = function () {
      if (fini) return;
      if (!plein()) { ctx.boulon.dire('Il reste des cases vides : place toutes les cartes avant de valider.', { humeur: 'pense' }); return; }
      var faux = [];
      for (var i = 0; i < N; i++) {
        var t = zs[i].querySelector('.en-tuile');
        if (slots[i] === els[i].id) { verrou[slots[i]] = true; t.classList.add('ok'); } else { faux.push(i); t.classList.add('faux'); secouer(t); }
      }
      if (!faux.length) {
        fini = true; u.son('ok'); notionsReussi(etape); rendre();
        if (horizontal) zs.forEach(function (z, i) { setTimeout(function () { z.classList.add('en-pulse'); u.son('dzing'); }, u.reduit() ? 0 : i * 450); });
        ctx.boulon.dire(etape.reussite || 'Parfait, tout est dans le bon ordre !', { humeur: 'content' });
        api.fini(erreurs, horizontal ? N * 450 : 0);
      } else {
        erreurs++; u.son('erreur'); notionsRate(etape);
        var e0 = els[faux[0]];
        ctx.boulon.dire((e0.indice || etape.indice || 'Pas tout à fait : ' + faux.length + ' carte' + (faux.length > 1 ? 's' : '') + ' mal placée' + (faux.length > 1 ? 's' : '') + '.') + defDe(etape.notions), { humeur: 'triste' });
        setTimeout(function () { faux.forEach(function (i) { pool.push(slots[i]); slots[i] = undefined; }); rendre(); }, u.reduit() ? 0 : 1100);
        if (ctx.surErreur) ctx.surErreur();
      }
    };
  }
  types.ordre = function (z, e, c, a) { moteurOrdre(z, e, c, a, false); };
  types.chaine = function (z, e, c, a) { moteurOrdre(z, e, c, a, true); };

  /* ---------- RELIER ---------- */
  types.relier = function (zone, etape, ctx, api) {
    var paires = etape.paires, N = paires.length, erreurs = 0, fini = false, sel = null;
    var racine = u.el('div', 'en-relier', null, zone);
    var cg = u.el('div', 'c g', null, racine), cd = u.el('div', 'c d', null, racine);
    var svg = u.svg('svg', { 'class': 'en-svg' }, racine);
    var gauche = [], droite = [], liens = [];
    paires.forEach(function (p, i) {
      var t = u.el('div', 'en-tuile en-c-g', null, cg); u.el('b', '', p.gauche, t); if (p.detailG) u.el('span', '', p.detailG, t);
      u.el('div', 'en-point', null, t); t.dataset.i = i; gauche.push(t);
    });
    var ordreD = u.melanger(paires.map(function (p, i) { return i; }));
    ordreD.forEach(function (i) {
      var t = u.el('div', 'en-tuile en-c-d', null, cd); u.el('b', '', paires[i].droite, t); if (paires[i].detailD) u.el('span', '', paires[i].detailD, t);
      u.el('div', 'en-point', null, t); t.dataset.i = i; droite[i] = t;
    });
    function ctr(el) { var r = el.querySelector('.en-point').getBoundingClientRect(), p = racine.getBoundingClientRect(); return { x: r.left + r.width / 2 - p.left, y: r.top + r.height / 2 - p.top }; }
    function lienDe(g) { for (var i = 0; i < liens.length; i++) if (liens[i].g === g) return liens[i]; }
    function enlever(g) { var l = lienDe(g); if (l && !l.ok) { l.p.remove(); liens.splice(liens.indexOf(l), 1); } }
    function lier(g, d) {
      if (fini) return; var ex = lienDe(g); if (ex && ex.ok) return;
      enlever(g);
      liens.forEach(function (l) { if (l.d === d && !l.ok) { l.p.remove(); liens.splice(liens.indexOf(l), 1); } });
      var l = { g: g, d: d, ok: false, p: u.svg('path', { 'class': 'en-lien' }, svg) }; liens.push(l); u.son('page'); trace(l, true);
      sel = null; gauche.forEach(function (t) { t.classList.remove('sel'); }); api.etat(liens.length === N);
    }
    function trace(l, anim) { var a = ctr(gauche[l.g]), b = ctr(droite[l.d]); l.p.setAttribute('d', u.chemin(a.x, a.y, b.x, b.y, 10)); if (anim) u.dessinerFil(l.p); }
    var temp = null;
    gauche.forEach(function (t, g) {
      u.glisser(t, {
        fantome: false, actif: function () { return !fini && !(lienDe(g) && lienDe(g).ok); },
        debut: function () { enlever(g); temp = u.svg('path', { 'class': 'en-lien' }, svg); },
        bouge: function (e) { var a = ctr(t), r = racine.getBoundingClientRect(); temp.setAttribute('d', u.chemin(a.x, a.y, e.clientX - r.left, e.clientY - r.top, 10)); },
        fin: function (e, c) { if (temp) { temp.remove(); temp = null; } var d = c && c.closest && c.closest('.en-c-d'); if (d) lier(g, +d.dataset.i); },
        clic: function () { sel = (sel === g ? null : g); gauche.forEach(function (x, i) { x.classList.toggle('sel', i === sel); }); u.son('clic'); }
      });
    });
    droite.forEach(function (t, d) { t.addEventListener('click', function () { if (sel != null) lier(sel, d); }); });
    api.valider = function () {
      if (fini) return;
      if (liens.length < N) { ctx.boulon.dire('Relie toutes les cases (clique à gauche, puis à droite).', { humeur: 'pense' }); return; }
      var faux = liens.filter(function (l) { return !l.ok && l.g !== l.d; });
      liens.forEach(function (l) { if (!l.ok && l.g === l.d) { l.ok = true; l.p.setAttribute('class', 'en-lien ok'); gauche[l.g].classList.add('ok'); droite[l.d].classList.add('ok'); } });
      if (!faux.length) { fini = true; u.son('ok'); notionsReussi(etape); ctx.boulon.dire(etape.reussite || 'Tout est bien relié !', { humeur: 'content' }); api.fini(erreurs); return; }
      erreurs++; u.son('erreur'); notionsRate(etape);
      faux.forEach(function (l) { l.p.setAttribute('class', 'en-lien faux'); secouer(gauche[l.g]); secouer(droite[l.d]); gauche[l.g].classList.add('faux');
        setTimeout(function () { gauche[l.g].classList.remove('faux'); if (liens.indexOf(l) >= 0) { l.p.remove(); liens.splice(liens.indexOf(l), 1); api.etat(false); } }, u.reduit() ? 0 : 1300); });
      var f0 = faux[0], p0 = paires[f0.g];
      ctx.boulon.dire((p0.pourquoi || 'Cette paire ne va pas ensemble : « ' + p0.gauche + ' » ne correspond pas à « ' + paires[f0.d].droite + ' ».') + defDe(etape.notions), { humeur: 'triste' });
      if (ctx.surErreur) ctx.surErreur();
    };
    setTimeout(function () { liens.forEach(function (l) { trace(l); }); }, 50);
  };


  /* ---------- TRIER : ranger des objets dans des bacs (bacs:[{id,titre,notion,couleur}], objets:[{id,texte,bac,pourquoi}]) ---------- */
  types.trier = function (zone, etape, ctx, api) {
    var bacs = etape.bacs, objets = etape.objets, N = objets.length, place = {}, verrou = {}, erreurs = 0, fini = false, sel = null;
    var racine = u.el('div', 'en-trier', null, zone);
    var rangeeBacs = u.el('div', 'en-bacs', null, racine), zb = {};
    if (etape.colonnes) rangeeBacs.style.gridTemplateColumns = 'repeat(' + etape.colonnes + ',1fr)';
    bacs.forEach(function (b) {
      var k = u.el('div', 'en-bac', null, rangeeBacs); k.dataset.id = b.id; if (b.couleur) k.style.setProperty('--bc', b.couleur);
      var h = u.el('div', 'en-bac-t', null, k); u.el('b', '', b.titre, h);
      if (b.detail) u.el('small', '', b.detail, h);   // la définition du cours n'est montrée qu'après l'erreur (rappel)
      zb[b.id] = u.el('div', 'en-bac-c', null, k);
      k.addEventListener('click', function (ev) { if (sel && !fini) { var o = sel; sel = null; mettre(o, b.id); } });
    });
    var pool = u.el('div', 'en-pool', null, racine); u.el('h4', '', 'À ranger', pool);
    var lot = u.el('div', 'en-pool-l', null, pool);
    function obj(id) { for (var i = 0; i < N; i++) if (objets[i].id === id) return objets[i]; }
    function mettre(id, bacId) { if (verrou[id]) return; place[id] = bacId; u.son('clic'); rendre(); }
    function reprendre(id) { if (verrou[id]) return; delete place[id]; u.son('clic'); rendre(); }
    function puce(o) {
      var t = u.el('div', 'en-tuile en-puce' + (verrou[o.id] ? ' ok' : '') + (sel === o.id ? ' sel' : ''));
      u.el('b', '', o.texte, t); if (o.detail) u.el('span', '', o.detail, t); t.dataset.id = o.id;
      if (!verrou[o.id]) u.glisser(t, {
        actif: function () { return !fini; },
        bouge: function (ev) { var c = document.elementFromPoint(ev.clientX, ev.clientY); Array.prototype.forEach.call(rangeeBacs.children, function (k) { k.classList.toggle('cible', !!c && k.contains(c)); }); },
        fin: function (ev, c) {
          Array.prototype.forEach.call(rangeeBacs.children, function (k) { k.classList.remove('cible'); });
          var k = c && c.closest && c.closest('.en-bac');
          if (k) { sel = null; mettre(o.id, k.dataset.id); } else if (c && c.closest && c.closest('.en-pool')) { sel = null; reprendre(o.id); }
        },
        clic: function () { if (place[o.id]) { if (sel) { var s2 = sel; sel = null; mettre(s2, place[o.id]); } else reprendre(o.id); } else { sel = (sel === o.id ? null : o.id); u.son('clic'); rendre(); } }
      });
      return t;
    }
    var ordre = u.melanger(objets.map(function (o) { return o.id; }));
    function rendre() {
      lot.innerHTML = ''; bacs.forEach(function (b) { zb[b.id].innerHTML = ''; });
      ordre.forEach(function (id) { var o = obj(id); if (!place[id]) lot.appendChild(puce(o)); else zb[place[id]].appendChild(puce(o)); });
      if (!lot.children.length) u.el('div', 'en-vide', 'Tout est rangé. Vérifie, puis valide.', lot);
      api.etat(Object.keys(place).length === N);
    }
    rendre();
    api.valider = function () {
      if (fini) return;
      if (Object.keys(place).length < N) { ctx.boulon.dire('Il reste des objets sur le tapis : range-les tous avant de valider.', { humeur: 'pense' }); return; }
      var faux = objets.filter(function (o) { return !verrou[o.id] && place[o.id] !== o.bac; });
      objets.forEach(function (o) { if (!verrou[o.id] && place[o.id] === o.bac) verrou[o.id] = true; });
      rendre();
      if (!faux.length) {
        fini = true; u.son('ok'); notionsReussi(etape); bacs.forEach(function (b) { if (b.notion) u.reussi(b.notion); });
        ctx.boulon.dire(etape.reussite || 'Tout est bien rangé !', { humeur: 'content' }); api.fini(erreurs); return;
      }
      erreurs++; u.son('erreur');
      faux.forEach(function (o) { var t = zone.querySelector('.en-tuile[data-id="' + o.id + '"]'); if (t) { t.classList.add('faux'); secouer(t); } });
      var o0 = faux[0], bonBac = bacs.filter(function (b) { return b.id === o0.bac; })[0];
      faux.forEach(function (o) { var b = bacs.filter(function (x) { return x.id === o.bac; })[0]; if (b && b.notion) u.rate(b.notion); });
      ctx.boulon.dire((o0.pourquoi || ('« ' + o0.texte + ' » ne va pas dans ce bac.')) + (bonBac && bonBac.notion ? ' Rappel du cours — ' + u.definition(bonBac.notion) : ''), { humeur: 'triste' });
      setTimeout(function () { faux.forEach(function (o) { delete place[o.id]; }); rendre(); }, u.reduit() ? 0 : 1300);
      if (ctx.surErreur) ctx.surErreur();
    };
  };

  /* ---------- COMPLETER : un texte à trous (texte avec {a}, {b}…, trous:{a:'idMot'}, mots:[{id,texte}]) ---------- */
  types.completer = function (zone, etape, ctx, api) {
    var trous = etape.trous, mots = etape.mots, rempli = {}, verrou = {}, erreurs = 0, fini = false, sel = null, cles = Object.keys(trous);
    var racine = u.el('div', 'en-completer', null, zone);
    var feuille = u.el('div', 'en-note', null, racine);
    if (etape.entete) u.el('div', 'en-note-t', etape.entete, feuille);
    var corps = u.el('p', 'en-note-c', null, feuille), els = {};
    String(etape.texte).split(/(\{[a-z0-9]+\})/).forEach(function (m) {
      var mm = /^\{([a-z0-9]+)\}$/.exec(m);
      if (!mm) { corps.appendChild(document.createTextNode(m)); return; }
      var id = mm[1], t = u.el('span', 'en-trou', null, corps); t.dataset.id = id; els[id] = t;
      t.addEventListener('click', function () { if (fini || verrou[id]) return; if (rempli[id]) { delete rempli[id]; u.son('clic'); rendre(); } else if (sel) { poser(sel, id); } });
    });
    var banque = u.el('div', 'en-mots', null, racine);
    function mot(id) { for (var i = 0; i < mots.length; i++) if (mots[i].id === id) return mots[i]; }
    function poser(mid, tid) {
      Object.keys(rempli).forEach(function (k) { if (rempli[k] === mid) delete rempli[k]; });
      if (rempli[tid] && !verrou[tid]) delete rempli[tid];
      rempli[tid] = mid; sel = null; u.son('clic'); rendre();
    }
    var ordre = u.melanger(mots.map(function (m) { return m.id; }));
    function rendre() {
      banque.innerHTML = '';
      var utilises = Object.keys(rempli).map(function (k) { return rempli[k]; });
      ordre.forEach(function (id) {
        if (utilises.indexOf(id) >= 0) return;
        var m = mot(id), b = u.el('div', 'en-mot' + (sel === id ? ' sel' : ''), m.texte, banque); b.dataset.id = id;
        u.glisser(b, {
          actif: function () { return !fini; },
          bouge: function (ev) { var c = document.elementFromPoint(ev.clientX, ev.clientY); cles.forEach(function (k) { els[k].classList.toggle('cible', !!c && (c === els[k])); }); },
          fin: function (ev, c) { cles.forEach(function (k) { els[k].classList.remove('cible'); }); var t = c && c.closest && c.closest('.en-trou'); if (t && !verrou[t.dataset.id]) poser(id, t.dataset.id); },
          clic: function () { sel = (sel === id ? null : id); u.son('clic'); rendre(); }
        });
      });
      cles.forEach(function (k) {
        var t = els[k]; t.textContent = rempli[k] ? mot(rempli[k]).texte : '';
        t.className = 'en-trou' + (rempli[k] ? ' plein' : '') + (verrou[k] ? ' ok' : '') + (sel && !rempli[k] ? ' attend' : '');
      });
      api.etat(cles.every(function (k) { return !!rempli[k]; }));
    }
    rendre();
    api.valider = function () {
      if (fini) return;
      if (!cles.every(function (k) { return !!rempli[k]; })) { ctx.boulon.dire('Il reste des trous : remplis-les tous avant de valider.', { humeur: 'pense' }); return; }
      var faux = cles.filter(function (k) { return rempli[k] !== trous[k]; });
      cles.forEach(function (k) { if (rempli[k] === trous[k]) verrou[k] = true; });
      rendre();
      if (!faux.length) { fini = true; u.son('ok'); notionsReussi(etape); ctx.boulon.dire(etape.reussite || 'La note est reconstituée !', { humeur: 'content' }); api.fini(erreurs); return; }
      erreurs++; u.son('erreur'); notionsRate(etape);
      faux.forEach(function (k) { els[k].classList.add('faux'); secouer(els[k]); });
      var k0 = faux[0], pq = etape.pourquoi && etape.pourquoi[k0];
      ctx.boulon.dire((pq || 'Ce mot ne va pas ici : relis la définition.') + defDe(etape.notions), { humeur: 'triste' });
      setTimeout(function () { faux.forEach(function (k) { delete rempli[k]; }); rendre(); }, u.reduit() ? 0 : 1300);
      if (ctx.surErreur) ctx.surErreur();
    };
  };

  E.reparation = {
    types: types,   // permet aux étages d'ajouter leurs propres types (ex. « placer » dans etage3-dessins.js)
    // ctx : { boulon, surFin({erreurs}), surErreur }
    creer: function (conteneur, etape, ctx) {
      var vue = u.el('div', 'en-vue en-repar', null, conteneur);
      u.el('h2', '', etape.titre || 'À l’atelier', vue);
      u.el('div', 'en-consigne', etape.consigne || '', vue);
      var zone = u.el('div', 'en-etabli', null, vue);
      var btns = u.el('div', 'en-btns', null, vue); btns.style.cssText = 'display:flex;justify-content:flex-end;gap:10px';
      var bV = u.el('button', 'en-btn principal', etape.boutonValider || 'Valider la réparation', btns); bV.disabled = true;
      var api = {
        valider: null,
        etat: function (pret) { bV.disabled = !pret; },
        fini: function (erreurs, delai) { bV.disabled = true; setTimeout(function () { ctx.surFin({ erreurs: erreurs, choix: api.dernierChoix || [] }); }, (u.reduit() ? 0 : 1100) + (delai || 0)); }
      };
      var f = types[etape.type]; if (!f) { u.el('div', 'en-vide', 'Type de réparation inconnu : ' + etape.type, zone); return { detruire: function () { vue.remove(); } }; }
      f(zone, etape, ctx, api);
      bV.addEventListener('click', function () { if (api.valider) api.valider(); });
      ctx.boulon.dire(etape.boulon || etape.consigne || 'À toi de réparer.');
      return { detruire: function () { vue.remove(); }, el: vue, valider: function () { api.valider(); } };
    }
  };
})();
