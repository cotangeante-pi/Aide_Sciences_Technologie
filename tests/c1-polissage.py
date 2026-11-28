# C1-5 : crédits, mode démo, boutons Relancer / Bac à sable du hub, écran de chargement, tailles 1024x600 / 1366x768 / 1920x1080.
# Lancer : sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c1-polissage.py   (captures c1pol-*.png)
import os
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
URL = "file://" + os.path.join(os.path.dirname(ICI), "index.html")
CAPD = "/private/tmp/claude-501/captures-la-machine/"
os.makedirs(CAPD, exist_ok=True)
erreurs, echecs = [], []

def verifier(cond, msg):
    print(("OK   " if cond else "ECHEC ") + msg)
    if not cond: echecs.append(msg)

with sync_playwright() as pw:
    nav = pw.chromium.launch()
    try:
        page = nav.new_page(viewport={"width": 1366, "height": 768})
        page.on("console", lambda m: erreurs.append("console: " + m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
        page.on("pageerror", lambda e: erreurs.append("pageerror: " + str(e)))
        ev = lambda s: page.evaluate(s)
        page.goto(URL); page.evaluate("localStorage.clear()"); page.reload()
        page.wait_for_function("window.LM && LM.pret"); page.wait_for_timeout(3800)
        verifier(ev("document.getElementById('lm-chargement')") is None, "écran de chargement retiré après le démarrage")
        # crédits
        page.click("text=Crédits"); page.wait_for_timeout(1800)
        verifier(ev("LM.ecrans.courant()") == "credits", "Crédits : écran credits")
        txt = page.inner_text(".lm-ecran-credits")
        verifier("L'univers technologique" in txt and "propriétaire" in txt and "Codeurs" in txt, "crédits : texte attendu")
        verifier("@" not in txt and "/Users" not in txt, "crédits : ni e-mail ni chemin")
        page.screenshot(path=CAPD + "c1pol-01-credits.png")
        page.click("text=Retour"); page.wait_for_timeout(1800)
        verifier(ev("LM.ecrans.courant()") == "accueil", "Crédits -> Retour -> accueil")
        # hub sans progression
        ev("LM.etat.ecrire('profil.commence', true); LM.etat.ecrire('profil.introVue', true); LM.etat.ecrire('options.animationsReduites', true); LM.appliquerOptions()")
        ev("LM.ecrans.aller('hub', null, {sansTransition:true})"); page.wait_for_timeout(1500)
        verifier(page.locator(".hb-relance").count() == 0, "hub vide : pas de bouton RELANCER")
        verifier(page.locator(".hb-bac-verr").count() == 1, "hub vide : bac à sable verrouillé")
        verifier(ev("LM.profil.etage(2).debloque") is False and ev("LM.profil.etage(6).debloque") is False, "étages 2 et 6 verrouillés")
        page.click("text=Bac à sable"); page.wait_for_timeout(600)
        verifier(ev("LM.ecrans.courant()") == "hub", "bac verrouillé : on reste dans le hub")
        page.screenshot(path=CAPD + "c1pol-02-hub-vide.png")
        # démo via les options
        ev("LM.ecrans.aller('options', {retour:'hub'}, {sansTransition:true})"); page.wait_for_timeout(500)
        page.get_by_role("switch", name="Tout débloquer (démo)").click(); page.wait_for_timeout(400)
        verifier(ev("LM.profil.demo()") is True and ev("LM.etat.lire('options.demo')") is True, "interrupteur démo activé (options.demo)")
        page.screenshot(path=CAPD + "c1pol-03-options-demo.png")
        verifier(ev("LM.etat.lire('etages', null)") is None, "démo : la vraie sauvegarde (etages) n'est pas touchée")
        ev("LM.ecrans.aller('hub', null, {sansTransition:true})"); page.wait_for_timeout(1500)
        verifier(ev("[2,3,4,5,6].every(function(n){return LM.profil.etage(n).debloque})") is True, "démo : étages 2 à 6 débloqués")
        verifier(page.locator(".hb-relance").count() == 1, "démo : bouton RELANCER LA MACHINE")
        verifier(page.locator(".hb-bac-verr").count() == 0, "démo : bac à sable ouvert")
        page.screenshot(path=CAPD + "c1pol-04-hub-demo.png")
        page.click(".hb-relance"); page.wait_for_timeout(1200)
        verifier(ev("LM.ecrans.courant()") == "relance", "RELANCER -> écran relance")
        page.screenshot(path=CAPD + "c1pol-05-relance.png")
        ev("LM.ecrans.aller('hub', null, {sansTransition:true})"); page.wait_for_timeout(1000)
        page.click("text=Bac à sable"); page.wait_for_timeout(1200)
        verifier(ev("LM.ecrans.courant()") == "bac-a-sable", "BAC À SABLE -> écran bac-a-sable")
        page.screenshot(path=CAPD + "c1pol-06-bac.png")
        # démo éteinte : tout se reverrouille
        ev("LM.profil.definirDemo(false)")
        verifier(ev("LM.profil.etage(2).debloque") is False and ev("LM.profil.relanceOuverte()") is False, "démo éteinte : tout se reverrouille")
        # tailles
        ev("LM.profil.definirDemo(true)")
        for (w, h) in [(1024, 600), (1366, 768), (1920, 1080)]:
            page.set_viewport_size({"width": w, "height": h}); page.wait_for_timeout(500)
            for nom in ["accueil", "hub", "options", "credits", "profil", "succes", "aide", "carnet", "progres", "revision", "relance", "bac-a-sable"]:
                ev("LM.ecrans.aller('%s', {retour:'hub'}, {sansTransition:true})" % nom); page.wait_for_timeout(1500 if nom in ("accueil", "hub") else 900)
                page.screenshot(path=CAPD + "c1pol-z%d-%s.png" % (w, nom))
                verifier(ev("document.documentElement.scrollHeight <= window.innerHeight + 1 && document.documentElement.scrollWidth <= window.innerWidth + 1"), "%dx%d %s : pas de défilement de la page" % (w, h, nom))
        # navigateur sans canvas : message clair
        p2 = nav.new_page(viewport={"width": 1366, "height": 768})
        p2.add_init_script("HTMLCanvasElement.prototype.getContext = function(){ return null; }")
        p2.goto(URL); p2.wait_for_timeout(800)
        verifier("trop ancien" in p2.inner_text("#lm-chargement", timeout=3000).lower(), "sans canvas : message « Navigateur trop ancien »")
        p2.screenshot(path=CAPD + "c1pol-07-vieux.png")
        # chargement lent : la barre apparaît après 0,5 s
        p3 = nav.new_page(viewport={"width": 1366, "height": 768})
        p3.goto(URL); p3.wait_for_function("window.LM && LM.pret"); p3.wait_for_timeout(700)
        p3.evaluate("document.body.insertAdjacentHTML('beforeend','<div id=\"lm-chargement\" class=\"lm-chargement\"><div class=\"lm-chg-titre\">Le Réveil de la Machine</div><div class=\"lm-chg-barre\"><span></span></div><div class=\"lm-chg-texte\">Chargement…</div></div>')")
        p3.wait_for_timeout(300)
        verifier(p3.evaluate("getComputedStyle(document.getElementById('lm-chargement')).opacity") == "0", "chargement : invisible avant 0,5 s")
        p3.wait_for_timeout(900)
        verifier(p3.evaluate("getComputedStyle(document.getElementById('lm-chargement')).opacity") == "1", "chargement : visible après 0,5 s")
        p3.screenshot(path=CAPD + "c1pol-08-chargement.png")
    finally:
        nav.close()

print("erreurs console :", len(erreurs))
for e in erreurs[:10]: print("  ", e)
print("ÉCHECS :", len(echecs), echecs)
raise SystemExit(1 if (erreurs or echecs) else 0)
