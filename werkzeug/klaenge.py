# Eigene Geräusche für den Sprecher: python3 werkzeug/klaenge.py [Name …] schreibt sie nach klang/. Braucht numpy, scipy und ffmpeg.
# wolf, schuss, fluester, lache und uebergang fehlen hier, die hat der Betreiber beigesteuert. Bei glas1 bis glas3 liegen echte Aufnahmen zugrunde (Quellen im README).
import os,subprocess,sys
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve,lfilter
SR=44100; R=np.random.default_rng(7); u=lambda a,b:R.uniform(a,b); T=lambda d:np.arange(int(d*SR))/SR
nz=lambda d:R.standard_normal(int(d*SR))
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,min(b,21000)],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def kv(p,n): x=np.linspace(0,p[-1][0],n); return np.interp(x,[a for a,_ in p],[b for _,b in p])
def h(d,an,ab): t=T(d); return np.minimum(1,t/an)*np.minimum(1,np.maximum(0,(d-t)/ab))
class Bild:
    def __init__(s,d): s.x=np.zeros((int(d*SR),2))
    def an(s,t,y,v=1,p=0):
        i=int(t*SR); y=y[:max(0,len(s.x)-i)]*v; a=(p+1)*np.pi/4; s.x[i:i+len(y),0]+=y*np.cos(a)*1.414; s.x[i:i+len(y),1]+=y*np.sin(a)*1.414
    def hall(s,sek=1.5,nass=.25,dumpf=4000,vor=.015):
        ir=np.stack([lp(nz(sek)*np.exp(-T(sek)*6.9/sek),dumpf) for _ in 'ab'],1); ir/=np.sqrt((ir**2).sum(0)); w=np.stack([fftconvolve(s.x[:,c],ir[:,c])[:len(s.x)] for c in (0,1)],1); v=int(vor*SR); w=np.vstack([np.zeros((v,2)),w[:-v]]); s.x=s.x+nass*w; return s
def moden(fs,ds,vs,d):
    t=T(d); return sum(v*np.sin(2*np.pi*f*t+u(0,6))*np.exp(-t/x) for f,x,v in zip(fs,ds,vs))
def ton(f,amps,breit=0):
    ph=2*np.pi*np.cumsum(f)/SR; y=0
    for k,a in enumerate(amps,1): y=y+a*np.sin(k*ph)*(f*k<16000)
    return y
def blase(f,d,st): t=T(d*5); return np.sin(2*np.pi*(f*t+f*st*t*t/2))*np.exp(-t/d)*np.minimum(1,t/.003)
def blubb():
    D=5.5; b=Bild(D); t=.1
    while t<D-.8:
        f=u(85,210); b.an(t,blase(f,u(.06,.11),u(3,8)),u(.6,1),u(-.4,.4)); b.an(t+.05,bp(nz(.05),500,1500)*np.exp(-T(.05)/.012),.25)
        for j in range(R.integers(0,4)): b.an(t+u(.08,.3),blase(u(300,600),.025,5),.2,u(-.6,.6))
        t+=u(.16,.45)
    b.an(0,hp(nz(D),3800)*h(D,.8,1.2)*(1+.5*np.sin(2*np.pi*.4*T(D))),.035); return b.hall(.8,.18,3500)
def hu(d,p,v=1,trem=0):
    n=int(d*SR); f=kv(p,n); t=np.arange(n)/SR; a=1+trem*np.sin(2*np.pi*13*t); y=ton(f*(1+trem*.018*np.sin(2*np.pi*13*t)),[1,.09,.05])*a+bp(R.standard_normal(n),f.mean()*.8,f.mean()*1.25)*.12; return y*h(d,min(.07,d/3),min(.15,d/2))[:n]*v
def eule():
    b=Bild(6); b.an(.1,hu(.85,[(0,760),(.25,850),(.85,770)])); b.an(2.1,hu(.16,[(0,740),(.16,770)],.5)); b.an(2.45,hu(1.9,[(0,770),(.4,860),(1.2,830),(1.9,740)],1,.38)); return b.hall(2,.32,3000,.07)
def grollen(d,n,f):
    x=lp(nz(d),f,2); e=np.zeros(int(d*SR)); t=T(d)
    for i in range(n): c=R.beta(1.1,2.4)*d*.85; w=u(.12,.5); e+=u(.4,1)*np.where(t>c,np.exp(-(t-c)/w),np.exp(-((t-c)/.05)**2))
    return x/x.std()*e*np.exp(-t/(d*.55))
