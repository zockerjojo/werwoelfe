# Nimmt für jede Rolle ein kurzes Video im echten Spiel auf (filme/<Rolle>.mp4, dazu das Startbild) und schreibt die Untertitel nach js/filme.js.
# Braucht den Firebase-Emulator (9099 und 9000) und die Seite auf http://localhost:8123. Es gibt keine Regie im Browser: Dieses Skript spielt den Sprecher und alle Mitspieler.
# Aufruf: python3 werkzeug/rollenvideos.py [Rolle ...]   Danach FILM in js/app.js hochzählen.
import asyncio, base64, json, os, subprocess, sys, time, urllib.request
from playwright.async_api import async_playwright
WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); TMP = '/tmp/film'; ZIEL = os.path.join(WURZEL, 'filme'); os.makedirs(ZIEL, exist_ok=True); os.makedirs(TMP, exist_ok=True)
LEUTE = ['Lena', 'Paul', 'Mia', 'Tom', 'Nina', 'Jonas']; jetzt = lambda: int(time.time() * 1000)
def db(p, v, m='PUT'):
    r = urllib.request.Request(f'http://127.0.0.1:9000/{p}.json?ns=werwolf-blutmond-default-rtdb', data=json.dumps(v).encode(), method=m, headers={'Authorization': 'Bearer owner', 'Content-Type': 'application/json'}); urllib.request.build_opener(urllib.request.ProxyHandler({})).open(r, timeout=10).read()
