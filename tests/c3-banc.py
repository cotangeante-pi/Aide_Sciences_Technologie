# Test C3-2 : banc d'essai et replay. Lancer via :
# sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c3-banc.py
import os, sys
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = "/private/tmp/claude-501/captures-la-machine"
os.makedirs(SORTIE, exist_ok=True)
erreurs, echecs = [], []
# (index, nom de fichier, résultat attendu, contrainte attendue, instant de capture pendant le test en secondes de test)
CAS = [(0, "bois-flexion", "permanente", "flexion", 3.4), (1, "cable-traction", "tient", "traction", 3.4),
       (2, "poutre-plastique", "rupture", "flexion", 1.9), (3, "ressort", "elastique", "compression", 3.4),
       (4, "bielle", "mouvement-conforme", None, 2.5), (5, "engrenages", "mouvement-incorrect", None, 2.5),
       (6, "trois-materiaux", "rupture", "torsion", 2.0), (7, "boulon-cisaillement", "rupture", "cisaillement", 2.4),
       (8, "bois-compression", "rupture", "compression", 2.6)]

def attendre(page, cond_js, ms=30000):
    page.wait_for_function(cond_js, timeout=ms)

def main():
    with sync_playwright() as p:
        nav = p.chromium.launch()
        try:
            page = nav.new_page(viewport={"width": 1366, "height": 768})
            page.on("console", lambda m: erreurs.append("console: " + m.text) if m.type == "error" else None)
            page.on("pageerror", lambda e: erreurs.append("pageerror: " + str(e)))
            page.goto("file://" + os.path.join(ICI, "c3-banc.html") + "?vitesse=3")
            page.wait_for_timeout(500)
            for (i, nom, res_att, ctr_att, t_cap) in CAS:
                page.evaluate("DEMO.lancer(%d)" % i)
                # compte à rebours
                attendre(page, "DEMO.controleur().phase() === 'compte'")
                page.wait_for_timeout(450)
                page.screenshot(path=os.path.join(SORTIE, "c3-banc-%s-0compte.png" % nom))
                # pendant le test
                attendre(page, "DEMO.controleur().info().phase === 'test' && DEMO.controleur().info().t >= %f" % t_cap)
                page.screenshot(path=os.path.join(SORTIE, "c3-banc-%s-1pendant.png" % nom))
                attendre(page, "DEMO.dernier !== null")
                page.wait_for_timeout(900)
                page.screenshot(path=os.path.join(SORTIE, "c3-banc-%s-2apres.png" % nom))
                r = page.evaluate("DEMO.dernier")
                ok = r["resultat"] == res_att and r["contrainte"] == ctr_att
                print(("OK  " if ok else "ÉCHEC ") + nom, "->", r["resultat"], "| réussi", r["reussi"], "| contrainte", r["contrainte"], "| images", r["images"])
                if not ok: echecs.append("%s : %s (attendu %s / %s)" % (nom, r, res_att, ctr_att))
                if i == 0:
                    # clic réel sur « REVOIR AU RALENTI » puis commandes du replay
                    box = page.locator("#cv").bounding_box()
                    page.mouse.click(box["x"] + box["width"] * (480 - 130) / 960, box["y"] + box["height"] * 474 / 540)
                    page.wait_for_timeout(300)
                    if not page.evaluate("DEMO.controleur().info().rejoue"): echecs.append("le clic sur REVOIR n'ouvre pas le replay")
                    rp = "DEMO.controleur().replay()"
                    page.evaluate(rp + ".pause()")
                    for nomc, tt in (("debut", 0.6), ("milieu", 2.6), ("pic", 4.1), ("fin", 5.7)):
                        page.evaluate(rp + ".aller(%f)" % tt); page.wait_for_timeout(150)
                        page.screenshot(path=os.path.join(SORTIE, "c3-replay-bois-%s.png" % nomc))
                    page.evaluate(rp + ".aller(1)"); page.evaluate(rp + ".image(3)")
                    t = page.evaluate(rp + ".temps()")
                    if abs(t - (1 + 3 / 30)) > 1e-6: echecs.append("image par image : %s" % t)
                    page.evaluate(rp + ".aller(0)"); page.evaluate(rp + ".lire()"); page.wait_for_timeout(1000)
                    t2 = page.evaluate(rp + ".temps()")
                    print("lecture ×0,25 : %.2f s de test en 1 s réelle" % t2)
                    if not (0.1 < t2 < 0.45): echecs.append("vitesse de lecture au ralenti incorrecte : %s" % t2)
                if i in (2, 4):
                    page.evaluate("DEMO.controleur().revoir()"); page.wait_for_timeout(200)
                    rp = "DEMO.controleur().replay()"
                    page.evaluate(rp + ".pause()")
                    tt = page.evaluate("DEMO.controleur().enregistrement().chrono ? DEMO.controleur().enregistrement().chrono.tStop + 0.35 : 4.0")
                    page.evaluate(rp + ".aller(%f)" % tt); page.wait_for_timeout(150)
                    page.screenshot(path=os.path.join(SORTIE, "c3-replay-%s.png" % nom))
                    page.evaluate(rp + ".fermer()"); page.wait_for_timeout(200)
                    if page.evaluate("DEMO.controleur().info().rejoue"): echecs.append("fermer le replay ne rend pas la main au banc")
            # les 5 contraintes : flèches du replay
            page.evaluate("DEMO.controleur().arreter()")
        finally:
            nav.close()
    echecs.extend(erreurs)
    if echecs:
        print("ÉCHEC :"); [print(" -", e) for e in echecs]; sys.exit(1)
    print("TOUT EST VERT (0 erreur console)")

main()
