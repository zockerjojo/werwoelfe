# Aufnahmen säubern: Entrauschen lief vorher (DeepFilterNet). Hier: Pausen stumm, Anfang/Ende weg, gleiche Lautstärke.
import numpy as np,sys,os,subprocess,glob
from scipy.io import wavfile
from scipy.ndimage import binary_dilation
os.makedirs('mp3',exist_ok=True)
for p in sorted(glob.glob('rein/*.wav')):
    k=os.path.basename(p)[:-4]; r,x=wavfile.read(p); x=x.astype(float)/32768; h=r//100; n=len(x)//h
    db=20*np.log10(np.sqrt((x[:n*h].reshape(n,h)**2).mean(1))+1e-6); top=np.percentile(db,95)
    an=db>top-24                       # klar gesprochen
    lab=np.zeros(n,bool); i=0
    while i<n:                          # kurze Störer (unter 90 ms) zählen nicht
        if an[i]:
            j=i
            while j<n and (an[j] or an[j:j+6].any()): j+=1
            if an[i:j].sum()>=9: lab[i:j]=True
            i=j
        else: i+=1
    g=np.zeros(n)
    for i in range(n):
        a=lab[max(0,i-22):i+9]; g[i]=1 if a.any() else 0   # 80 ms vor, 220 ms nach der Sprache bleiben
    idx=np.where(g>0)[0]; s,e=idx[0],idx[-1]+1
    gg=np.repeat(g,h).astype(float); w=np.hanning(int(r*.05)); gg=np.convolve(gg,w/w.sum(),'same'); y=(x[:n*h]*gg)[s*h:e*h]
    f=min(len(y)//4,int(r*.03)); y[:f]*=np.linspace(0,1,f); y[-f*3:]*=np.linspace(1,0,f*3)
    t=f'/tmp/s{k}.wav'; wavfile.write(t,r,(np.clip(y,-1,1)*32767).astype(np.int16))
    subprocess.run(['ffmpeg','-v','error','-y','-i',t,'-af','acompressor=threshold=-26dB:ratio=2.5:attack=8:release=160:makeup=2,loudnorm=I=-17:TP=-1.5:LRA=9','-ar','44100','-ac','1','-b:a','96k',f'mp3/{k}.mp3'],check=True)
    print(k,'%.1fs -> %.1fs'%(len(x)/r,len(y)/r))
