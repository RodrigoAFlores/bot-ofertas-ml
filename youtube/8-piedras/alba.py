import numpy as np,cv2
W,H=2560,1440;y,x=np.mgrid[0:H,0:W].astype(np.float32);r=np.random.default_rng(5);v=y/H
pts=[0,.35,.6,.72,1];c=np.array([(22,30,66),(92,62,104),(226,120,74),(255,204,120),(255,214,140)],np.float32)
a=np.stack([np.interp(v,pts,c[:,i]) for i in range(3)],-1)
n=sum(cv2.resize(r.normal(size=(int(5*2**k),int(3*2**k))).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)/2**k for k in range(6))
nub=np.clip((n-.2)*.8,0,1)*np.exp(-((v-.38)/.2)**2);a=a*(1-.45*nub[...,None])+np.array([255,150,96])*.45*nub[...,None]
sx,sy=W*.5,H*.70;d=np.hypot(x-sx,y-sy);an=np.arctan2(y-sy,x-sx);ra=np.interp(an,np.linspace(-np.pi,np.pi,160),cv2.GaussianBlur(r.random((1,160)).astype(np.float32),(0,0),1.4)[0])
a+=(np.exp(-d/300)*230+np.exp(-d/900)*70*(ra*2.6-.5).clip(0,2))[...,None]*np.array([1,.82,.5]);a[d<62]=(255,250,226)
for k,(b,am,col) in enumerate([(.73,.035,(150,92,84)),(.79,.05,(92,56,62)),(.87,.06,(44,28,38)),(.95,.05,(16,11,18))]):
    h=(b-am*np.interp(np.arange(W),np.linspace(0,W,14),cv2.GaussianBlur(r.random((1,14)).astype(np.float32),(0,0),.8)[0]))*H
    h=cv2.GaussianBlur(h.astype(np.float32)[None],(0,0),40)[0];m=np.clip(y-h[None],0,2)/2;ni=np.clip((y-h[None])/(H*.12),0,1)
    co=np.array(col,np.float32)*(1-.25*ni[...,None])+np.exp(-np.abs(x-sx)/500)[...,None]*np.array([60,34,14])*(1-k*.25)*(1-ni[...,None]);a=a*(1-m[...,None])+co*m[...,None]
a+=r.normal(0,2.2,(H,W,1));cv2.imwrite('fotos/alba.jpg',cv2.cvtColor(a.clip(0,255).astype(np.uint8),cv2.COLOR_RGB2BGR))
