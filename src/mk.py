import re,os,qrcode
os.chdir('/home/claude/v5');ns={}
exec(open('mk.py').read().split("js='''<script>")[0],ns)
os.chdir('/home/claude/v12');globals().update({k:ns[k] for k in('splash','mark','I','user','lock','mailI','tel','fld','css','nav','base')})
q=qrcode.QRCode(border=0);q.add_data('main barber: QR-код для примера');q.make();mt=q.get_matrix();n=len(mt)
qr=f'<svg viewBox="0 0 {n} {n}" role="img" aria-label="QR-код для примера" shape-rendering="crispEdges"><path d="'+''.join(f'M{x} {y}h1v1h-1z' for y,r in enumerate(mt) for x,c in enumerate(r) if c)+'"/></svg>'
cal=I('<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4M9 15l2.200 2.200L15.500 13"/>');scan=I('<path d="M4 8V5.500A1.500 1.500 0 0 1 5.500 4H8M16 4h2.500A1.500 1.500 0 0 1 20 5.500V8M20 16v2.500a1.500 1.500 0 0 1-1.500 1.500H16M8 20H5.500A1.500 1.500 0 0 1 4 18.500V16"/><path d="M8 8h3v3H8zM13.500 8H16v2.500M8 13.500V16h2.500M13.500 13.500H16V16h-2.500z"/>')
shopI=I('<path d="M4 9.500L5.500 4h13L20 9.500M4 9.500a2.700 2.700 0 0 0 5.300 0 2.700 2.700 0 0 0 5.400 0 2.700 2.700 0 0 0 5.300 0M5.500 12.500V20h13v-7.500M10 20v-5h4v5"/>');pin=I('<path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>');flag=I('<path d="M6 21V4h11l-2 4 2 4H6"/>');find=I('<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>')
css+='''
.card{position:relative}.back{position:absolute;left:10px;top:10px;z-index:1;width:44px;height:44px;border:0;background:none;color:#fff;display:grid;place-items:center}
.pr{display:flex;gap:6px;margin:14px 38px 16px}.pr b{flex:1;height:4px;border-radius:2px;background:#ffffff3d}.pr .on{background:#fff}
.role{display:flex;align-items:center;gap:16px;width:100%;margin-top:12px;padding:17px 18px;border:1px solid #ffffff66;border-radius:18px;background:#0b090852;text-align:left;text-shadow:inherit;transition:background-color .15s,border-color .15s}.role:hover{border-color:#fff;background:#0b090894}
.role b{display:block;font-size:20px;line-height:1.25;font-weight:600}.role small{display:block;font-size:15px;color:#ddd6ce}.role>.i{width:46px;height:46px}.card .role .logo{display:block;width:46px;height:46px;margin:0;flex:none}
.deep .card{background:#0c0a09b8;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.hint{color:#ddd6ce;font-size:15px;margin-top:12px}.link{min-height:44px;padding:0 6px;border:0;background:none;color:#fff;font-weight:600;text-decoration:underline;text-underline-offset:4px;text-shadow:inherit}
.boxes{position:relative;margin-top:18px}.boxes div{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}.boxes b{height:58px;border:1px solid #ffffff5c;border-radius:13px;background:#0b090838;display:grid;place-items:center;font-size:25px;font-weight:600}.boxes .at{border-color:#fff}
.boxes input{position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px;cursor:text}
.sv{display:grid;grid-template-columns:30px minmax(0,1fr) 92px;gap:0 10px;align-items:center;padding:9px 0;border-top:1px solid #ffffff2e;text-align:left}.sv:last-child{border-bottom:1px solid #ffffff2e}
.ck{width:44px;height:44px;margin-left:-8px;border:0;background:none;display:grid;place-items:center}.ck::before{content:'';width:26px;height:26px;border:1.5px solid #ffffff8c;border-radius:8px;grid-area:1/1}.ck[aria-pressed=true]::before{background:#f3f1ee;border-color:#f3f1ee}.ck[aria-pressed=true]::after{content:'';grid-area:1/1;width:7px;height:12px;margin-top:-4px;border:solid #0f0d0c;border-width:0 2.5px 2.5px 0;transform:rotate(45deg)}
.sv b{display:block;font-weight:600;line-height:1.25}.sv input,.sv select{border:1px solid #ffffff4d;border-radius:10px;background:#0b090859;color:#fff;font-size:16px;font-weight:600;min-height:44px;padding:0 10px;width:100%}.sv select{width:auto;min-height:34px;border:0;background:none;padding:0;margin-left:-3px;font-size:14px;color:#cfc8c0;font-weight:500}.sv select option{color:#111}.sv .nm{margin-bottom:2px}.sv .pc{text-align:right}
.dw{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-bottom:6px}.dw button{min-height:48px;border:1px solid #ffffff4d;border-radius:12px;background:none;color:#cfc8c0;font-weight:600}.dw [aria-pressed=true]{background:#f3f1ee;color:#0f0d0c;border-color:#f3f1ee}
.tm{display:grid;grid-template-columns:1fr 1fr;gap:0 10px;text-align:left}.tm label{font-size:15px;color:#ddd6ce;margin-top:10px}.tm input{display:block;width:100%;height:50px;margin-top:4px;padding:0 14px;border:1px solid #ffffff5c;border-radius:13px;background:#0b090838;color:#fff;font-size:17px;font-weight:600;color-scheme:dark}
.qr{width:min(210px,56vw);margin:16px auto 8px;padding:16px;border-radius:20px;background:#fff}.qr svg{display:block;width:100%;height:auto;fill:#0f0d0c}
.pick{display:grid;grid-template-columns:30px minmax(0,1fr) auto;gap:12px;align-items:center;width:100%;min-height:62px;padding:8px 0;border:0;border-top:1px solid #ffffff2e;background:none;text-align:left;text-shadow:inherit}.pick .ck{pointer-events:none;width:30px;margin:0}.pick b{display:block;font-weight:600;line-height:1.3}.pick small{font-size:14px;color:#cfc8c0}.pick em{font-style:normal;font-weight:600;white-space:nowrap}
.days{display:flex;gap:8px;overflow-x:auto;margin:14px -4px 0;padding:3px 4px 10px;scrollbar-width:none}.days button{flex:0 0 62px;min-height:78px;border:1px solid #ffffff4d;border-radius:13px;background:#0b090838;font-size:13px;line-height:1.3;color:#e9e3dc}.days b{display:block;font-size:22px;font-weight:600}.days button:disabled{opacity:.4;cursor:default}
.times{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:4px}.times button{min-height:46px;border:1px solid #ffffff4d;border-radius:12px;background:#0b090838;font-weight:600}.times p{grid-column:1/-1}
.days [aria-pressed=true],.times [aria-pressed=true]{background:#f3f1ee;color:#0f0d0c;border-color:#f3f1ee}
.sum{margin-top:14px;text-align:left;border:1px solid #ffffff3d;border-radius:16px;padding:14px 16px;line-height:1.45}.sum b{font-weight:600;font-size:19px;display:block}.sum span{color:#ddd6ce}
.go+.go{margin-top:10px}.go.line{background:none;color:#fff;border:1px solid #ffffff73}.go.line:hover{background:#ffffff1a}
.view{animation:vin .35s ease-out}@keyframes vin{from{opacity:0;transform:translateY(8px)}}
@media(max-width:759px){.deep .hero{padding-top:26vw}[data-view=role] .sub{display:block}.back{left:6px;top:6px}}
'''
css+=open('work.css').read()+'body:not([data-view=login]):not([data-view=reg]) #sampleB{display:none!important}'
# подзаголовок на телефоне прячется только на входе
def V(id_,body,tag='section',ex=''):return f'<{tag} class="view" id="{id_}" {ex} hidden>{body}</{tag}>\n'
soc='<div class="or">или</div><div class="soc"><button type="button" data-soc="Google">Google</button><button type="button" data-soc="Apple">Apple</button></div>'
tabs=lambda a:f'<div class="tabs" role="tablist"><button type="button" role="tab" data-go="login" aria-selected="{"true" if a=="login" else "false"}">Вход</button><button type="button" role="tab" data-go="reg" aria-selected="{"true" if a=="reg" else "false"}">Регистрация</button></div>'
err='<p class="err" role="alert"></p>'
chv=I('<path d="M9.500 5l6.500 7-6.500 7"/>')
card=f'''<div class="card in"><button class="back" id="back" aria-label="Назад" hidden>{I('<path d="M14.500 5L8 12l6.500 7"/>')}</button>
<div class="pr" id="pr" hidden></div><h1 id="hT" tabindex="-1" style="outline:0"></h1><p class="at" id="hN" hidden></p><p class="sub" id="hS"></p>
'''+V('role',f'<button class="role" data-go="login"><i><span class="logo">{mark}</span></i><span><b>Я барбер</b><small>Веду записи и клиентов</small></span>{chv}</button><button class="role" data-go="find"><i>{cal}</i><span><b>Я клиент</b><small>Хочу записаться на стрижку</small></span>{chv}</button>')\
+V('login',tabs('login')+fld(mailI,'lMail','email','Gmail','autocomplete="username"')+fld(lock,'lPass','password','Пароль','autocomplete="current-password"','pw')+f'<p class="forgot"><button type="button" id="forgot">Забыли пароль?</button></p>{err}<button class="go">Войти</button>{soc}','form','novalidate')\
+V('reg',tabs('reg')+fld(user,'rName','text','Ваше имя','autocomplete="name" maxlength="40"')+fld(tel,'rTel','tel','Телефон','autocomplete="tel" maxlength="24"')+fld(mailI,'rMail','email','Gmail','autocomplete="email"')+fld(lock,'rPass','password','Придумайте пароль','autocomplete="new-password"','pw')+f'{err}<button class="go">Создать аккаунт</button>{soc}','form','novalidate')\
+V('code',f'<div class="boxes"><div id="bx" aria-hidden="true">{"<b></b>"*6}</div><input id="cCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="Код из письма, 6 цифр"></div><p class="hint">В просмотре подойдут любые 6 цифр</p>{err}<button class="go">Подтвердить</button><button type="button" class="link" id="again">Отправить ещё раз</button>','form','novalidate')\
+V('find',f'<button type="button" class="role" id="scan"><i>{scan}</i><span><b>Сканировать QR-код</b><small>Он есть у вашего барбера</small></span>{chv}</button><div class="or">или найдите по имени</div>{fld(find,"qName","text","Имя барбера или барбершоп",chr(39)*0+"maxlength=40 autocomplete=off")}{err}<button class="go">Найти</button>','form','novalidate')\
+V('b1',f'<div id="pk" style="margin-top:14px"></div>{err}<button class="go">Выбрать время</button>','form','novalidate')\
+V('b2',f'<div class="days" id="days"></div><div class="times" id="times"></div>{err}<button class="go">Дальше</button>','form','novalidate')\
+V('b3','<div class="sum" id="bSum"></div>'+fld(user,'cName','text','Ваше имя','autocomplete="name" maxlength="40"')+fld(tel,'cTel','tel','Телефон','autocomplete="tel" maxlength="24"')+f'{err}<button class="go">Записаться</button>','form','novalidate')\
+V('b4','<div class="sum" id="okSum"></div><button class="go" data-go="role">Готово</button><button class="go line" id="cancel">Отменить запись</button>')\
+'<p class="demo">Просмотр: данные остаются на этом устройстве <button type="button" class="link" id="sampleB" style="display:block;margin:auto;font-size:15px">Открыть с примером</button></p></div>'
save='Сохранить'
sh=lambda i,b:f'<form class="sh" id="{i}" novalidate hidden>{b}</form>'
chair=I('<path d="M6 4h4l1 9h6a1.500 1.500 0 0 1 0 3H8.500zM12 16v4M8 20h8M12 9h5"/>')
work=f'''<main class="work" id="work" hidden><div id="wv" tabindex="-1" style="outline:0"></div>
<nav class="tabbar" id="tb" aria-label="Разделы"><div class="lg" id="lg"></div></nav><p class="app">{mark.replace("<svg ","<svg class='ml' ",1)}<span>Приложение <b>main barber</b><br>from MIFCODE</span></p></main>
<dialog id="dlg" aria-labelledby="dT"><div class="dh"><h2 id="dT" tabindex="-1"></h2><button type="button" id="dX" aria-label="Закрыть">{I('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div><div class="sh" id="any" hidden></div>
{sh('shop',fld(shopI,'sName','text','Название вашего барбершопа','maxlength="40"')+fld(pin,'sAddr','text','Адрес','maxlength="90" autocomplete="street-address"')+fld(flag,'sMark','text','Ориентир (необязательно)','maxlength="90"')+f'{err}<button class="go">{save}</button>')}
{sh('svc',f'<div id="svs"></div><button type="button" class="link" id="addS">+ Добавить свою</button>{err}<button class="go">{save}</button>')}
{sh('hours',f'<div class="dw" id="dw"></div><div class="tm"><label>Начало<input type="time" id="hF"></label><label>Конец<input type="time" id="hT2"></label><label>Обед с<input type="time" id="hB"></label><label>До<input type="time" id="hE"></label></div><p class="hint">Без обеда? Оставьте эти поля пустыми</p>{err}<button class="go">{save}</button>')}
<div class="sh" id="ready" hidden><div class="qr">{qr}</div><p class="hint" style="margin-top:0">Клиент наводит камеру и записывается сам. Это код для примера, настоящий появится на сервере</p></div>
{sh('add',f'<p class="lab" style="margin-top:0">Что делаем</p><div id="aS"></div><p class="lab">Когда</p><div class="days" id="aD"></div><div class="times" id="aT"></div>'+fld(user,'aName','text','Имя клиента','maxlength="40" autocomplete="off"')+fld(tel,'aTel','tel','Телефон (необязательно)','maxlength="24" autocomplete="off"')+f'{err}<button class="go">Записать</button>')}
{sh('block',f'<div class="days" id="kD" style="margin-top:0"></div><div class="tm"><label>С<input type="time" id="kF"></label><label>До<input type="time" id="kT"></label></div><p class="hint">На это время клиенты не смогут записаться</p>{err}<button class="go">Закрыть время</button>')}
</dialog><div id="toast" role="status"></div>
'''
nav=nav.replace('data-open="reg"','data-go="reg"')
def page(site):
    title='main barber: онлайн-запись для барберов' if site else 'main barber: приложение'
    desc='<meta name="claude:search" content="Просмотр сервиса main barber для записи к барберу. После заставки человек выбирает: барбер или клиент. Барбер регистрируется, вводит код из письма, указывает барбершоп, услуги, цены и часы и получает QR-код. Клиент находит барбера и записывается без регистрации. Сверху зал барбершопа, ниже белая форма. Barber booking sign-up flow.">\n' if site else ''
    return f'''<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<title>{title}</title>
{desc}<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0b0908">
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;800&display=swap" rel="stylesheet">
<style>{css}</style>
</head>
<body id="top" data-view="role" class="{'' if site else 'isapp'}">
{splash}<header class="hero"><div class="hall"><div class="mv"><img id="hI" src="hall-phone.jpg" alt="Зал барбершопа: кожаное кресло и светящаяся вывеска"><div id="hG" aria-hidden="true"></div></div></div>
{card}
{base if site else ''}</header>
{work}<script src="core.js"></script>
<script src="main.js"></script>
</body>
</html>
'''
open('index.html','w').write(page(True));open('app.html','w').write(page(False))