# Nur Grollen, ohne das helle Knacken davor: Das klang wie eine Störung. In klang/donner.mp3 liegt die erste Fassung, bei der es weggeschnitten ist.
def donner(): b=Bild(6.5); b.an(.05,grollen(6,14,700),.35); b.an(.1,grollen(6.2,14,170),.7); b.x=np.tanh(b.x*.8); return b.hall(3,.35,900)
def knarr(d,rate,res,q):
    n=int(d*SR); x=np.zeros(n); t=.02
    while t<d-.03: r=np.interp(t/d,np.linspace(0,1,len(rate)),rate); x[int(t*SR)]=u(.6,1); t+=1/r*u(.93,1.07)
    y=0
    for i,(f,a) in enumerate(res): r=np.exp(-np.pi*f/q/SR); w=2*np.pi*f/SR; y=y+a*lfilter([1-r],[1,-2*r*np.cos(w),r*r],x)
    return y/np.abs(y).max()*h(d,.08,.15)[:n]
def tuer(): b=Bild(4.2); b.an(.1,knarr(3.0,[14,22,38,55,40,70,52,34,18],[(240,1),(430,1),(790,.7),(1500,.35)],11)*h(3.0,.05,.7)); return b.hall(2.4,.4,2500)
def schlag(b,t,v): 
    for dt,f,k in ((0,58,1),(.17 if v<1.2 else .13,72,.65)): x=T(.3); b.an(t+dt,np.sin(2*np.pi*(f*x+f*.35*.03*(1-np.exp(-x/.03))))*np.exp(-x/.06)*np.minimum(1,x/.006),v*k); b.an(t+dt,bp(nz(.06),90,330)*np.exp(-T(.06)/.015),v*k*.5)
def herz():
    b=Bild(6.6); t=.1; g=.95
    while t<5.8: schlag(b,t,.75+t*.06); t+=g; g=max(.38,g*.915)
    return b.hall(.6,.12,600)
def kra(d,f0,v=1):
    n=int(d*SR); f=f0*kv([(0,.85),(.15*d,1.08),(.7*d,1),(d,.78)],n)*(1+.03*lp(R.standard_normal(n),90)/.05*.2); ph=np.cumsum(f)/SR; x=(ph%1<.22).astype(float)-.22; x=x*(1+.8*np.sin(2*np.pi*ph/2))+.55*R.standard_normal(n)*(ph%1<.4); y=bp(x,950,1700)*1+bp(x,2300,3300)*.6+bp(x,450,800)*.35; return np.tanh(y/y.std()*.6)*h(d,.03,.12)[:n]*v
def kraehe(): b=Bild(3.2); [b.an(t,kra(d,f),v,.1) for t,d,f,v in ((.1,.42,470,.9),(.72,.4,480,1),(1.34,.55,455,1))]; return b.hall(1.8,.3,4000,.05)
def glocke(f,d): return moden([f*k for k in (.5,1,1.2,1.5,2,2.51,3.02,4.1,5.4)],[d*k for k in (1,.75,.6,.5,.4,.28,.2,.12,.08)],[.7,.8,.65,.4,.8,.4,.35,.25,.18],d*2.4)
def uhr(): b=Bild(9); g=glocke(196,1.9); [b.an(.05+i*1.75,g*np.minimum(1,T(len(g)/SR+.001)[:len(g)]/.002),.5) or b.an(.05+i*1.75,bp(nz(.03),800,4000)*np.exp(-T(.03)/.006),.25) for i in range(4)]; b.x*=h(9,.001,1.6)[:len(b.x),None]; return b.hall(3,.35,3000)
def heulwind(d,a,b_,q):
    n=int(d*SR); t=np.arange(n)/SR; f=(a+b_)/2+(b_-a)/2*np.sin(2*np.pi*.21*t+u(0,6))*np.sin(2*np.pi*.13*t+u(0,6)); x=R.standard_normal(n); y=np.zeros(n); y1=y2=0.
    r=np.exp(-np.pi*f/q/SR); c=2*r*np.cos(2*np.pi*f/SR); r2=r*r; o=np.empty(n); xl=x.tolist();cl=c.tolist();rl=r2.tolist()
    for i in range(n): z=xl[i]+cl[i]*y1-rl[i]*y2; y2=y1;y1=z;o[i]=z
    return o*(1-r)
def wind():
    D=7; b=Bild(D); e=.35+.65*np.clip(sum(np.exp(-((T(D)-c)/w)**2) for c,w in ((1.6,.7),(3.6,.9),(5.2,.5))),0,1)
    for p in (-.6,.6): x=heulwind(D,220,560,7); b.an(0,x/x.std()*e,.35,p)
    b.an(0,hp(nz(D),1500)*e**2,.05); b.x*=h(D,.7,1.5)[:,None]; return b.hall(1.2,.15,3000)
