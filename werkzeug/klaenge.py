import numpy as np,subprocess,sys
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve,resample_poly,lfilter
import pyworld as pw, stimme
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
def scherbe(k=1): f=u(1800,6500)/k; m=[1,u(1.4,1.9),u(2.1,2.9),u(3.1,4)]; d=u(.02,.11)*k; return moden([min(f*q,17000) for q in m],[d,d*.7,d*.5,d*.35],[1,.7,.5,.4],min(.7,d*7))
def glas1():
    b=Bild(3); b.an(.05,hp(nz(.09),1200)*np.exp(-T(.09)/.018),.9); b.an(.05,lp(nz(.12),500)*np.exp(-T(.12)/.03),1.2); b.an(.06,hp(nz(1),4500)*np.exp(-T(1)/.16),.22)
    for i in range(85): b.an(.06+R.exponential(.11),scherbe(),u(.08,.38),u(-.9,.9))
    for i in range(60): b.an(.45+R.gamma(2,.2),scherbe(),u(.03,.2),u(-1,1))
    return b.hall(1.1,.25,9000)
def glas2():
    b=Bild(2.8); g=moden([1870,4310,7250,10400],[.22,.13,.08,.05],[1,.7,.45,.3],1); b.an(.05,g,.6); b.an(.3,g*.8,.7)
    b.an(.3,hp(nz(.06),2500)*np.exp(-T(.06)/.012),.7)
    for i in range(34): b.an(.31+R.exponential(.1),scherbe(.85),u(.08,.32),u(-.8,.8))
    s=scherbe(1.4); t=.8; w=.16
    while w>.02: b.an(t,s,.3*(w/.16)**.4,.3); t+=w; w*=.84
    return b.hall(.9,.2,9000)
def ton(f,amps,breit=0):
    ph=2*np.pi*np.cumsum(f)/SR; y=0
    for k,a in enumerate(amps,1): y=y+a*np.sin(k*ph)*(f*k<16000)
    return y
