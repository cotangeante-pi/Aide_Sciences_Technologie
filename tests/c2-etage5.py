# Test C2-5 : joue TOUT l'étage 5 « La centrale » (4 pannes + test de fin d'étage) avec de vrais clics, depuis index.html.
# Les étages 1 à 4 sont marqués réparés dans LM.etat, puis on ouvre l'écran etage.
# Lancer : sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c2-etage5.py
import os, re, sys, time
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
URL = "file://" + os.path.join(os.path.dirname(ICI), "index.html")
CAP = "/private/tmp/claude-501/captures-la-machine/c2e5-"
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
            page.wait_for_function("window.LM && LM.pret"); page.wait_for_timeout(1500)
            verifier(page.evaluate("!!(LM.etages && LM.etages.obtenir && LM.etages.obtenir('etage5'))"), "l'étage 5 est défini")
            verifier(page.evaluate("LM.savoir.ficheAnimee === true"), "LM.savoir.ficheAnimee = true")
            # étages 1 à 4 réparés
            page.evaluate("""() => { for (let i = 1; i <= 4; i++) { LM.etat.ecrire('etages.etage' + i + '.termine', true); LM.etat.ecrire('etages.e' + i + '.repare', true); } }""")
            page.evaluate("LM.ecrans.aller('etage', {etage:'etage5', numero:5})"); page.wait_for_timeout(1800)
            verifier(page.evaluate("LM.ecrans.courant()") == "etage", "écran etage ouvert")
            page.evaluate("LM.etat.ecrire('options.animationsReduites', true)")

            def fiche_et_bilan(num, shots=True):
                page.get_by_role("button", name="Continuer").click(); page.wait_for_timeout(1200)
                if shots: page.screenshot(path=CAP + "%d9-fiche.png" % num)
                page.get_by_role("button", name="Continuer").click()
                page.wait_for_selector(".en-etoile"); page.wait_for_timeout(700)
                if shots: page.screenshot(path=CAP + "%d9-bilan.png" % num)

            def faire_test(num):
                page.get_by_role("button", name="Lancer le test").wait_for(timeout=8000)
                page.wait_for_timeout(300); page.screenshot(path=CAP + "%d7-test-avant.png" % num)
                page.get_by_role("button", name="Lancer le test").click(); page.wait_for_timeout(3600)
                page.screenshot(path=CAP + "%d8-test-milieu.png" % num)
                page.wait_for_selector(".en-verdict.ok", timeout=14000); page.wait_for_timeout(400)
                page.screenshot(path=CAP + "%d8-test-fin.png" % num)

            def fouille(num, clics):
                page.get_by_role("button", name="Enquêter").click(); page.wait_for_selector(".en-fouille canvas"); page.wait_for_timeout(400)
                cv = page.locator(".en-canvas-cadre canvas").first
                def pt(x, y):
                    b = cv.bounding_box(); return b["x"] + x * b["width"] / 960, b["y"] + y * b["height"] / 540
                compte = page.locator(".en-compte").inner_text(); bouton = page.locator(".en-action .en-btn").first.inner_text()
                print("   compteur :", compte, "| bouton :", bouton)
                tot = re.search(r"/ (\d+)", compte); mini = re.search(r"minimum (\d+)", compte)
                requis = int(mini.group(1)) if mini else int(tot.group(1))
                verifier(("Encore %d" % requis) in bouton, "panne %d : le bouton (%s) correspond au compteur (%s)" % (num, bouton, compte))
                page.mouse.move(*pt(500, 60)); page.wait_for_timeout(250); page.screenshot(path=CAP + "%d1-scene.png" % num)
                n = 0
                for (x, y, nom, scan) in clics:
                    if scan:
                        page.get_by_role("button", name="Scanner").click(); page.mouse.move(*pt(x - 60, y - 30)); page.mouse.move(*pt(x, y), steps=4); page.wait_for_timeout(350)
                        page.screenshot(path=CAP + "%d2-scanner.png" % num)
                    page.mouse.move(*pt(x, y)); page.mouse.click(*pt(x, y))
                    page.wait_for_selector(".en-zoom"); page.wait_for_timeout(200)
                    if n == 0: page.screenshot(path=CAP + "%d3-zoom.png" % num)
                    page.get_by_role("button", name="Ajouter au dossier").click(); n += 1
                    if scan: page.get_by_role("button", name="Scanner").click()
                page.mouse.move(*pt(500, 40)); page.wait_for_timeout(300)
                page.screenshot(path=CAP + "%d4-fouille-complete.png" % num)
                verifier(page.locator(".en-icarte").count() == len(clics), "panne %d : %d indices au dossier" % (num, len(clics)))
                page.locator("button.en-btn", has_text="Ouvrir le tableau d").click()

            def tableau(num, faux, bons):
                page.wait_for_selector(".en-planche"); page.wait_for_timeout(400)
                def lier(i, e):
                    page.locator(".en-ci[data-id=%s]" % i).click(position={"x": 60, "y": 20})
                    page.locator(".en-ce[data-id=%s]" % e).click(position={"x": 70, "y": 18}); page.wait_for_timeout(180)
                page.screenshot(path=CAP + "%d5-tableau-vide.png" % num)
                lier(*faux); page.wait_for_timeout(400)
                page.locator("button.en-btn", has_text="Valider le diagnostic").click(); page.wait_for_timeout(400)
                page.screenshot(path=CAP + "%d5-tableau-faux.png" % num); page.wait_for_timeout(1700)
                for (i, e) in bons: lier(i, e)
                page.wait_for_timeout(500); page.screenshot(path=CAP + "%d5-tableau-fils.png" % num)
                page.locator("button.en-btn", has_text="Valider le diagnostic").click(); page.wait_for_timeout(800)
                page.screenshot(path=CAP + "%d5-tableau-ok.png" % num)
                page.locator("button.en-btn", has_text="Direction l").click()

            def valider_repar():
                page.get_by_role("button", name="Valider la réparation").click(); page.wait_for_timeout(500)

            def relier(g, d):
                page.locator(".en-c-g", has_text=g).click(); page.locator(".en-c-d", has_text=d).click(); page.wait_for_timeout(120)

            def tuile(titre):   # une carte de la pile, repérée par son titre exact (b)
                page.locator(".en-pile .en-tuile:has(b:text-is(\"%s\"))" % titre).first.click(); page.wait_for_timeout(100)

            def choisir_opt(txt):
                page.locator(".en-opt", has_text=txt).click(); page.wait_for_timeout(120)
            def ordre_chaine(titres):
                for t in titres: tuile(t)

            # =============== PANNE 1 : la turbine sans courant ===============
            page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "10-intro.png")
            fouille(1, [(90, 200, "chute", False), (385, 365, "turbine", False), (665, 208, "volt", False), (880, 205, "lampe", False), (522, 192, "note", False), (95, 429, "canard", False), (570, 390, "coupure", True)])
            tableau(1, ("i-chute", "e-f1"), [("i-chute", "e-eau"), ("i-turbine", "e-turbine"), ("i-volt", "e-sortie"), ("i-lampe", "e-sortie"), ("i-note", "e-chaine"), ("i-coupure", "e-coupure")])
            page.wait_for_selector(".en-chaine", timeout=6000); page.wait_for_timeout(600); page.screenshot(path=CAP + "15-chaine-debut.png")
            ordre_chaine(["Turbine", "Énergie mécanique (force motrice)", "Énergie mécanique", "Alternateur"])
            page.screenshot(path=CAP + "15-chaine-faux-plein.png")
            valider_repar(); page.screenshot(path=CAP + "15-chaine-faux.png"); page.wait_for_timeout(1500)
            for t in ["Énergie mécanique (force motrice)", "Turbine", "Énergie mécanique", "Alternateur"]:
                if page.locator(".en-pile .en-tuile:has(b:text-is(\"%s\"))" % t).count(): tuile(t)
            page.screenshot(path=CAP + "15-chaine-remplie.png")
            valider_repar(); page.wait_for_timeout(400)
            faire_test(1); fiche_et_bilan(1)

            # =============== PANNE 2 : le panneau solaire sous sa bâche ===============
            page.get_by_role("button", name="Panne suivante").click(); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "20-intro.png")
            fouille(2, [(820, 110, "soleil", False), (420, 316, "bache", False), (145, 308, "ampere", False), (690, 388, "batterie", False), (142, 182, "note", False), (159, 427, "canard", False), (420, 318, "cellules", True)])
            tableau(2, ("i-soleil", "e-f1"), [("i-soleil", "e-soleil"), ("i-bache", "e-bache"), ("i-note", "e-bache"), ("i-ampere", "e-sortie"), ("i-batterie", "e-batt"), ("i-cellules", "e-cellules")])
            page.wait_for_selector(".en-grille"); page.wait_for_timeout(600)
            choisir_opt("Poser une turbine"); valider_repar(); page.screenshot(path=CAP + "25-choisir-faux.png"); page.wait_for_timeout(400)
            choisir_opt("Retirer la bâche"); page.screenshot(path=CAP + "25-choisir-bon-select.png")
            valider_repar(); page.screenshot(path=CAP + "25-choisir-ok.png")
            page.wait_for_selector(".en-relier", timeout=6000); page.wait_for_timeout(600); page.screenshot(path=CAP + "26-relier-debut.png")
            relier("Panneau solaire", "Mécanique → électrique"); relier("Dynamo de vélo", "Lumineuse → électrique"); relier("Radiateur électrique", "Électrique → thermique"); relier("Lampe à diodes", "Électrique → lumineuse")
            page.screenshot(path=CAP + "26-relier-liens-faux.png")
            valider_repar(); page.screenshot(path=CAP + "26-relier-faux.png"); page.wait_for_timeout(1700)
            relier("Panneau solaire", "Lumineuse → électrique"); relier("Dynamo de vélo", "Mécanique → électrique")
            page.screenshot(path=CAP + "26-relier-liens.png")
            valider_repar(); page.wait_for_timeout(400)
            faire_test(2); fiche_et_bilan(2)

            # =============== PANNE 3 : le tableau de contrôle ===============
            page.get_by_role("button", name="Panne suivante").click(); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "30-intro.png")
            fouille(3, [(150, 275, "chute", False), (370, 275, "grille", False), (590, 275, "ecran", False), (810, 200, "prise", False), (835, 93, "note", False), (474, 430, "mug", False), (817, 320, "electrons", True)])
            tableau(3, ("i-prise", "e-f1"), [("i-chute", "e-meca"), ("i-grille", "e-therm"), ("i-ecran", "e-lum"), ("i-prise", "e-elec"), ("i-electrons", "e-elec"), ("i-note", "e-etiq")])
            page.wait_for_selector(".en-bacs"); page.wait_for_timeout(600); page.screenshot(path=CAP + "36-trier-debut.png")
            def ranger(texte, bac):
                page.locator(".en-pool-l .en-puce", has_text=texte).first.click(); page.locator(".en-bac[data-id=%s]" % bac).click(); page.wait_for_timeout(110)
            tout = [("chute d", "meca"), ("vélo", "meca"), ("four grille-pain", "therm"), ("radiateur", "therm"), ("écran de télévision", "lum"), ("du soleil", "lum"), ("prise murale", "elec"), ("fil de cuivre", "elec")]
            fautes = {"vélo": "therm", "du soleil": "elec"}
            ranger("chute d", "meca"); page.screenshot(path=CAP + "36-trier-selection.png")
            for (t, b) in tout[1:]: ranger(t, fautes.get(t, b))
            page.screenshot(path=CAP + "36-trier-plein.png")
            valider_repar(); page.screenshot(path=CAP + "36-trier-faux.png"); page.wait_for_timeout(1600)
            for (t, b) in tout:
                if t in fautes and page.locator(".en-pool-l .en-puce", has_text=t).count(): ranger(t, b)
            valider_repar(); page.wait_for_timeout(300)
            page.wait_for_selector(".en-note", timeout=6000); page.wait_for_timeout(500); page.screenshot(path=CAP + "37-completer-debut.png")
            def mot_exact(m, trou):
                page.locator(".en-mot", has_text=re.compile("^" + re.escape(m) + "$")).first.click(); page.locator(".en-trou[data-id=%s]" % trou).click(); page.wait_for_timeout(110)
            for m, t in [("perdue", "a"), ("finale", "b"), ("technologiques", "c")]: mot_exact(m, t)
            page.screenshot(path=CAP + "37-completer-plein.png")
            valider_repar(); page.screenshot(path=CAP + "37-completer-faux.png"); page.wait_for_timeout(1600)
            mot_exact("d’origine", "a")
            page.screenshot(path=CAP + "37-completer-bon.png")
            valider_repar(); page.wait_for_timeout(300)
            faire_test(3); fiche_et_bilan(3)

            # =============== PANNE 4 : le diagramme déchiré ===============
            page.get_by_role("button", name="Panne suivante").click(); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "40-intro.png")
            fouille(4, [(150, 180, "morceaux", False), (190, 310, "fleches", False), (740, 345, "lampe", False), (625, 341, "thermo", False), (652, 148, "note", False), (872, 372, "mug", False), (742, 336, "camera", True)])
            tableau(4, ("i-lampe", "e-f3"), [("i-morceaux", "e-ordre"), ("i-note", "e-ordre"), ("i-fleches", "e-pertes"), ("i-lampe", "e-lampe"), ("i-thermo", "e-lampe"), ("i-camera", "e-lampe")])
            page.wait_for_selector(".en-chaine", timeout=6000); page.wait_for_timeout(600); page.screenshot(path=CAP + "46-chaine-debut.png")
            ordre_chaine(["Réacteur", "Énergie nucléaire", "Énergie thermique", "Générateur de vapeur", "Alternateur", "Énergie mécanique"])
            page.screenshot(path=CAP + "46-chaine-faux-plein.png")
            valider_repar(); page.screenshot(path=CAP + "46-chaine-faux.png"); page.wait_for_timeout(1500)
            for t in ["Énergie nucléaire", "Réacteur", "Énergie thermique", "Générateur de vapeur", "Énergie mécanique", "Alternateur"]:
                if page.locator(".en-pile .en-tuile:has(b:text-is(\"%s\"))" % t).count(): tuile(t)
            page.screenshot(path=CAP + "46-chaine-remplie.png")
            valider_repar(); page.wait_for_timeout(500)
            page.wait_for_selector(".en-grille", timeout=6000); page.wait_for_timeout(500)
            choisir_opt("ne produit que de la lumière") if page.locator(".en-opt", has_text="ne produit que de la lumière").count() else choisir_opt("Elle ne produit que")
            valider_repar(); page.screenshot(path=CAP + "47-choisir-faux.png"); page.wait_for_timeout(400)
            choisir_opt("dégage aussi"); page.screenshot(path=CAP + "47-choisir-bon-select.png")
            valider_repar(); page.screenshot(path=CAP + "47-choisir-ok.png"); page.wait_for_timeout(300)
            faire_test(4)
            page.get_by_role("button", name="Continuer").click(); page.wait_for_timeout(1200); page.screenshot(path=CAP + "49-fiche.png")
            page.get_by_role("button", name="Continuer").click(); page.wait_for_selector(".en-etoile"); page.wait_for_timeout(700); page.screenshot(path=CAP + "49-bilan.png")

            # =============== TEST DE FIN D'ÉTAGE : la centrale se rallume ===============
            page.get_by_role("button", name="Test de fin d").click(); page.wait_for_selector(".en-final-intro"); page.wait_for_timeout(400); page.screenshot(path=CAP + "50-final-intro.png")
            page.evaluate("LM.etat.ecrire('options.animationsReduites', false)")
            page.get_by_role("button", name="C’est parti").click()
            bonnes = ["En énergie électrique", "De l’énergie électrique", "En énergie thermique", "De l’énergie thermique", "De l’énergie mécanique"]
            mauvaises = ["En énergie mécanique", None, "En énergie lumineuse", None, None]
            for i in range(5):
                page.wait_for_selector(".en-q", timeout=20000); page.wait_for_timeout(400); page.screenshot(path=CAP + "5%d-final-station.png" % (i + 1))
                if mauvaises[i]:
                    page.locator(".en-q-choix .en-btn", has_text=mauvaises[i]).first.click(); page.wait_for_timeout(450)
                    if i == 0: page.screenshot(path=CAP + "5%d-final-faux.png" % (i + 1))
                page.locator(".en-q-choix .en-btn", has_text=bonnes[i]).first.click(); page.wait_for_timeout(450)
                page.screenshot(path=CAP + "5%d-final-bon.png" % (i + 1))
            page.wait_for_timeout(2000); page.screenshot(path=CAP + "59-final-serie.png")
            page.get_by_role("button", name="Terminer l").wait_for(timeout=15000)
            page.get_by_role("button", name="Terminer l").click(); page.wait_for_timeout(900); page.screenshot(path=CAP + "60-fin-etage.png")
            etat = page.evaluate("({t: LM.etat.lire('etages.etage5.termine'), r: LM.etat.lire('etages.e5.repare'), f: LM.etat.lire('etages.etage5.testFinal'), p: Object.keys(LM.etat.lire('etages.etage5.pannes', {})).length, fiches: LM.savoir ? LM.savoir.nbDebloquees() : -1, or: LM.profil && LM.profil.or ? LM.profil.or() : -1})")
            print("sauvegarde :", etat)
            verifier(etat["t"] is True and etat["r"] is True, "étage marqué réparé (etages.etage5.termine et etages.e5.repare)")
            verifier(etat["p"] == 4, "4 pannes sauvegardées")
            verifier(etat["fiches"] in (-1, 7), "7 fiches du chapitre 8 débloquées (%s)" % etat["fiches"])
            verifier(etat["or"] in (-1,) or etat["or"] > 100, "pièces d'or créditées dans la caisse unique (%s)" % etat["or"])
            if page.locator("button", has_text="Retour à La Machine").count():
                page.get_by_role("button", name="Retour à La Machine").click(); page.wait_for_timeout(4000); page.screenshot(path=CAP + "61-hub-apres.png")
        finally:
            print("durée : %.0f s" % (time.time() - T0))
            nav.close()
    if erreurs:
        print("ERREURS :"); [print(" ", e) for e in erreurs]
    verifier(not erreurs, "0 erreur console")
    if echecs or erreurs: sys.exit(1)
    print("OK : étage 5 joué de bout en bout.")

main()
