"""Experimental: split only the exact, pre-audited cumulative smoke JS.
No rule or test payload modified; each shard includes exact browser setup,
helper and page-error assertion. No remote execution in this study."""
import sys,json,hashlib,re
from pathlib import Path
src,proof,device,shard,out=sys.argv[1:6]
assert device in ('desktop','Android emulated')
shard=int(shard)
p=json.load(open(proof));b=Path(src).read_bytes()
sha=lambda x:hashlib.sha256(x).hexdigest()
assert sha(b)==p['sourceSha']==p['reconstructedSha']
# fixed source anchors, no arbitrary skip option; all late payloads partitioned once
markers=[b'1067',b'4197',b'11078',b'18656',b'20254',b'22231',b'23152',b'25032',b'27038',b'27770',b'30514',b'33711',b'36701',b'38501',b'39501',b'42001',b'42501',b'43001',b'43501',b'44001',b'44501',b'45001',b'45501',b'46001',b'47001',b'48001',b'49001',b'49201',b'49401',b'49601',b'49801',b'50001',b'50301',b'50601',b'51001',b'51251',b'51501',b'51751',b'52001',b'52251',b'52501',b'52751',b'53001',b'53126',b'53251',b'53376',b'53501',b'53626',b'53751',b'53876',b'54001',b'54126',b'54251',b'54376',b'54501',b'54626',b'54751',b'54876',b'55001',b'55151',b'55301',b'55451',b'55601',b'55751',b'56001',b'56251',b'57001',b'57501',b'58001',b'58101',b'58201',b'58301',b'58401',b'58501',b'58601',b'58701',b'58801',b'59001',b'59101',b'59201',b'59301',b'59401',b'59501',b'59601',b'59701',b'60001',b'60301',b'60601',b'61001',b'61101',b'61201',b'61301',b'61401',b'61501',b'61601',b'61701',b'61801',b'61901',b'62001',b'62301',b'62601']
def marker(k):
 x=list(re.finditer(rb'^        // GUI'+k+rb'(?:-|'+chr(0x2013).encode()+rb')\d+.*$',b,re.M))
 assert len(x)==1,k
 return x[0].start()
cuts=[marker(k) for k in markers]
end=b.rindex(b"        assert.deepEqual(errors, [], label+' page exceptions');")
scaffold=b[:b.index(b'        // GUI1181 fail-fast readiness probe')]
h0=b.index(b'        async function open995Search(')
h1=b.index(b'        // GUI13780 R2:',h0)
helper=b[h0:h1]
tail=b[end:]
assert sha(scaffold)==p['commonSha'] and sha(helper)==p['helperSha'] and sha(tail)==p['tailSha']
whole=[b[:cuts[0]]]+[b[a:z] for a,z in zip(cuts,cuts[1:]+[end])]
assert b''.join(whole)+tail==b
assert len(whole)==len(p['shards'])==102
assert 0<=shard<len(whole)
for i,x in enumerate(whole):assert sha(x)==p['shards'][i]['payloadSha256']
result=whole[0]+tail if shard==0 else scaffold+helper+whole[shard]+tail
assert sha(result)==p['shards'][shard]['sha256']
Path(out).write_bytes(result)
print('SHARD_PROOF',device,shard,sha(b),sha(result),'expected PASS',p['shards'][shard]['expectedPass'],'CHECK',p['shards'][shard]['expectedCheck'])

if len(sys.argv)==7:
 lines=Path(sys.argv[6]).read_text().splitlines(); expected=p['shards'][shard]
 actual=sum(x.startswith('PASS '+device+' ') for x in lines);checks=sum(x.startswith('CHECK '+device+' ') for x in lines)
 assert actual==expected['expectedPass'] and checks==expected['expectedCheck'],(device,shard,actual,checks,expected)
 assert not any(x.startswith('##[error]') for x in lines)
 print('SHARD_RECEIPTS_EXACT',device,shard,actual,checks)
