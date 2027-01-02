import re,os
os.chdir('/home/claude/v5');ns={}
exec(open('mk.py').read().split("js='''<script>")[0],ns)
os.chdir('/home/claude/v12');globals().update({k:ns[k] for k in('splash','mark','I','user','lock','mailI','tel','fld','css','nav','base')})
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
css+=open('work.css').read()+'body:not([data-view=login]) #sampleB{display:none!important}'
# подзаголовок на телефоне прячется только на входе
def V(id_,body,tag='section',ex=''):return f'<{tag} class="view" id="{id_}" {ex} hidden>{body}</{tag}>\n'
err='<p class="err" role="alert"></p>'
chv=I('<path d="M9.500 5l6.500 7-6.500 7"/>')
card=f'''<div class="card in"><button class="back" id="back" aria-label="Назад" hidden>{I('<path d="M14.500 5L8 12l6.500 7"/>')}</button>
<div class="pr" id="pr" hidden></div><h1 id="hT" tabindex="-1" style="outline:0"></h1><p class="at" id="hN" hidden></p><p class="sub" id="hS"></p>
'''+V('role',f'<button class="role" data-go="login"><i><span class="logo">{mark}</span></i><span><b>Я барбер</b><small>Веду записи и клиентов</small></span>{chv}</button><button class="role" data-go="find"><i>{cal}</i><span><b>Я клиент</b><small>Хочу записаться на стрижку</small></span>{chv}</button>')\
+V('login',f'<div class="ids"><button type="button" class="idb gg" id="google"><svg viewBox="0 0 256 262" aria-hidden="true"><path fill="#4285f4" d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622l38.755 30.023l2.685.268c24.659-22.774 38.875-56.282 38.875-96.027"/><path fill="#34a853" d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055c-34.523 0-63.824-22.773-74.269-54.25l-1.531.13l-40.298 31.187l-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1"/><path fill="#fbbc05" d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82c0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602z"/><path fill="#eb4335" d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0C79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251"/></svg><span id="gT">Продолжить с Google</span></button><button type="button" class="idb ap" id="apple"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg><span>Продолжить с Apple</span></button></div>{err}<p class="hint">Пароль не нужен. Если аккаунта ещё нет, он создастся сам</p>')\
+V('find',f'<div id="myTk"></div><button type="button" class="role" id="scan"><i>{scan}</i><span><b>Сканировать QR-код</b><small>Он есть у вашего барбера</small></span>{chv}</button><div class="or">или найдите по имени</div>{fld(find,"qName","text","Имя барбера или барбершоп",chr(39)*0+"maxlength=40 autocomplete=off")}{err}<button class="go">Найти</button>','form','novalidate')\
+'<p class="demo">Просмотр: данные остаются на этом устройстве <button type="button" class="link" id="sampleB" style="display:block;margin:auto;font-size:15px">Открыть с примером</button></p></div>'
save='Сохранить'
scisI=I('<circle cx="6.500" cy="17.500" r="2.700"/><circle cx="17.500" cy="17.500" r="2.700"/><path d="M8.200 15.300L17 4M15.800 15.300L7 4"/>')
flag2=I('<path d="M6 21V4M6 5c4-2.500 8 2.500 12 0v9c-4 2.500-8-2.500-12 0"/>')
rl=lambda ico,i,t,ph,at:f'<label class="rl" for="{i}">{t}</label><div class="rf">{ico}<input id="{i}" type="text" placeholder="{ph}" {at}></div>'
sh=lambda i,b:f'<form class="sh" id="{i}" novalidate hidden>{b}</form>'
chair=I('<path d="M6 4h4l1 9h6a1.500 1.500 0 0 1 0 3H8.500zM12 16v4M8 20h8M12 9h5"/>')
work=f'''<main class="work" id="work" hidden><div id="wv" tabindex="-1" style="outline:0"></div>
<nav class="tabbar" id="tb" aria-label="Разделы"><div class="lg" id="lg"></div></nav><p class="app">{mark.replace("<svg ","<svg class='ml' ",1)}<strong>main <span>barber</span></strong><small>from <b>MIFCODE</b></small></p></main>
<dialog id="ask" role="alertdialog" aria-labelledby="askT"></dialog>
<dialog id="dlg" aria-labelledby="dT"><div class="dh"><h2 id="dT" tabindex="-1"></h2><button type="button" id="dX" aria-label="Закрыть">{I('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div><div class="sh" id="any" hidden></div>
{sh('shop',rl(scisI,'sName','Название барбершопа','Например, Barber Ibragim','maxlength="40"')+rl(pin,'sAddr','Адрес','Город, улица, дом','maxlength="90" autocomplete="street-address"')+f'<button type="button" class="geo" id="geoB"><i>{pin}</i><span id="geoS"></span></button><a class="txt2" id="geoL" target="_blank" rel="noopener" hidden>Проверить на карте</a>'+rl(flag2,'sMark','Ориентир <span>необязательно</span>','Например, рядом с базаром','maxlength="90"')+f'{err}<button class="go">{save}</button>')}
<div class="sh" id="svc" hidden><div id="svs"></div>{err}<button type="button" class="go" id="addS">{I('<path d="M12 5v14M5 12h14"/>')}Добавить услугу</button></div>
<form class="sh" id="one" novalidate hidden><label id="oW">Название<input id="oN" type="text" maxlength="40" autocomplete="off" placeholder="Например, бритьё"></label><div class="dh2"><button type="button" id="oL">Цена {I('<path d="M4.500 19.500l1-4.200L16 4.800a1.800 1.800 0 0 1 2.500 0l.7.700a1.800 1.800 0 0 1 0 2.500L8.700 18.500z"/>')}</button><span>Сколько длится</span></div><div class="drum dr2"><div id="oP" role="listbox" aria-label="Цена" tabindex="0"></div><div id="oM" role="listbox" aria-label="Сколько длится" tabindex="0"></div><input id="oI" inputmode="numeric" maxlength="6" aria-label="Цена цифрами" hidden></div><button type="button" class="see" id="oV" role="switch" aria-checked="true">Показывать клиентам<i></i></button>{err}<button class="go">Сохранить</button><button type="button" class="del" id="oD">Удалить услугу</button></form>
<form class="sh stf" id="mate" novalidate hidden><div id="mW"><label class="rl" for="mN">Как его зовут</label><div class="rf"><svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.6-4.300 3.600-6.500 7.500-6.500s6.900 2.200 7.500 6.500"/></svg><input id="mN" type="text" maxlength="30" autocomplete="off" placeholder="Например, Бакыт"></div></div><p class="rl">Сколько процентов вам</p><div class="drum dr2 dr1"><div id="mP" role="listbox" aria-label="Сколько процентов вам" tabindex="0"></div></div><p class="ex2" id="mS"></p><p class="hint" id="mH"></p>{err}<button class="go" id="mG"></button><button type="button" class="del" id="mD"></button><button type="button" class="txt2" id="mE"></button></form>
{sh('hours',f'<div class="dw" id="dw"></div><div class="tm"><label>Начало<input type="time" id="hF"></label><label>Конец<input type="time" id="hT2"></label><label>Обед с<input type="time" id="hB"></label><label>До<input type="time" id="hE"></label></div><p class="hint">Без обеда? Оставьте эти поля пустыми</p>{err}<button class="go">{save}</button>')}
<div class="sh" id="ready" hidden><div id="qrs"></div><p class="hint">Пока это пример: запись по коду и ссылке скоро заработает</p></div>
{sh('add',f'<p class="aM" id="aM"></p><p class="lab" style="margin-top:0">Что делаем</p><div id="aS"></div><p class="lab">Когда</p><div class="drum"><div id="aD" role="listbox" aria-label="День" tabindex="0"></div><div id="aT" role="listbox" aria-label="Время" tabindex="0"></div></div>'+fld(user,'aName','text','Имя клиента','maxlength="40" autocomplete="off"')+fld(tel,'aTel','tel','Телефон (необязательно)','maxlength="24" autocomplete="off"')+f'{err}<button class="go">Записать</button>')}
{sh('me',rl(user,'uName','Имя, которое видит клиент','Например, Тимур','maxlength="40" autocomplete="name"')+rl(tel,'uTel','Телефон','0700 00 00 00','maxlength="24" autocomplete="tel" inputmode="tel"')+f'<p class="hint">По этому номеру вам позвонит клиент. Ваша ссылка и QR-код не изменятся</p>{err}<button class="go">{save}</button>')}
{sh('block',f'<div class="seg2" id="kM"><button type="button" data-m="h">Часы</button><button type="button" data-m="d">Весь день, отпуск</button></div><div class="days" id="kD" style="margin-top:0"></div><p class="kS" id="kS" hidden></p><div id="kH"><div class="tm"><label>С<input type="time" id="kF"></label><label>До<input type="time" id="kT"></label></div><p class="hint">На это время клиенты не смогут записаться</p></div>{err}<button class="go">Закрыть время</button>')}
</dialog><div id="toast" role="status"></div>
'''
nav=nav.replace('data-open="reg"','data-go="login"')
def page(site):
    title='main barber: онлайн-запись для барберов' if site else 'main barber: приложение'
    desc='<meta name="claude:search" content="Просмотр сервиса main barber для записи к барберу. После заставки человек выбирает: барбер или клиент. Барбер входит через Google, указывает барбершоп, услуги, цены и часы и получает QR-код. Клиент находит барбера и записывается без регистрации. Сверху зал барбершопа, ниже белая форма. Barber booking sign-up flow.">\n' if site else ''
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
<main class="cl" id="cl" hidden></main>
{work}<script src="core.js"></script>
<script src="qr.js"></script>
<script src="main.js"></script>
</body>
</html>
'''
open('index.html','w').write(page(True));open('app.html','w').write(page(False))
