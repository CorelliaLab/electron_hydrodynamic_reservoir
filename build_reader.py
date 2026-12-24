"""Build an offline, hash-addressable reader from the project's Markdown sources."""
from pathlib import Path
import subprocess
import re

chapters = dict(Workbench='Workbench', SysID='Identification', Literature='Literature',
                Placement='Probe placement', Protocol='Protocol', Results='Control runs')
page = Path('index.html').read_text().split('<section class="op-hero">')[0]
page = re.sub('<title>.*?</title>', '<title>VORTEX · Reading room</title>', page)
page = page.replace('href="#', 'href="index.html#')
page += '<nav aria-label="Chapters" class="reader-links">'
for key, label in chapters.items():
    page += f'<a href="#{key}">{label}</a>\n'
page += '</nav>\n'
for key in chapters:
    article = subprocess.check_output([
        'pandoc', '-f', 'gfm+tex_math_dollars', '--mathml', '--no-highlight',
        '--id-prefix', key+'-', key+'.md', '-t', 'html5'], text=True)
    for name in chapters:
        article = article.replace(f'href="{name}.md"', f'href="#{name}"')
    page += f'<article class="reading" data-book="{key}" hidden><a class="op-pill" href="{key}.md">Markdown source ↗</a>\n'
    page += article + '<hr><a href="simulator.html">Open the simulator ↗</a> · <a href="index.html">Back to the project</a></article>\n'
page += """</main><script src="theme.js"></script>
<script>
function read(){
  const books=[...document.querySelectorAll('[data-book]')]
  const selected=books.find(b=>b.dataset.book===location.hash.slice(1))||books[0]
  books.forEach(b=>b.hidden=b!==selected)
  for(const link of document.querySelectorAll('.reader-links a')){
    if(link.hash==='#'+selected.dataset.book)link.setAttribute('aria-current','page')
    else link.removeAttribute('aria-current')
  }
  document.title=selected.querySelector('h1').textContent+' · VORTEX'
  window.scrollTo({top:0,behavior:'instant'})
}
addEventListener('hashchange',read)
read()
</script></body></html>
"""
Path('monographs.html').write_text(page)
