from pathlib import Path
from urllib.request import Request, urlopen
import re
ROOT=Path("_site")
ASSETS=ROOT/"assets"
# Retain the exact typefaces, but eliminate render-blocking external font requests.
query="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400..700&family=Space+Grotesk:wght@400..700&display=swap"
ua="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
def download(url):
    with urlopen(Request(url,headers={"User-Agent":ua}),timeout=30) as r:
        return r.read()
raw=download(query).decode()
faces=[]
for m in re.finditer(r"/\* latin \*/\s*(@font-face\s*\{[^}]+\})",raw):
    face=m.group(1)
    family=re.search(r"font-family:\s*'([^']+)'",face).group(1)
    url=re.search(r"url\((https://[^)]+)\)",face).group(1)
    filename={"DM Sans":"dm-sans-latin.woff2","Space Grotesk":"space-grotesk-latin.woff2"}[family]
    data=download(url)
    assert data[:4]==b"wOF2",family
    (ASSETS/filename).write_bytes(data)
    face=face.replace(url,filename).replace("font-display: swap","font-display: swap")
    faces.append(face)
assert len(faces)==2,raw
css="\n".join(faces)+"\n"+(ASSETS/"site.css").read_text()
(ASSETS/"site.css").write_text(css)
# Inline the small shared stylesheet to avoid an extra critical-path round trip.
# CSS-relative font URLs must be rewritten relative to each HTML page.
for page in ROOT.rglob("index.html"):
    prefix="./" if page.parent==ROOT else "../"
    s=page.read_text()
    s=re.sub(r'<link rel="preconnect" href="https://fonts\.(?:googleapis|gstatic)\.com"[^>]*>','',s)
    local_css=css
    for name in ("dm-sans-latin.woff2","space-grotesk-latin.woff2"):
        local_css=local_css.replace("url("+name+")","url("+prefix+"assets/"+name+")")
    link='<link rel="stylesheet" href="'+prefix+'assets/site.css">'
    assert link in s,page
    # The display font is used by the largest above-the-fold text.
    preload='<link rel="preload" href="'+prefix+'assets/space-grotesk-latin.woff2" as="font" type="font/woff2" crossorigin>'
    s=s.replace(link,preload+"<style>"+local_css+"</style>")
    page.write_text(s)
print("PERFORMANCE BUILD: self-hosted two original fonts, inlined shared CSS on all canonical pages")
