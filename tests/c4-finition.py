# Test C4-4 : finition de l'enquête. Écran étage à 1024x600, 1366x768, 1920x1080 (rien de coupé, pas de défilement, clics justes),
# règle §9 (pas de puces/définitions avant la réponse), bouton « chaine » éteint, plusieurs fils par indice, titre d'« ordre »,
# mode sans indice, tutoriel guidé (une seule fois).
# Lancer : sh outils/un-test-a-la-fois.sh python3 reveil-de-la-machine/tests/c4-finition.py
import os, sys, time
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
URL = "file://" + os.path.join(os.path.dirname(ICI), "index.html")
CAP = "/private/tmp/claude-501/captures-la-machine/c4f-"
os.makedirs(os.path.dirname(CAP), exist_ok=True)
erreurs, echecs, alertes = [], [], []
VUE = ['début']
T0 = time.time()

def verifier(cond, msg):
    print(("OK   " if cond else "ECHEC ") + msg)
    if not cond: echecs.append(msg)

CONTROLE = """() => {
  const W = innerWidth, H = innerHeight, pb = [];
  const root = document.querySelector('.en-ecran'); if (!root) return ['pas d\\'écran étage'];
  if (document.documentElement.scrollWidth > W + 1 || document.documentElement.scrollHeight > H + 1) pb.push('la page défile');
  root.querySelectorAll('*').forEach(e => {
    if (e.closest('svg') || e.closest('.en-tuto')) return;
    const r = e.getBoundingClientRect(); if (r.width === 0 || r.height === 0) return;
    if (r.right > W + 1 || r.bottom > H + 1 || r.left < -1 || r.top < -1) pb.push('hors fenêtre : ' + (e.className || e.tagName) + ' (' + Math.round(r.left) + ',' + Math.round(r.top) + ')-(' + Math.round(r.right) + ',' + Math.round(r.bottom) + ')');
  });
  ['.en-etabli', '.en-col', '.en-inv-liste', '.en-bulle', '.en-hud', '.en-bas', '.en-scene-zone'].forEach(sel => root.querySelectorAll(sel).forEach(e => {
    if (e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2) pb.push('défile : ' + sel + ' ' + e.scrollWidth + 'x' + e.scrollHeight + ' dans ' + e.clientWidth + 'x' + e.clientHeight);
  }));
  const hud = root.querySelector('.en-hud'), hr = hud.getBoundingClientRect();
  hud.querySelectorAll('*').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > hr.right + 1 || r.bottom > hr.bottom + 1)) pb.push('HUD : ' + (e.className || e.tagName) + ' dépasse'); });
  hud.querySelectorAll('.en-btn').forEach(b => { if (b.getBoundingClientRect().height > hr.height - 2) pb.push('HUD : bouton sur 2 lignes « ' + b.textContent + ' »'); });
  return pb;
}"""

