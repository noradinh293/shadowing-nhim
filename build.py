# Gộp src/ thành một file index.html để đưa lên GitHub Pages
import re,os,hashlib
d=os.path.dirname(os.path.abspath(__file__))+'/';r=lambda f:open(d+'src/'+f,encoding='utf-8').read()
h=r('index.html').replace('<link rel="stylesheet" href="style.css">','<style>\n'+r('style.css')+'</style>')
h=re.sub(r'<script src="(\w+\.js)"></script>',lambda m:'<script>\n'+r(m[1]).replace('</script','<\\/script')+'</script>\n',h)
v=hashlib.sha256(h.encode()).hexdigest()[:8];h=h.replace('__BUILD__',v);open(d+'version.txt','w').write(v+'\n')
open(d+'index.html','w',encoding='utf-8').write(h);print(len(h.encode()))
