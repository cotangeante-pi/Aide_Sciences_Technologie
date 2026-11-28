/* chaine-finale.js : le TEST DE FIN D'ÉTAGE : une réaction en chaîne. Une bille roule de station en station ;
   à chaque station, une question rapide : bonne réponse = la station se déclenche, mauvaise = la bille attend. C4. */
window.LM = window.LM || {};
(function () {
  var E = LM.enquete = LM.enquete || {};
  var u = E.u;
  E.chaineFinale = {
    // tf : { stations:[{x, question, choix:[…], bonne:index, notion, explication}], depart:{x}, fin:{x}, rail(x)→y, dessiner(c,t,S), bonus }
    // ctx : { boulon, surFin({erreurs, bonus}) }
    creer: function (conteneur, tf, ctx) {
      var N = tf.stations.length;
      var vue = u.el('div', 'en-vue en-final', null, conteneur);
      var cadre = u.el('div', 'en-canvas-cadre', null, vue);
      var cv = u.el('canvas', '', null, cadre); cv.width = 960; cv.height = 300;
      var c = cv.getContext('2d');
      var zoneQ = u.el('div', '', null, vue); zoneQ.style.cssText = 'width:min(100%,880px)';
      var S = { x: tf.depart.x, y: 0, i: 0, mode: 'roule', fait: [], anim: [], erreur: -9, allume: null, t: 0 };
      var erreurs = 0, vivant = true, raf = 0, ancien = performance.now(), attente = 0, fini = false;
      var vitesse = u.reduit() ? 5000 : 330;

      function cible() { return S.i < N ? tf.stations[S.i].x - (tf.arret || 46) : tf.fin.x; }
      function majBille() { S.y = tf.rail ? tf.rail(S.x) : 230; }
      function question() {
        var st = tf.stations[S.i]; zoneQ.innerHTML = '';
        var q = u.el('div', 'en-q', null, zoneQ);
        var petit = u.el('small', '', 'STATION ' + (S.i + 1) + ' SUR ' + N, q);   // le nom de la station n'est montré qu'APRÈS la bonne réponse (règle §9)
        u.el('h3', '', st.question, q);
        var g = u.el('div', 'en-q-choix', null, q);
        u.melanger(st.choix.map(function (t, k) { return k; })).forEach(function (k) {
          var b = u.el('button', 'en-btn', st.choix[k], g);
          b.addEventListener('click', function () {
            if (b.disabled || S.mode !== 'question') return;
            if (k === st.bonne) {
              b.classList.add('bon'); Array.prototype.forEach.call(g.children, function (x) { x.disabled = true; });
              q.classList.add('fini'); if (st.nom) petit.textContent += ' · ' + st.nom.toUpperCase(); u.son('ok'); if (st.notion) u.reussi(st.notion);
              if (st.fiche) { try { if (LM.savoir && LM.savoir.ficheDebloquee) LM.savoir.ficheDebloquee(st.fiche); } catch (e) {} }
              S.fait[S.i] = true; S.anim[S.i] = S.t; S.mode = 'declenche'; attente = u.reduit() ? 0.05 : 1.1;
              ctx.boulon.dire(st.reussite || 'Station déclenchée. La bille repart.', { humeur: 'content' });
            } else {
              b.classList.add('mauvais'); b.disabled = true; erreurs++; S.erreur = S.t; u.son('erreur'); if (st.notion) u.rate(st.notion);
              ctx.boulon.dire((st.explication || 'Ce n’est pas ça.') + (st.notion ? ' Rappel du cours — ' + u.definition(st.notion) : ''), { humeur: 'triste' });
            }
          });
        });
        ctx.boulon.dire(st.boulon || 'La bille attend ta réponse.', { son: false });
      }
      function resume() {
        var q = u.el('div', 'en-q fini en-resume', null, zoneQ), bonus = Math.max(10, (tf.bonus || 40) - 10 * erreurs);
        u.el('small', '', 'RÉSULTAT DU TEST', q);
        u.el('h3', '', N + ' stations sur ' + N + ' remises en marche', q);
        var g = u.el('div', 'en-q-choix', null, q);
        [['Erreurs', String(erreurs)], ['Bonus du test', '+' + bonus + ' pièces d’or']].forEach(function (x) { var b = u.el('div', 'en-btn bon', x[0] + ' : ' + x[1], g); b.style.cursor = 'default'; });
      }
      function boucle(now) {
        if (!vivant) return;
        var dt = Math.min(0.05, (now - ancien) / 1000); ancien = now; S.t += dt;
        if (S.mode === 'roule') {
          var cb = cible(); S.x = Math.min(cb, S.x + vitesse * dt); majBille();
          if (S.x >= cb - 0.5) {
            if (S.i < N) { S.mode = 'question'; question(); u.son('tic'); }
            else { S.mode = 'allume'; S.allume = S.t; zoneQ.innerHTML = ''; resume(); u.son('allume'); u.son('victoire'); attente = u.reduit() ? 0.1 : 3; ctx.boulon.dire(tf.boulonFin || 'La Machine ronronne. Le quai est réparé.', { humeur: 'content' }); }
          }
        } else if (S.mode === 'declenche') {
          attente -= dt; if (attente <= 0) { S.i++; S.mode = 'roule'; }
        } else if (S.mode === 'allume') {
          attente -= dt;
          if (attente <= 0 && !fini) { fini = true; var bonus = Math.max(10, (tf.bonus || 40) - 10 * erreurs); ctx.surFin({ erreurs: erreurs, bonus: bonus }); }
        }
        majBille();
        c.setTransform(1, 0, 0, 1, 0, 0);
        tf.dessiner(c, S.t, S);
        raf = requestAnimationFrame(boucle);
      }
      majBille(); raf = requestAnimationFrame(boucle);
      ctx.boulon.dire('La bille part du début du quai. Réponds juste à chaque station pour la relancer.');
      return { detruire: function () { vivant = false; cancelAnimationFrame(raf); vue.remove(); }, el: vue, etat: function () { return { mode: S.mode, i: S.i, erreurs: erreurs }; } };
    }
  };
})();
