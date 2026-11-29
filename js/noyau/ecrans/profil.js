/* profil.js : LM.profil (pseudo, thème de l'établi, pièces d'or, rang, état des étages) + écran « profil » (C1) */
window.LM = window.LM || {};
(function () {
  'use strict';
  var el = LM.el;

  /* ---------- les six étages (données fixes ; LM.etages, s'il connaît l'étage, a le dernier mot) ---------- */
  var ETAGES = [
    { n: 1, nom: 'Le quai de chargement', court: 'Quai', couleur: '#35e0ff', chapitres: [1, 2], pannes: 4, sujet: 'matériaux, schémas, cahier des charges' },
    { n: 2, nom: 'La presse', court: 'Presse', couleur: '#ff8a3d', chapitres: [3], pannes: 4, sujet: 'forces, contraintes, déformations' },
    { n: 3, nom: 'Le bras articulé', court: 'Bras', couleur: '#3dff9a', chapitres: [4, 9], pannes: 4, sujet: 'liaisons, guidages, machines simples' },
    { n: 4, nom: 'La chaîne de montage', court: 'Chaîne', couleur: '#ffd23d', chapitres: [5, 6, 7], pannes: 4, sujet: 'systèmes, composantes, gamme de fabrication' },
    { n: 5, nom: 'La centrale', court: 'Centrale', couleur: '#ff5fc8', chapitres: [8], pannes: 4, sujet: 'formes et transformations de l\'énergie' },
    { n: 6, nom: 'La salle des engrenages', court: 'Engrenages', couleur: '#b48cff', chapitres: [10, 11], pannes: 4, sujet: 'transmission et transformation du mouvement' }
  ];
  var RANGS = [
    { nom: 'Apprenti', etages: 0, etoiles: 0, fiches: 0 },
    { nom: 'Technicien', etages: 1, etoiles: 6, fiches: 0 },
    { nom: 'Ingénieur', etages: 3, etoiles: 24, fiches: 12 },
    { nom: 'Ingénieur en chef', etages: 6, etoiles: 54, fiches: 40 }
  ];
  var THEMES = [
    { id: 'cyan', nom: 'Cyan', couleur: '#35e0ff' }, { id: 'orange', nom: 'Orange', couleur: '#ff8a3d' },
    { id: 'vert', nom: 'Vert', couleur: '#3dff9a' }, { id: 'violet', nom: 'Violet', couleur: '#b48cff' },
    { id: 'rose', nom: 'Rose', couleur: '#ff6bd0' }, { id: 'jaune', nom: 'Jaune', couleur: '#ffd23d' }
  ];

  function lire(c, d) { return LM.etat.lire(c, d); }
  function nbObj(o) { return o && typeof o === 'object' ? Object.keys(o).length : 0; }

  var P = LM.profil = {
    ETAGES: ETAGES, RANGS: RANGS, THEMES: THEMES,
    pseudo: function () { var p = lire('profil.pseudo', ''); return (typeof p === 'string' && p.trim()) ? p.trim() : 'Apprenti'; },
    pseudoDefini: function () { var p = lire('profil.pseudo', ''); return typeof p === 'string' && !!p.trim(); },
    definirPseudo: function (t) { LM.etat.ecrire('profil.pseudo', String(t || '').replace(/\s+/g, ' ').trim().slice(0, 16)); },
    theme: function () { var id = lire('profil.theme', 'cyan'); return THEMES.filter(function (t) { return t.id === id; })[0] || THEMES[0]; },
    definirTheme: function (id) { LM.etat.ecrire('profil.theme', id); P.appliquer(); LM.emettre('theme', id); },
    /* si le rang a monté depuis la dernière fois : écran de montée de rang (une seule fois par rang). Renvoie true si affiché. */
    verifierRang: function (surFin) {
      var r = P.rang(), vu = lire('profil.rangVu', 0) || 0;
      if (r.indice > vu) {
        LM.etat.ecrire('profil.rangVu', r.indice);
        if (LM.recompenses) { LM.recompenses.montrerRang(r.indice, surFin); return true; }
      } else if (r.indice < vu) LM.etat.ecrire('profil.rangVu', r.indice);
      return false;
    },
    /* la couleur d'accent change --cyan et --accent : tout le jeu suit */
    appliquer: function () {
      var c = P.theme().couleur, s = document.documentElement.style;
      s.setProperty('--cyan', c); s.setProperty('--accent', c);
    },
    accent: function () { return P.theme().couleur; },

    /* ---------- pièces d'or : UNE seule caisse, sauvée sous profil.or ---------- */
    /* migration (une seule fois) : ce qui existait (20 + 15 par étoile pour chaque panne enregistrée + ancien bonus) devient le solde */
    _migrer: function () {
      if (lire('profil.orMigre', false)) return;
      var tot = 0;
      for (var i = 1; i <= 6; i++) {
        var ps = lire('etages.etage' + i + '.pannes', {}) || {};
        Object.keys(ps).forEach(function (k) { tot += 20 + 15 * ((ps[k] && ps[k].etoiles) || 0); });
      }
      tot += lire('profil.bonus', 0) || 0;
      var deja = lire('profil.or', 0) || 0;
      LM.etat.ecrire('profil.or', Math.max(deja, tot));
      LM.etat.ecrire('profil.orGagne', Math.max(lire('profil.orGagne', 0) || 0, tot));
      LM.etat.ecrire('profil.bonus', undefined);
      LM.etat.ecrire('profil.orMigre', true);
    },
    or: function () { P._migrer(); return Math.max(0, Math.round(lire('profil.or', 0) || 0)); },
    pieces: function () { return P.or(); },
    /* mode « sans indice » : option globale, pièces d'or x2 pour les pannes d'étage */
    sansIndice: function () { return !!lire('options.sansIndice', false); },
    definirSansIndice: function (v) { LM.etat.ecrire('options.sansIndice', !!v); },
    /* mode présentation (démo) : tout est ouvert, sans toucher à la vraie progression (état séparé options.demo) */
    demo: function () { return !!lire('options.demo', false); },
    definirDemo: function (v) { LM.etat.ecrire('options.demo', !!v); LM.emettre('demo', !!v); },
    /* compte à rebours de la fête de la ville : J-6 au départ, baisse d'un jour par étage réparé (vraie progression, démo comprise), J-0 quand les six sont réparés */
    jours: function () { var n = 0; try { for (var i = 1; i <= 6; i++) if (P.etage(i).repare) n++; } catch (e) { n = 0; } return Math.max(0, 6 - n); },
    /* la relance est ouverte : les 6 étages réparés pour de vrai, ou la démo */
    relanceOuverte: function () { if (P.demo()) return true; for (var i = 1; i <= 6; i++) if (!P.etage(i).repare) return false; return true; },
    /* le bac à sable est ouvert : étage 3 réparé, ou la démo */
    bacOuvert: function () { return P.demo() || P.etage(3).repare; },
    multiplicateurOr: function (source) { return (P.sansIndice() && /^etage/.test(String(source || ''))) ? 2 : 1; },
    /* ajouterOr(n, source) : crédite n pièces (x2 en mode sans indice pour une source « etageN:… »), joue le « +n » qui vole vers le compteur.
       Renvoie le montant réellement crédité. */
    ajouterOr: function (n, source) {
      P._migrer();
      n = Math.round(+n || 0); if (n <= 0) return 0;
      n *= P.multiplicateurOr(source);
      LM.etat.ecrire('profil.or', P.or() + n);
      LM.etat.ecrire('profil.orGagne', (lire('profil.orGagne', 0) || 0) + n);
      LM.emettre('or', { n: n, total: P.or(), source: source || '' });
      if (LM.recompenses) LM.recompenses.volerOr(n, source); else LM.emettre('or-arrive', { n: n, total: P.or() });
      return n;
    },
    /* depenser(n) : true si le solde suffit */
    depenser: function (n) {
      n = Math.round(+n || 0); if (n <= 0 || P.or() < n) return false;
      LM.etat.ecrire('profil.or', P.or() - n); LM.emettre('or-arrive', { n: -n, total: P.or() }); return true;
    },
    gagner: function (n) { P.ajouterOr(n, 'bonus'); return P.or(); },

    /* ---------- chronos et records ---------- */
    /* chrono(etage, panne, ms) : enregistre si c'est un record ; sans ms, renvoie le meilleur (ms ou null).
       Avec ms : { ms, meilleur, precedent, premier, record } ; record = on a battu un chrono existant */
    chrono: function (etage, panne, ms) {
      var cle = 'profil.chronos.' + etage + '.' + panne, ancien = lire(cle, null);
      if (typeof ancien !== 'number') ancien = null;
      if (ms == null) return ancien;
      ms = Math.round(+ms || 0);
      var r = { ms: ms, meilleur: ancien, precedent: ancien, premier: false, record: false };
      if (ms <= 0) return r;
      if (ancien === null) { r.premier = true; r.meilleur = ms; LM.etat.ecrire(cle, ms); }
      else if (ms < ancien) { r.record = true; r.meilleur = ms; LM.etat.ecrire(cle, ms); }
      if (r.premier || r.record) LM.emettre('chrono', { etage: etage, panne: panne, ms: ms, record: r.record, precedent: ancien });
      return r;
    },
    chronos: function (etage) { return lire('profil.chronos.' + etage, {}) || {}; },
    /* « 1:05 » (ms -> minutes:secondes) */
    formaterChrono: function (ms) { var s = Math.round(ms / 1000), m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; },

    /* état d'un étage (1 à 6) */
    etage: function (n) {
      var d = ETAGES[n - 1], id = 'etage' + n;
      var def = LM.etages && LM.etages.obtenir ? LM.etages.obtenir(id) : null;
      var total = def && def.pannes ? def.pannes.length : d.pannes;
      var ps = lire('etages.' + id + '.pannes', {}) || {};
      var faites = 0, etoiles = 0, temps = 0;
      Object.keys(ps).forEach(function (k) { faites++; etoiles += (ps[k] && ps[k].etoiles) || 0; temps += (ps[k] && ps[k].temps) || 0; });
      faites = Math.min(faites, total);
      var repare = !!lire('etages.' + id + '.termine', false) || (!!def && faites >= total);
      var meilleur = lire('etages.' + id + '.meilleur', null);
      var chr = lire('profil.chronos.' + id, {}) || {}, ck = Object.keys(chr).filter(function (k) { return typeof chr[k] === 'number'; });
      var chronoPanne = ck.length ? Math.min.apply(null, ck.map(function (k) { return chr[k]; })) / 1000 : null;
      if (ck.length && ck.length >= total) { meilleur = ck.reduce(function (a, k) { return a + chr[k]; }, 0) / 1000; }
      return {
        numero: n, id: id, nom: (def && def.nom) || d.nom, court: d.court, couleur: d.couleur, sujet: d.sujet,
        chapitres: (def && def.chapitres) || d.chapitres, disponible: !!def,
        debloque: n === 1 || P.demo() || P.etage(n - 1).repare, repare: repare,
        pannes: repare ? total : faites, pannesTotal: total, etoiles: etoiles, etoilesMax: total * 3,
        temps: Math.round(temps), meilleur: typeof meilleur === 'number' ? Math.round(meilleur) : null, chronoPanne: chronoPanne === null ? null : Math.round(chronoPanne), chronos: chr
      };
    },
    stats: function () {
      var s = { etagesRepares: 0, etoiles: 0, etoilesMax: 0, pannes: 0, pannesTotal: 0, temps: 0, etagesEquiv: 0 };
      for (var i = 1; i <= 6; i++) {
        var e = P.etage(i);
        if (e.repare) s.etagesRepares++;
        s.etoiles += e.etoiles; s.etoilesMax += e.etoilesMax; s.pannes += e.pannes; s.pannesTotal += e.pannesTotal; s.temps += e.temps;
        s.etagesEquiv += e.pannesTotal ? e.pannes / e.pannesTotal : 0;
      }
      s.pieces = P.or();
      s.fiches = LM.savoir && LM.savoir.nbDebloquees ? LM.savoir.nbDebloquees() : 0;
      s.fichesTotal = LM.savoir && LM.savoir.notions ? LM.savoir.notions.length : 73;
      return s;
    },
    /* rang : { indice, nom, suivant (nom ou null), progres 0..1, besoin (texte) } */
    rang: function () {
      var s = P.stats(), i = 0;
      for (var k = RANGS.length - 1; k >= 0; k--) { if (s.etagesRepares >= RANGS[k].etages && s.etoiles >= RANGS[k].etoiles && s.fiches >= RANGS[k].fiches) { i = k; break; } }
      var r = { indice: i, nom: RANGS[i].nom, suivant: null, progres: 1, besoin: 'Rang maximum : bravo !' };
      if (i < RANGS.length - 1) {
        var nx = RANGS[i + 1];
        r.suivant = nx.nom;
        r.progres = Math.max(0, Math.min(1, Math.min(s.etagesEquiv / nx.etages, nx.etoiles ? s.etoiles / nx.etoiles : 1, nx.fiches ? s.fiches / nx.fiches : 1)));
        r.besoin = nx.nom + ' : ' + nx.etages + ' étage' + (nx.etages > 1 ? 's' : '') + ' réparé' + (nx.etages > 1 ? 's' : '') + ', ' + nx.etoiles + ' étoiles' + (nx.fiches ? ' et ' + nx.fiches + ' fiches du carnet' : '');
      }
      return r;
    },
    /* « 3 min 05 s » */
    duree: function (sec) { sec = Math.round(sec || 0); var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), r = sec % 60; return (h ? h + ' h ' : '') + (m || h ? m + ' min ' : '') + (r < 10 && (m || h) ? '0' : '') + r + ' s'; },
    initiale: function () { return P.pseudo().charAt(0).toUpperCase(); },
    /* petit rond avec l'initiale du joueur */
    avatar: function (taille) {
      var a = el('span', 'pf-avatar', P.initiale());
      if (taille) { a.style.width = a.style.height = taille + 'px'; a.style.fontSize = Math.round(taille * .5) + 'px'; }
      return a;
    },
    /* insigne de rang : petit SVG (1 à 4 chevrons) */
    insigne: function (indice, taille) {
      var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg');
      s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'pf-insigne'); s.setAttribute('aria-hidden', 'true');
      if (taille) { s.style.width = s.style.height = taille + 'px'; }
      var d = '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="rgba(0,0,0,.35)" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>';
      for (var i = 0; i <= indice; i++) d += '<path d="M8 ' + (15 - i * 3) + 'l4 -2.4 4 2.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>';
      s.innerHTML = d; return s;
    }
  };
  P.appliquer(); P._migrer();

  /* ---------- écran profil ---------- */
  function ouvrir(racine, params) {
    LM.ui.fond(racine);
    var retour = (params && params.retour) || 'hub';
    var centre = el('div', 'pf-centre'); racine.appendChild(centre);
    var boite = el('div', 'lm-panneau pf-boite'); centre.appendChild(boite);
    var haut = el('div', 'pf-haut');
    haut.appendChild(LM.ui.bouton('Retour', function () { LM.ecrans.aller(retour); }, { icone: 'retour', style: 'discret' }));
    haut.appendChild(el('h1', 'lm-titre', 'Profil de l\'apprenti'));
    boite.appendChild(haut);

    var cols = el('div', 'pf-cols'); boite.appendChild(cols);
    /* colonne gauche : identité + thèmes */
    var g = el('div', 'pf-col'); cols.appendChild(g);
    var id = el('div', 'pf-identite'); g.appendChild(id);
    var av = P.avatar(84); id.appendChild(av);
    var champ = el('div', 'pf-champ'); id.appendChild(champ);
    var lab = el('label', 'lm-etiquette', 'Ton pseudo'); lab.setAttribute('for', 'pf-pseudo'); champ.appendChild(lab);
    var inp = el('input', 'pf-pseudo'); inp.id = 'pf-pseudo'; inp.type = 'text'; inp.maxLength = 16; inp.placeholder = 'Apprenti'; inp.autocomplete = 'off'; inp.spellcheck = false;
    inp.value = P.pseudoDefini() ? P.pseudo() : '';
    inp.addEventListener('input', function () { P.definirPseudo(inp.value); av.textContent = P.initiale(); rangTxt.textContent = P.pseudo() + ' · ' + P.rang().nom; });
    inp.addEventListener('keydown', function (e) { e.stopPropagation(); });
    champ.appendChild(inp);
    champ.appendChild(el('small', 'lm-texte2', '16 lettres au maximum. Pas de vrai nom : un surnom, c\'est plus classe.'));

    g.appendChild(el('h2', 'lm-etiquette pf-st', 'Couleur de l\'établi'));
    var grille = el('div', 'pf-themes'); g.appendChild(grille);
    var boutonsTheme = [];
    THEMES.forEach(function (t) {
      var b = el('button', 'pf-theme'); b.type = 'button'; b.style.setProperty('--c', t.couleur);
      b.setAttribute('aria-label', 'Couleur ' + t.nom); b.setAttribute('aria-pressed', P.theme().id === t.id ? 'true' : 'false');
      b.appendChild(el('span', 'pf-pastille')); b.appendChild(el('span', null, t.nom));
      b.addEventListener('click', function () {
        P.definirTheme(t.id); LM.audio.jouer('allume');
        boutonsTheme.forEach(function (x) { x.b.setAttribute('aria-pressed', x.id === t.id ? 'true' : 'false'); });
      });
      boutonsTheme.push({ b: b, id: t.id }); grille.appendChild(b);
    });
    var ap = el('div', 'pf-apercu'); g.appendChild(ap);
    ap.appendChild(el('span', 'pf-apercu-led')); ap.appendChild(el('span', null, 'Aperçu : les boutons, les lueurs et le plan s\'accordent à ta couleur.'));

    /* colonne droite : rang + stats */
    var d = el('div', 'pf-col'); cols.appendChild(d);
    var r = P.rang(), s = P.stats();
    var cr = el('div', 'pf-rang'); d.appendChild(cr);
    cr.appendChild(P.insigne(r.indice, 64));
    var ct = el('div', 'pf-rang-t'); cr.appendChild(ct);
    var rangTxt = el('div', 'pf-rang-nom', P.pseudo() + ' · ' + r.nom); ct.appendChild(rangTxt);
    var barre = LM.ui.barre(r.progres, { orange: false }); ct.appendChild(barre);
    ct.appendChild(el('small', 'lm-texte2', r.besoin));
    var echelle = el('div', 'pf-echelle'); d.appendChild(echelle);
    RANGS.forEach(function (rg, i) { echelle.appendChild(el('span', 'pf-echelon' + (i <= r.indice ? ' pf-ok' : ''), rg.nom)); });

    var stats = el('div', 'pf-stats'); d.appendChild(stats);
    [
      ['Étages réparés', s.etagesRepares + ' / 6', 'cadenas'], ['Pannes réparées', s.pannes + ' / ' + s.pannesTotal, 'engrenage'],
      ['Étoiles', s.etoiles + ' / ' + s.etoilesMax, 'etoile'], ['Pièces d\'or', String(s.pieces), 'piece'],
      ['Fiches du carnet', s.fiches + ' / ' + s.fichesTotal, 'livre'], ['Temps de réparation', s.temps ? P.duree(s.temps) : '—', 'aide'],
      ['Succès', LM.succes ? LM.succes.nb() + ' / ' + LM.succes.total() : '—', 'trophee'], ['Mode sans indice', P.sansIndice() ? 'ACTIF · pièces ×2' : 'désactivé', 'eclair']
    ].forEach(function (x) {
      var c = el('div', 'pf-stat'); c.appendChild(LM.ui.icone(x[2]));
      var t = el('div'); t.appendChild(el('small', 'lm-etiquette', x[0])); t.appendChild(el('strong', 'lm-mono', x[1])); c.appendChild(t); stats.appendChild(c);
    });
    /* records : meilleur chrono par panne, étage par étage */
    var rec = el('div', 'pf-records'); d.appendChild(rec);
    var rt = el('div', 'pf-rec-t'); rt.appendChild(LM.ui.icone('chrono')); rt.appendChild(el('h2', 'lm-etiquette', 'Records de réparation')); rec.appendChild(rt);
    var aucun = true;
    for (var n = 1; n <= 6; n++) (function (n) {
      var e = P.etage(n), ch = e.chronos || {}, ks = Object.keys(ch);
      if (!ks.length) return; aucun = false;
      var def = LM.etages && LM.etages.obtenir ? LM.etages.obtenir(e.id) : null;
      var l = el('div', 'pf-rec-l'); l.style.setProperty('--c', e.couleur);
      l.appendChild(el('span', 'pf-rec-n lm-mono', String(n)));
      var tx = el('div', 'pf-rec-tx'); tx.appendChild(el('strong', null, e.nom));
      var pil = el('div', 'pf-rec-p');
      ks.forEach(function (k) {
        var nom = k, pa = def && def.pannes ? def.pannes.filter(function (x) { return x.id === k; })[0] : null;
        if (pa) nom = pa.titre || pa.nom || k;
        var pl = el('span', 'pf-pil'); pl.title = nom; pl.appendChild(el('i', null, nom.length > 18 ? nom.slice(0, 17) + '…' : nom)); pl.appendChild(el('b', 'lm-mono', P.formaterChrono(ch[k]))); pil.appendChild(pl);
      });
      tx.appendChild(pil); l.appendChild(tx);
      if (e.meilleur != null) { var tt = el('div', 'pf-rec-tot'); tt.appendChild(el('small', null, 'total')); tt.appendChild(el('b', 'lm-mono', P.formaterChrono(e.meilleur * 1000))); l.appendChild(tt); }
      rec.appendChild(l);
    })(n);
    if (aucun) rec.appendChild(el('p', 'lm-texte2 pf-rec-vide', 'Aucun chrono pour l\'instant. Répare une panne : ton temps est gardé, bats-le pour un record !'));
    LM.audio.jouer('page');
  }

  LM.ecrans.enregistrer('profil', { ouvrir: ouvrir, fermer: function () {} });

  var st = el('style');
  st.textContent =
    '.pf-centre{position:absolute;z-index:2;inset:0;display:flex;align-items:center;justify-content:center;padding:1rem;overflow:auto}' +
    '.pf-boite{width:min(940px,100%);animation:lm-surgit .5s ease-out both}' +
    '.pf-haut{display:flex;align-items:center;gap:1rem;margin-bottom:1.1rem}.pf-haut h1{margin:0}' +
    '.pf-cols{display:grid;grid-template-columns:1fr 1fr;gap:1.6rem}@media(max-width:820px){.pf-cols{grid-template-columns:1fr}}' +
    '.pf-col{display:flex;flex-direction:column;gap:.9rem;min-width:0}' +
    '.pf-identite{display:flex;gap:1rem;align-items:center}.pf-champ{flex:1;display:flex;flex-direction:column;gap:.3rem}' +
    '.pf-avatar{display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:50%;flex:none;font-weight:800;color:var(--fond);background:var(--cyan);box-shadow:0 0 14px color-mix(in srgb,var(--cyan) 60%,transparent),inset 0 -4px 8px rgba(0,0,0,.25);font-family:var(--mono);transition:background .3s}' +
    '.pf-pseudo{width:100%;padding:.6rem .8rem;min-height:44px;border-radius:8px;border:2px solid var(--ligne);background:rgba(0,0,0,.4);color:var(--texte);font-size:1.1rem;font-weight:700;letter-spacing:.04em}.pf-pseudo:focus{border-color:var(--cyan);box-shadow:0 0 12px color-mix(in srgb,var(--cyan) 40%,transparent)}' +
    '.pf-st{margin:.2rem 0 0}' +
    '.pf-themes{display:grid;grid-template-columns:repeat(3,1fr);gap:.55rem}' +
    '.pf-theme{display:flex;align-items:center;gap:.55rem;min-height:44px;padding:.35rem .7rem;border-radius:9px;border:2px solid var(--ligne);background:rgba(0,0,0,.3);cursor:pointer;font-weight:700;transition:transform .15s,border-color .15s,background .15s}' +
    '.pf-theme:hover{transform:translateY(-2px);border-color:var(--c)}.pf-theme[aria-pressed=true]{border-color:var(--c);background:color-mix(in srgb,var(--c) 18%,transparent);box-shadow:0 0 14px color-mix(in srgb,var(--c) 45%,transparent)}' +
    '.pf-pastille{width:18px;height:18px;border-radius:50%;background:var(--c);box-shadow:0 0 8px var(--c);flex:none}' +
    '.pf-apercu{display:flex;align-items:center;gap:.7rem;padding:.7rem .9rem;border:1px dashed var(--cyan);border-radius:9px;color:var(--texte2);font-size:.9rem}' +
    '.pf-apercu-led{width:12px;height:12px;border-radius:50%;background:var(--cyan);box-shadow:0 0 12px var(--cyan);flex:none;animation:lm-pulse 2s infinite}' +
    '.pf-rang{display:flex;gap:1rem;align-items:center;padding:.8rem 1rem;border-radius:10px;background:rgba(0,0,0,.3);border:1px solid var(--ligne)}' +
    '.pf-insigne{width:48px;height:48px;color:var(--cyan);filter:drop-shadow(0 0 6px var(--cyan));flex:none}' +
    '.pf-rang-t{flex:1;display:flex;flex-direction:column;gap:.35rem;min-width:0}.pf-rang-nom{font-weight:800;font-size:1.15rem;letter-spacing:.05em}' +
    '.pf-echelle{display:flex;gap:.4rem;flex-wrap:wrap}.pf-echelon{padding:.2rem .7rem;border-radius:20px;border:1px solid var(--ligne);color:var(--texte2);font-size:.82rem}.pf-echelon.pf-ok{color:var(--fond);background:var(--cyan);border-color:var(--cyan);font-weight:700}' +
    '.pf-records{display:flex;flex-direction:column;gap:.45rem;padding:.7rem .8rem;border-radius:10px;background:rgba(0,0,0,.25);border:1px solid rgba(43,110,166,.5)}' +
    '.pf-rec-t{display:flex;align-items:center;gap:.5rem;color:var(--jaune)}.pf-rec-t svg{width:1.3rem;height:1.3rem}.pf-rec-t h2{margin:0;color:var(--jaune)}' +
    '.pf-rec-l{display:flex;align-items:center;gap:.6rem;padding:.35rem .5rem;border-radius:8px;background:rgba(255,255,255,.03);border-left:3px solid var(--c)}' +
    '.pf-rec-n{width:26px;height:26px;border-radius:6px;background:var(--c);color:#07101e;font-weight:800;display:inline-flex;align-items:center;justify-content:center;flex:none}' +
    '.pf-rec-tx{flex:1;min-width:0;font-size:.88rem}.pf-rec-p{display:flex;flex-wrap:wrap;gap:.3rem;margin-top:.2rem}' +
    '.pf-pil{display:inline-flex;gap:.35rem;align-items:center;padding:.05rem .5rem;border-radius:14px;border:1px solid var(--ligne);font-size:.76rem;color:var(--texte2)}.pf-pil i{font-style:normal}.pf-pil b{color:var(--jaune)}' +
    '.pf-rec-tot{text-align:right;font-size:.7rem;color:var(--texte2)}.pf-rec-tot b{display:block;color:var(--vert);font-size:1rem}.pf-rec-vide{margin:0;font-size:.86rem}' +
    '.pf-stats{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}' +
    '.pf-stat{display:flex;align-items:center;gap:.7rem;padding:.6rem .8rem;border-radius:9px;background:rgba(0,0,0,.28);border:1px solid rgba(43,110,166,.5)}' +
    '.pf-stat>svg{width:1.5rem;height:1.5rem;color:var(--cyan);flex:none}.pf-stat strong{display:block;font-size:1.05rem}';
  document.head.appendChild(st);
})();
