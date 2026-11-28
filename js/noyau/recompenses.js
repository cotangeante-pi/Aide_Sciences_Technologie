/* recompenses.js : effets de récompense (C1) — le « +n » qui vole vers le compteur d'or, l'écran de montée de rang */
window.LM = window.LM || {};
(function () {
  'use strict';
  var el = LM.el;

  /* ---------- pièces d'or : « +n » qui vole vers le compteur ---------- */
  var pastille = null, pastilleMin = null;
  function cibleOr() {
    var l = document.querySelectorAll('[data-lm-or], .pg-or, .rv-or');
    for (var i = 0; i < l.length; i++) { var r = l[i].getBoundingClientRect(); if (r.width > 4 && r.height > 4) return l[i]; }
    return null;
  }
  /* petit compteur flottant, en haut à droite, quand l'écran n'a pas de compteur d'or à lui */
  function pastilleFlottante() {
    if (!pastille) {
      pastille = el('div', 'rc-pastille'); pastille.setAttribute('data-lm-or', '1');
      pastille.appendChild(LM.ui.icone('piece')); pastilleMin = el('b', 'lm-mono', '0'); pastille.appendChild(pastilleMin);
      document.body.appendChild(pastille);
    }
    return pastille;
  }

  function volerOr(n, source) {
    var reduit = LM.animReduites();
    var cible = cibleOr(), flottante = false;
    if (!cible) { cible = pastilleFlottante(); flottante = true; pastilleMin.textContent = String(LM.profil.or() - n); cible.classList.add('rc-vis'); }
    var fini = false;
    function arrivee() {
      if (fini) return; fini = true;
      LM.emettre('or-arrive', { n: n, total: LM.profil.or(), source: source || '' });
      if (flottante) { pastilleMin.textContent = String(LM.profil.or()); clearTimeout(pastille._t); pastille._t = setTimeout(function () { pastille.classList.remove('rc-vis'); }, 2200); }
      if (!flottante && !cible.hasAttribute('data-lm-or')) { var m = cible.querySelector('.lm-mono'); if (m) m.textContent = String(LM.profil.or()); }
      cible.classList.remove('rc-bump'); void cible.offsetWidth; cible.classList.add('rc-bump');
      LM.audio.jouer('dzing');
    }
    if (reduit || !document.body.animate) { arrivee(); return; }

    var f = el('div', 'rc-vol'); f.appendChild(LM.ui.icone('piece')); f.appendChild(el('b', 'lm-mono', '+' + n));
    document.body.appendChild(f);
    var x0 = window.innerWidth / 2, y0 = window.innerHeight * 0.58;
    var r = cible.getBoundingClientRect(), x1 = r.left + r.width / 2, y1 = r.top + r.height / 2;
    f.style.left = '0px'; f.style.top = '0px';
    var tr = function (x, y, s) { return 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translate(-50%,-50%) scale(' + s + ')'; };
    LM.audio.jouer('ok');
    var anim = f.animate([
      { transform: tr(x0, y0 + 30, .3), opacity: 0, offset: 0 },
      { transform: tr(x0, y0 - 30, 1.35), opacity: 1, offset: .22 },
      { transform: tr(x0, y0 - 40, 1.2), opacity: 1, offset: .5 },
      { transform: tr(x1, y1, .55), opacity: 1, offset: .93 },
      { transform: tr(x1, y1, .2), opacity: 0, offset: 1 }
    ], { duration: 1250, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards' });
    var tm = setTimeout(arrivee, 1150);
    anim.onfinish = function () { clearTimeout(tm); arrivee(); if (f.parentNode) f.parentNode.removeChild(f); };
    setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 2500);
  }

  /* ---------- montée de rang ---------- */
  var enCours = null;
  function montrerRang(indice, surFin) {
    if (enCours) { enCours.fermer(); }
    var rg = LM.profil.RANGS[indice] || LM.profil.RANGS[0], reduit = LM.animReduites();
    var v = el('div', 'rc-rang'); v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Nouveau rang : ' + rg.nom);
    v.appendChild(el('div', 'rc-rayons'));
    var c = el('div', 'rc-rang-c'); v.appendChild(c);
    c.appendChild(el('div', 'rc-rang-sur', 'NOUVEAU RANG'));
    var ins = el('div', 'rc-rang-ins'); ins.appendChild(el('div', 'rc-anneau')); ins.appendChild(LM.profil.insigne(indice, 150)); c.appendChild(ins);
    var t = el('h1', 'rc-rang-nom lm-titre');
    var mot = rg.nom.toUpperCase() + ' !';
    for (var i = 0; i < mot.length; i++) { var ch = el('span', null, mot[i] === ' ' ? ' ' : mot[i]); ch.style.animationDelay = (0.55 + i * 0.045) + 's'; t.appendChild(ch); }
    c.appendChild(t);
    var texte = ['', 'Tu sais maintenant lire un plan sans le tenir à l\'envers.', 'Les boulons te respectent. Les engrenages te craignent un peu.', 'Plus rien ne te résiste : La Machine tourne grâce à toi.'][indice] || '';
    var p = el('p', 'rc-rang-p', texte); c.appendChild(p);
    var suiv = LM.profil.RANGS[indice + 1];
    c.appendChild(el('p', 'rc-rang-s lm-mono', suiv ? 'Prochain rang : ' + suiv.nom + ' (' + suiv.etages + ' étage' + (suiv.etages > 1 ? 's' : '') + ', ' + suiv.etoiles + ' étoiles' + (suiv.fiches ? ', ' + suiv.fiches + ' fiches' : '') + ')' : 'Rang maximum atteint. Respect.'));
    var ferme = false;
    function fermer() {
      if (ferme) return; ferme = true; enCours = null;
      document.removeEventListener('keydown', clavier, true);
      v.classList.add('rc-sort');
      setTimeout(function () { if (v.parentNode) v.parentNode.removeChild(v); }, reduit ? 0 : 260);
      if (surFin) { try { surFin(); } catch (e) { console.error(e); } }
    }
    var b = LM.ui.bouton('Continuer', fermer, { style: 'principal', grand: true, icone: 'continuer' }); b.classList.add('rc-rang-b'); c.appendChild(b);
    function clavier(e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fermer(); }
      else if (!e.ctrlKey && !e.metaKey) { e.stopPropagation(); }
    }
    document.addEventListener('keydown', clavier, true);
    if (!reduit) {
      for (var k = 0; k < 46; k++) {
        var cf = el('i', 'rc-conf'); cf.style.left = (Math.random() * 100) + '%';
        cf.style.background = ['#35e0ff', '#ff8a3d', '#ffd23d', '#3dff9a', '#ff5fc8'][k % 5];
        cf.style.animationDelay = (0.4 + Math.random() * 1.6) + 's'; cf.style.animationDuration = (2.2 + Math.random() * 2) + 's';
        cf.style.setProperty('--dx', Math.round(Math.random() * 160 - 80) + 'px'); v.appendChild(cf);
      }
    }
    document.body.appendChild(v);
    LM.audio.jouer('victoire'); setTimeout(function () { LM.audio.jouer('dzing'); }, 700);
    setTimeout(function () { try { b.focus({ preventScroll: true }); } catch (e) {} }, 60);
    enCours = { fermer: fermer };
    return enCours;
  }

  LM.recompenses = { volerOr: volerOr, montrerRang: montrerRang };

  var st = el('style');
  st.textContent =
    '.rc-vol{position:fixed;z-index:9500;display:flex;align-items:center;gap:.4rem;padding:.3rem .9rem .3rem .6rem;border-radius:30px;background:rgba(20,14,0,.88);border:2px solid var(--jaune);color:var(--jaune);font-size:1.6rem;font-weight:800;pointer-events:none;box-shadow:0 0 26px rgba(255,210,61,.75),0 0 60px rgba(255,210,61,.3);opacity:0}' +
    '.rc-vol svg{width:1.6rem;height:1.6rem}' +
    '.rc-pastille{position:fixed;z-index:9400;top:14px;right:16px;display:flex;align-items:center;gap:.45rem;padding:.35rem .9rem;border-radius:30px;background:rgba(6,12,24,.92);border:1px solid rgba(255,210,61,.6);color:var(--jaune);font-weight:700;pointer-events:none;opacity:0;transform:translateY(-14px);transition:opacity .25s,transform .25s}' +
    '.rc-pastille svg{width:1.2rem;height:1.2rem}.rc-pastille.rc-vis{opacity:1;transform:none}' +
    '.rc-bump{animation:rc-bump .5s ease-out}' +
    '@keyframes rc-bump{0%{transform:scale(1);box-shadow:0 0 0 rgba(255,210,61,0)}35%{transform:scale(1.28);box-shadow:0 0 26px rgba(255,210,61,.9)}100%{transform:scale(1)}}' +
    '.rc-rang{position:fixed;inset:0;z-index:9600;display:flex;align-items:center;justify-content:center;overflow:hidden;background:radial-gradient(circle at 50% 45%,rgba(14,42,71,.96),rgba(3,7,14,.97) 70%);animation:lm-fondu .35s ease-out both}' +
    '.rc-rang.rc-sort{animation:lm-fondu-sortie .25s ease-in both}' +
    '.rc-rayons{position:absolute;left:50%;top:44%;width:190vmax;height:190vmax;margin:-95vmax 0 0 -95vmax;background:repeating-conic-gradient(from 0deg,rgba(53,224,255,.16) 0 6deg,transparent 6deg 18deg);-webkit-mask-image:radial-gradient(circle,#000 0,transparent 42%);mask-image:radial-gradient(circle,#000 0,transparent 42%);animation:rc-tourne 40s linear infinite}' +
    '@keyframes rc-tourne{to{transform:rotate(360deg)}}' +
    '.rc-rang-c{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:.7rem;text-align:center;padding:1rem;max-width:min(680px,92vw)}' +
    '.rc-rang-sur{font-family:var(--mono);letter-spacing:.5em;color:var(--orange);font-weight:700;font-size:.95rem;animation:lm-surgit .5s .1s ease-out both}' +
    '.rc-rang-ins{position:relative;width:190px;height:190px;display:flex;align-items:center;justify-content:center;animation:rc-pop .9s .15s cubic-bezier(.2,1.4,.4,1) both}' +
    '.rc-rang-ins .pf-insigne{width:150px;height:150px;color:var(--cyan);filter:drop-shadow(0 0 18px var(--cyan)) drop-shadow(0 0 40px var(--cyan))}' +
    '.rc-anneau{position:absolute;inset:0;border-radius:50%;border:3px dashed var(--cyan);opacity:.7;animation:rc-tourne 14s linear infinite}' +
    '.rc-anneau::after{content:"";position:absolute;inset:-14px;border-radius:50%;border:1px solid rgba(255,138,61,.7);animation:rc-onde 2.2s ease-out infinite}' +
    '@keyframes rc-onde{from{transform:scale(.9);opacity:.9}to{transform:scale(1.5);opacity:0}}' +
    '@keyframes rc-pop{0%{transform:scale(0) rotate(-120deg);opacity:0}100%{transform:none;opacity:1}}' +
    '.rc-rang-nom{margin:.2rem 0;font-size:clamp(2.2rem,6.5vw,3.8rem);color:var(--texte);text-shadow:0 0 24px var(--cyan),0 4px 0 rgba(0,0,0,.5);letter-spacing:.12em}' +
    '.rc-rang-nom span{display:inline-block;animation:rc-lettre .5s cubic-bezier(.2,1.5,.4,1) both}' +
    '@keyframes rc-lettre{from{opacity:0;transform:translateY(-60px) scale(1.7)}to{opacity:1;transform:none}}' +
    '.rc-rang-p{margin:0;font-size:1.15rem;color:var(--texte);animation:lm-surgit .6s 1.4s ease-out both}' +
    '.rc-rang-s{margin:0;font-size:.85rem;color:var(--texte2);animation:lm-surgit .6s 1.7s ease-out both}' +
    '.rc-rang-b{margin-top:.8rem;animation:lm-surgit .6s 1.9s ease-out both}' +
    '.rc-conf{position:absolute;top:-16px;width:9px;height:15px;border-radius:2px;opacity:0;animation:rc-chute 3s linear infinite}' +
    '@keyframes rc-chute{0%{opacity:1;transform:translate(0,0) rotate(0)}100%{opacity:.9;transform:translate(var(--dx),110vh) rotate(720deg)}}' +
    '.lm-reduit .rc-rayons,.lm-reduit .rc-anneau,.lm-reduit .rc-anneau::after{animation:none}';
  document.head.appendChild(st);
})();
