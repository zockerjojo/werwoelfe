# Macht aus den Zeichnungen in werkzeug/zeichnungen.js fertige Bilder (bilder/*.webp).
# Grund: Manche Handys zeichnen die Karten fehlerhaft (verpixelte Flächen). Fertige Bilder sehen überall gleich aus.
# Nach jeder Änderung an einer Karte oder am Hintergrund: python3 werkzeug/bilder.py, dann BILD in js/app.js und ?b= in index.html hochzählen.
import asyncio, base64, io, json, os, re, subprocess, sys
from PIL import Image
from playwright.async_api import async_playwright
HIER = os.path.dirname(os.path.abspath(__file__)); WURZEL = os.path.dirname(HIER); ZIEL = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WURZEL, 'bilder')
HOLEN = "import('file://%s/zeichnungen.js').then(m=>process.stdout.write(JSON.stringify({d:m.KARTEN,s:m.SZENE})))" % HIER
async def main():
    os.makedirs(ZIEL, exist_ok=True); q = json.loads(subprocess.run(['node', '--input-type=module', '-e', HOLEN], capture_output=True, text=True, check=True).stdout)
    karten = re.findall(r'<g id="k-(\w+)"', q['d']); x = 'xmlns="http://www.w3.org/2000/svg"'; auftrag = []
    for k in karten: auftrag.append((k, 640, 640, 90, f'<svg {x} width="640" height="640" viewBox="0 0 200 200"><defs>{q["d"]}</defs><use href="#k-{k}"/></svg>'))
    sz = q['s'].replace('<svg ', f'<svg {x} width="1920" height="1200" ', 1).replace('style="position: absolute; inset: 0; width: 100%; height: 100%"', '')
    for n, tag, nacht, mond, sonne in (('nacht', '0', '1', '0', '620'), ('tag', '1', '0', '720', '0')):
        b = sz.replace('var(--tag)', tag).replace('var(--nacht)', nacht).replace('var(--mond)', mond + 'px').replace('var(--sonne)', sonne + 'px').replace('class="bat1"', 'transform="translate(860 90)"').replace('class="bat2"', 'transform="translate(330 130)"'); auftrag.append((n, 1920, 1200, 86, b))
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox', '--disable-gpu'])
        for n, w, h, guete, svg in auftrag:
            g = await b.new_page(viewport={'width': w, 'height': h}); await g.set_content('<body style="margin:0"><img style="display:block" src="data:image/svg+xml;base64,' + base64.b64encode(svg.encode()).decode() + '">'); await g.wait_for_function('document.images[0].complete&&document.images[0].naturalWidth>0')
            im = Image.open(io.BytesIO(await g.screenshot())).convert('RGB'); f = os.path.join(ZIEL, n + '.webp'); im.save(f, 'WEBP', quality=guete, method=6); print(n, im.size, os.path.getsize(f) // 1024, 'KB'); await g.close()
        await b.close()
asyncio.run(main())