def heul(f0,d,v=1):
    n=int(d*SR); f=f0*kv([(0,.52),(.12*d,.82),(.24*d,1),(.3*d,1.13),(.36*d,1.05),(.62*d,1.02),(.8*d,.86),(d,.55)],n); w=np.cumsum(R.standard_normal(n//400+2)); w=np.interp(np.arange(n),np.arange(len(w))*400,(w-w.mean())); f=f*(1+.0025*w/np.std(w)+.006*np.sin(2*np.pi*5.3*T(d)[:n]))
    y=ton(f,[1,.62,.3,.16,.07,.04,.02]); y=y+.5*bp(y,500,1100); y+=bp(nz(d)[:n],500,1700)*.05; return y*h(d,.3,.9)[:n]*(1-.25*np.linspace(0,1,n))*v
def wolf1(): b=Bild(6.2); b.an(.1,heul(455,4)); return b.hall(3,.55,2600,.09)
def wolf2():
    b=Bild(7.5)
    for t,f,d,v,p in ((.1,430,3.4,1,-.1),(1.1,545,3.1,.6,.7),(1.7,375,3.6,.7,-.7),(2.6,610,2.4,.35,.4),(3.1,500,3.1,.55,-.4)): b.an(t,lp(heul(f,d),2500*v+700),v,p)
    return b.hall(3,.6,2300,.09)
def welt(txt,st,tempo,art):
    x=stimme.sprich(txt,st,tempo); x=resample_poly(x,SR,stimme.SR); f,t=pw.harvest(x,SR); sp=pw.cheaptrick(x,f,t,SR); ap=pw.d4c(x,f,t,SR); return x,f,t,sp,ap
def fluestern(txt,st='de',tempo=105,k=1.):
    x,f,t,sp,ap=welt(txt,st,tempo,0); n=sp.shape[1]; fr=np.linspace(0,SR/2,n); q=np.clip(fr/k,0,SR/2); sp=np.array([np.interp(q,fr,r) for r in sp]); sp=sp*(1+(fr/1100)**2)/(1+(fr/6500)**4); sp[:,fr<350]*=.05
    y=pw.synthesize(np.zeros_like(f),np.ascontiguousarray(sp),np.ones_like(ap),SR); y=hp(y,300); e=np.sqrt(lp(y**2,12).clip(0)); return y/(e.max()*2.2+1e-9)*(1/(.35+e/e.max()))
def fluester1():
    b=Bild(6.5); b.an(.2,fluestern('Schlaf ein. Schlaf ein.',tempo=85),1,-.35); b.an(3.1,fluestern('Die Nacht gehört uns.','de+f3',85,1.1),1,.4); return b.hall(1.3,.22,7000)
def fluester2():
    b=Bild(6.5); tx=['Wer ist es?','Hast du das gehört?','Leise, leise.','Traue niemandem.','Sie sind unter uns.','Schau dich nicht um.','Es ist einer von uns.','Still jetzt.','Ich habe etwas gesehen.','Komm näher.']
    for i in range(16): t=u(0,3.6); b.an(t,fluestern(tx[i%10],['de','de+f3','de+m3','de+f5'][i%4],int(u(90,135)),u(.9,1.15)),u(.25,.6),u(-1,1))
    b.x*=h(6.5,.7,1.4)[:,None]; return b.hall(2,.4,6000)
def blase(f,d,st): t=T(d*5); return np.sin(2*np.pi*(f*t+f*st*t*t/2))*np.exp(-t/d)*np.minimum(1,t/.003)
def blubb1():
    D=5.5; b=Bild(D); n=lp(nz(D),260)*h(D,.5,1); b.an(0,n,.9)
    for i in range(150): f=np.exp(u(np.log(230),np.log(950))); b.an(u(0,D-.5),blase(f,u(.018,.045)*(500/f)**.4,u(2,9)),u(.08,.5)*(400/f)**.4,u(-.7,.7))
    b.x*=h(D,.3,.9)[:,None]; return b.hall(.7,.16,4000)
def blubb2():
    D=5.5; b=Bild(D); t=.1
    while t<D-.8:
        f=u(85,210); b.an(t,blase(f,u(.06,.11),u(3,8)),u(.6,1),u(-.4,.4)); b.an(t+.05,bp(nz(.05),500,1500)*np.exp(-T(.05)/.012),.25)
        for j in range(R.integers(0,4)): b.an(t+u(.08,.3),blase(u(300,600),.025,5),.2,u(-.6,.6))
        t+=u(.16,.45)
    b.an(0,hp(nz(D),3800)*h(D,.8,1.2)*(1+.5*np.sin(2*np.pi*.4*T(D))),.035); return b.hall(.8,.18,3500)
def lachen(folge,st,warp,rau):
    # Silben aus einer Sprachstimme, Tonhöhe und Länge selbst gesetzt. folge: (Silbe, Dauer, Hz Anfang, Hz Ende, laut)
    cache={}; F=[];S=[];A=[]; P=.005
    for s,d,a,z,l in folge:
        n=max(4,int(d/P))
        if s=='-': F+=[np.zeros(n)];S+=[np.full((n,Z),1e-12)];A+=[np.ones((n,Z))];continue
        if s not in cache: x,f,t,sp,ap=welt(s,st,120,0); v=np.where(f>0)[0]; m=v[len(v)//3:2*len(v)//3]; cache[s]=(np.median(sp[m],0),np.median(ap[m],0))
        sp,ap=cache[s]; Z=len(sp); fr=np.linspace(0,SR/2,Z); q=np.interp(fr/warp,fr,sp); q=q/np.sqrt((q**2).mean()); hn=max(2,int(.075/P)); e=np.concatenate([np.linspace(.015,.07,hn),np.minimum(1,np.linspace(.25,3,n))*np.linspace(1,.35,n)]); g=np.concatenate([np.zeros(hn),np.linspace(a,z,n)*(1+rau*.05*R.standard_normal(n))]); N=len(g)
        F+=[g];S+=[np.outer((e*l)**2,q)+1e-14]; aa=np.clip(np.tile(ap,(N,1))+rau*.25*(fr/5000).clip(0,1),0,1); aa[:hn]=1; A+=[aa]
    f=np.concatenate(F);S=np.ascontiguousarray(np.vstack(S));A=np.ascontiguousarray(np.vstack(A)); y=pw.synthesize(f,S,A,SR,5.); t=np.arange(len(y))/SR; y=y/np.abs(y).max(); ph=np.repeat(f,int(SR*P))[:len(y)]; ph=np.pad(ph,(0,len(y)-len(ph)))
    y=y*(1+rau*.55*np.sin(np.pi*np.cumsum(ph)/SR)); y=np.tanh(y*(1.5+rau)); return hp(y,180)
def lache1():
    b=Bild(5.2); f=[('i',.42,380,690,1)]+[('i',.085,700-26*i,650-26*i,1-.03*i) for i in range(9)]+[('-',.16,0,0,0)]+[('ä',.10,560-24*i,500-24*i,.95-.05*i) for i in range(8)]+[('ä',.45,370,230,.6)]
    b.an(.1,lachen(f,'de+f4',1.16,.75)); return b.hall(1.8,.3,5000)
def lache2():
    b=Bild(5.8); f=[('m',.3,190,250,.5)]+[('ä',.15,300-9*i,240-9*i,.8+.03*i) for i in range(5)]+[('-',.2,0,0,0)]+[('a',.17,400-26*i,300-20*i,1-.05*i) for i in range(6)]+[('a',.75,300,150,.8)]
    b.an(.1,lachen(f,'de+f2',1.08,1)); return b.hall(2.4,.42,4000)
def hu(d,p,v=1,trem=0):
    n=int(d*SR); f=kv(p,n); t=np.arange(n)/SR; a=1+trem*np.sin(2*np.pi*13*t); y=ton(f*(1+trem*.018*np.sin(2*np.pi*13*t)),[1,.09,.05])*a+bp(R.standard_normal(n),f.mean()*.8,f.mean()*1.25)*.12; return y*h(d,min(.07,d/3),min(.15,d/2))[:n]*v
def eule1():
    b=Bild(6); b.an(.1,hu(.85,[(0,760),(.25,850),(.85,770)])); b.an(2.1,hu(.16,[(0,740),(.16,770)],.5)); b.an(2.45,hu(1.9,[(0,770),(.4,860),(1.2,830),(1.9,740)],1,.38)); return b.hall(2,.32,3000,.07)
def eule2():
    b=Bild(7); 
    for t,v,k,p in ((.1,1,1,-.3),(2.4,.4,1.22,.7),(4.1,1,1,-.3)): b.an(t,hu(.42,[(0,330*k),(.12,365*k),(.42,350*k)],v),1,p); b.an(t+.68,hu(.62,[(0,345*k),(.15,350*k),(.62,305*k)],v*.85),1,p)
    b.an(0,bp(nz(7),200,600)*h(7,1,1.5),.03); return b.hall(2,.3,2600,.07)
def grollen(d,n,f):
    x=lp(nz(d),f,2); e=np.zeros(int(d*SR)); t=T(d)
    for i in range(n): c=R.beta(1.1,2.4)*d*.85; w=u(.12,.5); e+=u(.4,1)*np.where(t>c,np.exp(-(t-c)/w),np.exp(-((t-c)/.05)**2))
    return x/x.std()*e*np.exp(-t/(d*.55))
def donner1(): b=Bild(6.5); c=nz(.5)*np.exp(-T(.5)/.07); b.an(.05,hp(c,700),.5); b.an(.13,hp(nz(.3),1200)*np.exp(-T(.3)/.04),.4,.4); b.an(.05,grollen(6,14,700),.35); b.an(.1,grollen(6.2,14,170),.7); b.x=np.tanh(b.x*.8); return b.hall(3,.35,900)
def donner2():
    D=7.5; b=Bild(D); b.an(.6,grollen(6.5,12,190),.6); r=bp(nz(D),900,9000); b.an(0,r*h(D,.8,1.4),.10,-.5); b.an(0,bp(nz(D),900,9000)*h(D,.8,1.4),.10,.5)
    for i in range(260): b.an(u(.2,D-.6),blase(u(1500,4200),u(.004,.01),8),u(.02,.12),u(-1,1))
    b.x*=h(D,.3,1.3)[:,None]; return b.hall(1.5,.15,3000)
def knarr(d,rate,res,q):
    n=int(d*SR); x=np.zeros(n); t=.02
    while t<d-.03: r=np.interp(t/d,np.linspace(0,1,len(rate)),rate); x[int(t*SR)]=u(.6,1); t+=1/r*u(.93,1.07)
    y=0
    for i,(f,a) in enumerate(res): r=np.exp(-np.pi*f/q/SR); w=2*np.pi*f/SR; y=y+a*lfilter([1-r],[1,-2*r*np.cos(w),r*r],x)
    return y/np.abs(y).max()*h(d,.08,.15)[:n]
def tuer1(): b=Bild(3.6); b.an(.1,knarr(2.3,[28,60,95,130,85,150,110,45],[(620,1),(1180,.9),(1950,.6),(2900,.35)],14)); b.an(2.75,moden([210,340,900],[.05,.03,.012],[1,.6,.4],.4),.45); return b.hall(1.2,.25,4500)
def tuer2(): b=Bild(4.2); b.an(.1,knarr(3.0,[14,22,38,55,40,70,52,34,18],[(240,1),(430,1),(790,.7),(1500,.35)],11)*h(3.0,.05,.7)); return b.hall(2.4,.4,2500)
def tritt(b,t,v,p): b.an(t,moden([88,172,305,520],[.05,.04,.025,.012],[1.2,1,.6,.3],.35),v,p); b.an(t,bp(nz(.03),900,3500)*np.exp(-T(.03)/.005),v*.25,p); b.an(t+.13,moden([130,260,480],[.03,.02,.01],[1,.7,.4],.2),v*.4,p)
def schritt1():
    b=Bild(5.4)
    for i in range(6): tritt(b,.1+i*.74+u(-.03,.03),.55+.08*i,(-1)**i*.15)
    b.an(2.5,knarr(.5,[40,75,50],[(520,1),(980,.8),(1700,.4)],13),.22,.2); return b.hall(1.6,.3,3000)
def schritt2():
    b=Bild(5)
    for i in range(6):
        for j in range(38): b.an(.1+i*.7+R.beta(1.5,2.6)*.34,bp(nz(.02),u(900,2500),u(4000,9500))*np.exp(-T(.02)/u(.002,.006)),u(.1,.6),(-1)**i*.25+u(-.2,.2))
        b.an(.13+i*.7,lp(nz(.09),200)*np.exp(-T(.09)/.025),1.1,(-1)**i*.2)
    return b.hall(.5,.08,5000)
def schlag(b,t,v): 
    for dt,f,k in ((0,58,1),(.17 if v<1.2 else .13,72,.65)): x=T(.3); b.an(t+dt,np.sin(2*np.pi*(f*x+f*.35*.03*(1-np.exp(-x/.03))))*np.exp(-x/.06)*np.minimum(1,x/.006),v*k); b.an(t+dt,bp(nz(.06),90,330)*np.exp(-T(.06)/.015),v*k*.5)
def herz1(): b=Bild(5.6); [schlag(b,.1+i*1.0,1) for i in range(5)]; return b.hall(.6,.12,600)
def herz2():
    b=Bild(6.6); t=.1; g=.95
    while t<5.8: schlag(b,t,.75+t*.06); t+=g; g=max(.38,g*.915)
    return b.hall(.6,.12,600)
def glied(k=1): f=u(1500,3400)*k; return moden([f,f*1.47,f*2.09,f*2.56,f*3.4],[.05,.04,.03,.02,.015],[1,.8,.7,.5,.3],.3)
def kette1():
    b=Bild(3.6)
    for g in (.1,.9,1.55,2.1):
        for i in range(26): b.an(g+R.gamma(1.6,.07),glied(),u(.06,.4),u(-.5,.5))
    return b.hall(1.6,.3,6000)
def kette2():
    b=Bild(5.4)
    for i in range(4):
        t=.1+i*1.2; s=bp(nz(.75),700,3600)*h(.75,.1,.3); b.an(t,s,.18,-.4+i*.25)
        for j in range(34): b.an(t+u(0,.75),glied(.7),u(.04,.28),-.4+i*.25+u(-.2,.2))
    return b.hall(2.4,.4,3500)
def kra(d,f0,v=1):
    n=int(d*SR); f=f0*kv([(0,.85),(.15*d,1.08),(.7*d,1),(d,.78)],n)*(1+.03*lp(R.standard_normal(n),90)/.05*.2); ph=np.cumsum(f)/SR; x=(ph%1<.22).astype(float)-.22; x=x*(1+.8*np.sin(2*np.pi*ph/2))+.55*R.standard_normal(n)*(ph%1<.4); y=bp(x,950,1700)*1+bp(x,2300,3300)*.6+bp(x,450,800)*.35; return np.tanh(y/y.std()*.6)*h(d,.03,.12)[:n]*v
def kraehe1(): b=Bild(3.2); [b.an(t,kra(d,f),v,.1) for t,d,f,v in ((.1,.42,470,.9),(.72,.4,480,1),(1.34,.55,455,1))]; return b.hall(1.8,.3,4000,.05)
def kraehe2():
    b=Bild(4.8)
    for i in range(12): v=u(.2,1); k=R.integers(1,4); t=u(.05,3); f=u(400,560); p=u(-1,1); [b.an(t+j*.5,lp(kra(u(.28,.45),f),2000+5000*v),v,p) for j in range(k)]
    return b.hall(2.2,.4,3500,.05)
def glocke(f,d): return moden([f*k for k in (.5,1,1.2,1.5,2,2.51,3.02,4.1,5.4)],[d*k for k in (1,.75,.6,.5,.4,.28,.2,.12,.08)],[.7,.8,.65,.4,.8,.4,.35,.25,.18],d*2.4)
def uhr1(): b=Bild(9); g=glocke(196,1.9); [b.an(.05+i*1.75,g*np.minimum(1,T(len(g)/SR+.001)[:len(g)]/.002),.5) or b.an(.05+i*1.75,bp(nz(.03),800,4000)*np.exp(-T(.03)/.006),.25) for i in range(4)]; b.x*=h(9,.001,1.6)[:len(b.x),None]; return b.hall(3,.35,3000)
def uhr2():
    b=Bild(6.5)
    for i in range(8): b.an(.1+i*.5,moden([2100 if i%2 else 1650,3900,520],[.012,.008,.02],[1,.6,.8],.12),.55); b.an(.1+i*.5+.012,bp(nz(.012),2500,8000)*np.exp(-T(.012)/.002),.25)
    b.an(4.1,glocke(392,.8),.45); return b.hall(1.4,.25,4000)
def heulwind(d,a,b_,q):
    n=int(d*SR); t=np.arange(n)/SR; f=(a+b_)/2+(b_-a)/2*np.sin(2*np.pi*.21*t+u(0,6))*np.sin(2*np.pi*.13*t+u(0,6)); x=R.standard_normal(n); y=np.zeros(n); y1=y2=0.
    r=np.exp(-np.pi*f/q/SR); c=2*r*np.cos(2*np.pi*f/SR); r2=r*r; o=np.empty(n); xl=x.tolist();cl=c.tolist();rl=r2.tolist()
    for i in range(n): z=xl[i]+cl[i]*y1-rl[i]*y2; y2=y1;y1=z;o[i]=z
    return o*(1-r)
def wind1(): b=Bild(6.5); x=heulwind(6.5,330,760,28); y=heulwind(6.5,500,1050,34); b.an(0,x/x.std(),.35,-.3); b.an(0,y/y.std(),.2,.4); b.an(0,bp(nz(6.5),120,900),.12); b.x*=h(6.5,1.1,1.6)[:,None]; return b.hall(1.5,.25,3000)
def wind2():
    D=7; b=Bild(D); e=.35+.65*np.clip(sum(np.exp(-((T(D)-c)/w)**2) for c,w in ((1.6,.7),(3.6,.9),(5.2,.5))),0,1)
    for p in (-.6,.6): x=heulwind(D,220,560,7); b.an(0,x/x.std()*e,.35,p)
    b.an(0,hp(nz(D),1500)*e**2,.05); b.x*=h(D,.7,1.5)[:,None]; return b.hall(1.2,.15,3000)
def knister(b,D,n,v=1):
    for i in range(n): a=R.pareto(2.2)*.12; f=u(900,6000); b.an(u(0,D-.2),bp(nz(.02),f*.6,f*1.6)*np.exp(-T(.02)/u(.0008,.004)),min(1.6,a+.05)*v*2,u(-.7,.7))
def feuer1(): D=6; b=Bild(D); b.an(0,lp(nz(D),240)*(1+.5*lp(nz(D),6)/.02*.3),.5); b.an(0,bp(nz(D),700,3500),.025); knister(b,D,260); b.x*=h(D,.4,1.2)[:,None]; return b.hall(.5,.08,5000)
def feuer2(): D=5; b=Bild(D); b.an(.1,bp(nz(1.6),180,1500)*np.sin(np.pi*np.clip(T(1.6)/1.6,0,1)**.45)**2,1.3); b.an(.8,lp(nz(D-.8),350)*h(D-.8,.4,1),.6); knister(b,D,150,.8); b.x*=h(D,.02,1)[:,None]; return b.hall(.7,.12,4000)
def poch(b,t,v,k=1): b.an(t,moden([135*k,248*k,410*k,730*k],[.05,.035,.02,.01],[1.2,1,.7,.4],.4),v); b.an(t,bp(nz(.02),600,2800)*np.exp(-T(.02)/.004),v*.45)
def klopf1(): b=Bild(3); [poch(b,.1+i*.52,.8) for i in range(3)]; return b.hall(1.8,.35,2800)
def klopf2(): b=Bild(3.2); [poch(b,t,v,.72) for t,v in ((.1,1),(.32,1),(.54,1.1),(.76,1.1),(1.35,1.3),(1.57,1.4))]; b.an(1.36,glied(),.08); return b.hall(2,.4,2200)
def orch(ns,d,v=1,an=.02,hell=2200):
    n=int(d*SR); t=np.arange(n)/SR; y=0
    for m in ns:
        for c in (-7,0,8): f=440*2**((m-69+c/100)/12)*(1+.004*np.sin(2*np.pi*5.4*t+u(0,6))*np.minimum(1,t/.4)); y=y+2*((np.cumsum(f)/SR+u(0,1))%1)-1
    return lp(y,hell)/len(ns)/3*h(d,an,min(.5,d*.4))[:n]*v
def pauke(b,t,f=62,v=1): x=T(1.3); b.an(t,(np.sin(2*np.pi*f*x+1.2*np.exp(-x/.02))+.5*np.sin(2*np.pi*f*1.5*x)*np.exp(-x/.2))*np.exp(-x/.38),v); b.an(t,lp(nz(.05),1200)*np.exp(-T(.05)/.01),v*.5)
def dun1():
    b=Bild(5)
    for t,ns,d in ((.1,[36,48,51,55],.42),(.6,[36,48,51,55],.42),(1.15,[32,44,50,54,60],2.7)): b.an(t,orch(ns,d,1.6),1); pauke(b,t,52 if t>1 else 65,.8)
    return b.hall(2.4,.4,4000)
def dun2():
    D=4.2; b=Bild(6); n=int(D*SR); t=np.arange(n)/SR; y=0
    for m in (57,58,63,64,69,70): f=440*2**((m-69+9*(t/D)**2)/12); y=y+2*((np.cumsum(f)/SR+u(0,1))%1)-1
    y=bp(y,300,5200)*(1+.7*np.sin(2*np.pi*13*t))*(t/D)**1.7/5; b.an(.05,y,1.2); pauke(b,D+.08,46,1.5); b.an(D+.08,orch([33,34,45],1,1),.8); return b.hall(2.4,.4,4500)
def geist1():
    b=Bild(6.2)
    for t,k,v,p in ((.1,1,1,-.3),(1.5,1.19,.6,.5)): n=int(4.2*SR); x=np.arange(n)/SR; f=k*kv([(0,210),(.9,430),(1.6,400),(2.8,470),(4.2,190)],n)*(1+.022*np.sin(2*np.pi*5.8*x)); y=ton(f,[1,.35,.12,.04])+bp(R.standard_normal(n),350,900)*.25; b.an(t,y*h(4.2,.8,1.3)[:n],v,p)
    return b.hall(3,.8,2200,.05)
def geist2():
    D=7; b=Bild(D); n=int(D*SR); t=np.arange(n)/SR
    for i,m in enumerate((57,58,62,63,67,69)): f=440*2**((m-69)/12)*(1+.012*np.sin(2*np.pi*u(.2,.6)*t+u(0,6))+.005*np.sin(2*np.pi*5*t+i)); x=2*((np.cumsum(f)/SR)%1)-1; y=bp(x,520,760)+.6*bp(x,950,1200)+.1*bp(x,2500,3000); b.an(0,y*(.6+.4*np.sin(2*np.pi*u(.15,.4)*t+u(0,6))),.6,-1+i*.4)
    b.x*=h(D,1.8,2)[:,None]; return b.hall(3,.7,2600)
def echt(pfad,ab,bis,aus=.6):
    # echte Aufnahme (CC0) zuschneiden
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',pfad,'-ac','2','-ar','44100','-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').reshape(-1,2).astype(float); x=x[int(ab*SR):int(bis*SR)].copy(); n=int(aus*SR); x[-n:]*=np.linspace(1,0,n)[:,None]**1.5; x[:88]*=np.linspace(0,1,88)[:,None]; b=Bild(len(x)/SR+1); b.x[:len(x)]=x; return b.hall(.9,.12,6000)
def glas1(): return echt('/tmp/esc/2-173607-A.wav',0,3.3)
def glas2(): return echt('/tmp/esc/2-112213-A.wav',.5,2.7,.4)
def glas3(): return echt('/tmp/esc/2-173559-A.wav',.05,4.9,.4)
def fern(b,grenze,nass): b.x=np.stack([lp(b.x[:,c],grenze) for c in (0,1)],1); return b.hall(3,nass,2600,.06)
def lache3(): return fern(lache1(),2400,.9)
def glasf1(): return fern(glas1(),4200,.8)
def glasf2(): return fern(glas2(),4200,.8)
def glasf3(): return fern(glas3(),4200,.8)
LEISE={'fluester2':.11,'lache3':.125,'tuer2':.16,'glasf1':.18,'glasf2':.18,'glasf3':.18}
ALLE='glas1 glas2 wolf1 wolf2 fluester1 fluester2 blubb1 blubb2 lache1 lache2 eule1 eule2 donner1 donner2 tuer1 tuer2 schritt1 schritt2 herz1 herz2 kette1 kette2 kraehe1 kraehe2 uhr1 uhr2 wind1 wind2 feuer1 feuer2 klopf1 klopf2 dun1 dun2 geist1 geist2'.split()
if __name__=='__main__':
    for n in sys.argv[1:] or ALLE:
        try: x=globals()[n]().x
        except Exception as e: import traceback; print('FEHLER',n,traceback.format_exc()[-400:]); continue
        x=x-x.mean(0); q=(x**2).mean(1); w=np.convolve(q,np.ones(8820)/8820,'same'); x*=.2/np.sqrt(w.max()+1e-12); p=np.abs(x).max()
        if p>.9: x=np.where(np.abs(x)>.6,np.sign(x)*(.6+.3*np.tanh((np.abs(x)-.6)/.3)),x)
        x*=LEISE.get(n,1); x[-2205:]*=np.linspace(1,0,2205)[:,None]; np.save(f'/tmp/k_{n}.npy',x.astype('f4')); subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar','44100','-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k',f'{n}.mp3'],input=x.astype('<f4').tobytes(),check=True); print(n,f'{len(x)/SR:.1f}s Spitze vorher {p:.2f}',flush=True)
