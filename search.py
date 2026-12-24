"""Run from the project root with Python 3.11+, NumPy 2 and Node.js 20+."""
import os
os.environ['OPENBLAS_NUM_THREADS']='1'
import json, subprocess
from pathlib import Path
import numpy as np

def sample(geometry,seed,mode=1):
    data=json.loads(subprocess.check_output(['node','sample.js',*map(str,(*geometry,seed,mode))]))
    a=np.asarray(data['samples'])
    return np.array(data['spots']), a[8:,1:], a[7:-1,0]*a[6:-2,0]

def moments(train,test):
    _,x,y=train
    _,z,t=test
    scale=x.std(0)
    scale[scale==0]=1
    v=(z-x.mean(0))/scale
    u=(x-x.mean(0))/scale
    return (u.T@u/len(u)+1.e-6*np.eye(u.shape[1]), u.T@(y-y.mean())/len(u),
            v.T@v,v.T@(t-y.mean()),((t-y.mean())**2).sum(),((t-t.mean())**2).sum())

def score(m,sets):
    A,b,C,d,e,f=m
    i=np.atleast_2d(sets)
    ij=(i[:,:,None],i[:,None,:])
    w=np.linalg.solve(A[ij],b[i][...,None])[...,0]
    return 1-(e-2*(w*d[i]).sum(1)+np.einsum('bi,bij,bj->b',w,C[ij],w))/f

def noisy(record,seed):
    spots,x,y=record
    return spots,x+np.random.default_rng(seed).uniform(-1e-4,1e-4,x.shape),y

def optimize(g,noise=False):
    train=sample(g,303)
    spots=train[0]
    xy=np.array([spots%64,spots//64]).T
    far=((xy[:,None]-xy[None,:])**2).sum(2)>=9
    test=sample(g,404)
    m=moments(noisy(train,1303),noisy(test,1404)) if noise else moments(train,test)
    def best(s):
        candidates=np.flatnonzero(far[s].all(0)) if s else np.arange(len(spots))
        batch=np.column_stack([np.tile(s,(len(candidates),1)),candidates]).astype(int)
        values=score(m,batch+32)
        return int(candidates[values.argmax()])
    top=None
    for start in [[],*[ [int(i)] for i in np.random.default_rng(102).choice(len(spots),9,replace=False)]]:
        s=start.copy()
        while len(s)<8:s.append(best(s))
        for _ in range(6):
            old=s.copy()
            for j in range(8):s[j]=best(s[:j]+s[j+1:])
            if s==old:break
        value=score(m,np.array(s)+32)[0]
        if top is None or value>top[0]:top=(float(value),spots[s].tolist())
    return top

def screen():
    designs=[]
    for g in [(9,3),(9,0),(9,4),(4,3),(4,4),(0,3)]:
        val,pads=optimize(g)
        designs.append(dict(g=g,val=val,pads=pads))
        print(designs[-1],flush=True)
    g=max(designs,key=lambda a:a['val'])['g']
    val,pads=optimize(g,True)
    designs.append(dict(g=g,val=val,pads=pads,noise=True))
    Path('designs.json').write_text(json.dumps(designs,indent=2)+'\n')

if __name__=='__main__':screen()
