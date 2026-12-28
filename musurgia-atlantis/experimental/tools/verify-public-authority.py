"""Verify every SRI-pinned chunk of the checked-out, assembled public authority catalogue."""
import hashlib, base64, json, re, subprocess
from pathlib import Path
root=Path('musurgia-atlantis/experimental')
html=(root/'index.html').read_text(encoding='utf-8')
tags=re.findall(r'<script src="(authority-docs/[a-f0-9]{64}\.js)" integrity="sha256-([A-Za-z0-9+/=]+)"></script>',html)
assert tags and len(set(n for n,_ in tags))==len(tags)
bounds=re.search(r'const chunks=window\.__atlasAuthorityDocChunks,expected=(\[[\d,]+\]);',html)
assert bounds
expected=json.loads(bounds.group(1));assert len(expected)==len(tags)
pairs=set()
for i,((n,digest),count) in enumerate(zip(tags,expected)):
 p=root/n;b=p.read_bytes()
 assert hashlib.sha256(b).hexdigest()==p.stem and base64.b64encode(hashlib.sha256(b).digest()).decode()==digest
 m=re.fullmatch(r'window\.__atlasAuthorityDocChunks\.push\(\[(\d+),(\[.*\])\]\);\n',b.decode('utf-8'),re.S);assert m and int(m.group(1))==i
 rows=json.loads(m.group(2));assert len(rows)==count
 for r in rows:
  k=(r['owner'],r['key']);assert k not in pairs;pairs.add(k)
 subprocess.run(['node','--check',str(p)],check=True)
card=re.search(r'map\.size!==rows\.length\|\|map\.size!==(\d+)',html)
assert card and int(card.group(1))==len(pairs)==sum(expected)
print('PASS authority catalogue transport:',len(pairs),'exact unique keys,',len(tags),'SRI chunks')
