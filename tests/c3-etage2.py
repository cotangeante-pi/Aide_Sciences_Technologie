# Test C3-4 : joue TOUT l'étage 2 « La presse » (4 pannes + test de fin d'étage) avec de vrais clics.
# Lancer : sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c3-etage2.py
import os, sys, time, re
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
URL = "file://" + os.path.join(os.path.dirname(ICI), "index.html")
CAP = "/private/tmp/claude-501/captures-la-machine/c3e2-"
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
            # étage 1 marqué réparé (le test joue l'étage 2)
            page.evaluate("LM.etat.ecrire('etages.etage1.termine', true); LM.etat.ecrire('etages.e1.repare', true)")
            verifier(page.evaluate("!!LM.etages.obtenir('etage2')"), "étage 2 défini")
            or0 = page.evaluate("LM.profil && LM.profil.or ? LM.profil.or() : -1")
            page.evaluate("LM.ecrans.aller('etage', {etage:'etage2', numero:2})"); page.wait_for_timeout(2000)
            verifier(page.evaluate("LM.ecrans.courant()") == "etage", "écran etage ouvert")
            page.evaluate("LM.etat.ecrire('options.animationsReduites', true)")
            # vérification du modèle du banc : les résultats attendus pour chaque test
            res = page.evaluate("""(function () { var B = LM.meca.banc; function r(p, kg) { return B.classer(B.capacites(p), kg * 9.8); }
              return { cable: r({type:'cable',materiau:'acier',contrainte:'traction'}, 200), cableAlu: r({type:'cable',materiau:'aluminium',contrainte:'traction'}, 200),
                cablePlast: r({type:'cable',materiau:'plastique',contrainte:'traction'}, 200), cableCaou: r({type:'cable',materiau:'caoutchouc',contrainte:'traction'}, 200),
                pilier: r({type:'tige',materiau:'acier',contrainte:'compression'}, 180), pilierAlu: r({type:'tige',materiau:'aluminium',contrainte:'compression'}, 180),
                pilierBois: r({type:'tige',materiau:'bois',contrainte:'compression'}, 180), pilierPlast: r({type:'tige',materiau:'plastique',contrainte:'compression'}, 180),
                poutreAlu: r({type:'poutre',materiau:'aluminium',contrainte:'flexion'}, 27), poutreAcier: r({type:'poutre',materiau:'acier',contrainte:'flexion'}, 27),
                arbreAcier: r({type:'tige',materiau:'acier',contrainte:'torsion'}, 27), tole: r({type:'boulon',materiau:'aluminium',contrainte:'cisaillement'}, 130) }; })()""")
            print("banc :", res)
            verifier(res["cable"] == "tient" and res["cableAlu"] == "permanente" and res["cablePlast"] == "rupture" and res["cableCaou"] == "rupture", "panne 1 : acier tient, aluminium permanente, plastique et caoutchouc cassent")
            verifier(res["pilier"] == "tient" and res["pilierAlu"] == "permanente" and res["pilierBois"] == "rupture" and res["pilierPlast"] == "rupture", "panne 2 : acier tient, aluminium permanente, bois et plastique cassent")
            verifier(res["poutreAlu"] == "permanente" and res["poutreAcier"] == "tient" and res["arbreAcier"] == "elastique", "panne 3 : permanente / tient / élastique")
            verifier(res["tole"] == "rupture", "panne 4 : la tôle est coupée (rupture)")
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


            # =============== PANNE 1 : le câble du palan ===============
            page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "10-intro.png")
            fouille(1, [(253, 406, "huile", False), (125, 358, "carnet", False), (620, 390, "caisse", False), (870, 215, "metre", False), (655, 200, "etiquette", False), (596, 252, "bout", False), (594, 150, "scan", True)])
            tableau(1, ("i-caisse", "e-compression"), [("i-carnet", "e-materiau"), ("i-carnet", "e-allongement"), ("i-caisse", "e-tension"), ("i-metre", "e-allongement"), ("i-etiquette", "e-materiau"), ("i-bout", "e-materiau"), ("i-bout", "e-allongement"), ("i-scan", "e-tension")])
            page.wait_for_selector(".en-grille"); page.wait_for_timeout(800); page.screenshot(path=CAP + "16-choisir-debut.png")
            page.locator(".en-opt", has_text="Câble en caoutchouc").click(); valider(); page.wait_for_timeout(500); page.screenshot(path=CAP + "16-choisir-faux.png"); page.wait_for_timeout(1500)
            page.locator(".en-opt", has_text="Câble en acier").click(); page.screenshot(path=CAP + "16-choisir-bon-select.png")
            valider(); page.wait_for_timeout(500)
            faire_test(1, replay=True); fiche_et_bilan(1)

            # =============== PANNE 2 : les piliers ===============
            page.get_by_role("button", name="Panne suivante").click(); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "20-intro.png")
            fouille(2, [(183, 406, "peinture", False), (90, 358, "carnet", False), (470, 198, "plateau", False), (465, 310, "pilier", False), (806, 180, "metre", False), (465, 417, "etiquette", False), (320, 300, "scan", True)])
            tableau(2, ("i-pilier", "e-tension"), [("i-carnet", "e-materiau2"), ("i-carnet", "e-ecrasement"), ("i-plateau", "e-compression"), ("i-pilier", "e-ecrasement"), ("i-pilier", "e-materiau2"), ("i-metre", "e-ecrasement"), ("i-etiquette", "e-materiau2"), ("i-scan", "e-compression")])
            page.wait_for_selector(".en-relier", timeout=6000); page.wait_for_timeout(800); page.screenshot(path=CAP + "26-relier-debut.png")
            def relier(g, d): page.locator(".en-c-g", has_text=g).click(); page.locator(".en-c-d", has_text=d).click(); page.wait_for_timeout(120)
            relier("câbles métalliques", "Compression"); relier("poids du toit", "Tension"); relier("bungee", "Allongement"); relier("canette", "Écrasement")
            valider(); page.wait_for_timeout(600); page.screenshot(path=CAP + "26-relier-faux.png"); page.wait_for_timeout(1700)
            relier("câbles métalliques", "Tension"); relier("poids du toit", "Compression")
            page.screenshot(path=CAP + "26-relier-liens.png")
            valider(); page.wait_for_selector(".en-grille", timeout=6000); page.wait_for_timeout(800); page.screenshot(path=CAP + "27-choisir-debut.png")
            page.locator(".en-opt", has_text="Piliers en plastique").click(); valider(); page.wait_for_timeout(500); page.screenshot(path=CAP + "27-choisir-faux.png"); page.wait_for_timeout(1500)
            page.locator(".en-opt", has_text="Piliers en acier").click(); valider(); page.wait_for_timeout(500)
            faire_test(2); fiche_et_bilan(2)

            # =============== PANNE 3 : la poutre et l'arbre ===============
            page.get_by_role("button", name="Panne suivante").click(); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "30-intro.png")
            fouille(3, [(629, 413, "ressort", False), (755, 358, "carnet", False), (200, 400, "poutre", False), (353, 398, "fleche", False), (680, 263, "arbre", False), (855, 232, "levier", False), (260, 338, "scan1", True), (770, 262, "scan2", True)])
            tableau(3, ("i-poutre", "e-elastique"), [("i-carnet", "e-flexion"), ("i-carnet", "e-torsion"), ("i-poutre", "e-flexion"), ("i-poutre", "e-permanente"), ("i-fleche", "e-permanente"), ("i-fleche", "e-flexion"), ("i-arbre", "e-torsion"), ("i-arbre", "e-permanente"), ("i-levier", "e-torsion"), ("i-scan1", "e-flexion"), ("i-scan2", "e-torsion")])
            page.wait_for_selector(".en-trier"); page.wait_for_timeout(700); page.screenshot(path=CAP + "36-trier-debut.png")
            def ranger(texte, bac):
                page.locator(".en-pool-l .en-puce", has_text=texte).first.click(); page.locator(".en-bac[data-id=%s]" % bac).click(); page.wait_for_timeout(120)
            tri = [("arc de tir", "elastique"), ("ressort d’un stylo", "permanente"), ("carrosserie", "permanente"), ("cuillère", "permanente"), ("branche", "rupture"), ("verre qui tombe", "rupture")]
            for (t, b) in tri: ranger(t, b)
            page.screenshot(path=CAP + "36-trier-plein.png")
            valider(); page.wait_for_timeout(600); page.screenshot(path=CAP + "36-trier-faux.png"); page.wait_for_timeout(1700)
            ranger("ressort d’un stylo", "elastique"); valider(); page.wait_for_selector(".en-relier", timeout=6000); page.wait_for_timeout(800); page.screenshot(path=CAP + "37-predire-debut.png")
            relier("Poutre en aluminium", "La pièce tient"); relier("Poutre en acier", "Déformation permanente"); relier("Arbre en acier", "Déformation élastique")
            valider(); page.wait_for_timeout(600); page.screenshot(path=CAP + "37-predire-faux.png"); page.wait_for_timeout(1700)
            relier("Poutre en aluminium", "Déformation permanente"); relier("Poutre en acier", "La pièce tient")
            page.screenshot(path=CAP + "37-predire-liens.png")
            valider(); page.wait_for_timeout(500)
            faire_test(3, replay=True); fiche_et_bilan(3)

            # =============== PANNE 4 : la cisaille et le frein ===============
            page.get_by_role("button", name="Panne suivante").click(); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "40-intro.png")
            fouille(4, [(778, 55, "lampe", False), (497, 355, "carnet", False), (264, 326, "lames", False), (131, 359, "tole", False), (830, 265, "plaquettes", False), (865, 403, "chariot", False), (150, 300, "scan1", True), (700, 180, "scan2", True)])
            tableau(4, ("i-tole", "e-torsion"), [("i-carnet", "e-ecart"), ("i-carnet", "e-graisse"), ("i-lames", "e-ecart"), ("i-tole", "e-plie"), ("i-plaquettes", "e-graisse"), ("i-chariot", "e-graisse"), ("i-scan1", "e-ecart"), ("i-scan2", "e-graisse")])
            page.wait_for_selector(".en-relier", timeout=6000); page.wait_for_timeout(800); page.screenshot(path=CAP + "46-relier-debut.png")
            relier("plaquettes de frein", "Cisaillement"); relier("guillotine", "Frottement"); relier("plongeon", "Flexion"); relier("essorer", "Torsion")
            valider(); page.wait_for_timeout(600); page.screenshot(path=CAP + "46-relier-faux.png"); page.wait_for_timeout(1700)
            relier("plaquettes de frein", "Frottement"); relier("guillotine", "Cisaillement")
            valider(); page.wait_for_selector(".en-grille", timeout=6000); page.wait_for_timeout(800); page.screenshot(path=CAP + "47-choisir-debut.png")
            page.locator(".en-opt", has_text="Lames bien écartées").click(); page.locator(".en-opt", has_text="Plaquettes rugueuses").click(); valider(); page.wait_for_timeout(500); page.screenshot(path=CAP + "47-choisir-faux.png"); page.wait_for_timeout(1500)
            page.locator(".en-opt", has_text="Lames serrées").click(); page.screenshot(path=CAP + "47-choisir-bon-select.png")
            valider(); page.wait_for_timeout(500)
            faire_test(4)
            page.get_by_role("button", name="Continuer").click(); page.wait_for_timeout(1500); page.screenshot(path=CAP + "49-fiche.png")
            page.get_by_role("button", name="Continuer").click(); page.wait_for_selector(".en-etoile"); page.wait_for_timeout(900); page.screenshot(path=CAP + "49-bilan.png")

            # =============== TEST DE FIN D'ÉTAGE ===============
            page.get_by_role("button", name="Test de fin d").click(); page.wait_for_selector(".en-final-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "50-final-intro.png")
            page.get_by_role("button", name="C’est parti").click()
            bonnes = ["La tension", "La compression", "La flexion", "La torsion", "Le cisaillement", "Le frottement"]
            mauvaises = ["Le frottement", None, "La torsion", None, None, None]
            for i in range(6):
                page.wait_for_selector(".en-q", timeout=15000); page.wait_for_timeout(500); page.screenshot(path=CAP + "5%d-final-station.png" % (i + 1))
                if mauvaises[i]:
                    page.locator(".en-q-choix .en-btn", has_text=mauvaises[i]).first.click(); page.wait_for_timeout(500)
                    if i == 0: page.screenshot(path=CAP + "5%d-final-faux.png" % (i + 1))
                page.locator(".en-q-choix .en-btn", has_text=bonnes[i]).first.click(); page.wait_for_timeout(500)
                page.screenshot(path=CAP + "5%d-final-bon.png" % (i + 1))
            page.wait_for_timeout(1500); page.screenshot(path=CAP + "59-final-lampe.png")
            page.get_by_role("button", name="Terminer l").wait_for(timeout=12000)
            page.get_by_role("button", name="Terminer l").click(); page.wait_for_timeout(1000); page.screenshot(path=CAP + "60-fin-etage.png")
            etat = page.evaluate("({t: LM.etat.lire('etages.etage2.termine'), r: LM.etat.lire('etages.e2.repare'), f: LM.etat.lire('etages.etage2.testFinal'), p: Object.keys(LM.etat.lire('etages.etage2.pannes', {})).length, fiches: LM.savoir ? LM.savoir.nbDebloquees() : -1})")
            print("sauvegarde :", etat)
            or1 = page.evaluate("LM.profil && LM.profil.or ? LM.profil.or() : -1")
            print("pièces d'or : %s -> %s" % (or0, or1))
            verifier(etat["t"] is True and etat["r"] is True, "étage 2 marqué réparé")
            verifier(etat["p"] == 4, "4 pannes sauvegardées")
            verifier(etat["fiches"] in (-1, 11), "11 fiches du carnet débloquées")
            if page.locator("button", has_text="Retour à La Machine").count():
                page.get_by_role("button", name="Retour à La Machine").click(); page.wait_for_timeout(5000); page.screenshot(path=CAP + "61-hub-apres.png")
        finally:
            print("durée : %.0f s" % (time.time() - T0))
            nav.close()
    if erreurs:
        print("ERREURS :"); [print(" ", e) for e in erreurs]
    verifier(not erreurs, "0 erreur console")
    if echecs or erreurs: sys.exit(1)
    print("OK : étage 2 joué de bout en bout.")

main()
