import ctypes as C,numpy as np,espeakng_loader as e
L=C.CDLL(e.get_library_path()); puf=[]
CB=C.CFUNCTYPE(C.c_int,C.POINTER(C.c_short),C.c_int,C.c_void_p)
@CB
def cb(w,n,ev):
    if w and n>0: puf.append(np.ctypeslib.as_array(w,(n,)).copy())
    return 0
SR=L.espeak_Initialize(1,0,e.get_data_path().encode(),0); L.espeak_SetSynthCallback(cb)
def sprich(t,stimme='de',tempo=130,hoehe=50):
    puf.clear(); r=L.espeak_SetVoiceByName(stimme.encode()); L.espeak_SetParameter(1,tempo,0); L.espeak_SetParameter(3,hoehe,0)
    b=t.encode()+b'\0'; L.espeak_Synth(b,len(b),0,0,0,1,None,None); L.espeak_Synchronize(); return np.concatenate(puf).astype(float)/32768 if puf else np.zeros(10)
