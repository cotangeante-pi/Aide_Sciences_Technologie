/* tableau.js : le TABLEAU D'ENQUÊTE (relier les indices aux explications avec des fils rouges). C4. */
window.LM = window.LM || {};
(function () {
  var E = LM.enquete = LM.enquete || {};
  var u = E.u;

  E.tableau = {
    // ctx : { boulon, trouves:[ids], surFin(info), surRetour(), sansIndice }
    creer: function (conteneur, panne, ctx) {
      var diag = panne.diagnostic, exps = diag.explications, indices = ctx.trouves.map(function (id) { return (panne.indices || []).filter(function (i) { return i.id === id; })[0]; }).filter(Boolean);   // dans l'ordre où le joueur les a trouvés (pas l'ordre des données)
      var liens = [], erreurs = 0, selection = null, fini = false, trace = null;
      function appuis(ind) { return ind.appui == null ? [] : [].concat(ind.appui); }
      function trouverExp(id) { for (var i = 0; i < exps.length; i++) if (exps[i].id === id) return exps[i]; }

      var vue = u.el('div', 'en-vue en-tableau', null, conteneur);
      var haut = u.el('div', 'en-tab-haut', null, vue);
      u.el('h2', '', 'Tableau d’enquête : ' + (diag.question || 'Qu’est-ce qui a cassé ?'), haut);
      var aide = u.el('div', 'en-aide', 'Tire un fil rouge depuis la punaise d’un indice jusqu’à l’explication qu’il prouve (ou clique l’indice, puis l’explication). Un indice peut porter plusieurs fils.', haut);
      var planche = u.el('div', 'en-planche', null, vue);
      var cg = u.el('div', 'en-col g', null, planche); u.el('h4', '', 'Indices', cg);
      var cd = u.el('div', 'en-col d', null, planche); u.el('h4', '', 'Explications possibles', cd);
      var svg = u.svg('svg', { 'class': 'en-svg' }, planche);

      var cartesI = {}, cartesE = {};
      indices.forEach(function (ind, i) {
        var k = u.el('div', 'en-ci', null, cg); k.style.setProperty('--r', ((i % 3) - 1) * 0.9 + 'deg');
        k.dataset.id = ind.id;
        u.el('b', '', ind.titre || ind.nom, k); u.el('span', '', ind.resume || ind.texte, k);
        var pin = u.el('div', 'en-pin', null, k); pin.dataset.id = ind.id;
        cartesI[ind.id] = { el: k, pin: pin, ind: ind };
        k.addEventListener('click', function (ev) { if (fini || k.classList.contains('ok')) return; choisir(ind.id); });
        u.glisser(pin, {
          fantome: false, actif: function () { return !fini && !k.classList.contains('ok'); },
          debut: function () { trace = u.svg('path', { 'class': 'en-fil trace' }, svg); },
          bouge: function (e) { var a = centre(pin), r = planche.getBoundingClientRect(); trace.setAttribute('d', u.chemin(a.x, a.y, e.clientX - r.left, e.clientY - r.top)); },
          fin: function (e, cible) {
            if (trace) { trace.remove(); trace = null; }
            var ce = cible && cible.closest && cible.closest('.en-ce'); if (ce) relier(ind.id, ce.dataset.id);
          },
          clic: function () { if (!fini) choisir(ind.id); }
        });
      });
      u.melanger(exps).forEach(function (ex, i) {
        var k = u.el('div', 'en-ce', null, cd); k.style.setProperty('--r', ((i % 3) - 1) * -0.8 + 'deg');
        k.dataset.id = ex.id;
        u.el('span', '', ex.texte, k);
        // (pas de puces de notions ici : elles donneraient la réponse ; elles arrivent après la validation)
        u.el('div', 'en-pin', null, k);
        cartesE[ex.id] = { el: k, ex: ex };
        k.addEventListener('click', function (ev) { if (fini || (ev.target.className || '').indexOf('chip') >= 0) return; if (selection) relier(selection, ex.id); });
      });

      function centre(el) { var r = el.getBoundingClientRect(), p = planche.getBoundingClientRect(); return { x: r.left + r.width / 2 - p.left, y: r.top + r.height / 2 - p.top }; }
      function choisir(id) {
        if (selection === id) { selection = null; } else { selection = id; u.son('clic'); }
        for (var k in cartesI) cartesI[k].el.classList.toggle('sel', k === selection);
        for (var j in cartesE) cartesE[j].el.classList.toggle('cible', !!selection);
        if (selection) ctx.boulon.dire('Maintenant clique l’explication que cet indice prouve.', { son: false });
      }
      function liensDe(ind) { return liens.filter(function (l) { return l.ind === ind; }); }
      function lienDe(ind) { return liensDe(ind)[0]; }
      function retirerLien(l) {
        if (!l || l.ok || liens.indexOf(l) < 0) return;
        l.path.remove(); if (l.x) l.x.remove(); liens.splice(liens.indexOf(l), 1); majBouton();
      }
      function majCarte(id) {   // 'ok' : tous les fils attendus sont validés ; 'part' : au moins un fil validé
        var ind = cartesI[id].ind, bons = liensDe(id).filter(function (l) { return l.ok; });
        var tous = appuis(ind).length > 0 && appuis(ind).every(function (a) { return bons.some(function (l) { return l.exp === a; }); });
        cartesI[id].el.classList.toggle('ok', tous); cartesI[id].el.classList.toggle('part', !tous && bons.length > 0);
      }
      function traceLien(l, anime) {
        var a = centre(cartesI[l.ind].pin), b = centre(cartesE[l.exp].el.querySelector('.en-pin'));
        l.path.setAttribute('d', u.chemin(a.x, a.y, b.x, b.y));
        if (anime) u.dessinerFil(l.path);
        if (l.x) { l.x.remove(); l.x = null; }
        if (!l.ok && !l.faux) {
          var len = l.path.getTotalLength(), m = l.path.getPointAtLength(len / 2);
          var g = u.svg('g', { 'class': 'en-fil-x', transform: 'translate(' + m.x + ',' + m.y + ')' }, svg);
          u.svg('circle', { r: 11 }, g); var tx = u.svg('text', {}, g); tx.textContent = '×';
          g.addEventListener('click', function () { retirerLien(l); u.son('clic'); });
          l.x = g;
        }
      }
      function relier(ind, exp) {
        if (liens.some(function (x) { return x.ind === ind && x.exp === exp; })) {   // ce fil existe déjà
          selection = null; for (var k0 in cartesI) cartesI[k0].el.classList.remove('sel'); for (var j0 in cartesE) cartesE[j0].el.classList.remove('cible');
          ctx.boulon.dire('Ce fil est déjà tendu entre ces deux cartes.', { humeur: 'pense' }); return;
        }
        var l = { ind: ind, exp: exp, ok: false, faux: false, path: u.svg('path', { 'class': 'en-fil' }, svg) };
        liens.push(l); selection = null;
        for (var k in cartesI) cartesI[k].el.classList.remove('sel');
        for (var j in cartesE) cartesE[j].el.classList.remove('cible');
        u.son('page');
        traceLien(l, true);
        setTimeout(function () { if (!l.ok && !l.faux && liens.indexOf(l) >= 0) traceLien(l, false); }, 650);
        majBouton();
      }
      var dens = 1;
      function tenir() {   // réduit la taille du texte des cartes jusqu'à ce que tout tienne sans défilement
        dens = 1; planche.style.setProperty('--dens', 1);
        for (var n = 0; n < 12 && dens > 0.55 && (cg.scrollHeight > cg.clientHeight + 1 || cd.scrollHeight > cd.clientHeight + 1); n++) { dens = Math.round((dens - 0.05) * 100) / 100; planche.style.setProperty('--dens', dens); }
      }
      function tout() { tenir(); liens.forEach(function (l) { traceLien(l, false); }); }
      window.addEventListener('resize', tout);
      function retracer() { liens.forEach(function (l) { traceLien(l, false); }); }
      cg.addEventListener('scroll', retracer); cd.addEventListener('scroll', retracer);

      var vraiesNecessaires = exps.filter(function (e) { return (panne.indices || []).some(function (i) { return appuis(i).indexOf(e.id) >= 0; }); });

      function nonLies() { return indices.filter(function (i) { return !i.leurre && !lienDe(i.id); }); }
      function majBouton() { if (ctx.surEtat) ctx.surEtat(liens.length, nonLies().length); }

      function expliquer(l) {
        var ind = cartesI[l.ind].ind, ex = trouverExp(l.exp), txt;
                if (ind.leurre) txt = (ind.pourquoiLeurre || 'Cet indice est un faux ami : il n’explique pas la panne.');
        else if (ind.pourquoiPas && ind.pourquoiPas[l.exp]) txt = ind.pourquoiPas[l.exp];
        if (!txt) {
          if (vraies(l.exp)) txt = 'Cette explication est juste pour la panne, mais pas pour CET indice. Relis-le : ' + (ind.resume || ind.texte);
          else txt = (ex.pourquoi || 'Cette explication ne colle pas avec les indices.');
        }
        var def = ex.notions && ex.notions[0] ? u.definition(ex.notions[0]) : '';
        if (def && !vraies(l.exp)) txt += ' Rappel du cours — ' + def;
        return txt;
      }
      function vraies(id) { return vraiesNecessaires.some(function (e) { return e.id === id; }); }

      var pasValides = 0;
      function valider() {
        if (fini) return;
        var sans = nonLies();
        var faux = liens.filter(function (l) {
          if (l.ok) return false;
          var ind = cartesI[l.ind].ind; return ind.leurre || appuis(ind).indexOf(l.exp) < 0;
        });
        var bons = liens.filter(function (l) { return !l.ok && faux.indexOf(l) < 0; });
        bons.forEach(function (l, i) {
          l.ok = true; l.path.setAttribute('class', 'en-fil ok');
          if (l.x) { l.x.remove(); l.x = null; }
          majCarte(l.ind); cartesE[l.exp].el.classList.add('ok');
          var ce0 = cartesE[l.exp]; if (!ce0.puces) ce0.puces = u.chips(ce0.el, ce0.ex.notions);   // récompense : les mots du cours, après coup
          tout();
          var ind = cartesI[l.ind].ind; (ind.notions || []).concat((trouverExp(l.exp) || {}).notions || []).forEach(function (n) { u.reussi(n); });
        });
        if (bons.length) u.son('ok');
        if (faux.length) {
          erreurs += faux.length; u.son('erreur');
          faux.forEach(function (l) {
            l.faux = true; l.path.setAttribute('class', 'en-fil faux'); if (l.x) { l.x.remove(); l.x = null; }
            var ci = cartesI[l.ind].el, ce = cartesE[l.exp].el;
            [ci, ce].forEach(function (e) { e.classList.remove('en-secoue'); void e.offsetWidth; e.classList.add('en-secoue'); });
            var ind = cartesI[l.ind].ind, bonne = null; appuis(ind).forEach(function (a) { if (!bonne) bonne = trouverExp(a); });
            (bonne && bonne.notions || ind.notions || []).forEach(function (n) { u.rate(n); });
            if (!bonne) (trouverExp(l.exp).notions || []).forEach(function (n) { u.rate(n); });
            setTimeout(function () { if (liens.indexOf(l) >= 0) { l.path.remove(); liens.splice(liens.indexOf(l), 1); [ci, ce].forEach(function (e) { e.classList.remove('en-secoue'); }); majBouton(); } }, 1400);
          });
          ctx.boulon.dire(expliquer(faux[0]), { humeur: 'triste' });
          if (ctx.surErreur) ctx.surErreur(faux.length);
          return;
        }
        if (sans.length) {
          ctx.boulon.dire('Il reste ' + sans.length + ' indice' + (sans.length > 1 ? 's' : '') + ' sans fil. Chaque indice utile doit prouver une explication. (Un faux ami peut rester sans fil.)', { humeur: 'pense' });
          return;
        }
        if (!liens.length) { ctx.boulon.dire('Relie d’abord au moins un indice à une explication.', { humeur: 'pense' }); return; }
        // toutes les explications vraies sont-elles appuyées ?
        var manque = vraiesNecessaires.filter(function (e) { return !liens.some(function (l) { return l.exp === e.id; }); });
        if (manque.length) {
          ctx.boulon.dire('Bien joué, mais une explication juste n’a aucun fil : « ' + manque[0].texte + ' » Il te manque un indice : retourne fouiller.', { humeur: 'pense' });
          if (ctx.surManque) ctx.surManque(manque);
          return;
        }
        fini = true;
        var t = u.el('div', 'en-tampon', 'DIAGNOSTIC VALIDÉ', planche);
        u.son('victoire');
        ctx.boulon.dire(diag.conclusion || 'Diagnostic posé ! Il ne reste qu’à réparer.', { humeur: 'content' });
        if (ctx.surFin) setTimeout(function () { ctx.surFin({ erreurs: erreurs }); }, 300);
        if (ctx.surValide) ctx.surValide();
      }
      tout();
      ctx.boulon.dire(diag.intro || 'Voilà le tableau. Chaque indice doit prouver UNE explication, avec les mots du cours. Attention aux faux amis !');
      setTimeout(tout, 80);
      return {
        valider: valider, erreurs: function () { return erreurs; }, fini: function () { return fini; },
        detruire: function () { window.removeEventListener('resize', tout); vue.remove(); }, el: vue
      };
    }
  };
})();
