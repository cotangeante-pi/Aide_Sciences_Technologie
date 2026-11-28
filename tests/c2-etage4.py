# Test C2-4 : joue TOUT l'étage 4 « La chaîne de montage » (4 pannes + test de fin d'étage) avec de vrais clics, depuis index.html.
# Les étages 1 à 3 sont marqués réparés dans LM.etat, puis on ouvre l'écran etage.
# Lancer : sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c2-etage4.py
import os, re, sys, time
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
URL = "file://" + os.path.join(os.path.dirname(ICI), "index.html")
CAP = "/private/tmp/claude-501/captures-la-machine/c2e4-"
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
            verifier(page.evaluate("!!(LM.etages && LM.etages.obtenir && LM.etages.obtenir('etage4'))"), "l'étage 4 est défini")
            verifier(page.evaluate("LM.savoir.ficheAnimee === true"), "LM.savoir.ficheAnimee = true")
            # étages 1 à 3 réparés
            page.evaluate("""() => { for (let i = 1; i <= 3; i++) { LM.etat.ecrire('etages.etage' + i + '.termine', true); LM.etat.ecrire('etages.e' + i + '.repare', true); } }""")
            page.evaluate("LM.ecrans.aller('etage', {etage:'etage4', numero:4})"); page.wait_for_timeout(1800)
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

            # =============== PANNE 1 : la salle dans le noir ===============
            page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "10-intro.png")
            fouille(1, [(165, 115, "affiche", False), (296, 288, "volt", False), (145, 268, "inter", False), (428, 288, "lux", False), (480, 192, "filament", True), (545, 372, "mug", False)])
            tableau(1, ("i-volt", "e-f1"), [("i-affiche", "e-fg"), ("i-volt", "e-intrant"), ("i-inter", "e-commande"), ("i-filament", "e-procede"), ("i-lux", "e-extrant")])
            page.wait_for_selector(".en-relier"); page.wait_for_timeout(600); page.screenshot(path=CAP + "16-relier-debut.png")
            relier("Fonction globale", "Éclairer"); relier("Intrant", "Lumière"); relier("Procédé", "Incandescences"); relier("Extrant", "Électricité"); relier("Commande", "Interrupteur")
            page.screenshot(path=CAP + "16-relier-liens-faux.png")
            valider_repar(); page.screenshot(path=CAP + "16-relier-faux.png"); page.wait_for_timeout(1700)
            relier("Intrant", "Électricité"); relier("Extrant", "Lumière")
            page.screenshot(path=CAP + "16-relier-liens.png")
            valider_repar()
            faire_test(1); fiche_et_bilan(1)

            # =============== PANNE 2 : le robot sans commande ===============
            page.get_by_role("button", name="Panne suivante").click(); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "20-intro.png")
            fouille(2, [(95, 374, "planches", False), (500, 280, "bras", False), (890, 405, "bac", False), (745, 398, "trou", False), (122, 142, "note", False), (231, 377, "casque", False), (500, 470, "courant", True)])
            tableau(2, ("i-courant", "e-f1"), [("i-planches", "e-intrants"), ("i-courant", "e-intrants"), ("i-bras", "e-procede"), ("i-bac", "e-extrant"), ("i-trou", "e-commande"), ("i-note", "e-commande")])
            page.wait_for_selector(".en-grille"); page.wait_for_timeout(600)
            page.locator(".en-opt", has_text="réserve de planches").click(); valider_repar(); page.screenshot(path=CAP + "26-choisir-faux.png"); page.wait_for_timeout(300)
            page.locator(".en-opt", has_text="bouton marche-arrêt").click(); page.screenshot(path=CAP + "26-choisir-bon-select.png")
            valider_repar(); page.screenshot(path=CAP + "26-choisir-ok.png")
            page.wait_for_selector(".en-chaine", timeout=6000); page.wait_for_timeout(600); page.screenshot(path=CAP + "27-chaine-debut.png")
            for t in ["Procédé", "Commande", "Intrants", "Extrant"]: tuile(t)
            page.screenshot(path=CAP + "27-chaine-faux-plein.png")
            valider_repar(); page.screenshot(path=CAP + "27-chaine-faux.png"); page.wait_for_timeout(1500)
            for t in ["Commande", "Intrants", "Procédé", "Extrant"]:
                if page.locator(".en-pile .en-tuile:has(b:text-is(\"%s\"))" % t).count(): tuile(t)
            page.screenshot(path=CAP + "27-chaine-remplie.png")
            valider_repar(); page.wait_for_timeout(400)
            faire_test(2); fiche_et_bilan(2)

            # =============== PANNE 3 : le tablier raté ===============
            page.get_by_role("button", name="Panne suivante").click(); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "30-intro.png")
            fouille(3, [(100, 200, "tableau", False), (702, 276, "carnet", False), (335, 350, "planche", False), (785, 140, "regle", False), (848, 173, "bloc", False), (337, 402, "eclats", False), (525, 376, "mug", False)])
            tableau(3, ("i-planche", "e-f2"), [("i-tableau", "e-gamme"), ("i-carnet", "e-gamme"), ("i-planche", "e-etape1"), ("i-regle", "e-etape1"), ("i-bloc", "e-etape3"), ("i-eclats", "e-etape3")])
            page.wait_for_selector(".en-ordre"); page.wait_for_timeout(600); page.screenshot(path=CAP + "36-ordre-debut.png")
            faux_ordre = ["Finition", "Mesurage et traçage", "Tracer un rectangle de 50cm par 20 cm", "Usinage et formage", "Couper le bois sur la ligne", "Passer le papier à sabler sur les côtés coupées"]
            for t in faux_ordre: tuile(t)
            page.screenshot(path=CAP + "36-ordre-plein.png")
            valider_repar(); page.screenshot(path=CAP + "36-ordre-faux.png"); page.wait_for_timeout(1500)
            bon_ordre = ["Mesurage et traçage", "Tracer un rectangle de 50cm par 20 cm", "Usinage et formage", "Couper le bois sur la ligne", "Finition", "Passer le papier à sabler sur les côtés coupées"]
            # les cartes bien placées restent verrouillées : on remet seulement celles de la pile, dans l'ordre des cases vides
            for _ in range(8):
                vides = page.evaluate("Array.from(document.querySelectorAll('.en-slot .z')).map(z => z.children.length === 0)")
                if True not in vides: break
                t = bon_ordre[vides.index(True)]
                if page.locator(".en-pile .en-tuile:has(b:text-is(\"%s\"))" % t).count(): tuile(t)
                else: break
            page.screenshot(path=CAP + "36-ordre-rempli.png")
            valider_repar(); page.wait_for_timeout(700)
            page.wait_for_selector(".en-relier", timeout=6000); page.wait_for_timeout(500); page.screenshot(path=CAP + "37-relier-debut.png")
            relier("Tracer un rectangle", "Scie à bois"); relier("Couper le bois", "Règle, crayon"); relier("Finition", "Bloc à poncer")
            valider_repar(); page.screenshot(path=CAP + "37-relier-faux.png"); page.wait_for_timeout(1700)
            relier("Tracer un rectangle", "Règle, crayon"); relier("Couper le bois", "Scie à bois")
            page.screenshot(path=CAP + "37-relier-liens.png")
            valider_repar(); page.wait_for_timeout(400)
            faire_test(3); fiche_et_bilan(3)

            # =============== PANNE 4 : l'entrepôt en désordre ===============
            page.get_by_role("button", name="Panne suivante").click(); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500); page.screenshot(path=CAP + "40-intro.png")
            fouille(4, [(205, 180, "etA", False), (565, 180, "etB", False), (146, 335, "carnet", False), (850, 320, "robot", False), (465, 385, "pince", True), (622, 383, "balai", False)])
            tableau(4, ("i-etA", "e-f2"), [("i-etA", "e-compo"), ("i-carnet", "e-compo"), ("i-carnet", "e-sous"), ("i-etB", "e-sous"), ("i-pince", "e-sous"), ("i-robot", "e-systeme")])
            page.wait_for_selector(".en-bacs"); page.wait_for_timeout(600); page.screenshot(path=CAP + "46-trier-debut.png")
            def ranger(texte, bac):
                page.locator(".en-pool-l .en-puce", has_text=texte).first.click(); page.locator(".en-bac[data-id=%s]" % bac).click(); page.wait_for_timeout(110)
            tout = [("vis en acier", "compo"), ("joint d", "compo"), ("résistance chauffante", "compo"), ("ressort", "compo"),
                    ("distributeur de glaçons", "sous"), ("pince du robot", "sous"), ("bras du robot", "sous"), ("convoyeur", "sous")]
            fautes = {"vis en acier": "sous", "pince du robot": "compo"}
            ranger("vis en acier", "sous"); page.screenshot(path=CAP + "46-trier-selection.png")
            for (t, b) in tout:
                if t == "vis en acier": continue
                ranger(t, fautes.get(t, b))
            page.screenshot(path=CAP + "46-trier-plein.png")
            valider_repar(); page.screenshot(path=CAP + "46-trier-faux.png"); page.wait_for_timeout(1600)
            for (t, b) in tout:
                if t in fautes and page.locator(".en-pool-l .en-puce", has_text=t).count(): ranger(t, b)
            valider_repar(); page.wait_for_timeout(300)
            page.wait_for_selector(".en-note", timeout=6000); page.wait_for_timeout(500); page.screenshot(path=CAP + "47-completer-debut.png")
            def mot_exact(m, trou):
                page.locator(".en-mot", has_text=re.compile("^" + m + "$")).first.click(); page.locator(".en-trou[data-id=%s]" % trou).click(); page.wait_for_timeout(110)
            for m, t in [("pièce", "a"), ("composantes", "b"), ("secondaire", "c"), ("système", "d")]: mot_exact(m, t)
            page.screenshot(path=CAP + "47-completer-plein.png")
            valider_repar(); page.screenshot(path=CAP + "47-completer-faux.png"); page.wait_for_timeout(1600)
            mot_exact("ensemble", "a")
            page.screenshot(path=CAP + "47-completer-bon.png")
            valider_repar(); page.wait_for_timeout(300)
            faire_test(4)
            page.get_by_role("button", name="Continuer").click(); page.wait_for_timeout(1200); page.screenshot(path=CAP + "49-fiche.png")
            page.get_by_role("button", name="Continuer").click(); page.wait_for_selector(".en-etoile"); page.wait_for_timeout(700); page.screenshot(path=CAP + "49-bilan.png")

            # =============== TEST DE FIN D'ÉTAGE : la série de tabliers ===============
            page.get_by_role("button", name="Test de fin d").click(); page.wait_for_selector(".en-final-intro"); page.wait_for_timeout(400); page.screenshot(path=CAP + "50-final-intro.png")
            page.evaluate("LM.etat.ecrire('options.animationsReduites', false)")   # pour voir la bille rouler et la série sortir
            page.get_by_role("button", name="C’est parti").click()
            bonnes = ["Brasser du café chaud", "Un intrant", "L’interrupteur", "Un sous-système", "Mesurage et traçage, usinage et formage, finition"]
            mauvaises = ["Le bouton-poussoir marche-arrêt", None, "L’ampoule", "Une composante", None]
            for i in range(5):
                page.wait_for_function("(n) => { const q = document.querySelector('.en-q small'); const b = document.querySelector('.en-q-choix .en-btn'); return q && q.textContent.indexOf('STATION ' + n + ' SUR') === 0 && b && !b.disabled; }", arg=i + 1, timeout=20000); page.wait_for_timeout(400); page.screenshot(path=CAP + "5%d-final-station.png" % (i + 1))
                if mauvaises[i]:
                    page.locator(".en-q-choix .en-btn", has_text=mauvaises[i]).first.click(); page.wait_for_timeout(450)
                    if i == 0: page.screenshot(path=CAP + "5%d-final-faux.png" % (i + 1))
                page.locator(".en-q-choix .en-btn", has_text=bonnes[i]).first.click(); page.wait_for_timeout(450)
                page.screenshot(path=CAP + "5%d-final-bon.png" % (i + 1))
            page.wait_for_timeout(1800); page.screenshot(path=CAP + "59-final-serie.png")
            page.get_by_role("button", name="Terminer l").wait_for(timeout=15000)
            page.get_by_role("button", name="Terminer l").click(); page.wait_for_timeout(900); page.screenshot(path=CAP + "60-fin-etage.png")
            etat = page.evaluate("({t: LM.etat.lire('etages.etage4.termine'), r: LM.etat.lire('etages.e4.repare'), f: LM.etat.lire('etages.etage4.testFinal'), p: Object.keys(LM.etat.lire('etages.etage4.pannes', {})).length, fiches: LM.savoir ? LM.savoir.nbDebloquees() : -1, or: LM.profil && LM.profil.or ? LM.profil.or() : -1})")
            print("sauvegarde :", etat)
            verifier(etat["t"] is True and etat["r"] is True, "étage marqué réparé (etages.etage4.termine et etages.e4.repare)")
            verifier(etat["p"] == 4, "4 pannes sauvegardées")
            verifier(etat["fiches"] in (-1, 14), "14 fiches du carnet débloquées (%s)" % etat["fiches"])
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
    print("OK : étage 4 joué de bout en bout.")

main()
