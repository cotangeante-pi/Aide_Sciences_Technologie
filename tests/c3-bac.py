# Test C3-5 : le BAC À SABLE (pose 3 pièces, les relie, lance, réussit des défis, sauvegarde, recharge la page).
# Lancer : sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c3-bac.py
import os, sys, time
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
URL = "file://" + os.path.join(os.path.dirname(ICI), "index.html")
CAP = "/private/tmp/claude-501/captures-la-machine/c3b-"
os.makedirs(os.path.dirname(CAP), exist_ok=True)
erreurs, echecs = [], []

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
            page.wait_for_function("window.LM && LM.pret"); page.wait_for_timeout(2000)
            page.evaluate("LM.etat.ecrire('options.animationsReduites', false)")
            or0 = page.evaluate("LM.profil.or()")

            def ouvrir():
                page.evaluate("LM.ecrans.aller('bac-a-sable', {retour:'hub'})")
                page.wait_for_selector("#bs-plan"); page.wait_for_timeout(900)

            def pt(x, y):
                return page.evaluate("LM.meca.bac.pointEcran(%d,%d)" % (x, y))

            def poser(type_, x, y):
                page.click("[data-type=%s]" % type_)
                p = pt(x, y); page.mouse.click(p["x"], p["y"]); page.wait_for_timeout(150)

            def cliquer(x, y):
                p = pt(x, y); page.mouse.click(p["x"], p["y"]); page.wait_for_timeout(150)

            def etat():
                return page.evaluate("LM.meca.bac.etat()")

            ouvrir()
            verifier(page.evaluate("LM.ecrans.courant()") == "bac-a-sable", "écran bac-a-sable ouvert")
            verifier(page.evaluate("document.querySelectorAll('.bs-it').length") == 20, "20 pièces dans la barre d'outils")
            page.wait_for_timeout(600)
            page.screenshot(path=CAP + "1-vide.png")

            # --- 3 pièces : moteur, roue de friction (petite), roue de sortie
            poser("moteur", 150, 300)
            poser("friction", 350, 300)
            for i in range(3):  # taille 1 -> 2 -> 3 -> 0 : la plus petite
                page.get_by_role("button", name="Taille").click(); page.wait_for_timeout(80)
            poser("sortie", 430, 300)   # collée par l'aimant contre la roue de friction (auto-liaison)
            e = etat()
            verifier(len(e["pieces"]) == 3, "3 pièces posées")
            verifier(len(e["liens"]) == 1 and e["liens"][0]["genre"] == "Roues de friction", "friction + sortie : liaison automatique par contact")
            # relier le moteur à la roue de friction
            page.click("#bs-relier")
            cliquer(150, 300); cliquer(350, 300)
            e = etat()
            verifier(len(e["liens"]) == 2, "moteur relié à la roue de friction (2 liaisons)")
            # une liaison impossible : une roue dentée contre une roue lisse
            page.click("#bs-relier")  # sort du mode relier
            poser("engrenage", 600, 480)
            page.click("#bs-relier")
            cliquer(350, 300); cliquer(600, 480)
            e = etat()
            verifier(len(e["liens"]) == 2, "liaison impossible refusée (roue lisse + roue dentée)")
            page.wait_for_timeout(200); page.screenshot(path=CAP + "2-refus.png")
            page.click("#bs-relier")
            cliquer(600, 480)
            page.click("#bs-suppr"); page.wait_for_timeout(150)
            verifier(len(etat()["pieces"]) == 3, "pièce supprimée")

            # --- lancer
            page.click("#bs-lancer"); page.wait_for_timeout(1800)
            e = etat()
            sortie = [p for p in e["pieces"] if p["type"] == "sortie"][0]
            moteur = [p for p in e["pieces"] if p["type"] == "moteur"][0]
            verifier(e["enMarche"] and abs(sortie["w"]) > 0.1, "la roue de sortie tourne")
            verifier(sortie["w"] * moteur["w"] < 0, "sens inverse du moteur (roues de friction)")
            verifier(abs(sortie["w"]) < abs(moteur["w"]) * 0.8, "la sortie tourne plus lentement")
            page.screenshot(path=CAP + "3-marche.png")
            d = {x["id"]: x["fait"] for x in page.evaluate("LM.meca.bac.defis()")}
            verifier(d["tourne"] and d["sens-inverse"] and d["plus-lent"], "3 défis validés automatiquement : %s" % [k for k, v in d.items() if v])
            verifier(not d["meme-sens"], "le défi « même sens » n'est pas validé à tort")
            or1 = page.evaluate("LM.profil.or()")
            verifier(or1 > or0, "pièces d'or créditées (%d -> %d)" % (or0, or1))
            page.click("[data-onglet=machine]"); page.wait_for_timeout(200)
            txt = page.evaluate("document.querySelector('.bs-droite').innerText")
            verifier("Transmet" in txt.replace("TRANSMET", "Transmet") and "sens inversé" in txt, "panneau « Ce que fait ta machine » : transmet + sens inversé")
            page.screenshot(path=CAP + "4-panneau.png")
            page.click("[data-onglet=defis]"); page.wait_for_timeout(250); page.screenshot(path=CAP + "5-defis.png")

            # --- sauvegarde dans l'emplacement 1
            page.click("#bs-lancer"); page.wait_for_timeout(100)
            page.click("[data-onglet=sauve]"); page.wait_for_timeout(200)
            page.click("[data-slot='1'] [data-act=sauver]"); page.wait_for_timeout(400)
            page.screenshot(path=CAP + "6-sauve.png")
            verifier(page.evaluate("!!LM.etat.lire('meca.bac.slots.1', null)"), "création sauvée sous meca.bac.slots.1")
            page.wait_for_timeout(500)
            page.evaluate("LM.etat.sauvegarderMaintenant()")

            # --- recharger la page
            page.reload(); page.wait_for_function("window.LM && LM.pret"); page.wait_for_timeout(1500)
            ouvrir()
            verifier(len(etat()["pieces"]) == 3 and len(etat()["liens"]) == 2, "après rechargement : le plan de travail est retrouvé")
            d2 = {x["id"]: x["fait"] for x in page.evaluate("LM.meca.bac.defis()")}
            verifier(d2["tourne"] and d2["sens-inverse"], "les défis réussis sont retrouvés")
            # tout effacer avec confirmation
            page.click("#bs-effacer"); page.wait_for_timeout(300)
            page.screenshot(path=CAP + "7-confirmer.png")
            page.get_by_role("button", name="Non, garder").click(); page.wait_for_timeout(300)
            verifier(len(etat()["pieces"]) == 3, "« Non, garder » ne vide pas le plan")
            page.click("#bs-effacer"); page.wait_for_timeout(300)
            page.get_by_role("button", name="Oui, tout effacer").click(); page.wait_for_timeout(300)
            verifier(len(etat()["pieces"]) == 0, "« Tout effacer » vide le plan après confirmation")
            page.click("[data-onglet=sauve]"); page.wait_for_timeout(200)
            page.click("[data-slot='1'] [data-act=charger]"); page.wait_for_timeout(400)
            verifier(len(etat()["pieces"]) == 3 and len(etat()["liens"]) == 2, "la création sauvée se recharge depuis l'emplacement 1")

            # --- une machine qui transforme : moteur -> engrenage -> crémaillère ; moteur -> bielle-manivelle -> levier
            page.click("#bs-effacer"); page.get_by_role("button", name="Oui, tout effacer").click(); page.wait_for_timeout(300)
            poser("moteur", 110, 140)
            poser("engrenage", 330, 150)
            poser("cremaillere", 330, 218)          # l'aimant la place sous les dents ; liaison automatique
            poser("bielle", 600, 150)
            poser("levier", 830, 160)
            poser("cardan", 330, 330)
            poser("sortie", 520, 340)
            e = etat()
            verifier(any(l["genre"] == "Pignon et crémaillère" for l in e["liens"]), "pignon + crémaillère : liaison automatique")
            page.click("#bs-relier")
            cliquer(110, 140); cliquer(330, 150)     # moteur -> engrenage (arbre)
            cliquer(330, 150); cliquer(600, 150)     # engrenage -> bielle (arbre)
            cliquer(600, 150); cliquer(830, 160)     # bielle -> levier (poussée)
            cliquer(110, 140); cliquer(330, 330)     # moteur -> cardan
            cliquer(330, 330); cliquer(520, 340)     # cardan -> sortie
            page.click("#bs-relier")
            e = etat()
            verifier(len(e["liens"]) == 6, "6 liaisons (%d)" % len(e["liens"]))
            page.click("#bs-lancer"); page.wait_for_timeout(2500)
            page.click("[data-onglet=machine]"); page.wait_for_timeout(200)
            page.screenshot(path=CAP + "8-transforme.png")
            d3 = {x["id"]: x["fait"] for x in page.evaluate("LM.meca.bac.defis()")}
            verifier(d3["rot-trans"] and d3["reversible"] and d3["cardan"], "défis rotation->translation, réversible, cardan : %s" % [k for k, v in d3.items() if v])
            txt = page.evaluate("document.querySelector('.bs-droite').innerText")
            verifier("réversible" in txt and "Transforme" in txt.replace("TRANSFORME", "Transforme"), "le panneau dit « transforme » et « réversible »")

            # --- toutes les pièces, pour regarder les dessins
            page.click("#bs-lancer"); page.click("#bs-effacer"); page.get_by_role("button", name="Oui, tout effacer").click(); page.wait_for_timeout(300)
            types = page.evaluate("LM.meca.bac.types()")
            x0, y0 = 90, 90
            for i, t in enumerate(types):
                poser(t, x0 + (i % 5) * 190, y0 + (i // 5) * 140)
            page.click("#bs-lancer"); page.wait_for_timeout(1200)
            page.screenshot(path=CAP + "9-toutes.png")
            page.click("#bs-lancer")
        finally:
            nav.close()
    for e in erreurs: print("ERREUR", e)
    verifier(not erreurs, "0 erreur console")
    print("RESULTAT :", "OK" if not echecs else "%d échec(s)" % len(echecs))
    sys.exit(1 if echecs else 0)

main()
