/* hub.js : écran provisoire (C1-1). Sera remplacé par la grande vue de La Machine en C1-2. */
window.LM = window.LM || {};
(function () {
  'use strict';
  var el = LM.el;
  LM.ecrans.enregistrer('hub', {
    ouvrir: function (racine, params) {
      LM.ui.fond(racine);
      var c = el('div', 'hb-centre');
      var p = el('div', 'lm-panneau hb-panneau');
      p.appendChild(el('h1', 'lm-titre', 'La Machine'));
      p.appendChild(el('p', 'lm-texte2', 'La grande vue des six étages arrive bientôt. En attendant, BOULON garde l\'atelier.'));
      var liste = el('ol', 'hb-etages');
      ['Le quai de chargement', 'La presse', 'Le bras articulé', 'La chaîne de montage', 'La centrale', 'La salle des engrenages'].forEach(function (n) {
        var li = el('li'); li.appendChild(LM.ui.icone('cadenas')); li.appendChild(el('span', null, n)); liste.appendChild(li);
      });
      p.appendChild(liste);
      var b = el('div', 'hb-boutons');
      b.appendChild(LM.ui.bouton('Accueil', function () { LM.ecrans.aller('accueil'); }, { icone: 'retour', style: 'discret' }));
      b.appendChild(LM.ui.bouton('Options', function () { LM.ecrans.aller('options', { retour: 'hub' }); }, { icone: 'reglages' }));
      p.appendChild(b);
      c.appendChild(p); racine.appendChild(c);
      setTimeout(function () { if (LM.ecrans.courant() === 'hub') LM.robot.dire('Bientôt disponible. Comme mon café, c\'est-à-dire jamais.', { humeur: 'ennuye', duree: 4500 }); }, 700);
    },
    fermer: function () { LM.robot.taire(); }
  });
  var st = el('style');
  st.textContent =
    '.hb-centre{position:absolute;z-index:2;inset:0;display:flex;align-items:center;justify-content:center;padding:1.5rem}' +
    '.hb-panneau{width:min(520px,100%)}' +
    '.hb-etages{list-style:none;margin:1rem 0;padding:0;display:grid;gap:.5rem}' +
    '.hb-etages li{display:flex;align-items:center;gap:.7rem;padding:.5rem .8rem;border:1px dashed var(--ligne);border-radius:8px;color:var(--texte2)}' +
    '.hb-etages svg{width:1.2em;height:1.2em}' +
    '.hb-boutons{display:flex;gap:.8rem;justify-content:flex-end}';
  document.head.appendChild(st);
})();
