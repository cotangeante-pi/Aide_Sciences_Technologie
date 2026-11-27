# Test C3-1 : bibliothèque de mécanismes. Lancer via :
# sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c3-meca.py
import os, sys, base64, json
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = "/private/tmp/claude-501/captures-la-machine"
os.makedirs(SORTIE, exist_ok=True)
erreurs = []
TYPES = ["levier", "plan-incline", "coin", "vis", "roue", "poulie", "cabestan", "roues-friction", "engrenages", "chaine",
         "courroie", "cardan", "pignon-cremaillere", "vis-ecrou", "bielle-manivelle", "came", "vis-sans-fin",
         "tige", "cable", "ressort", "poutre", "boulon", "glissiere"]
VARIANTES = [("courroie", {"croisee": True}, "courroie-croisee"), ("vis-sans-fin", {"variante": "roue"}, "vis-sans-fin-roue"),
             ("levier", {"genre": "inter-resistant"}, "levier-inter-resistant"), ("levier", {"genre": "inter-moteur"}, "levier-inter-moteur"),
             ("levier", {"genre": "inter-appui"}, "levier-inter-appui")]

JS = """
([type, opts]) => {
  const m = LM.meca.creer(type, opts || {});
  const cv = document.createElement('canvas'); cv.width = 400; cv.height = 300; const ctx = cv.getContext('2d');
  const res = {};
  for (const c of ['nom','nature','entree','sortie','resume']) res[c] = m.info()[c];
  for (const f of ['maj','dessiner','casser','reparer','mesure']) if (typeof m[f] !== 'function') res.manque = f;
  m.maj(0.4); m.dessiner(ctx);
  const a = m.mesure().map(Number); const p1 = cv.toDataURL();
  for (let i = 0; i < 20; i++) m.maj(0.05);
  m.dessiner(ctx);
  const b = m.mesure().map(Number); const p2 = cv.toDataURL();
  res.mesure1 = a; res.mesure2 = b; res.pixels = p1 !== p2;
  res.change = a.some((v, i) => Math.abs(v - b[i]) > 1e-6);
  res.nan = a.concat(b).some(v => !isFinite(v));
  // image de référence à t = 1.7 s
  const m2 = LM.meca.creer(type, opts || {}); for (let i = 0; i < 34; i++) m2.maj(0.05); m2.dessiner(ctx);
  res.png = cv.toDataURL();
  // casse puis réparation
  m2.casser('flexion'); m2.maj(0.6); m2.dessiner(ctx); res.casse = m2.estCasse(); res.pngCasse = cv.toDataURL();
  const mes = m2.mesure().map(Number); m2.maj(0.5); res.fige = JSON.stringify(mes) === JSON.stringify(m2.mesure().map(Number));
  m2.reparer(); m2.maj(0.3); m2.dessiner(ctx); res.repare = !m2.estCasse();
  m2.maj(0.5); res.repart = JSON.stringify(mes) !== JSON.stringify(m2.mesure().map(Number));
  return res;
}
"""

def main():
    echecs = []
    with sync_playwright() as p:
        nav = p.chromium.launch()
        try:
            page = nav.new_page(viewport={"width": 1366, "height": 768})
            page.on("console", lambda m: erreurs.append("console: " + m.text) if m.type == "error" else None)
            page.on("pageerror", lambda e: erreurs.append("pageerror: " + str(e)))
            page.goto("file://" + os.path.join(ICI, "c3-galerie.html"))
            page.wait_for_timeout(600)
            types = page.evaluate("LM.meca.types()")
            print("types enregistrés :", len(types))
            for t in TYPES:
                if t not in types: echecs.append("type manquant : " + t)
            cas = [(t, {}, t) for t in TYPES] + VARIANTES
            for t, o, nom in cas:
                try:
                    r = page.evaluate(JS, [t, o])
                except Exception as e:
                    echecs.append("%s : exception %s" % (nom, e)); continue
                ok = r["change"] and r["pixels"] and not r["nan"] and "manque" not in r and r["casse"] and r["fige"] and r["repare"] and r["repart"]
                print(("OK  " if ok else "ÉCHEC ") + nom, "|", r["nature"], "|", r["entree"]["mouvement"], "->", r["sortie"]["mouvement"])
                if not ok: echecs.append("%s : %s" % (nom, {k: r[k] for k in ("change", "pixels", "nan", "casse", "fige", "repare", "repart")}))
                for suffixe, cle in (("", "png"), ("-casse", "pngCasse")):
                    if suffixe == "-casse" and nom not in ("tige", "cable", "poutre", "engrenages", "levier-inter-appui"): continue
                    with open(os.path.join(SORTIE, "c3-" + nom + suffixe + ".png"), "wb") as f:
                        f.write(base64.b64decode(r[cle].split(",")[1]))
            # galerie réelle : les boutons marchent, la boucle d'animation tourne
            page.wait_for_timeout(400)
            n1 = page.evaluate("GALERIE.frames()"); page.wait_for_timeout(500); n2 = page.evaluate("GALERIE.frames()")
            print("images d'animation en 0,5 s :", n2 - n1)
            if n2 - n1 < 5: echecs.append("la boucle d'animation ne tourne pas")
            page.click("button.danger >> nth=0"); page.wait_for_timeout(300)
            if not page.evaluate("GALERIE.cartes[0].m.estCasse()"): echecs.append("bouton Casser sans effet")
            page.click("button:text('Réparer') >> nth=0"); page.wait_for_timeout(200)
            if page.evaluate("GALERIE.cartes[0].m.estCasse()"): echecs.append("bouton Réparer sans effet")
            for i in range(4):
                el = page.locator("#groupe-%d" % i); el.scroll_into_view_if_needed(); page.wait_for_timeout(300)
                el.screenshot(path=os.path.join(SORTIE, "c3-galerie-groupe%d.png" % i))
            # perf : temps de dessin moyen de toutes les cartes
            ms = page.evaluate("""() => { const c = GALERIE.cartes; const t0 = performance.now(); for (let k = 0; k < 20; k++) c.forEach(x => { x.m.maj(0.016); x.m.dessiner(x.ctx); }); return (performance.now() - t0) / 20; }""")
            print("dessin des %d mécanismes : %.1f ms par passe" % (len(cas), ms))
        finally:
            nav.close()
    if erreurs: echecs += erreurs
    if echecs:
        print("ÉCHEC :"); [print(" -", e) for e in echecs]; sys.exit(1)
    print("TOUT EST VERT (0 erreur console)")

main()
