# Test C3-3 : joue TOUT l'étage 6 « La salle des engrenages » (4 pannes + test de fin d'étage) avec de vrais clics.
# Lancer : sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c3-etage6.py
import os, sys, time, re
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
URL = "file://" + os.path.join(os.path.dirname(ICI), "index.html")
CAP = "/private/tmp/claude-501/captures-la-machine/c3e6-"
os.makedirs(os.path.dirname(CAP), exist_ok=True)
erreurs, echecs = [], []
T0 = time.time()

def verifier(cond, msg):
    print(("OK   " if cond else "ECHEC ") + msg)
    if not cond: echecs.append(msg)

def main():
    with sync_playwright() as pw:
        nav = pw.chromium.launch()
        try:
            page = nav.new_page(viewport={"width": 1366, "height": 768})
            page.on("console", lambda m: erreurs.append("console: " + m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
            page.on("pageerror", lambda e: erreurs.append("pageerror: " + str(e)))
            page.goto(URL); page.evaluate("localStorage.clear()"); page.reload()
            page.wait_for_function("window.LM && LM.pret"); page.wait_for_timeout(2500)
            # étages 1 à 5 marqués réparés, pour que le 6 soit ouvert
            page.evaluate("for (var i = 1; i <= 5; i++) { LM.etat.ecrire('etages.etage' + i + '.termine', true); LM.etat.ecrire('etages.e' + i + '.repare', true); }")
            verifier(page.evaluate("!!LM.etages.obtenir('etage6')"), "étage 6 défini")
            page.evaluate("LM.ecrans.aller('etage', {etage:'etage6', numero:6})"); page.wait_for_timeout(2000)
            verifier(page.evaluate("LM.ecrans.courant()") == "etage", "écran etage ouvert")
            page.evaluate("LM.etat.ecrire('options.animationsReduites', true)")

            def fiche_et_bilan(num):
                page.get_by_role("button", name="Continuer").click(); page.wait_for_timeout(1500)
                page.screenshot(path=CAP + "%d9-fiche.png" % num)
                page.get_by_role("button", name="Continuer").click()
                page.wait_for_selector(".en-etoile"); page.wait_for_timeout(900)
                page.screenshot(path=CAP + "%d9-bilan.png" % num)

            def faire_test(num, replay=False):
                page.wait_for_selector(".en-test canvas", timeout=8000); page.wait_for_timeout(1200)
                page.screenshot(path=CAP + "%d7-test-compte.png" % num)
                page.wait_for_timeout(3800); page.screenshot(path=CAP + "%d8-test-milieu.png" % num)
                page.wait_for_selector(".en-verdict.ok", timeout=20000); page.wait_for_timeout(600)
                page.screenshot(path=CAP + "%d8-test-fin.png" % num)
                if replay:
                    cv = page.locator(".en-test canvas").first; b = cv.bounding_box(); k = b["width"] / 960
                    page.mouse.click(b["x"] + 350 * k, b["y"] + 474 * k); page.wait_for_timeout(2200)
                    page.screenshot(path=CAP + "%d8-replay.png" % num)
                    page.mouse.click(b["x"] + 350 * k, b["y"] + 474 * k)   # au cas où : le bouton n'est plus là, rien ne se passe

            def fouille(num, clics):
                page.get_by_role("button", name="Enquêter").click(); page.wait_for_selector(".en-fouille canvas"); page.wait_for_timeout(700)
                cv = page.locator(".en-canvas-cadre canvas").first
                def pt(x, y):
                    b = cv.bounding_box(); return b["x"] + x * b["width"] / 960, b["y"] + y * b["height"] / 540
                compte = page.locator(".en-compte").inner_text(); bouton = page.locator(".en-action .en-btn").first.inner_text()
                print("   compteur :", compte, "| bouton :", bouton)
                tot = re.search(r"/ (\d+)", compte); mini = re.search(r"minimum (\d+)", compte)
                requis = int(mini.group(1)) if mini else int(tot.group(1))
                verifier(("Encore %d" % requis) in bouton, "panne %d : le bouton (%s) correspond au compteur (%s)" % (num, bouton, compte))
                page.mouse.move(*pt(500, 30)); page.wait_for_timeout(300); page.screenshot(path=CAP + "%d1-scene.png" % num)
                n = 0
                for (x, y, nom, scan) in clics:
                    if scan:
                        page.get_by_role("button", name="Scanner").click(); page.mouse.move(*pt(x - 60, y - 30)); page.mouse.move(*pt(x, y), steps=4); page.wait_for_timeout(350)
                        page.screenshot(path=CAP + "%d2-scanner.png" % num)
                    page.mouse.move(*pt(x, y)); page.mouse.click(*pt(x, y))
                    page.wait_for_selector(".en-zoom"); page.wait_for_timeout(300)
                    if n == 1: page.screenshot(path=CAP + "%d3-zoom.png" % num)
                    page.get_by_role("button", name="Ajouter au dossier").click(); n += 1
                    if scan: page.get_by_role("button", name="Scanner").click()
                page.mouse.move(*pt(500, 30)); page.wait_for_timeout(300)
                page.screenshot(path=CAP + "%d4-fouille-complete.png" % num)
                verifier(page.locator(".en-icarte").count() == len(clics), "panne %d : %d indices au dossier" % (num, len(clics)))
                page.locator("button.en-btn", has_text="Ouvrir le tableau d").click()

            def tableau(num, faux, bons):
                page.wait_for_selector(".en-planche"); page.wait_for_timeout(500)
                def lier(i, e):
                    page.locator(".en-ci[data-id=%s]" % i).click(position={"x": 60, "y": 20})
                    page.locator(".en-ce[data-id=%s]" % e).click(position={"x": 70, "y": 18}); page.wait_for_timeout(200)
                page.screenshot(path=CAP + "%d5-tableau-vide.png" % num)
                lier(*faux); page.wait_for_timeout(500)
                page.locator("button.en-btn", has_text="Valider le diagnostic").click(); page.wait_for_timeout(500)
                page.screenshot(path=CAP + "%d5-tableau-faux.png" % num); page.wait_for_timeout(1700)
                for (i, e) in bons: lier(i, e)
                page.wait_for_timeout(600); page.screenshot(path=CAP + "%d5-tableau-fils.png" % num)
                page.locator("button.en-btn", has_text="Valider le diagnostic").click(); page.wait_for_timeout(900)
                page.screenshot(path=CAP + "%d5-tableau-ok.png" % num)
                page.locator("button.en-btn", has_text="Direction l").click()

            def valider(): page.get_by_role("button", name="Valider la réparation").click()

            # =============== PANNE 1 : le grand volant ===============
            page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "10-intro.png")
            fouille(1, [(770, 406, "pot", False), (672, 358, "carnet", False), (285, 270, "grande", False), (385, 228, "chaine", False), (485, 270, "petite", False), (385, 314, "scan", True)])
            tableau(1, ("i-chaine", "e-glisse"), [("i-carnet", "e-sens"), ("i-carnet", "e-rapport"), ("i-grande", "e-rapport"), ("i-chaine", "e-sens"), ("i-petite", "e-rapport"), ("i-scan", "e-sens")])
            page.wait_for_selector(".en-grille"); page.wait_for_timeout(800); page.screenshot(path=CAP + "16-choisir-debut.png")
            page.locator(".en-opt", has_text="Engrenages : 30 dents").click(); valider(); page.wait_for_timeout(500); page.screenshot(path=CAP + "16-choisir-faux.png"); page.wait_for_timeout(1500)
            page.locator(".en-opt", has_text="Engrenages : 10 dents").click(); page.screenshot(path=CAP + "16-choisir-bon-select.png")
            valider(); page.wait_for_timeout(500)
            faire_test(1, replay=True); fiche_et_bilan(1)

            # =============== PANNE 2 : la porte coulissante ===============
            page.get_by_role("button", name="Panne suivante").click(); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "20-intro.png")
            fouille(2, [(101, 406, "pot", False), (908, 357, "carnet", False), (95, 282, "moteur", False), (424, 282, "engr", False), (715, 300, "porte", False), (365, 282, "scan", True)])
            tableau(2, ("i-engr", "e-moteur"), [("i-carnet", "e-transforme"), ("i-porte", "e-transforme"), ("i-moteur", "e-transmission"), ("i-engr", "e-transmission"), ("i-scan", "e-transmission")])
            page.wait_for_selector(".en-trier"); page.wait_for_timeout(700); page.screenshot(path=CAP + "26-trier-debut.png")
            def ranger(texte, bac):
                page.locator(".en-pool-l .en-puce", has_text=texte).first.click(); page.locator(".en-bac[data-id=%s]" % bac).click(); page.wait_for_timeout(120)
            tri = [("Engrenages", "transmet"), ("Roues de friction", "transmet"), ("Roues dentées et chaîne", "transmet"), ("Cardan", "transmet"),
                   ("Pignon et crémaillère", "transforme"), ("Vis et écrou", "transforme"), ("Bielle et manivelle", "transforme"), ("Came et tige-poussoir", "transforme")]
            for (t, b) in tri:
                ranger(t, "transforme" if t == "Cardan" else b)
            page.screenshot(path=CAP + "26-trier-plein.png")
            valider(); page.wait_for_timeout(600); page.screenshot(path=CAP + "26-trier-faux.png"); page.wait_for_timeout(1700)
            ranger("Cardan", "transmet"); valider(); page.wait_for_timeout(500)
            page.wait_for_selector(".en-relier", timeout=6000); page.wait_for_timeout(800); page.screenshot(path=CAP + "27-relier-debut.png")
            def relier(g, d): page.locator(".en-c-g", has_text=g).click(); page.locator(".en-c-d", has_text=d).click(); page.wait_for_timeout(120)
            relier("mécanisme de direction", "Vis et écrou"); relier("cric de voiture", "Pignon et crémaillère"); relier("pistons", "Bielle et manivelle"); relier("valves", "Came et tige-poussoir")
            valider(); page.wait_for_timeout(600); page.screenshot(path=CAP + "27-relier-faux.png"); page.wait_for_timeout(1700)
            relier("mécanisme de direction", "Pignon et crémaillère"); relier("cric de voiture", "Vis et écrou")
            page.screenshot(path=CAP + "27-relier-liens.png")
            valider(); page.wait_for_timeout(500)
            faire_test(2); fiche_et_bilan(2)

            # =============== PANNE 3 : la courroie ===============
            page.get_by_role("button", name="Panne suivante").click(); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "30-intro.png")
            fouille(3, [(420, 406, "pot", False), (73, 358, "carnet", False), (600, 270, "poulieB", False), (610, 188, "fumee", False), (800, 270, "meule", False), (330, 326, "scan", True)])
            tableau(3, ("i-fumee", "e-engr"), [("i-carnet", "e-eloignees"), ("i-poulieB", "e-glisse"), ("i-fumee", "e-glisse"), ("i-meule", "e-adherence"), ("i-scan", "e-adherence")])
            page.wait_for_selector(".en-note"); page.wait_for_timeout(700); page.screenshot(path=CAP + "36-completer-debut.png")
            def mot_exact(m, trou):
                page.locator(".en-mot", has_text=re.compile("^" + m + "$")).first.click(); page.locator(".en-trou[data-id=%s]" % trou).click(); page.wait_for_timeout(120)
            for m, t in [("lisses", "a"), ("rapprochées", "b"), ("adhérence", "c"), ("collées", "d"), ("chaîne", "e")]: mot_exact(m, t)
            page.screenshot(path=CAP + "36-completer-plein.png")
            valider(); page.wait_for_timeout(600); page.screenshot(path=CAP + "36-completer-faux.png"); page.wait_for_timeout(1700)
            for m, t in [("éloignées", "b"), ("dentées", "d")]:
                if page.locator(".en-trou[data-id=%s]" % t).inner_text().strip() != m: mot_exact(m, t)
            page.screenshot(path=CAP + "36-completer-bon.png")
            valider(); page.wait_for_timeout(500)
            faire_test(3); fiche_et_bilan(3)

            # =============== PANNE 4 : la pompe ===============
            page.get_by_role("button", name="Panne suivante").click(); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "40-intro.png")
            fouille(4, [(825, 320, "came", False), (218, 362, "carnet", False), (300, 305, "soudure", False), (825, 138, "cardan", False), (516, 262, "piston", False), (400, 345, "scan", True)])
            tableau(4, ("i-soudure", "e-courroie"), [("i-carnet", "e-axes"), ("i-carnet", "e-vaetvient"), ("i-soudure", "e-axes"), ("i-cardan", "e-axes"), ("i-piston", "e-vaetvient"), ("i-scan", "e-axes")])
            page.wait_for_selector(".en-chaine"); page.wait_for_timeout(700); page.screenshot(path=CAP + "46-ordre-debut.png")
            def tuile(nom): page.locator(".en-pile .en-tuile", has_text=re.compile(nom)).first.click(); page.wait_for_timeout(150)
            for n in ["Bielle", "Cardan", "Manivelle"]: tuile(n)
            page.screenshot(path=CAP + "46-ordre-plein.png")
            valider(); page.wait_for_timeout(600); page.screenshot(path=CAP + "46-ordre-faux.png"); page.wait_for_timeout(1500)
            for n in ["Cardan", "Manivelle", "Bielle"]: tuile(n)
            page.screenshot(path=CAP + "46-ordre-bon.png")
            valider(); page.wait_for_timeout(500)
            faire_test(4)
            page.get_by_role("button", name="Continuer").click(); page.wait_for_timeout(1500); page.screenshot(path=CAP + "49-fiche.png")
            page.get_by_role("button", name="Continuer").click(); page.wait_for_selector(".en-etoile"); page.wait_for_timeout(900); page.screenshot(path=CAP + "49-bilan.png")

            # =============== TEST DE FIN D'ÉTAGE ===============
            page.get_by_role("button", name="Test de fin d").click(); page.wait_for_selector(".en-final-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "50-final-intro.png")
            page.get_by_role("button", name="C’est parti").click()
            bonnes = ["roues de friction", "Le cardan", "La came", "pignon et la crémaillère", "vis sans fin"]
            mauvaises = ["Les engrenages", None, None, "La vis et l", None]
            for i in range(5):
                page.wait_for_selector(".en-q", timeout=15000); page.wait_for_timeout(500); page.screenshot(path=CAP + "5%d-final-station.png" % (i + 1))
                if mauvaises[i]:
                    page.locator(".en-q-choix .en-btn", has_text=mauvaises[i]).first.click(); page.wait_for_timeout(500)
                    if i == 0: page.screenshot(path=CAP + "5%d-final-faux.png" % (i + 1))
                page.locator(".en-q-choix .en-btn", has_text=bonnes[i]).first.click(); page.wait_for_timeout(500)
                page.screenshot(path=CAP + "5%d-final-bon.png" % (i + 1))
            page.wait_for_timeout(1500); page.screenshot(path=CAP + "59-final-lampe.png")
            page.get_by_role("button", name="Terminer l").wait_for(timeout=12000)
            page.get_by_role("button", name="Terminer l").click(); page.wait_for_timeout(1000); page.screenshot(path=CAP + "60-fin-etage.png")
            etat = page.evaluate("({t: LM.etat.lire('etages.etage6.termine'), r: LM.etat.lire('etages.e6.repare'), f: LM.etat.lire('etages.etage6.testFinal'), p: Object.keys(LM.etat.lire('etages.etage6.pannes', {})).length, fiches: LM.savoir ? LM.savoir.nbDebloquees() : -1})")
            print("sauvegarde :", etat)
            verifier(etat["t"] is True and etat["r"] is True, "étage 6 marqué réparé")
            verifier(etat["p"] == 4, "4 pannes sauvegardées")
            verifier(etat["fiches"] in (-1, 8), "8 fiches du carnet débloquées")
            if page.locator("button", has_text="Retour à La Machine").count():
                page.get_by_role("button", name="Retour à La Machine").click(); page.wait_for_timeout(5000); page.screenshot(path=CAP + "61-hub-apres.png")
        finally:
            print("durée : %.0f s" % (time.time() - T0))
            nav.close()
    if erreurs:
        print("ERREURS :"); [print(" ", e) for e in erreurs]
    verifier(not erreurs, "0 erreur console")
    if echecs or erreurs: sys.exit(1)
    print("OK : étage 6 joué de bout en bout.")

main()