FINGER = """()=>{const f=document.createElement('div');f.id='finger';f.style.cssText='position:fixed;left:0;top:0;width:34px;height:34px;margin:-17px;border-radius:50%;background:rgba(255,224,138,.55);border:3px solid #fff6d8;box-shadow:0 0 0 2px #1b1036;z-index:99999;pointer-events:none;opacity:0;transition:transform .55s cubic-bezier(.3,0,.2,1),opacity .3s;transform:translate(560px,330px)';document.body.append(f);
window.__hin=(x,y)=>{f.style.opacity=1;f.style.transform=`translate(${x}px,${y}px)`};window.__druck=(x,y)=>{f.style.transitionDuration='.12s';f.style.transform=`translate(${x}px,${y}px) scale(.62)`;setTimeout(()=>{f.style.transform=`translate(${x}px,${y}px)`;setTimeout(()=>{f.style.transitionDuration=''},130)},130)};window.__weg=()=>{f.style.opacity=0}}"""
class Film:
    def __init__(s, g, code, ich): s.g, s.c, s.ich, s.bilder, s.text, s.an, s.t0, s.luecke, s.halt = g, code, ich, [], [], False, 0, 0, 0
    async def los(s):
        s.cdp = await s.g.context.new_cdp_session(s.g)
        async def bild(e):
            await s.cdp.send('Page.screencastFrameAck', {'sessionId': e['sessionId']})
            if s.an: s.bilder.append((time.time() - s.t0 - s.luecke, e['data']))
        s.cdp.on('Page.screencastFrame', lambda e: asyncio.ensure_future(bild(e))); s.t0 = time.time(); s.an = True; await s.cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 92, 'maxWidth': 1266, 'maxHeight': 585})
    def zeit(s): return time.time() - s.t0 - s.luecke
    def schnitt(s): s.an = False; s.halt = time.time()
    def weiter(s): s.luecke += time.time() - s.halt; s.an = True
    def sag(s, t): s.text.append([round(s.zeit(), 1), t])
    def raum(s, p, v): db(f'rooms/{s.c}/{p}', v)
    def priv(s, v): s.raum(f'priv/{s.ich}', v)
    def daten(s, v): db(f'rooms/{s.c}/priv/{s.ich}/data', v, 'PATCH')
    async def ruhe(s, t): await asyncio.sleep(t)
    async def tipp(s, sel, vor=.75, nach=.5):
        await s.g.wait_for_selector(sel, timeout=8000, state='attached'); r = await s.g.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}", sel)
        await s.g.evaluate('r=>__hin(...r)', r); await asyncio.sleep(vor); await s.g.evaluate('r=>__druck(...r)', r); await asyncio.sleep(.12)
        await s.g.evaluate("s=>{const e=document.querySelector(s);e.classList.contains('gw')?e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})):e.click()}", sel); await asyncio.sleep(nach)
    karte = staticmethod(lambda u: f'.k[data-u="{u}"] .feld')
    async def finger_weg(s): await s.g.evaluate('__weg()')
    async def aus(s, name):
        ende = s.zeit(); s.an = False; await s.cdp.send('Page.stopScreencast'); d = f'{TMP}/{name}'; subprocess.run(['rm', '-rf', d]); os.makedirs(d); l = []
        for i, (t, b) in enumerate(s.bilder):
            open(f'{d}/{i:05}.jpg', 'wb').write(base64.b64decode(b)); bis = s.bilder[i + 1][0] if i + 1 < len(s.bilder) else ende; l.append(f"file '{i:05}.jpg'\nduration {max(.001, bis - t):.4f}")
        open(f'{d}/l.txt', 'w').write('\n'.join(l) + f"\nfile '{len(s.bilder) - 1:05}.jpg'\n"); z = f'{ZIEL}/{name}.mp4'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{d}/l.txt', '-vf', 'fps=24,scale=1012:468:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-movflags', '+faststart', '-an', z], check=True)
        print(name, f'{ende:.1f} s', len(s.bilder), 'Bilder', os.path.getsize(z) // 1024, 'KB', s.text)
        return s.text
SCHLAF = {'role': None}
async def werwolf(f):
    pk = {f.ich: True, 'nina': True}; f.sag('Nachts schlafen erst alle.'); await f.ruhe(2.2)
    f.priv({'role': 'Werwolf', 'wolf': True, 'pack': pk, 'task': 'wolf', 'data': {'da': True}}); f.sag('Du wachst mit den anderen Wölfen auf. Ein rotes Zeichen zeigt, wer zu dir gehört.'); await f.ruhe(3)
    f.sag('Im Wolf-Chat sprecht ihr euch leise ab.'); f.raum('wchat/r1/nina/m0', {'i': 0, 'x': 'Tom?', 't': jetzt()}); await f.ruhe(1.2); await f.tipp('#wt', .6, .1); await f.g.type('#wt', 'Ja, Tom', delay=110); await f.tipp('#chat form button', .5, .7)
    f.sag('Dann tippst du auf euer Opfer und bestätigst mit „Fressen“.'); await f.tipp(f.karte('tom'), .7, .2); f.daten({'st': {'nina': 'tom', f.ich: 'tom'}}); await f.ruhe(1); await f.tipp('#leiste [data-a=tu]', .8, .3); f.daten({'fertig': True}); await f.finger_weg(); await f.ruhe(1.8)
async def seherin(f):
    f.sag('Nachts schlafen erst alle.'); await f.ruhe(1.8); f.priv({'role': 'Seherin', 'task': 'seherin', 'data': {'da': True}}); f.sag('Du wachst auf und darfst eine Karte ansehen.'); await f.ruhe(2.4)
    await f.tipp(f.karte('mia'), .9, .1); f.daten({'seen': {'u': 'mia', 'r': 'Werwolf'}, 'fertig': True}); f.sag('Die Karte dreht sich um. Nur du siehst das.'); await f.finger_weg(); await f.ruhe(3.6)
    f.priv({'role': 'Seherin'}); f.sag('Danach schläfst du wieder ein. Am Tag überlegst du, wem du es erzählst.'); await f.ruhe(2.8)
async def hexe(f):
    f.sag('Nach den Werwölfen wachst du auf.'); await f.ruhe(1.4); f.priv({'role': 'Hexe', 'task': 'hexe', 'data': {'da': True, 'opfer': 'lena', 'heil': 1, 'gift': 1}}); f.sag('Du siehst, wen die Wölfe fressen wollen.'); await f.ruhe(3)
    f.sag('Mit dem Heiltrank rettest du das Opfer.'); await f.tipp('#leiste [data-a=heil]', .8, .1); f.daten({'h': True, 'heil': 0}); await f.ruhe(2.2)
    f.sag('Mit dem Gifttrank tötest du jemanden. Du darfst auch beide nehmen oder keinen.'); await f.tipp('#leiste [data-a=gift]', .8, .3); await f.tipp(f.karte('mia'), .8, .1); f.daten({'g': 'mia', 'gift': 0}); await f.ruhe(2.2)
    await f.tipp('#leiste [data-a=tu]', .8, .2); f.daten({'fertig': True}); await f.finger_weg(); await f.ruhe(1.2); f.priv({'role': 'Hexe'}); f.sag('Jeder Trank ist nur begrenzt da. Heb sie gut auf.'); await f.ruhe(2.2)
async def amor(f):
    f.sag('Nur in der ersten Nacht wachst du auf.'); await f.ruhe(1.6); f.priv({'role': 'Amor', 'task': 'amor', 'data': {'da': True}}); f.sag('Tippe zwei Spieler an. Du darfst auch dich selbst nehmen.'); await f.ruhe(1.8)
    await f.tipp(f.karte('lena'), .8, .5); await f.tipp(f.karte('jonas'), .8, .7); await f.tipp('#leiste [data-a=tu]', .8, .1); f.raum(f'priv/{f.ich}/paar', ['lena', 'jonas']); f.daten({'fertig': True}); f.sag('Die zwei sind jetzt verliebt. Stirbt einer, stirbt der andere auch.'); await f.finger_weg(); await f.ruhe(3.6)
    f.schnitt(); f.priv({'role': 'Dorfbewohner', 'love': 'jonas', 'task': 'liebe', 'data': {'da': True}}); await f.ruhe(1.2); f.weiter(); f.sag('So sieht es für die Verliebten aus: Sie erfahren in der Nacht voneinander.'); await f.ruhe(4)
async def maedchen(f):
    pk = {'nina': True, 'jonas': True}; f.sag('Du bist wach, während die Werwölfe wach sind.'); f.priv({'role': 'Maedchen', 'task': 'maedchen', 'data': {'pack': pk}}); await f.ruhe(2.6)
    f.sag('Drücke auf „Blinzeln“ und schau durch die halb offenen Augen.'); await f.tipp('[data-a=blinzel]', .9, .3); await f.finger_weg(); await f.ruhe(2.4); f.sag('Erst ist alles unscharf. Langsam erkennst du Buchstaben aus den Namen der Wölfe, oder ihr Kamerabild.'); await f.ruhe(6)
    await f.tipp('[data-a=blinzel]', .7, .6); await f.finger_weg(); f.schnitt(); f.priv({'role': 'Werwolf', 'wolf': True, 'pack': {f.ich: True, 'nina': True}, 'task': 'wolf', 'data': {'da': True, 'blick': {'t': jetzt(), 'o': {'lena': .05, 'tom': .05, 'mia': .05}}}}); await f.ruhe(4.5); f.weiter()
    f.sag('So sehen es die Wölfe, wenn Lena das Mädchen ist: Erst tauchen auf mehreren Karten Augen auf …'); await f.g.evaluate("document.head.insertAdjacentHTML('beforeend','<style>.blick,.k .vorn .kb img{transition-duration:2.2s!important}</style>')"); f.daten({'blick': {'t': jetzt(), 'o': {'lena': .4, 'tom': .37, 'mia': .42}}}); await f.ruhe(3.8)
    f.sag('… und wenn sie zu lange schaut, nur noch auf ihrer.'); f.daten({'blick': {'t': jetzt(), 'o': {'lena': .95, 'tom': 0, 'mia': 0}}}); await f.ruhe(4.2)
async def dieb(f):
    f.sag('Nur in der ersten Nacht wachst du auf.'); await f.ruhe(1.6); f.priv({'role': 'Dieb', 'task': 'dieb', 'data': {'mitte': ['Hexe', 'Dorfbewohner']}}); f.sag('Zwei Karten liegen in der Mitte.'); await f.ruhe(2.8)
    f.sag('Tippe eine an und tausche. Oder bleib einfach Dieb.'); await f.tipp('.zwei [data-v="0"]', .9, 1.2); assert await f.g.evaluate('__t.L.pick') == 0; await f.tipp('#leiste [data-a=tu]', .8, .1); f.raum(f'priv/{f.ich}/role', 'Hexe'); f.daten({'fertig': True}); await f.finger_weg(); f.sag('Ab jetzt bist du die neue Rolle. Hier: die Hexe.'); await f.ruhe(2.6)
    f.priv({'role': 'Hexe'}); f.sag('Liegen zwei Werwölfe in der Mitte, musst du einen davon nehmen.'); await f.ruhe(3)
async def jaeger(f):
    f.sag('Du bist gestorben. Aber einen Schuss hast du noch.'); await f.ruhe(3); f.priv({'role': 'Jaeger', 'task': 'jaeger', 'data': {'weg': ['x']}}); f.sag('Tippe auf jemanden und drücke auf „Schießen“.'); await f.ruhe(2.2)
    await f.tipp(f.karte('paul'), .9, .9); await f.tipp('#leiste [data-a=tu]', .8, .05); f.priv({'role': 'Jaeger'}); f.raum('pub/dead/paul', 'Werwolf'); f.raum('pub/news', {'id': jetzt(), 'kind': 'nacht', 'liste': [{'u': f.ich, 'r': 'Jaeger'}, {'u': 'paul', 'r': 'Werwolf'}], 'schuss': {'von': f.ich, 'u': 'paul'}}); await f.finger_weg(); f.sag('Alle sehen, wen du mitnimmst und welche Rolle er hatte.'); await f.ruhe(7)
async def hauptmann(f):
    f.sag('Am ersten Tag wählt das Dorf einen Hauptmann.'); f.raum('pub/vote', {'open': True, 'kind': 'cap', 'id': jetzt()}); await f.ruhe(1.8); await f.tipp(f.karte('mia'), .8, .3); await f.finger_weg()
    for u, z in (('lena', f.ich), ('paul', f.ich), ('tom', 'mia'), ('nina', f.ich), ('jonas', f.ich)): f.raum(f'votes/{u}', z); await f.ruhe(.35)
    await f.ruhe(.8); f.raum('pub/vote', None); f.raum('votes', None); f.raum('pub/cap', f.ich); f.raum('pub/news', {'id': jetzt(), 'kind': 'cap', 'liste': [{'u': f.ich, 'r': 'Hauptmann'}]}); f.sag('Du wirst gewählt. Deine richtige Rolle behältst du geheim.'); await f.ruhe(5)
    f.sag('Deine Stimme zählt am Tag doppelt.'); f.raum('pub/vote', {'open': True, 'kind': 'tag', 'id': jetzt()}); await f.ruhe(1); await f.tipp(f.karte('paul'), .8, .3); await f.finger_weg()
    for u, z in (('lena', 'mia'), ('tom', 'mia'), ('nina', 'paul'), ('jonas', 'mia')): f.raum(f'votes/{u}', z); await f.ruhe(.35)
    await f.ruhe(1.2); f.raum('pub/vote', None); f.raum('pub/gewaehlt', 1.5); f.priv({'role': 'Dorfbewohner', 'task': 'stich', 'data': {'unter': ['paul', 'mia']}}); f.sag('Bei Gleichstand entscheidest du allein.'); await f.ruhe(2); await f.tipp(f.karte('paul'), .8, .7); await f.tipp('#leiste [data-a=tu]', .7, .05)
    f.priv({'role': 'Dorfbewohner'}); f.raum('votes', None); f.raum('pub/gewaehlt', 1); f.raum('pub/dead/paul', 'Werwolf'); f.raum('pub/news', {'id': jetzt(), 'kind': 'tag', 'liste': [{'u': 'paul', 'r': 'Werwolf'}]}); await f.finger_weg(); await f.ruhe(3.6)
async def dorfbewohner(f):
    f.sag('Nachts schläfst du und fängst Glühwürmchen. So merkt niemand, wer wach ist.'); await f.ruhe(1)
    for _ in range(4):
        await f.g.wait_for_selector('.gw:not(.weg)', timeout=5000); await f.tipp('.gw:not(.weg)', .5, .35)
    await f.finger_weg(); f.schnitt(); f.raum('pub/phase', 'tag'); await f.ruhe(4.5); f.weiter(); f.sag('Am Tag redet ihr darüber, wer ein Werwolf sein könnte.'); await f.ruhe(3)
    f.sag('Dann stimmst du ab: Tippe auf den, den du verdächtigst.'); f.raum('pub/vote', {'open': True, 'kind': 'tag', 'id': jetzt()}); await f.ruhe(1.2); await f.tipp(f.karte('nina'), .8, .3); await f.finger_weg()
    for u, z in (('lena', 'nina'), ('paul', 'nina'), ('tom', 'mia'), ('mia', 'nina'), ('jonas', 'nina')): f.raum(f'votes/{u}', z); await f.ruhe(.4)
    await f.ruhe(1); f.raum('pub/vote', None); f.raum('votes', None); f.raum('pub/gewaehlt', 1); f.raum('pub/dead/nina', 'Werwolf'); f.raum('pub/news', {'id': jetzt(), 'kind': 'tag', 'liste': [{'u': 'nina', 'r': 'Werwolf'}]}); f.sag('Wer die meisten Stimmen hat, scheidet aus. Seine Karte wird gezeigt.'); await f.ruhe(4.4)
SZENEN = {'Werwolf': werwolf, 'Dorfbewohner': dorfbewohner, 'Seherin': seherin, 'Hexe': hexe, 'Jaeger': jaeger, 'Amor': amor, 'Maedchen': maedchen, 'Dieb': dieb, 'Hauptmann': hauptmann}
async def main():
    ziel = os.path.join(WURZEL, 'js/filme.js'); alt = {}
    if os.path.exists(ziel): t = open(ziel).read(); alt = json.loads(t[t.index('{'):t.rindex('}') + 1])
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for i, name in enumerate(sys.argv[1:] or SZENEN):
            code = f'FLM{chr(65 + i)}{chr(65 + i)}'; mor = name == 'Jaeger'; tag = name == 'Hauptmann'
            db(f'rooms/{code}', {'host': 'lena', 'cfg': {'woelfe': 2, 'rollen': {'Seherin': True, 'Hexe': True, 'Jaeger': True, 'Hauptmann': True}, 'tag': True, 'chat': True, 'auto': True, 'tisch': True, 'mikaus': True, 'min': 5, 'mm': 2, 'mc': 10, 'heil': 1, 'gift': 1}, 'pub': {'phase': 'lobby', 'round': 0},
               'players': {**{n.lower(): {'name': n, 'on': True, 'mic': False, 'cam': False, 't': k + 1} for k, n in enumerate(LEUTE)}, 'botmod': {'name': 'Sprecher', 'bot': True, 'on': True, 'mic': False, 'cam': False, 't': 0}}})
            c = await b.new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=1.5, is_mobile=True, has_touch=True); g = await c.new_page(); await g.goto('http://localhost:8123/?emu'); await g.wait_for_selector('#name'); await g.fill('#name', 'Du')
            await g.evaluate("()=>{__t.L.mic=false;document.head.insertAdjacentHTML('beforeend','<style>#meldung,#weg{display:none!important}.auf2 .bs b{animation-duration:calc((var(--d) + 5s) / 3.1)!important}</style>')}"); await g.fill('#code', code); await g.evaluate("document.querySelector('[data-a=rein]').click()"); await g.wait_for_selector('#raumcode', timeout=9000); ich = await g.evaluate('__t.ich'); await g.evaluate(FINGER)
            f = Film(g, code, ich); f.priv({'role': name if name != 'Hauptmann' else 'Dorfbewohner'}); db(f'rooms/{code}/pub', {'spiel': 5, 'round': 1, 'phase': 'morgen' if mor else 'tag' if tag else 'nacht', **({'dead': {ich: 'Jaeger'}, 'news': {'id': 5, 'kind': 'nacht', 'liste': [{'u': ich, 'r': 'Jaeger'}]}} if mor else {}), **({'tAb': jetzt() + 4000} if tag or name == 'Dorfbewohner' else {})}, 'PATCH')
            await asyncio.sleep(5); await f.los(); await SZENEN[name](f); alt[name] = await f.aus(name); await c.close(); db(f'rooms/{code}', None)
        await b.close()
    open(ziel, 'w').write('// Untertitel zu den Videos in filme/, erstellt von werkzeug/rollenvideos.py: [ab Sekunde, Text]\nexport const FILME = ' + json.dumps({k: alt[k] for k in SZENEN if k in alt}, ensure_ascii=False, indent=1).replace('[\n   ', '[').replace(',\n   ', ', ').replace('\n  ]', ']') + ';\n')
asyncio.run(main())
