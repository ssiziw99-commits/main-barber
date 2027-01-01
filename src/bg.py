import cv2,numpy as np,re
from playwright.sync_api import sync_playwright
im=cv2.imread('/mnt/user-data/uploads/d198d2ee-image.png').astype(np.float32);H,W=im.shape[:2];print(W,H)
rng=np.random.default_rng(1)
def smooth_fill(im,x0,y0,x1,y1,it=900):
    """плавно закрывает прямоугольник по его краям (уравнение Лапласа на уменьшенной копии)"""
    p=im[y0-2:y1+2,x0-2:x1+2].copy();s=max(1,(x1-x0)//110);h,w=p.shape[:2]
    bl=cv2.GaussianBlur(p,(0,0),2)
    q=cv2.resize(bl,(max(8,w//s),max(8,h//s)),interpolation=cv2.INTER_AREA);m=np.ones(q.shape[:2],bool);m[0]=m[-1]=False;m[:,0]=m[:,-1]=False
    q[m]=q[~m].mean(0)
    for _ in range(it*4):
        a=(np.roll(q,1,0)+np.roll(q,-1,0)+np.roll(q,1,1)+np.roll(q,-1,1))/4;q[m]=a[m]
    f=cv2.resize(q,(w,h),interpolation=cv2.INTER_CUBIC)+rng.normal(0,1.6,(h,w,1))
    k=np.zeros((h,w),np.float32);k[5:-5,5:-5]=1;k=cv2.GaussianBlur(k,(0,0),2.2)[...,None]
    im[y0-2:y1+2,x0-2:x1+2]=p*(1-k)+f*k
def inp(im,x0,y0,x1,y1,r=5):
    u=np.clip(im,0,255).astype(np.uint8);m=np.zeros((H,W),np.uint8);m[y0:y1,x0:x1]=255;im[:]=np.where(m[...,None]>0,cv2.inpaint(u,m,r,cv2.INPAINT_TELEA).astype(np.float32)+rng.normal(0,1.2,(H,W,1)),im)
# верхнее меню и нижние подписи
for b in((82,30,362,84),(596,42,1056,90),(1436,26,1606,92),(46,876,282,910),(1358,876,1616,910)):smooth_fill(im,*b,it=300)
# корона на полотенце
inp(im,226,694,280,744)
# старая вывеска
smooth_fill(im,222,226,612,440)
# место под карточкой: стена и пол отдельно
smooth_fill(im,612,176,1060,796,it=1500);smooth_fill(im,852,144,892,176,it=200)
# за карточкой: стена до угла, ниша со стеной в глубине и продолжение подсветки
def line(im,pts,th,col,glow,amt):
    m=np.zeros((H*2,W*2),np.float32);cv2.polylines(m,[np.int32(np.array(pts)*2)],False,1,int(th*2),cv2.LINE_AA);m=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA)
    g=sum(cv2.GaussianBlur(m,(0,0),r)*k for r,k in glow);im+=(m[...,None]*.9+g[...,None]*amt)*np.array(col,np.float32)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
strip=112+(xx-166)*.2217
wall=((xx>612)&(xx<682)&(yy>strip)&(yy<800)).astype(np.float32);wall=cv2.GaussianBlur(wall,(0,0),.8)
gl=np.exp(-np.clip(yy-strip,0,None)/70)
im+= (wall*(7+34*gl))[...,None]*np.array([.62,.80,1.0],np.float32)
back=((xx>=682)&(xx<985)&(yy>190)&(yy<797)).astype(np.float32);back=cv2.GaussianBlur(back,(0,0),1)
im+= (back*(4+13*np.exp(-((xx-833)/150)**2)*np.exp(-((yy-800)/260)**2)))[...,None]*np.array([.55,.78,1.0],np.float32)
W1=(128,172,238);soft=((3,1.0),(12,1.6),(38,2.2))
line(im,[(614,211.3),(682,226.4)],3.2,W1,soft,.5)
line(im,[(612,607),(682,610)],3.4,(72,112,172),((3,.8),(10,1.2)),.4)
line(im,[(1058,282.500),(985,304)],4,W1,((3,.9),(12,1.4)),.42);line(im,[(1058,333),(985,318)],3.600,W1,((3,.9),(12,1.4)),.42)
line(im,[(684,796),(984,796)],2.4,(66,104,165),((4,1.0),(14,1.4)),.4)
# новая вывеска
import sys;CL=len(sys.argv)>1;out='-clean' if CL else ''
src=open('/home/claude/app/app.html').read()
mark=re.search(r'<svg viewBox="0 0 100 100" role.*?</svg>',src,re.S)[0];mark=re.sub(r'<path class="bit".*?(?=<g class="cut">)','',mark,flags=re.S)
arc='<svg width=0 height=0 style="position:absolute"><defs><path id="arc" transform="scale(1.5625)" d="M37.21 2.46A30 30 0 0 1 61.54 26.79L49.97 28.83A18.25 18.25 0 0 0 35.17 14.03Z"/></defs></svg>'
F='/home/claude/v/node_modules/@fontsource/manrope/files/'
css=''.join("@font-face{font-family:M;font-weight:%d;src:url(file://%smanrope-%s-%d-normal.woff2);unicode-range:%s}"%(w,F,s,w,r) for w in(500,600,800) for s,r in(('latin','U+0000-00FF,U+2000-206F'),('cyrillic','U+0400-045F')))
css+='''body{margin:0;width:1500px;height:690px;color:#fff;font-family:M;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center}
svg[viewBox]{width:320px;height:320px;overflow:visible}.a,.l,.b{fill:#fff}.ha,.hl{stroke:#fff}circle{fill:#000!important}.h1{transform-origin:50px 51px;transform:rotate(-19deg)}.h2{transform-origin:50px 51px;transform:rotate(19deg)}
.n{font-size:172px;line-height:1.1;letter-spacing:12px;margin-top:22px;white-space:nowrap}.n b{font-weight:800}.t{font-size:55px;font-weight:600;letter-spacing:13px;margin-top:14px;white-space:nowrap}'''
open('/home/claude/v12/sign.html','w').write(f'<meta charset=utf-8><style>{css}</style>{arc}{mark}<div class=n><b>main</b> barber</div><div class=t>ОНЛАЙН-ЗАПИСЬ К БАРБЕРУ</div>')
with sync_playwright() as p:
    g=p.chromium.launch().new_page(viewport={'width':1500,'height':690});g.goto('file:///home/claude/v12/sign.html');g.wait_for_timeout(400);g.screenshot(path='sign.png',omit_background=True)
s=cv2.imread('sign.png',cv2.IMREAD_UNCHANGED);a=s[...,3].astype(np.float32)/255*(s[...,0]>60)*(0 if CL else 1)
SC=3;dst=np.float32([[200,206],[618,243],[618,452],[200,402]])*SC
A=cv2.warpPerspective(a,cv2.getPerspectiveTransform(np.float32([[0,0],[1500,0],[1500,690],[0,690]]),dst),(W*SC,H*SC),flags=cv2.INTER_AREA);A=cv2.resize(A,(W,H),interpolation=cv2.INTER_AREA)[...,None]
B=lambda r:cv2.GaussianBlur(A,(0,0),r)[...,None]
warm=np.array([150,200,245],np.float32);im+=B(4)*warm*.30+B(13)*warm*.36+B(42)*warm*.55
face=np.array([196,222,240],np.float32);im=im*(1-A)+face*A
im=np.clip(im,0,255).astype(np.uint8);0
up=cv2.resize(im,None,fx=1.4,fy=1.4,interpolation=cv2.INTER_LANCZOS4);up=cv2.addWeighted(up,1.25,cv2.GaussianBlur(up,(0,0),1.6),-.25,0)
up=np.clip(255*(up/255.)**.93,0,255).astype(np.uint8);cv2.imwrite(f'room{out}.jpg',up,[cv2.IMWRITE_JPEG_QUALITY,90]);c=up[int(92*1.4):,int(140*1.4):int(650*1.4)];print(c.shape)
