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
    # Jeder Satz bleibt so lange stehen, dass man ihn in Ruhe lesen kann (etwa 13 Zeichen je Sekunde). Erst nach der Hälfte davon passiert etwas im Bild.
    @staticmethod
    def dauer(t): return 1.8 + len(t) / 13
    async def gelesen(s):
        if s.text: await asyncio.sleep(max(0, s.text[-1][0] + s.dauer(s.text[-1][1]) - s.zeit()))
    async def sag(s, t, teil=.5): await s.gelesen(); s.text.append([round(s.zeit(), 1), t]); await asyncio.sleep(s.dauer(t) * teil)
    def ansage(s, n): s.raum('pub/ansage', {'id': jetzt(), 'n': n})
    async def anfang(s, du, nacht='Dann wird es Nacht, und alle schlafen ein.'):
        await s.sag(f'Am Anfang siehst du dir heimlich deine Karte an. Du bist {du}.'); await s.tipp('[data-a=um]', .7, 1.6); await s.finger_weg(); await s.gelesen(); s.ansage(2); db(f'rooms/{s.c}/pub', {'phase': 'nacht', 'round': 1}, 'PATCH'); await s.sag(nacht, 1); await asyncio.sleep(max(0, 4.6 - s.dauer(nacht)))
    async def wach(s, n, text, priv): s.ansage(n); await s.sag(text, .75); s.priv(priv); await asyncio.sleep(1)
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
        await s.gelesen(); await asyncio.sleep(.6)
        ende = s.zeit(); s.an = False; await s.cdp.send('Page.stopScreencast'); d = f'{TMP}/{name}'; subprocess.run(['rm', '-rf', d]); os.makedirs(d); l = []
        for i, (t, b) in enumerate(s.bilder):
            open(f'{d}/{i:05}.jpg', 'wb').write(base64.b64decode(b)); bis = s.bilder[i + 1][0] if i + 1 < len(s.bilder) else ende; l.append(f"file '{i:05}.jpg'\nduration {max(.001, bis - t):.4f}")
        open(f'{d}/l.txt', 'w').write('\n'.join(l) + f"\nfile '{len(s.bilder) - 1:05}.jpg'\n"); z = f'{ZIEL}/{name}.mp4'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{d}/l.txt', '-vf', 'fps=20,scale=1012:468:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-tune', 'animation', '-crf', '28', '-g', '60', '-movflags', '+faststart', '-an', z], check=True)
        print(name, f'{ende:.1f} s', len(s.bilder), 'Bilder', os.path.getsize(z) // 1024, 'KB', s.text)
        return s.text
AUGEN = "document.head.insertAdjacentHTML('beforeend','<style>.blick,.k .vorn .kb img{transition-duration:2.6s!important}</style>')"
async def werwolf(f):
    pk = {f.ich: True, 'nina': True}; await f.anfang('ein Werwolf')
    await f.wach(5, 'Der Sprecher ruft die Werwölfe. Jetzt wachst du auf.', {'role': 'Werwolf', 'wolf': True, 'pack': pk, 'task': 'wolf', 'data': {'da': True}})
    await f.sag('Das rote Zeichen zeigt dir, wer noch ein Wolf ist. Hier ist es Nina.')
    await f.sag('Im Wolf-Chat sprecht ihr euch leise ab.'); f.raum('wchat/r1/nina/m0', {'i': 0, 'x': 'Wen?', 't': jetzt()}); await f.ruhe(1)
    await f.g.evaluate(AUGEN); f.daten({'blick': {'t': jetzt(), 'o': {'lena': .05, 'tom': .05, 'mia': .05}}}); await f.sag('Achte auf die Karten! Schaut das kleine Mädchen heimlich zu, tauchen dort Augen auf.', .3); f.daten({'blick': {'t': jetzt(), 'o': {'lena': .38, 'tom': .42, 'mia': .36}}})
    await f.sag('Zuerst sind es drei Karten. Zwei davon sind falsch, du kannst dir also noch nicht sicher sein.', .8)
    await f.sag('Schaut es zu lange, bleiben die Augen nur noch auf seiner Karte. Hier ist es Tom.', .2); f.daten({'blick': {'t': jetzt(), 'o': {'lena': 0, 'tom': .95, 'mia': 0}}}); await f.ruhe(2.6)
    await f.gelesen(); await f.tipp('#wt', .6, .1); await f.g.type('#wt', 'Tom!', delay=130); await f.tipp('#chat form button', .5, .5)
    await f.sag('Tippe auf euer Opfer und bestätige mit „Fressen“.'); await f.tipp(f.karte('tom'), .8, .2); f.daten({'st': {'nina': 'tom', f.ich: 'tom'}}); await f.ruhe(1); await f.tipp('#leiste [data-a=tu]', .8, .3); f.daten({'fertig': True}); await f.finger_weg(); await f.ruhe(1)
    f.ansage(6); await f.sag('Danach schlaft ihr wieder ein.', .4); f.priv({'role': 'Werwolf', 'wolf': True, 'pack': pk}); await f.ruhe(1.2)
async def seherin(f):
    await f.anfang('die Seherin'); await f.wach(3, 'Der Sprecher ruft die Seherin. Jetzt wachst du auf.', {'role': 'Seherin', 'task': 'seherin', 'data': {'da': True}})
    await f.sag('Tippe auf die Karte von jemandem, den du überprüfen willst.'); await f.tipp(f.karte('mia'), .9, .1); f.daten({'seen': {'u': 'mia', 'r': 'Werwolf'}, 'fertig': True}); await f.finger_weg(); await f.ruhe(1)
    await f.sag('Die Karte dreht sich um: Mia ist ein Werwolf! Nur du siehst das.', .9)
    f.ansage(4); await f.sag('Dann schläfst du wieder ein.', .4); f.priv({'role': 'Seherin'}); await f.sag('Am Tag überlegst du dir gut, wem du davon erzählst.')
async def hexe(f):
    await f.anfang('die Hexe'); await f.wach(7, 'Nach den Werwölfen ruft der Sprecher die Hexe. Jetzt wachst du auf.', {'role': 'Hexe', 'task': 'hexe', 'data': {'da': True, 'opfer': 'lena', 'heil': 1, 'gift': 1}})
    await f.sag('Oben siehst du, wen die Wölfe fressen wollen. Hier ist es Lena.', .8)
    await f.sag('Mit dem Heiltrank rettest du sie.'); await f.tipp('#leiste [data-a=heil]', .8, .1); f.daten({'h': True, 'heil': 0}); await f.ruhe(1.4)
    await f.sag('Mit dem Gifttrank tötest du jemanden. Tippe dafür den Trank und eine Karte an.'); await f.tipp('#leiste [data-a=gift]', .8, .5); await f.tipp(f.karte('mia'), .9, .1); f.daten({'g': 'mia', 'gift': 0}); await f.ruhe(1.4)
    await f.sag('Du darfst einen Trank nehmen, beide oder keinen. Dann drückst du auf „Aktion beenden“.'); await f.tipp('#leiste [data-a=tu]', .8, .2); f.daten({'fertig': True}); await f.finger_weg(); await f.ruhe(.8)
    f.ansage(11); await f.sag('Heb deine Tränke gut auf. Sind sie leer, bekommst du keine neuen.', .5); f.priv({'role': 'Hexe'}); await f.ruhe(1)
async def amor(f):
    await f.anfang('Amor'); await f.wach(14, 'Der Sprecher ruft Amor. Du wachst nur in der ersten Nacht auf.', {'role': 'Amor', 'task': 'amor', 'data': {'da': True}})
    await f.sag('Tippe zwei Spieler an. Du darfst auch dich selbst nehmen.'); await f.tipp(f.karte('lena'), .8, .6); await f.tipp(f.karte('jonas'), .8, .8); await f.tipp('#leiste [data-a=tu]', .8, .1); f.raum(f'priv/{f.ich}/paar', ['lena', 'jonas']); f.daten({'fertig': True}); await f.finger_weg(); await f.ruhe(.8)
    await f.sag('Die zwei sind jetzt verliebt. Stirbt einer von ihnen, stirbt der andere auch.', 1)
    f.schnitt(); f.ansage(35); f.priv({'role': 'Dorfbewohner', 'love': 'jonas', 'task': 'liebe', 'data': {'da': True}}); await f.ruhe(1.2); f.weiter(); await f.sag('So sieht es für die Verliebten aus: Sie wachen kurz auf und sehen, wer der andere ist.', 1)
async def maedchen(f):
    pk = {'nina': True, 'jonas': True}; await f.anfang('das kleine Mädchen'); await f.wach(5, 'Der Sprecher ruft die Werwölfe. Du darfst jetzt heimlich blinzeln.', {'role': 'Maedchen', 'task': 'maedchen', 'data': {'pack': pk}})
    await f.sag('Drücke auf „Blinzeln“, dann öffnest du die Augen ein kleines Stück.'); await f.tipp('[data-a=blinzel]', .9, .3); await f.finger_weg()
    await f.sag('Zuerst ist alles unscharf. Je länger du schaust, desto mehr erkennst du.', .8); await f.sag('Du siehst zwei Buchstaben aus dem Namen jedes Wolfs. Hat er seine Kamera an, siehst du sein Bild.', .9)
    await f.sag('Drücke rechtzeitig auf „Augen zu“!'); await f.tipp('[data-a=blinzel]', .7, .8); await f.finger_weg(); await f.gelesen()
    f.schnitt(); f.priv({'role': 'Werwolf', 'wolf': True, 'pack': {f.ich: True, 'nina': True}, 'task': 'wolf', 'data': {'da': True, 'blick': {'t': jetzt(), 'o': {'lena': .05, 'tom': .05, 'mia': .05}}}}); await f.ruhe(4.5); f.weiter()
    await f.g.evaluate(AUGEN); await f.sag('So sehen es die Wölfe. In diesem Beispiel ist Lena das Mädchen.'); f.daten({'blick': {'t': jetzt(), 'o': {'lena': .4, 'tom': .37, 'mia': .42}}}); await f.sag('Schaut sie nur kurz, tauchen auf drei Karten Augen auf. Zwei davon sind falsch.', 1)
    f.daten({'blick': {'t': jetzt(), 'o': {'lena': .95, 'tom': 0, 'mia': 0}}}); await f.sag('Schaut sie zu lange, bleiben die Augen nur noch auf ihrer Karte. Dann wissen die Wölfe Bescheid.', 1)
async def dieb(f):
    await f.anfang('der Dieb'); await f.wach(12, 'Der Sprecher ruft den Dieb. Du wachst nur in der ersten Nacht auf.', {'role': 'Dieb', 'task': 'dieb', 'data': {'mitte': ['Hexe', 'Dorfbewohner']}})
    await f.sag('Zwei Karten liegen in der Mitte. Eine davon darfst du gegen deine tauschen.', .8); await f.sag('Tippe eine Karte an und drücke auf „Tauschen“. Oder bleib einfach Dieb.'); await f.tipp('.zwei [data-v="0"]', .9, 1.2); assert await f.g.evaluate('__t.L.pick') == 0; await f.tipp('#leiste [data-a=tu]', .8, .1)
    f.raum(f'priv/{f.ich}/role', 'Hexe'); f.daten({'fertig': True}); await f.finger_weg(); await f.sag('Ab jetzt bist du die neue Rolle. Hier ist es die Hexe.', .9); f.ansage(13); await f.sag('Wichtig: Liegen dort zwei Werwölfe, musst du einen davon nehmen.', .5); f.priv({'role': 'Hexe'}); await f.ruhe(1)
async def jaeger(f):
    await f.anfang('der Jäger', 'Dann wird es Nacht. Als Jäger ruft dich nachts niemand auf, du schläfst durch.'); await f.gelesen()
    f.schnitt(); f.ansage(8); db(f'rooms/{f.c}/pub', {'phase': 'morgen', 'dead': {f.ich: 'Jaeger'}, 'news': {'id': jetzt(), 'kind': 'nacht', 'liste': [{'u': f.ich, 'r': 'Jaeger'}]}}, 'PATCH'); await f.ruhe(5); f.weiter()
    await f.sag('Es wird Morgen, aber du wachst nicht mehr auf: Du bist in der Nacht gestorben.', .9); f.ansage(17); await f.sag('Genau dann bist du dran. Einen letzten Schuss hast du noch.', .6); f.priv({'role': 'Jaeger', 'task': 'jaeger', 'data': {'weg': ['x']}}); await f.ruhe(1)
    await f.sag('Tippe auf jemanden und drücke auf „Schießen“.'); await f.tipp(f.karte('paul'), .9, .9); await f.gelesen(); await f.tipp('#leiste [data-a=tu]', .8, .05)
    f.priv({'role': 'Jaeger'}); f.raum('pub/dead/paul', 'Werwolf'); f.raum('pub/news', {'id': jetzt(), 'kind': 'nacht', 'liste': [{'u': f.ich, 'r': 'Jaeger'}, {'u': 'paul', 'r': 'Werwolf'}], 'schuss': {'von': f.ich, 'u': 'paul'}}); await f.finger_weg(); await f.sag('Alle sehen, wen du mitnimmst und welche Rolle er hatte.', 1); await f.ruhe(1.5)
    await f.sag('Das geht auch am Tag, wenn dich das Dorf rauswählt.', .8)
async def hauptmann(f):
    f.ansage(16); await f.sag('Der Hauptmann ist keine Karte. Das Dorf wählt ihn am ersten Tag.', .6); f.raum('pub/vote', {'open': True, 'kind': 'cap', 'id': jetzt()}); await f.sag('Tippe auf den, der es werden soll. Du kannst auch selbst gewählt werden.'); await f.tipp(f.karte('mia'), .8, .3); await f.finger_weg()
    for u, z in (('lena', f.ich), ('paul', f.ich), ('tom', 'mia'), ('nina', f.ich), ('jonas', f.ich)): f.raum(f'votes/{u}', z); await f.ruhe(.45)
    await f.gelesen(); f.raum('pub/vote', None); f.raum('votes', None); f.raum('pub/cap', f.ich); f.raum('pub/news', {'id': jetzt(), 'kind': 'cap', 'liste': [{'u': f.ich, 'r': 'Hauptmann'}]}); await f.sag('Du bist Hauptmann! Deine eigentliche Rolle behältst du geheim.', .9)
    await f.sag('Bei jeder Abstimmung zählt deine Stimme doppelt.', .3); f.raum('pub/vote', {'open': True, 'kind': 'tag', 'id': jetzt()}); await f.ruhe(1); await f.tipp(f.karte('paul'), .8, .3); await f.finger_weg()
    for u, z in (('lena', 'mia'), ('tom', 'mia'), ('nina', 'paul'), ('jonas', 'mia')): f.raum(f'votes/{u}', z); await f.ruhe(.45)
    await f.sag('Paul und Mia haben gleich viele Stimmen.', .9); f.ansage(19); f.raum('pub/vote', None); f.raum('pub/gewaehlt', 1.5); f.priv({'role': 'Dorfbewohner', 'task': 'stich', 'data': {'unter': ['paul', 'mia']}}); await f.sag('Bei Gleichstand entscheidest du ganz allein.', .7); await f.tipp(f.karte('paul'), .8, .7); await f.tipp('#leiste [data-a=tu]', .7, .05)
    f.priv({'role': 'Dorfbewohner'}); f.raum('votes', None); f.raum('pub/gewaehlt', 1); f.raum('pub/dead/paul', 'Werwolf'); f.raum('pub/news', {'id': jetzt(), 'kind': 'tag', 'liste': [{'u': 'paul', 'r': 'Werwolf'}]}); await f.finger_weg(); await f.sag('Stirbst du, gibst du dein Amt an jemanden weiter.', .9)
async def dorfbewohner(f):
    await f.anfang('ein Dorfbewohner', 'Dann wird es Nacht. Als Dorfbewohner schläfst du die ganze Nacht.'); await f.sag('Zum Zeitvertreib fängst du Glühwürmchen. So merkt auch niemand, wer gerade wach ist.', .2)
    for _ in range(4):
        await f.g.wait_for_selector('.gw:not(.weg)', timeout=5000); await f.tipp('.gw:not(.weg)', .5, .5)
    await f.finger_weg(); await f.gelesen(); f.schnitt(); f.raum('pub/phase', 'tag'); await f.ruhe(4.5); f.weiter(); await f.sag('Am Tag redet ihr darüber, wer ein Werwolf sein könnte.', .8)
    f.ansage(10); f.raum('pub/vote', {'open': True, 'kind': 'tag', 'id': jetzt()}); await f.sag('Dann wird abgestimmt. Tippe auf den, den du verdächtigst.'); await f.tipp(f.karte('nina'), .8, .3); await f.finger_weg()
    for u, z in (('lena', 'nina'), ('paul', 'nina'), ('tom', 'mia'), ('mia', 'nina'), ('jonas', 'nina')): f.raum(f'votes/{u}', z); await f.ruhe(.45)
    await f.gelesen(); f.raum('pub/vote', None); f.raum('votes', None); f.raum('pub/gewaehlt', 1); f.raum('pub/dead/nina', 'Werwolf'); f.raum('pub/news', {'id': jetzt(), 'kind': 'tag', 'liste': [{'u': 'nina', 'r': 'Werwolf'}]}); await f.sag('Wer die meisten Stimmen hat, scheidet aus. Alle sehen seine Karte.', .9)
    await f.sag('Sind alle Werwölfe weg, hat das Dorf gewonnen.', .9)
SZENEN = {'Werwolf': werwolf, 'Dorfbewohner': dorfbewohner, 'Seherin': seherin, 'Hexe': hexe, 'Jaeger': jaeger, 'Amor': amor, 'Maedchen': maedchen, 'Dieb': dieb, 'Hauptmann': hauptmann}
def schreiben(ziel, alt):
    open(ziel, 'w').write('// Untertitel zu den Videos in filme/, erstellt von werkzeug/rollenvideos.py: [ab Sekunde, Text]\nexport const FILME = ' + json.dumps({k: alt[k] for k in SZENEN if k in alt}, ensure_ascii=False, indent=1).replace('[\n   ', '[').replace(',\n   ', ', ').replace('\n  ]', ']') + ';\n')
async def main():
    ziel = os.path.join(WURZEL, 'js/filme.js'); alt = {}
    if os.path.exists(ziel): t = open(ziel).read(); alt = json.loads(t[t.index('{'):t.rindex('}') + 1])
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for i, name in enumerate(sys.argv[1:] or SZENEN):
            code = f'FLM{chr(65 + i)}{chr(65 + i)}'; tag = name == 'Hauptmann'
            db(f'rooms/{code}', {'host': 'lena', 'cfg': {'woelfe': 2, 'rollen': {'Seherin': True, 'Hexe': True, 'Jaeger': True, 'Hauptmann': True}, 'tag': True, 'chat': True, 'auto': True, 'tisch': True, 'mikaus': True, 'min': 5, 'mm': 2, 'mc': 10, 'heil': 1, 'gift': 1}, 'pub': {'phase': 'lobby', 'round': 0},
               'players': {**{n.lower(): {'name': n, 'on': True, 'mic': False, 'cam': False, 't': k + 1} for k, n in enumerate(LEUTE)}, 'botmod': {'name': 'Sprecher', 'bot': True, 'on': True, 'mic': False, 'cam': False, 't': 0}}})
            c = await b.new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=1.5, is_mobile=True, has_touch=True); g = await c.new_page(); await g.goto('http://localhost:8123/?emu'); await g.wait_for_selector('#name'); await g.fill('#name', 'Du')
            await g.evaluate("()=>{__t.L.mic=false;document.head.insertAdjacentHTML('beforeend','<style>#meldung,#weg{display:none!important}.auf2 .bs b{animation-duration:calc((var(--d) + 5s) / 3.1)!important}</style>')}"); await g.fill('#code', code); await g.evaluate("document.querySelector('[data-a=rein]').click()"); await g.wait_for_selector('#raumcode', timeout=9000); ich = await g.evaluate('__t.ich'); await g.evaluate(FINGER)
            f = Film(g, code, ich); f.priv({'role': name if name != 'Hauptmann' else 'Dorfbewohner'}); db(f'rooms/{code}/pub', {'spiel': 5, 'round': 1 if tag else 0, 'phase': 'tag' if tag else 'karte', **({'tAb': jetzt() + 4000} if tag else {}), **({'tAb': jetzt() + 30000} if name == 'Dorfbewohner' else {})}, 'PATCH')
            await asyncio.sleep(5); await f.los(); await SZENEN[name](f); alt[name] = await f.aus(name); schreiben(ziel, alt); await c.close(); db(f'rooms/{code}', None)
        await b.close()
asyncio.run(main())
