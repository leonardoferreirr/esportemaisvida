"""Capturas para revisão. uso: python3 tools/shots.py [url] [pasta] [modo]
modo: hero (sequência da conversa) | secoes (cada seção, pc e celular)"""
import sys, glob, pathlib
from playwright.sync_api import sync_playwright
url = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:4381/"
out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "/private/tmp/claude-501/s/547955168193/scratchpad/emv"); out.mkdir(parents=True, exist_ok=True)
modo = sys.argv[3] if len(sys.argv) > 3 else "secoes"
exe = sorted(glob.glob(str(pathlib.Path.home()/"Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell")))[-1]
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=exe)
    if modo == "hero":
        for nome, vp, dpr in [("pc", {"width": 1440, "height": 900}, 1), ("cel", {"width": 390, "height": 844}, 2)]:
            pg = b.new_page(viewport=vp, device_scale_factor=dpr)
            pg.goto(url, wait_until="networkidle")
            for t in [2.5, 6, 11, 16, 21]:
                pg.wait_for_timeout(int((t - (0 if t == 2.5 else prev)) * 1000)) if t != 2.5 else pg.wait_for_timeout(2500)
                prev = t
                if nome == "cel": pg.evaluate("document.querySelector('.hero__palco').scrollIntoView({block:'center'})")
                pg.screenshot(path=str(out/f"hero-{nome}-{t}.png"))
            pg.close()
    else:
        for nome, vp, dpr in [("pc", {"width": 1440, "height": 900}, 1), ("cel", {"width": 390, "height": 844}, 2)]:
            pg = b.new_page(viewport=vp, device_scale_factor=dpr)
            pg.goto(url, wait_until="networkidle"); pg.wait_for_timeout(1500)
            sel = "main > section, main > .faixa, footer"
            n = pg.evaluate(f"document.querySelectorAll('{sel}').length")
            for i in range(n):
                el = pg.locator(sel).nth(i)
                el.scroll_into_view_if_needed(); pg.wait_for_timeout(1600)
                pg.evaluate("document.querySelectorAll('.vem,.bloqueio,.empresas').forEach(e=>e.classList.add('vista'))")
                pg.wait_for_timeout(1200)
                el.screenshot(path=str(out/f"{nome}-{i+1:02d}.png"))
            pg.close()
    b.close()
print("ok", out)
