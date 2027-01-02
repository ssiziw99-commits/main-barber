import cv2,numpy as np
import sys;out='-clean' if len(sys.argv)>1 else ''
im=cv2.imread(f'bg{out}.png').astype(np.float32);H=941
# середину (пустую тёмную стену, где стояла карточка) укорачиваю, края плавно склеиваю
L=im[:,:780];R=im[:,985:];ov=130
k=np.linspace(0,1,ov,dtype=np.float32);k=(k*k*(3-2*k))[None,:,None]
p=np.concatenate([L[:,:-ov],L[:,-ov:]*(1-k)+R[:,:ov]*k,R[:,ov:]],1)
up=cv2.resize(p,None,fx=1.6,fy=1.6,interpolation=cv2.INTER_LANCZOS4)
up=255*(np.clip(up,0,255)/255)**.84
up=cv2.addWeighted(up,1.45,cv2.GaussianBlur(up,(0,0),1.8),-.45,0)
up=np.clip(up,0,255).astype(np.uint8);cv2.imwrite(f'hall-phone{out}.jpg',up,[cv2.IMWRITE_JPEG_QUALITY,88,cv2.IMWRITE_JPEG_PROGRESSIVE,1]);print(up.shape,p.shape)
cv2.imwrite('/tmp/pano.png',cv2.resize(up,None,fx=.6,fy=.6))
