# проверка перед выкладкой: страницы открываются без ошибок
import sys,os
from playwright.sync_api import sync_playwright
U='file://'+os.path.join(os.path.dirname(os.path.abspath(__file__)),'app.html')
with sync_playwright() as p:
    b=p.chromium.launch()
    for q,sel in(('','#role'),('?b=bakyt','#clF'),('?q=nursultan','#clF')):
        g=b.new_context(viewport={'width':390,'height':844}).new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)))
        g.goto(U+q);g.evaluate("document.querySelector('#splash')?.click()");g.wait_for_timeout(900)
        if E or not g.is_visible(sel):sys.exit(f'СТОП {q} {E}')
print('проверка пройдена')
