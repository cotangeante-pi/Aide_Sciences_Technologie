# Audit C5 : tous les écrans à 3 tailles (1366x768, 1024x600, 390x844), mode démo, détection de coupures, 0 erreur console.
# Lancer : sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c5-audit.py
import os, time
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__))
URL = "file://" + os.path.join(os.path.dirname(ICI), "index.html")
CAP = "/private/tmp/claude-501/captures-la-machine/machine-audit/"
os.makedirs(CAP, exist_ok=True)
erreurs = []
CONTROLE = """() => {
  const W = innerWidth, H = innerHeight, pb = [];
  const d = document.documentElement;
  if (d.scrollWidth > W + 1 || d.scrollHeight > H + 1) pb.push('la page défile ' + d.scrollWidth + 'x' + d.scrollHeight);
  document.querySelectorAll('body *').forEach(e => {
    if (e.closest('svg') || e.closest('.lm-cache') ) return;
    const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || cs.opacity === '0') return;
    const r = e.getBoundingClientRect(); if (r.width === 0 || r.height === 0) return;
    const t = (e.tagName === 'BUTTON' || e.tagName === 'A' || e.matches('.lm-btn'));
    if (t && (r.right > W + 2 || r.bottom > H + 2 || r.left < -2 || r.top < -2)) pb.push('bouton hors fenêtre : ' + (e.textContent||'').trim().slice(0,30) + ' (' + Math.round(r.left) + ',' + Math.round(r.top) + ',' + Math.round(r.right) + ',' + Math.round(r.bottom) + ')');
    if (e.children.length === 0 && (e.textContent||'').trim() && (e.scrollWidth > e.clientWidth + 2) && cs.overflow !== 'visible' && cs.textOverflow !== 'ellipsis') pb.push('texte coupé : ' + (e.className||e.tagName) + ' « ' + e.textContent.trim().slice(0,30) + ' »');
    if (t && e.children.length < 3 && r.height > 0 && (e.textContent||'').trim() && r.height < 28 && W > 600) pb.push('bouton petit : ' + e.textContent.trim().slice(0,25) + ' h=' + Math.round(r.height));
  });
  return pb;
}"""
def main():
    with sync_playwright() as pw:
        nav = pw.chromium.launch()
        try:
            page = nav.new_page(viewport={"width": 1366, "height": 768})
            page.on("console", lambda m: erreurs.append("console: " + m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
            page.on("pageerror", lambda e: erreurs.append("pageerror: " + str(e)))
            page.goto(URL); page.evaluate("localStorage.clear()"); page.reload()
            page.wait_for_function("window.LM && LM.pret"); page.wait_for_timeout(1500)
            page.evaluate("LM.etat.ecrire('options.animationsReduites', true); LM.etat.ecrire('enquete.tutoFait', true); LM.profil.definirDemo(true)")
            ecrans = [("accueil", "null"), ("intro", "null"), ("profil", "{retour:'hub'}"), ("hub", "null"), ("carnet", "{retour:'hub'}"), ("progres", "{retour:'hub'}"),
                      ("revision", "{retour:'hub'}"), ("succes", "{retour:'hub'}"), ("aide", "{retour:'hub'}"), ("options", "{retour:'hub'}"), ("credits", "{retour:'hub'}"),
                      ("bac-a-sable", "{retour:'hub'}"), ("relance", "{}")] + [("etage", "{etage:'etage%d', numero:%d}" % (i, i)) for i in range(1, 7)]
            for (w, h) in [(1366, 768), (1024, 600), (390, 844)]:
                page.set_viewport_size({"width": w, "height": h}); page.wait_for_timeout(500)
                for (nom, params) in ecrans:
                    t0 = time.time()
                    page.evaluate("LM.ecrans.aller('%s', %s, {sansTransition:true})" % (nom, params)); page.wait_for_timeout(1300)
                    pb = page.evaluate(CONTROLE)
                    print("%dx%d %-12s %s" % (w, h, nom, "OK" if not pb else ""))
                    for x in pb[:8]: print("      -", x[:160])
                    page.screenshot(path=CAP + "a-%dx%d-%s.png" % (w, h, nom))
        finally:
            nav.close()
    print("ERREURS:", erreurs if erreurs else "aucune")
main()