def main():
    with sync_playwright() as pw:
        nav = pw.chromium.launch()
        try:
            page = nav.new_page(viewport={"width": 1024, "height": 600})
            page.on("console", lambda m: erreurs.append("console: " + m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
            page.on("pageerror", lambda e: erreurs.append("pageerror: " + str(e) + " | vue : " + VUE[0] + " | " + (getattr(e, "stack", "") or "")[:400].replace("\n", " ")))
            page.goto(URL); page.evaluate("localStorage.clear()"); page.reload()
            page.wait_for_function("window.LM && LM.pret"); page.wait_for_timeout(1500)

            # ---------- 1. TUTORIEL (sauvegarde vide, étage 1 panne 1), à 1024x600 ----------
            page.evaluate("LM.ecrans.aller('etage', {etage:'etage1', numero:1})"); page.wait_for_selector(".en-intro"); page.wait_for_timeout(700)
            page.get_by_role("button", name="Enquêter").click(); page.wait_for_selector(".en-fouille canvas")
            for i in range(3):
                page.wait_for_selector(".en-tuto-bulle", timeout=4000); page.wait_for_timeout(500)
                txt = page.locator(".en-tuto-bulle").inner_text()
                verifier(("%d / 6" % (i + 1)) in txt, "tutoriel : bulle %d / 6 (%s…)" % (i + 1, txt.replace("\n", " ")[:50]))
                page.screenshot(path=CAP + "tuto-%d.png" % (i + 1))
                r = page.evaluate("(() => { const b = document.querySelector('.en-tuto-bulle').getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom, innerWidth, innerHeight]; })()")
                verifier(r[0] >= 0 and r[1] >= 0 and r[2] <= r[4] and r[3] <= r[5], "tutoriel : la bulle %d tient dans la fenêtre" % (i + 1))
                page.locator(".en-tuto-bulle .en-btn.principal").click(); page.wait_for_timeout(250)
            verifier(page.locator(".en-tuto-bulle").count() == 0, "tutoriel : plus de bulle après les 3 de la fouille")
            verifier(page.evaluate("LM.etat.lire('enquete.tutoFait', false)") is not True, "tutoriel : pas encore marqué fait")
            page.evaluate("LM.enquete.sessionCourante().aller('tableau')"); page.wait_for_selector(".en-tuto-bulle", timeout=4000); page.wait_for_timeout(400)
            verifier("4 / 6" in page.locator(".en-tuto-bulle").inner_text(), "tutoriel : bulle du tableau (4 / 6)"); page.screenshot(path=CAP + "tuto-4.png")
            page.evaluate("LM.enquete.sessionCourante().aller('repar', 0)"); page.wait_for_selector(".en-tuto-bulle", timeout=4000); page.wait_for_timeout(400)
            verifier("5 / 6" in page.locator(".en-tuto-bulle").inner_text(), "tutoriel : bulle de l'atelier (5 / 6)"); page.screenshot(path=CAP + "tuto-5.png")
            page.evaluate("LM.enquete.sessionCourante().aller('test')"); page.wait_for_selector(".en-tuto-bulle", timeout=4000); page.wait_for_timeout(400)
            verifier("6 / 6" in page.locator(".en-tuto-bulle").inner_text(), "tutoriel : bulle du test (6 / 6)"); page.screenshot(path=CAP + "tuto-6.png")
            page.get_by_role("button", name="Compris").click(); page.wait_for_timeout(300)
            verifier(page.evaluate("LM.etat.lire('enquete.tutoFait', false)") is True, "tutoriel : marqué fait (enquete.tutoFait)")
            page.evaluate("LM.ecrans.aller('hub')"); page.wait_for_timeout(1200)
            page.evaluate("LM.ecrans.aller('etage', {etage:'etage1', numero:1})"); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500)
            page.get_by_role("button", name="Enquêter").click(); page.wait_for_selector(".en-fouille canvas"); page.wait_for_timeout(1200)
            verifier(page.locator(".en-tuto-bulle").count() == 0, "tutoriel : ne revient pas la 2e fois")
            # passer le tutoriel : état à part
            page.evaluate("LM.etat.ecrire('enquete.tutoFait', false)")
            page.evaluate("LM.ecrans.aller('etage', {etage:'etage1', numero:1})"); page.wait_for_selector(".en-intro"); page.wait_for_timeout(500)
            page.get_by_role("button", name="Enquêter").click(); page.wait_for_selector(".en-tuto-bulle", timeout=4000)
            page.get_by_role("button", name="Passer le tutoriel").click(); page.wait_for_timeout(300)
            verifier(page.locator(".en-tuto-bulle").count() == 0 and page.evaluate("LM.etat.lire('enquete.tutoFait', false)") is True, "tutoriel : « Passer » le termine et le marque fait")

            # ---------- 2. BALAYAGE DES TAILLES ----------
            n_etages = page.evaluate("LM.etages.liste().length")
            verifier(n_etages == 6, "6 étages définis")
            info = page.evaluate("LM.etages.liste().map(e => ({id: e.id, pannes: e.pannes.map(p => ({id: p.id, reps: (p.reparations || [p.reparation]).length, types: (p.reparations || [p.reparation]).map(r => r.type), final: false}))}))")
            def phases(pa, k):
                out = [("fouille", 0), ("tableau", 0)] + [("repar", j) for j in range(pa["reps"])] + [("test", 0)]
                return out
            def balayer(taille, toutes, captures):
                w, h = taille
                page.set_viewport_size({"width": w, "height": h}); page.wait_for_timeout(500)
                nb = 0; pbs = []
                for e in info:
                    for ip, pa in enumerate(e["pannes"]):
                        if not toutes and ip > 0: continue
                        page.evaluate("LM.ecrans.aller('etage', {etage:'%s', panne:%d})" % (e["id"], ip)); page.wait_for_selector(".en-intro"); page.wait_for_timeout(350)
                        pbs += [("intro %s/%s" % (e["id"], pa["id"]), x) for x in page.evaluate(CONTROLE)]
                        for (ph, j) in phases(pa, ip):
                            VUE[0] = "%s/%s/%s%d" % (e["id"], pa["id"], ph, j)
                            page.evaluate("LM.enquete.sessionCourante().aller('%s', %d)" % (ph, j)); page.wait_for_timeout(750)
                            nom = "%s/%s/%s%d" % (e["id"], pa["id"], ph, j); nb += 1; VUE[0] = nom
                            for x in page.evaluate(CONTROLE): pbs.append((nom, x))
                            if captures and ip == 0 and (e["id"] in ("etage1", "etage3", "etage6") or ph == "tableau"):
                                page.screenshot(path=CAP + "%dx%d-%s-%s%d.png" % (w, h, e["id"], ph, j))
                            if ph == "fouille" and ip == 0:   # clics justes sur le canvas : on clique le 1er vrai indice
                                cible = page.evaluate("(() => { const p = LM.etages.obtenir('%s').pannes[%d]; const i = p.indices.find(x => !x.leurre && !x.scanner); const z = i.zone; return {x: z.r ? z.x : z.x + z.w / 2, y: z.r ? z.y : z.y + z.h / 2}; })()" % (e["id"], ip))
                                bb = page.locator(".en-scene-zone canvas").first.bounding_box()
                                page.mouse.move(bb["x"] + cible["x"] * bb["width"] / 960, bb["y"] + cible["y"] * bb["height"] / 540); page.wait_for_timeout(150)
                                page.mouse.click(bb["x"] + cible["x"] * bb["width"] / 960, bb["y"] + cible["y"] * bb["height"] / 540); page.wait_for_timeout(350)
                                ok = page.locator(".en-zoom").count() == 1
                                verifier(ok, "%dx%d %s : le clic sur le canvas ouvre le bon indice" % (w, h, e["id"]))
                                if ok:
                                    pbs += [(nom + " zoom", x) for x in page.evaluate(CONTROLE)]
                                    if captures and e["id"] == "etage1": page.screenshot(path=CAP + "%dx%d-%s-zoom.png" % (w, h, e["id"]))
                                    page.get_by_role("button", name="Ajouter au dossier").click(); page.wait_for_timeout(300)
                print("   %dx%d : %d vues contrôlées, %d problème(s)" % (w, h, nb, len(pbs)))
                vus = set()
                for (nom, x) in pbs:
                    cle = x.split(" (")[0]
                    if (nom.split("/")[0] + cle) in vus: continue
                    vus.add(nom.split("/")[0] + cle); print("      -", nom, ":", x[:170])
                return pbs
            p1 = balayer((1024, 600), True, True)
            verifier(len(p1) == 0, "1024x600 : rien de coupé, pas de défilement, HUD sur une ligne (%d problèmes)" % len(p1))
            p2 = balayer((1366, 768), False, True)
            verifier(len(p2) == 0, "1366x768 : rien de coupé, pas de défilement (%d problèmes)" % len(p2))
            p3 = balayer((1920, 1080), False, True)
            verifier(len(p3) == 0, "1920x1080 : rien de coupé, pas de défilement (%d problèmes)" % len(p3))

            # ---------- 3. RÈGLE §9, BUGS, MODE SANS INDICE (1366x768) ----------
            page.set_viewport_size({"width": 1366, "height": 768}); page.wait_for_timeout(400)
            # fouille : aucune puce sur le zoom ni la carte du dossier
            page.evaluate("LM.ecrans.aller('etage', {etage:'etage2', panne:0})"); page.wait_for_selector(".en-intro"); page.wait_for_timeout(400)
            page.evaluate("LM.enquete.sessionCourante().aller('fouille')"); page.wait_for_timeout(700)
            bb = page.locator(".en-scene-zone canvas").first.bounding_box()
            z = page.evaluate("(() => { const i = LM.etages.obtenir('etage2').pannes[0].indices.find(x => x.id === 'i-caisse'); const z = i.zone; return {x: z.r ? z.x : z.x + z.w / 2, y: z.r ? z.y : z.y + z.h / 2}; })()")
            page.mouse.click(bb["x"] + z["x"] * bb["width"] / 960, bb["y"] + z["y"] * bb["height"] / 540); page.wait_for_selector(".en-zoom"); page.wait_for_timeout(300)
            verifier(page.locator(".en-zoom .en-chip").count() == 0, "§9 fouille : aucune puce de notion dans le zoom de l'indice")
            page.get_by_role("button", name="Ajouter au dossier").click(); page.wait_for_timeout(300)
            verifier(page.locator(".en-icarte").count() == 1 and page.locator(".en-icarte .en-chip").count() == 0, "§9 fouille : aucune puce sur la carte du dossier")
            # tableau : pas de puces avant validation, plusieurs fils par indice
            page.evaluate("LM.enquete.sessionCourante().aller('tableau')"); page.wait_for_selector(".en-planche"); page.wait_for_timeout(700)
            verifier(page.locator(".en-planche .en-chip").count() == 0, "§9 tableau : aucune puce de notion avant la validation")
            def lier(i, e):
                page.locator(".en-ci[data-id=%s]" % i).click(position={"x": 60, "y": 20}); page.locator(".en-ce[data-id=%s]" % e).click(position={"x": 70, "y": 18}); page.wait_for_timeout(250)
            lier("i-carnet", "e-materiau"); lier("i-carnet", "e-allongement")
            verifier(page.locator(".en-svg path.en-fil").count() == 2, "tableau : un indice peut avoir 2 fils (%d)" % page.locator(".en-svg path.en-fil").count())
            lier("i-carnet", "e-allongement")
            verifier(page.locator(".en-svg path.en-fil").count() == 2, "tableau : le même fil n'est pas doublé")
            page.screenshot(path=CAP + "tableau-2fils.png")
            for i, e in [("i-caisse", "e-tension"), ("i-metre", "e-allongement"), ("i-etiquette", "e-materiau"), ("i-bout", "e-materiau"), ("i-scan", "e-tension")]: lier(i, e)
            page.locator("button.en-btn", has_text="Valider le diagnostic").click(); page.wait_for_timeout(900)
            verifier(page.locator(".en-tampon").count() == 1, "tableau : diagnostic validé avec des indices à plusieurs fils")
            verifier(page.locator(".en-ce.ok .en-chip").count() >= 1, "§9 tableau : les puces arrivent APRÈS la validation (récompense)")
            # chaîne : bouton éteint
            page.evaluate("LM.ecrans.aller('etage', {etage:'etage1', panne:2})"); page.wait_for_selector(".en-intro"); page.wait_for_timeout(400)
            page.evaluate("LM.enquete.sessionCourante().aller('repar', 0)"); page.wait_for_selector(".en-chaine"); page.wait_for_timeout(500)
            verifier(page.get_by_role("button", name="Valider la réparation").is_disabled(), "chaîne : « Valider la réparation » éteint tant que les cases sont vides")
            # ordre : titre personnalisé
            t = page.evaluate("""(() => { const c = document.querySelector('.en-centre'); c.innerHTML = '';
              LM.enquete.reparation.creer(c, {type: 'ordre', titreOrdre: 'Mon titre perso', titrePile: 'Ma pile perso', elements: [{id: 'a', texte: 'A'}, {id: 'b', texte: 'B'}]}, {boulon: {dire() {}}});
              return Array.from(c.querySelectorAll('h4')).map(h => h.textContent); })()""")
            verifier("Mon titre perso" in t and "Ma pile perso" in t, "ordre : titreOrdre et titrePile personnalisés lus (%s)" % t)
            v = page.evaluate("(() => { const b = document.querySelector('.en-centre .en-btn.principal'); return b.disabled; })()")
            verifier(v is True, "ordre : bouton éteint tant que les cases sont vides")
            # test de fin : pas de nom de station avant la réponse
            page.evaluate("LM.ecrans.aller('etage', {etage:'etage1', panne:0})"); page.wait_for_selector(".en-intro"); page.wait_for_timeout(400)
            page.evaluate("LM.enquete.sessionCourante().aller('final')"); page.wait_for_selector(".en-final-intro"); page.get_by_role("button", name="C’est parti").click()
            page.wait_for_selector(".en-q", timeout=8000); page.wait_for_timeout(400)
            petit = page.locator(".en-q small").first.inner_text()
            verifier("·" not in petit, "§9 test de fin : pas de nom de station avant la réponse (« %s »)" % petit)
            page.screenshot(path=CAP + "final-station.png")
            # mode sans indice
            page.evaluate("LM.etat.ecrire('options.sansIndice', true)")
            page.evaluate("LM.ecrans.aller('etage', {etage:'etage2', panne:0})"); page.wait_for_selector(".en-intro"); page.wait_for_timeout(400)
            verifier(page.locator(".en-hud .en-x2").count() == 1, "sans indice : badge ×2 dans la barre du haut")
            verifier(page.locator(".en-hud .en-btn", has_text="?").is_disabled(), "sans indice : bouton « ? » éteint")
            page.evaluate("LM.enquete.sessionCourante().aller('fouille')"); page.wait_for_timeout(600)
            verifier(page.get_by_role("button", name="Un indice ?").is_disabled(), "sans indice : « Un indice ? » éteint")
            page.screenshot(path=CAP + "sans-indice.png")
            page.evaluate("LM.etat.ecrire('options.sansIndice', false)")
        finally:
            print("durée : %.0f s" % (time.time() - T0))
            nav.close()
    if erreurs:
        print("ERREURS :"); [print(" ", e) for e in erreurs]
    verifier(not erreurs, "0 erreur console")
    if echecs or erreurs: sys.exit(1)
    print("OK : finition de l'enquête.")

main()
