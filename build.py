import pathlib
p=pathlib.Path('src')
html=(p/'shell.html').read_text()
js='\n'.join((p/f).read_text() for f in ['data.js','logic.js','app1.js','app2.js','claudruit.js','app3.js','voice.js','init.js'])
html=html.replace('/*CSS*/',(p/'styles.css').read_text()).replace('/*JS*/',js)
pathlib.Path('index.html').write_text(html)
print(len(html))
