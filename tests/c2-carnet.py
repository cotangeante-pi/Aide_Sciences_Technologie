# Test C2-2 : carnet. Lancer : sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c2-carnet.py
import os
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
URL = "file://" + os.path.join(os.path.dirname(ICI), "index.html")
CAP = "/private/tmp/claude-501/captures-la-machine"
os.makedirs(CAP, exist_ok=True)
erreurs, echecs = [], []

def verifier(cond, msg):
    print(("OK   " if cond else "ECHEC ") + msg)
    if not cond: echecs.append(msg)

with sync_playwright() as p:
    nav = p.chromium.launch()
    try:
        page = nav.new_context(viewport={"width": 1366, "height": 768}).new_page()
        page.on("console", lambda m: erreurs.append("console: " + m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
        page.on("pageerror", lambda e: erreurs.append("pageerror: " + str(e)))
        page.goto(URL)
        page.evaluate("localStorage.clear()")
        page.reload()
        page.wait_for_function("window.LM && LM.pret")
        verifier(page.evaluate("LM.savoir.notions.length") == 73, "73 notions")
        verifier("formée de deux plans inclinés" in page.evaluate("LM.savoir.notion('c9-coin').definition"), "définition du coin du Chef")
        # raccourci C depuis l'accueil
        page.keyboard.press("c"); page.wait_for_timeout(1200)
        verifier(page.evaluate("LM.ecrans.courant()") == "carnet", "touche C ouvre le carnet")
        page.wait_for_timeout(800)
        page.screenshot(path=CAP + "/c2-carnet-1-vide-1366.png")
        # débloquer 5 fiches du chapitre 3 sans animation (avant) puis aller sur le chapitre 3
        page.evaluate("['c3-tension','c3-compression','c3-frottement','c3-flexion','c3-torsion','c3-cisaillement','c1-technologie','c9-levier'].forEach(id => { LM.savoir.reussi(id); LM.etat.ecrire('savoir.fiches.'+id, Date.now()); })")
        page.evaluate("LM.ecrans.aller('carnet', {retour:'hub', onglet:3}, {sansTransition:true})"); page.wait_for_timeout(1200)
        page.screenshot(path=CAP + "/c2-carnet-2-chap3-1366.png")
        verifier(page.locator(".cn-fiche").count() == 2, "deux pages de fiches visibles")
        verifier("8/73" in page.locator(".cn-compteur-texte").inner_text(), "compteur 8/73")
        # tourner une page, capture en plein vol
        page.click("text=Page suivante"); page.wait_for_timeout(280)
        page.screenshot(path=CAP + "/c2-carnet-3-tourne.png")
        page.wait_for_timeout(900)
        page.screenshot(path=CAP + "/c2-carnet-4-page2.png")
        page.keyboard.press("ArrowRight"); page.wait_for_timeout(1000)
        page.keyboard.press("ArrowLeft"); page.wait_for_timeout(1000)
        # onglets
        page.click(".cn-onglet >> nth=8"); page.wait_for_timeout(900)
        page.screenshot(path=CAP + "/c2-carnet-5-chap9.png")
        page.click(".cn-onglet >> nth=11"); page.wait_for_timeout(900)
        page.screenshot(path=CAP + "/c2-carnet-6-journal.png")
        page.click("text=Page suivante"); page.wait_for_timeout(1000)
        # recherche
        page.fill(".cn-recherche input", "flexion"); page.wait_for_timeout(500)
        verifier(page.locator(".cn-res").count() >= 1, "la recherche trouve la flexion")
        page.screenshot(path=CAP + "/c2-carnet-7-recherche.png")
        page.click(".cn-res >> nth=0"); page.wait_for_timeout(1000)
        verifier(page.locator('[data-notion="c3-flexion"]').count() >= 1, "clic sur un résultat ouvre la fiche")
        # débloquer une fiche avec l'animation
        page.evaluate("LM.savoir.ficheDebloquee('c3-rupture')"); page.wait_for_timeout(700)
        verifier(page.locator(".cn-vol-carte").count() == 1, "la fiche vole")
        page.screenshot(path=CAP + "/c2-carnet-8-vol.png")
        page.wait_for_timeout(2300)
        page.screenshot(path=CAP + "/c2-carnet-9-vol-fin.png")
        page.wait_for_timeout(1000)
        verifier(page.locator(".cn-vol").count() == 0, "animation terminée")
        verifier(page.evaluate("LM.savoir.estDebloquee('c3-rupture')"), "fiche enregistrée")
        verifier("9/73" in page.locator(".cn-compteur-texte").inner_text(), "compteur 9/73")
        # retour par C
        page.keyboard.press("c"); page.wait_for_timeout(1200)
        verifier(page.evaluate("LM.ecrans.courant()") == "hub", "C referme et revient")
        # fiche débloquée hors carnet : badge
        page.evaluate("LM.savoir.ficheDebloquee('c9-poulie')"); page.wait_for_timeout(3600)
        page.screenshot(path=CAP + "/c2-carnet-10-hors-carnet.png")
        # grand écran
        page.set_viewport_size({"width": 1920, "height": 1080})
        page.evaluate("LM.ecrans.aller('carnet', {retour:'hub', onglet:3}, {sansTransition:true})"); page.wait_for_timeout(1300)
        page.screenshot(path=CAP + "/c2-carnet-11-1920.png")
        page.click(".cn-onglet >> nth=11"); page.wait_for_timeout(900)
        page.click("text=Page suivante"); page.wait_for_timeout(1000)
        page.screenshot(path=CAP + "/c2-carnet-12-journal-1920.png")
    finally:
        nav.close()

for e in erreurs: print("ERREUR", e)
verifier(not erreurs, "0 erreur console")
print("RÉSULTAT:", "OK" if not echecs else "ÉCHECS %d" % len(echecs))
raise SystemExit(1 if echecs else 0)