def poch(b,t,v,k=1): b.an(t,moden([135*k,248*k,410*k,730*k],[.05,.035,.02,.01],[1.2,1,.7,.4],.4),v); b.an(t,bp(nz(.02),600,2800)*np.exp(-T(.02)/.004),v*.45)
def klopf(): b=Bild(3); [poch(b,.1+i*.52,.8) for i in range(3)]; return b.hall(1.8,.35,2800)
def orch(ns,d,v=1,an=.02,hell=2200):
    n=int(d*SR); t=np.arange(n)/SR; y=0
    for m in ns:
        for c in (-7,0,8): f=440*2**((m-69+c/100)/12)*(1+.004*np.sin(2*np.pi*5.4*t+u(0,6))*np.minimum(1,t/.4)); y=y+2*((np.cumsum(f)/SR+u(0,1))%1)-1
    return lp(y,hell)/len(ns)/3*h(d,an,min(.5,d*.4))[:n]*v
def pauke(b,t,f=62,v=1): x=T(1.3); b.an(t,(np.sin(2*np.pi*f*x+1.2*np.exp(-x/.02))+.5*np.sin(2*np.pi*f*1.5*x)*np.exp(-x/.2))*np.exp(-x/.38),v); b.an(t,lp(nz(.05),1200)*np.exp(-T(.05)/.01),v*.5)
def dun():
    D=4.2; b=Bild(6); n=int(D*SR); t=np.arange(n)/SR; y=0
    for m in (57,58,63,64,69,70): f=440*2**((m-69+9*(t/D)**2)/12); y=y+2*((np.cumsum(f)/SR+u(0,1))%1)-1
    y=bp(y,300,5200)*(1+.7*np.sin(2*np.pi*13*t))*(t/D)**1.7/5; b.an(.05,y,1.2); pauke(b,D+.08,46,1.5); b.an(D+.08,orch([33,34,45],1,1),.8); return b.hall(2.4,.4,4500)
def echt(pfad,ab,bis,aus=.6):
    # echte Aufnahme (CC0) zuschneiden, dann weiter weg klingen lassen (fern)
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',pfad,'-ac','2','-ar','44100','-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').reshape(-1,2).astype(float); x=x[int(ab*SR):int(bis*SR)].copy(); n=int(aus*SR); x[-n:]*=np.linspace(1,0,n)[:,None]**1.5; x[:88]*=np.linspace(0,1,88)[:,None]; b=Bild(len(x)/SR+1); b.x[:len(x)]=x; return b.hall(.9,.12,6000)
def fern(b,grenze,nass): b.x=np.stack([lp(b.x[:,c],grenze) for c in (0,1)],1); return b.hall(3,nass,2600,.06)
ESC=os.environ.get('ESC','esc')  # Ordner mit den Aufnahmen aus dem Datensatz ESC-50
def glas1(): return fern(echt(f'{ESC}/2-173607-A.wav',0,3.3),4200,.8)
def glas2(): return fern(echt(f'{ESC}/2-112213-A.wav',.5,2.7,.4),4200,.8)
def glas3(): return fern(echt(f'{ESC}/2-173559-A.wav',.05,4.9,.4),4200,.8)
LEISE={'tuer':.16,'glas1':.18,'glas2':.18,'glas3':.18}
ALLE='blubb donner dun eule glas1 glas2 glas3 herz klopf kraehe tuer uhr wind'.split()
ZIEL=os.environ.get('ZIEL') or os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'klang')
if __name__=='__main__':
    for n in sys.argv[1:] or ALLE:
        x=globals()[n]().x
        x=x-x.mean(0); q=(x**2).mean(1); w=np.convolve(q,np.ones(8820)/8820,'same'); x*=.2/np.sqrt(w.max()+1e-12); p=np.abs(x).max()
        if p>.9: x=np.where(np.abs(x)>.6,np.sign(x)*(.6+.3*np.tanh((np.abs(x)-.6)/.3)),x)
        x*=LEISE.get(n,1); x[-2205:]*=np.linspace(1,0,2205)[:,None]; subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar','44100','-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k',os.path.join(ZIEL,f'{n}.mp3')],input=x.astype('<f4').tobytes(),check=True); print(n,f'{len(x)/SR:.1f}s Spitze vorher {p:.2f}',flush=True)
