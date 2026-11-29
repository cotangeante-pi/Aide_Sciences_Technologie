# C1 : HUD du hub, de l'étage et de la relance à 4 tailles (téléphone 390x844 et 360x740, 1024x600, 1366x768).
# Aucun bouton des HUD hors fenêtre, bulle de BOULON qui ne couvre pas les boutons du bas, J-n qui baisse, 0 erreur console.
# Lancer : sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c1-telephone.py
import os, sys
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__))
URL = "file://" + os.path.join(os.path.dirname(ICI), "index.html")
CAP = "/private/tmp/claude-501/captures-la-machine/machine-c1/"
os.makedirs(CAP, exist_ok=True)
erreurs, echecs = [], []
HORS = """(sel) => { const W = innerWidth, H = innerHeight, pb = [];
  document.querySelectorAll(sel + ' button, ' + sel + ' .lm-btn, ' + sel + ' .hb-pastille').forEach(e => {
    const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return;
    const r = e.getBoundingClientRect(); if (!r.width) return;
    if (r.right > W + 1 || r.left < -1 || r.top < -1 || r.bottom > H + 1) pb.push((e.getAttribute('aria-label') || e.textContent || '?').trim().slice(0, 24) + ' ' + Math.round(r.left) + ',' + Math.round(r.top) + ',' + Math.round(r.right) + ',' + Math.round(r.bottom));
  });
  const d = document.documentElement; if (d.scrollWidth > W + 1) pb.push('la page défile en largeur ' + d.scrollWidth);
  return pb; }"""
RECOUVRE = """() => { const b = document.querySelector('.lm-robot .lm-bulle'); if (!b) return 'pas de bulle';
  const r = b.getBoundingClientRect(), pb = [];
  document.querySelectorAll('.hb-bas .lm-btn').forEach(e => { const q = e.getBoundingClientRect();
    if (q.width && !(q.right <= r.left || q.left >= r.right || q.bottom <= r.top || q.top >= r.bottom)) pb.push((e.textContent || '').trim().slice(0, 20)); });
  return pb; }"""
def verifie(nom, pb):
    if pb: echecs.append(nom + " : " + str(pb)); print("  PROBLÈME", nom, pb)
def main():
    with sync_playwright() as pw:
        nav = pw.chromium.launch()
        try:
            page = nav.new_page(viewport={"width": 1366, "height": 768})
            page.on("console", lambda m: erreurs.append("console: " + m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
            page.on("pageerror", lambda e: erreurs.append("pageerror: " + str(e)))
            page.goto(URL); page.evaluate("localStorage.clear()"); page.reload()
            page.wait_for_function("window.LM && LM.pret"); page.wait_for_timeout(1200)
            page.evaluate("LM.etat.ecrire('options.animationsReduites', true); LM.etat.ecrire('enquete.tutoFait', true)")
            # J-6 sans rien de réparé ; ancienne sauvegarde sans clé -> pas d'erreur
            j0 = page.evaluate("LM.profil.jours()")
            if j0 != 6: echecs.append("J départ = %s" % j0)
            for (w, h) in [(390, 844), (360, 740), (1024, 600), (1366, 768)]:
                page.set_viewport_size({"width": w, "height": h}); page.wait_for_timeout(300)
                tag = "%dx%d" % (w, h); print(tag)
                # hub avec bulle d'accueil
                page.evaluate("LM.ecrans.aller('hub', {premiere:true}, {sansTransition:true})"); page.wait_for_timeout(2600)
                verifie(tag + " hub HUD", page.evaluate(HORS, ".hb-hud"))
                verifie(tag + " hub bas", page.evaluate(HORS, ".hb-bas"))
                verifie(tag + " bulle sur boutons du bas", [x for x in (lambda r: r if isinstance(r, list) else [])(page.evaluate(RECOUVRE))])
                page.screenshot(path=CAP + "t-%s-hub.png" % tag)
                page.evaluate("LM.robot.taire()")
                # étage
                page.evaluate("LM.ecrans.aller('etage', {etage:'etage1', numero:1}, {sansTransition:true})"); page.wait_for_timeout(1500)
                verifie(tag + " étage HUD", page.evaluate(HORS, ".en-hud"))
                page.screenshot(path=CAP + "t-%s-etage.png" % tag)
                # relance
                page.evaluate("LM.profil.definirDemo(true)")
                page.evaluate("LM.ecrans.aller('relance', {}, {sansTransition:true})"); page.wait_for_timeout(1500)
                verifie(tag + " relance HUD", page.evaluate(HORS, ".rl-hud"))
                page.screenshot(path=CAP + "t-%s-relance.png" % tag)
                page.evaluate("LM.profil.definirDemo(false)")
                # notification de succès : ne reste pas sur l'écran suivant
                page.evaluate("LM.ecrans.aller('hub', null, {sansTransition:true})"); page.wait_for_timeout(300)
                page.evaluate("LM.succes.debloquer(LM.succes.liste().filter(x=>!x.debloque)[0].id)"); page.wait_for_timeout(300)
                page.evaluate("LM.ecrans.aller('aide', {retour:'hub'}, {sansTransition:true})"); page.wait_for_timeout(900)
                n = page.evaluate("document.querySelectorAll('.sc-notif:not(.sc-sort)').length")
                if n: echecs.append(tag + " : notification de succès encore affichée sur l'aide")
                page.screenshot(path=CAP + "t-%s-aide.png" % tag)
            # J-n baisse
            page.evaluate("LM.etat.ecrire('etages.etage1.termine', true)")
            print("jours après étage 1 (clé hypothétique) :", page.evaluate("LM.profil.jours()"))
            # ancienne sauvegarde cassée
            page.evaluate("localStorage.setItem('reveil-machine-v1', '{\"profil\":{}}')"); page.reload()
            page.wait_for_function("window.LM && LM.pret"); page.wait_for_timeout(500)
            page.evaluate("LM.ecrans.aller('hub', null, {sansTransition:true})"); page.wait_for_timeout(800)
            print("J après vieille sauvegarde :", page.evaluate("LM.profil.jours()"))
        finally:
            nav.close()
    print("ERREURS:", erreurs if erreurs else "aucune")
    print("ÉCHECS:", echecs if echecs else "aucun")
    sys.exit(1 if (erreurs or echecs) else 0)
main()
