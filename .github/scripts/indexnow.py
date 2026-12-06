from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
import xml.etree.ElementTree as ET
import json
BASE="https://mdanikhasan-me.github.io/Salty-Steak-/"
KEY="8b40e9b51ddc4fe39ba864a57d06e319"
key_url=BASE+KEY+".txt"
with urlopen(key_url,timeout=20) as r:
    assert r.read().decode().strip()==KEY, "Live verification key mismatch"
urls=[n.text for n in ET.parse("_site/sitemap.xml").findall("{*}url/{*}loc")]
assert urls and len(urls)==len(set(urls)) and all(u.startswith(BASE) for u in urls)
data={"host":"mdanikhasan-me.github.io","key":KEY,"keyLocation":key_url,"urlList":urls}
req=Request("https://api.indexnow.org/indexnow",data=json.dumps(data).encode(),headers={"Content-Type":"application/json; charset=utf-8","User-Agent":"SaltySteak-IndexNow"},method="POST")
try:
    with urlopen(req,timeout=30) as r:
        print("INDEXNOW HTTP",r.status,"submitted",len(urls),"canonical URLs")
        assert r.status in (200,202)
except HTTPError as e:
    print("INDEXNOW HTTP",e.code,e.read(500).decode(errors="replace"))
    raise
