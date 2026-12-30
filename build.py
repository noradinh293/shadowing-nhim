# Gộp src/ thành một file index.html để đưa lên GitHub Pages
import re,os
d=os.path.dirname(os.path.abspath(__file__))+'/';r=lambda f:open(d+'src/'+f,encoding='utf-8').read()
h=r('index.html').replace('<link rel="stylesheet" href="style.css">','<style>\n'+r('style.css')+'</style>')
h=re.sub(r'<script src="(\w+\.js)"></script>',lambda m:'<script>\n'+r(m[1]).replace('</script','<\\/script')+'</script>\n',h)
open(d+'index.html','w',encoding='utf-8').write(h);print(len(h.encode()))
