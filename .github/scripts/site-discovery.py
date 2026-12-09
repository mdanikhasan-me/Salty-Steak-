from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET
import json, hashlib, sys, time
BASE = "https://mdanikhasan-me.github.io/Salty-Steak-/"
ROOT = Path("_site")
NS = {"s":"http://www.sitemaps.org/schemas/sitemap/0.9"}
class Doc(HTMLParser):
    def __init__(self, text):
        super().__init__(); self.canon=[]; self.h1=0; self.links=[]; self.meta={}; self.schemas=[]; self.in_schema=False; self.buf=""; self.ids=set(); self.title=""; self.in_title=False; self.feed(text)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="h1": self.h1+=1
        if tag=="title": self.in_title=True
        if tag=="meta": self.meta[a.get("name",a.get("property",""))]=a.get("content","")
        if tag=="link" and a.get("rel")=="canonical": self.canon.append(a.get("href"))
        if tag=="a" and a.get("href"): self.links.append(a["href"])
        if a.get("id"): self.ids.add(a["id"])
        if tag=="script" and a.get("type")=="application/ld+json": self.in_schema=True; self.buf=""
    def handle_data(self,d):
        if self.in_schema: self.buf+=d
        if self.in_title: self.title+=d
    def handle_endtag(self,tag):
        if tag=="script" and self.in_schema: self.schemas.append(json.loads(self.buf)); self.in_schema=False
        if tag=="title": self.in_title=False
def paths():
    return [x.text for x in ET.parse(ROOT/"sitemap.xml").findall("s:url/s:loc",NS)]
def disk(u):
    rel=urlsplit(u).path[len(urlsplit(BASE).path):]
    return ROOT/(rel+"index.html")
def check():
    urls=paths(); assert len(urls)==len(set(urls)) and len(urls)>=7
    docs={}; digests={}; titles=set(); descriptions=set()
    for u in urls:
        assert u.startswith(BASE)
        b=disk(u).read_bytes(); d=Doc(b.decode()); docs[u]=d; digests[u]=hashlib.sha256(b).hexdigest()
        assert d.canon==[u] and d.h1==1 and d.title and d.title not in titles and d.schemas, u
        titles.add(d.title)
        description=d.meta.get("description","")
        assert description and description not in descriptions, u
        descriptions.add(description)
        assert "noindex" not in d.meta.get("robots","").lower() and d.meta.get("description"),u
        assert d.meta.get("og:url")==u,u
        for l in d.links:
            if l.startswith("#"): assert l[1:] in d.ids,(u,l)
        print("PASS",u,d.title)
    reached={BASE}; pending=[BASE]
    while pending:
        u=pending.pop()
        for link in docs[u].links:
            t=urljoin(u,link).split("#")[0].split("?")[0]
            if t in docs and t not in reached: reached.add(t);pending.append(t)
    assert reached==set(urls), "Unreachable canonical pages"
    assert (ROOT/"benchmarks/tasks.json").is_file() and (ROOT/"benchmarks/check.py").is_file()
    assert (ROOT/"assets/cooking.mp4").stat().st_size==18168562
    assert (ROOT/"assets/salty-steak-mark.svg").is_file()
    assert (ROOT/"assets/site.css").is_file() and (ROOT/"assets/site.js").is_file()
    assert (ROOT/"assets/salty-steak-intro.webp").is_file()
    print("PASS: all canonical pages reachable, required media and assets present")
    (ROOT/"discovery-manifest.json").write_text(json.dumps({"pages":digests},indent=2)+"\n")
def fetch(u):
    with urlopen(Request(u,headers={"User-Agent":"SaltySteak-Discovery-Audit","Cache-Control":"no-cache"}),timeout=20) as r:
        return r.read()
def live():
    expected=json.loads((ROOT/"discovery-manifest.json").read_text())
    for attempt in range(6):
        try:
            if json.loads(fetch(BASE+"discovery-manifest.json?rev="+hashlib.sha256((ROOT/"discovery-manifest.json").read_bytes()).hexdigest()[:12]))==expected: break
        except Exception: pass
        time.sleep(5)
    else: raise RuntimeError("Latest deployment not publicly visible")
    for u in paths():
        b=fetch(u+"?rev="+expected["pages"][u][:12]);d=Doc(b.decode())
        assert d.canon==[u] and d.h1==1 and hashlib.sha256(b).hexdigest()==expected["pages"][u],u
        print("LIVE 200",u)
    sitemap=(ROOT/"sitemap.xml").read_bytes()
    for agent in ("SaltySteak-Discovery-Audit", "Googlebot", "bingbot"):
        with urlopen(Request(BASE+"sitemap.xml",headers={"User-Agent":agent,"Cache-Control":"no-cache"}),timeout=20) as r:
            raw=r.read(); assert r.status==200 and r.url==BASE+"sitemap.xml"
            assert r.headers.get_content_type() in ("application/xml","text/xml")
            assert raw==sitemap and ET.fromstring(raw).tag=="{"+NS["s"]+"}urlset",agent
            assert [n.text for n in ET.fromstring(raw).findall("s:url/s:loc",NS)]==paths(),agent
            assert "noindex" not in r.headers.get("X-Robots-Tag","").lower(),agent
            print("SITEMAP HTTP 200, valid XML, all exact canonical URLs:",agent)
    assert Doc(fetch(BASE).decode()).meta.get("google-site-verification"), "Google ownership tag missing"
    for asset in ("film-poster.jpg","social-preview.jpg"):
        assert fetch(BASE+"assets/"+asset).startswith(b"\xff\xd8"),asset
    print("PASS: Google tag retained and raster previews publicly available")
    print("PASS: public sitemap and deployed page hashes")
if __name__=="__main__":
    (live if len(sys.argv)>1 and sys.argv[1]=="live" else check)()
