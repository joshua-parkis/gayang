"""Build a portable screen with no relative CSS/JS/image dependencies."""
from pathlib import Path
import base64
root=Path(__file__).parent
source=root/'screen.html'
if not source.exists():
 source.write_text((root/'index.html').read_text())
html=source.read_text()
html=html.replace('<link rel="stylesheet" href="styles.css">','<style>\n'+(root/'styles.css').read_text()+'\n</style>')
html=html.replace('<script src="app.js"></script>','<script>\n'+(root/'app.js').read_text()+'\n</script>')
html=html.replace('<script src="planner.js"></script>', '<script>\n'+(root/'planner.js').read_text()+'\n</script>')
for name in ['mcat-body.png','mcat-tail.png']:
 data=base64.b64encode((root/'images'/name).read_bytes()).decode()
 html=html.replace('src="images/'+name+'"','src="data:image/png;base64,'+data+'"')
(root/'index.html').write_text(html)
print('Built index.html: CSS, JS, both cat images embedded')

