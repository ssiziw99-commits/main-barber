from playwright.sync_api import sync_playwright
from PIL import Image
CL='''(()=>{const R=Date,t=R.parse('2027-01-01T09:50:00Z');window.Date=class extends R{constructor(...a){a.length?super(...a):super(t)}static now(){return t}}})()'''
def run(b,page,w,h,out):
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1.3);c.add_init_script(CL);g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto('file:///home/claude/v12/'+page,wait_until='commit');g.wait_for_selector('#splash');g.wait_for_timeout(300);g.click('#splash');g.wait_for_timeout(2200);ims=[];CODE=0
    def s(n,full=False):
        g.wait_for_timeout(650);f=f'/tmp/w{len(ims)}.png';g.screenshot(path=f,full_page=full);ims.append(Image.open(f).convert('RGB'));print(page,n,g.evaluate('[document.documentElement.scrollWidth,document.documentElement.scrollHeight]'))
    G=lambda v:g.click(f'#{v} .go')
    s('role');g.click('#role [data-go=login]');s('login');g.click('#google');s('loginerr')
    g.click('#sampleB');s('home');s('homefull',True)
    g.click('.bell');s('news');g.click('#dX');print('badge',g.locator('.bell b').count())
    g.click('.gold');s('add');g.click('#aT [data-v] >> nth=1');g.wait_for_timeout(600);g.fill('#aName','Тест');G('add');g.wait_for_timeout(300);print('toast',g.inner_text('#toast'))
    g.click('#tb [data-tab=sched]');s('sched',True);g.click('.days button:nth-child(2)');g.click('.sch .ln');g.fill('#kF','16:00');g.fill('#kT','17:00');G('block');g.wait_for_timeout(300);s('sched2');g.click('.free >> nth=0');s('free')
    g.click('#dX');g.click('.dots >> nth=0');s('act2');g.click('#dX');g.click('.days button:nth-child(1)');g.click('.dots >> nth=0');s('act');g.click('[data-st=noshow]')
    g.click('#tb [data-tab=home]');g.click('[data-tab=hist]');g.click('[data-chk] >> nth=0');s('last');n=g.inner_text('#dT');g.click('[data-again]');print('again',n,g.input_value('#aName'),g.input_value('#aTel'));s('again');g.click('#dX')
    g.click('#tb [data-tab=settings]');s('settings');g.click('[data-sheet=svc]');s('svc');g.click('#dX');g.click('[data-sheet=ready]');s('qr');g.click('#dX');g.click('[data-sheet=look]');s('look');g.click('[data-look="ac:blue"]');s('blue');g.click('[data-look="bg:cream"]');g.click('#dX');g.click('#tb [data-tab=home]');s('cream');g.click('#tb [data-tab=settings]');g.click('[data-sheet=look]');g.click('[data-look="mode:dark"]');g.click('[data-look="bg:navy"]');s('navy');g.click('#dX');g.click('#tb [data-tab=home]');s('navyhome');g.click('#tb [data-tab=settings]');g.click('[data-sheet=look]');g.click('[data-look="bg:black"]');g.click('[data-look="ac:gold"]');g.click('#dX');g.click('#tb [data-tab=home]');s('dark');g.click('#tb [data-tab=settings]');g.click('[data-sheet=look]');g.click('[data-look="mode:light"]');g.click('[data-look="bg:white"]');g.click('#dX');g.reload();g.wait_for_timeout(500);print('after reload',g.evaluate('document.body.dataset.view'));g.click('#splash');g.wait_for_timeout(600);g.click('#tb [data-tab=settings]');g.click('#out')
    g.evaluate("localStorage.removeItem('main-barber-v1')");g.reload();g.click('#splash')
    g.evaluate("localStorage.setItem('main-barber-v1',JSON.stringify({in:true,acc:{name:'Азиз',tel:'',mail:'a@gmail.com'}}))");g.reload();g.click('#splash');s('new',True)
    g.click('.gold');print(g.inner_text('#svc .err'));g.fill('.sv:nth-child(1) .pc','500');g.click('.sv:nth-child(2) .ck');G('svc');g.click('.steps [data-sheet=shop]');g.fill('#sName','Чёрная борода');g.fill('#sAddr','Кара-Суу');G('shop');g.click('[data-sheet=hours]');G('hours');print('steps',g.locator('.steps').count())
    g.click('#tb [data-tab=settings]');g.click('#out');CODE=len(ims);g.click('#role [data-go=find]');s('find');g.click('#scan');g.click('.pick');s('b1');G('b1');s('b2');g.click('#times button >> nth=0');G('b2');s('b3');g.fill('#cName','Тимур');g.fill('#cTel','0700112233');G('b3');s('b4');g.click('#b4 .go');g.click('#role [data-go=login]');g.evaluate("(()=>{const k='main-barber-v1',d=JSON.parse(localStorage.getItem(k));d.in=true;localStorage.setItem(k,JSON.stringify(d))})()");g.reload();g.click('#splash');s('booked');print('badge',g.inner_text('.bell b'))
    k=6;r=-(-len(ims)//k);H=max(i.height for i in ims);o=Image.new('RGB',(k*(ims[0].width+10),r*(H+10)),'#888');[o.paste(i,((j%k)*(ims[0].width+10),(j//k)*(H+10))) for j,i in enumerate(ims)];o.thumbnail((2600,3000));o.save(out)
    N=[i for i in ims if i.height<1100];o=Image.new('RGB',(4*(ims[0].width+12),2*(ims[0].height+12)),'#999');L=[ims[0],ims[1],ims[2]]+ims[CODE:];[o.paste(L[j].crop((0,0,ims[0].width,ims[0].height)),((j%4)*(ims[0].width+12),(j//4)*(ims[0].height+12))) for j in range(min(8,len(L)))];o.thumbnail((2000,2000));o.save(out.replace('.','e.'))
    Image.open('/tmp/w3.png').save(out.replace('.','h.'));Image.open('/tmp/w2.png').save(out.replace('.','f.'))
with sync_playwright() as p:
    b=p.chromium.launch();run(b,'app.html',390,820,'/tmp/A.png');run(b,'index.html',1280,800,'/tmp/B.png')
