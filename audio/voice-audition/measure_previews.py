import json,sys,glob,os,numpy as np,librosa,scipy.signal as ss
from concurrent.futures import ProcessPoolExecutor
V={v['id']:v for v in json.load(open('voices.json'))}
def one(p):
    vid=os.path.basename(p).split('.')[0]
    try:
        y,sr=librosa.load(p,sr=16000,mono=True)
    except Exception as e: return vid,{'err':str(e)}
    dur=len(y)/sr
    f0,vf,_=librosa.pyin(y,fmin=60,fmax=400,sr=sr,frame_length=1024)
    f=f0[vf&~np.isnan(f0)]
    if len(f)<20: return vid,{'dur':dur,'err':'little voiced'}
    med=float(np.median(f)); st=12*np.log2(f/med)
    rng=float(np.percentile(st,90)-np.percentile(st,10))
    # syllable-nuclei proxy: peaks in smoothed RMS of voiced frames
    hop=160; rms=librosa.feature.rms(y=y,frame_length=400,hop_length=hop)[0]
    db=20*np.log10(rms+1e-9); sm=ss.savgol_filter(db,9,2)
    thr=np.percentile(sm,35)
    pk,_=ss.find_peaks(sm,height=thr,prominence=2,distance=int(0.1*sr/hop))
    speech=(sm>thr).sum()*hop/sr
    pauses=[]; on=sm>np.percentile(sm,25); 
    # pause = run of quiet frames >=0.25s
    run=0
    for x in on:
        if not x: run+=1
        else:
            if run*hop/sr>=0.25: pauses.append(run*hop/sr)
            run=0
    return vid,{'dur':round(dur,1),'f0':round(med),'range_st':round(rng,1),
      'syl_per_s':round(len(pk)/max(speech,0.1),2),'pauses':len(pauses)}
if __name__=='__main__':
    res={}
    with ProcessPoolExecutor(8) as ex:
        for vid,r in ex.map(one,sorted(glob.glob('previews/*'))):
            r.update(name=V[vid]['name'],gender=V[vid]['gender'],id=vid,url=V[vid]['url']); res[vid]=r
    json.dump(res,open('analysis.json','w'),indent=1)
