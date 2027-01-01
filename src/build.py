# собирает страницы для сайта: значки, манифест и номера версий, чтобы телефон не держал старые файлы
import re,hashlib,shutil,os
D='/home/claude/main-barber/'
J=['hall-phone.jpg','hall-phone-clean.jpg','room.jpg','room-clean.jpg']
v=lambda n:hashlib.md5(open(n,'rb').read()).hexdigest()[:6]
ver=lambda s:re.sub(r'(?<=["\'`(])(hall-phone(?:-clean)?\.jpg|room(?:-clean)?\.jpg)',lambda m:f'{m[1]}?v={v(m[1])}',s)
j=ver(open('main.js').read()).replace('`room${q}.jpg`',f"q ? 'room-clean.jpg?v={v('room-clean.jpg')}' : 'room.jpg?v={v('room.jpg')}'").replace('`hall-phone${q}.jpg`',f"q ? 'hall-phone-clean.jpg?v={v('hall-phone-clean.jpg')}' : 'hall-phone.jpg?v={v('hall-phone.jpg')}'")
open(D+'main.js','w').write(j);h=hashlib.md5(j.encode()).hexdigest()[:6]
for n in J+['core.js']:shutil.copy(n,D)
for n in('index.html','app.html'):
    s=re.sub(r'<meta name="claude:search".*?>\n','',ver(open(n).read()))
    s=s.replace('src="main.js"',f'src="main.js?v={h}"').replace('src="core.js"',f'src="core.js?v={v("core.js")}"').replace('initial-scale=1"','initial-scale=1,viewport-fit=cover"',1)
    s=s.replace('<link href="https://fonts','<meta name="description" content="Приложение для барберов: расписание, клиенты и онлайн-запись по QR-коду">\n<link rel="icon" href="icon-192.png">\n<link rel="apple-touch-icon" href="icon-180.png">\n<link rel="manifest" href="manifest.webmanifest">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="main barber">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<link href="https://fonts',1)
    open(D+n,'w').write(s)
for n in('mk.py','work.css','t.py','build.py','bg.py','bgp.py','pano.py'):shutil.copy(n,D+'src/')
