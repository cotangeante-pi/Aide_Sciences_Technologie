# Test C1-1 : noyau, accueil, options. Lancer via outils/un-test-a-la-fois.sh
import os, sys, time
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
        ctx = nav.new_context(viewport={"width": 1366, "height": 768})
        page = ctx.new_page()
        # les fichiers des autres Codeurs peuvent manquer pendant le chantier : on ne signale que les fichiers du noyau
        page.on("console", lambda m: erreurs.append("console: " + m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
        page.on("requestfailed", lambda r: erreurs.append("fichier manquant: " + r.url) if ("noyau" in r.url) else None)
        page.on("pageerror", lambda e: erreurs.append("pageerror: " + str(e)))
        page.goto(URL)
        page.evaluate("localStorage.clear()")
        page.reload()
        page.wait_for_function("window.LM && LM.pret")
        verifier(page.evaluate("LM.ecrans.courant()") == "accueil", "écran accueil au démarrage")
        page.wait_for_timeout(1200); page.screenshot(path=CAP + "/c1-accueil-1-allumage.png")
        page.wait_for_timeout(3600); page.screenshot(path=CAP + "/c1-accueil-2-menu.png")
        page.wait_for_timeout(6500); page.screenshot(path=CAP + "/c1-accueil-3-etages.png")
        page.wait_for_timeout(5000); page.screenshot(path=CAP + "/c1-accueil-4-final.png")
        page.hover("text=Options"); page.wait_for_timeout(400)
        page.screenshot(path=CAP + "/c1-accueil-5-survol.png")
        verifier(page.locator("text=Continuer").is_disabled(), "Continuer désactivé sans sauvegarde")

        # crédits
        page.click("text=Crédits"); page.wait_for_timeout(500)
        page.screenshot(path=CAP + "/c1-credits.png")
        page.keyboard.press("Escape"); page.wait_for_timeout(400)
        verifier(page.evaluate("LM.ui.fenetresOuvertes()") == 0, "Échap ferme les crédits")

        # options
        page.click("text=Options"); page.wait_for_timeout(1300)
        verifier(page.evaluate("LM.ecrans.courant()") == "options", "écran options")
        page.screenshot(path=CAP + "/c1-options-1.png")
        page.click("text=Très grand"); page.wait_for_timeout(300)
        verifier(page.evaluate("LM.etat.lire('options.tailleTexte')") == "tres-grand", "taille du texte sauvegardée")
        page.screenshot(path=CAP + "/c1-options-2-texte-grand.png")
        page.click("text=Normal"); page.wait_for_timeout(200)
        page.click("[aria-label='Réduire les animations']"); page.wait_for_timeout(200)
        verifier(page.evaluate("LM.etat.lire('options.animationsReduites')") is True, "animations réduites sauvegardées")
        page.click("[aria-label='Réduire les animations']")
        page.click("[aria-label='Sons']"); page.wait_for_timeout(200)
        verifier(page.evaluate("LM.audio.actif()") is False, "sons coupés")
        page.click("[aria-label='Sons']")
        page.fill("input.lm-curseur", "30") if False else page.evaluate("var i=document.querySelector('.lm-curseur');i.value=30;i.dispatchEvent(new Event('input'));i.dispatchEvent(new Event('change'))")
        verifier(abs(page.evaluate("LM.audio.volume()") - 0.3) < 0.01, "volume 30 %")
        page.evaluate("LM.etat.ecrire('savoir.maitrise.c3-flexion', 0.5); LM.etat.ecrire('profil.commence', true)")
        verifier(page.evaluate("LM.etat.lire('savoir.maitrise.c3-flexion')") == 0.5, "lire/ecrire chemin profond")
        page.click("text=Effacer la sauvegarde >> nth=-1"); page.wait_for_timeout(500)
        page.screenshot(path=CAP + "/c1-options-3-confirmation.png")
        page.click("text=Non, garder"); page.wait_for_timeout(400)
        verifier(page.evaluate("LM.etat.lire('profil.commence')") is True, "annuler garde la sauvegarde")
        page.click("text=Effacer la sauvegarde >> nth=-1"); page.wait_for_timeout(400)
        page.click("text=Oui, tout effacer"); page.wait_for_timeout(1200)
        page.screenshot(path=CAP + "/c1-options-4-efface.png")
        verifier(page.evaluate("LM.etat.lire('profil.commence', false)") is False, "sauvegarde effacée")
        verifier(abs(page.evaluate("LM.audio.volume()") - 0.3) < 0.01, "options conservées après effacement")
        page.click("text=Retour"); page.wait_for_timeout(1200)
        verifier(page.evaluate("LM.ecrans.courant()") == "accueil", "retour à l'accueil")

        # jouer -> hub provisoire
        page.wait_for_timeout(3000)
        page.click("text=Jouer"); page.wait_for_timeout(2200)
        verifier(page.evaluate("LM.ecrans.courant()") in ("hub", "intro"), "Jouer mène à l'intro (nouvelle partie) ou au hub")
        page.screenshot(path=CAP + "/c1-hub.png")
        page.reload(); page.wait_for_function("window.LM && LM.pret")
        verifier(page.evaluate("LM.etat.lire('profil.commence')") is True, "sauvegarde conservée après rechargement")
        page.wait_for_timeout(4200)
        page.screenshot(path=CAP + "/c1-accueil-6-continuer.png")
        verifier(page.locator("text=Continuer").is_enabled(), "Continuer actif avec sauvegarde")
        for nom in ["clic","ok","erreur","casse","vrrr","dzing","victoire","page","allume"]:
            page.evaluate("LM.audio.jouer('%s')" % nom)
        page.evaluate("LM.ui.toast('Test toast','succes')"); page.wait_for_timeout(500)
        page.screenshot(path=CAP + "/c1-toast.png")

        # animations réduites
        page.evaluate("LM.etat.ecrire('options.animationsReduites', true); LM.appliquerOptions(); LM.ecrans.aller('accueil')")
        page.wait_for_timeout(1500); page.screenshot(path=CAP + "/c1-accueil-reduit.png")
        page.evaluate("LM.etat.ecrire('options.animationsReduites', false); LM.appliquerOptions()")

        # 1920x1080
        page.set_viewport_size({"width": 1920, "height": 1080})
        page.reload(); page.wait_for_function("window.LM && LM.pret"); page.wait_for_timeout(9000)
        page.screenshot(path=CAP + "/c1-accueil-1920.png")
        page.click("text=Options"); page.wait_for_timeout(1500)
        page.screenshot(path=CAP + "/c1-options-1920.png")
        ctx.close()
    finally:
        nav.close()

print("erreurs:", erreurs)
if erreurs or echecs:
    print("RÉSULTAT : ECHEC"); sys.exit(1)
print("RÉSULTAT : OK")
