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
markers=[b'1067',b'4197',b'11078',b'18656',b'20254',b'22231',b'23152',b'25032',b'27038',b'27770',b'30514',b'33711',b'36701',b'38501',b'39501',b'42001',b'42501',b'43001',b'43501',b'44001',b'44501',b'45001',b'45501',b'46001',b'47001',b'48001',b'49001',b'49201',b'49401',b'49601',b'49801',b'50001',b'50301',b'50601',b'51001',b'51251',b'51501',b'51751',b'52001',b'52251',b'52501',b'52751',b'53001',b'53126',b'53251',b'53376',b'53501',b'53626',b'53751',b'53876',b'54001',b'54126',b'54251',b'54376',b'54501',b'54626',b'54751',b'54876',b'55001',b'55151',b'55301',b'55451',b'55601',b'55751',b'56001',b'56251',b'57001',b'57501',b'58001',b'58101',b'58201',b'58301',b'58401',b'58501',b'58601',b'58701',b'58801',b'59001',b'59101',b'59201',b'59301',b'59401',b'59501',b'59601',b'59701',b'60001',b'60301',b'60601',b'61001',b'61101',b'61201',b'61301',b'61401',b'61501',b'61601',b'61701',b'61801',b'61901',b'62001',b'62301',b'62601',b'63001',b'63301',b'63601',b'64001',b'64126',b'64251',b'64376',b'64501',b'64626',b'64751',b'64876',b'65001',b'65501',b'66001',b'66351',b'66701',b'67001',b'67251',b'67501',b'67751',b'68001',b'68201',b'68401',b'68601',b'68801',b'69001',b'69126',b'69251',b'69376',b'69501',b'69626',b'69751',b'69876',b'70001',b'70501',b'71001',b'71201',b'71401',b'71601',b'71801',b'72001',b'72501',b'73001',b'73126',b'73251',b'73376',b'73501',b'73626',b'73751',b'73876',b'74001',b'75001',b'75141',b'75281',b'75421',b'75561',b'75701',b'75851',b'76001',b'76334',b'76667',b'77001',b'77334',b'77667',b'78001',b'78501',b'79001',b'80001',b'80501',b'81001',b'81251',b'81501',b'81751',b'82001',b'82501',b'83001',b'84001',b'84151',b'84301',b'84451',b'84601',b'84751',b'84901',b'85001',b'86001',b'86161',b'86321',b'86481',b'86641',b'86801',b'87001',b'88001',b'88334',b'88667',b'89001',b'89143',b'89285',b'89427',b'89569',b'89711',b'89853',b'90001',b'90201',b'90401',b'90601',b'90801',b'91001',b'91201',b'91401',b'91601',b'91801',b'92001',b'92101',b'92201',b'92301',b'92401',b'92501',b'92601',b'92701',b'93001',b'93101',b'93201',b'94001',b'94201',b'94401',b'94601',b'94801',b'95001',b'95201',b'95401',b'95601',b'95801',b'96001',b'96201',b'96401',b'97001',b'97151',b'97301',b'97451',b'97601',b'97751',b'97901',b'98051',b'98201',b'98351',b'98501',b'99001',b'99151',b'99301',b'99451',b'99601',b'99751',b'101001',b'101151',b'101301',b'101451',b'101601',b'101751',b'101901',b'102051',b'102201',b'102351',b'102501',b'102651',b'102801',b'102951',b'103101',b'103251',b'103401',b'104001',b'104151',b'104301',b'104451',b'104601',b'104751',b'104901',b'105051',b'105201',b'105351',b'105501',b'105651',b'105801',b'105951',b'106101',b'106251',b'106401',b'106551',b'106701',b'106851',b'107001',b'107151',b'107301',b'107451',b'107601',b'108001',b'108151',b'108301',b'108451',b'108601',b'108751',b'108901',b'109051',b'109201',b'109351',b'109501',b'109651',b'109801',b'109951',b'110101',b'111001',b'112001',b'113001',b'113151',b'113301',b'114001',b'114201',b'114401',b'114601',b'114801',b'115001',b'115201',b'116001',b'116256',b'116456',b'116656',b'116856',b'117056',b'117256',b'117456',b'117656',b'117856',b'118056',b'118256',b'118456',b'120001',b'120201',b'120401',b'120601',b'124001',b'124201',b'124401',b'124601',b'124801',b'125001',b'125201',b'126001',b'126201',b'126401',b'126601',b'126801',b'128001',b'128201',b'128401',b'130001',b'130201',b'130401',b'130601',b'132001',b'134001',b'134201',b'134401',b'134601',b'134801',b'135001',b'135201',b'136001',b'136201',b'136401',b'136601',b'136801',b'137001',b'137201',b'137401',b'137601',b'138001',b'138201',b'138401',b'138601',b'138801',b'139001',b'139201',b'139401',b'139601',b'139801',b'140001',b'140201',b'140401',b'140601',b'140801',b'141001',b'141201',b'141401',b'141601',b'141801',b'142001',b'142201',b'143001',b'143201',b'143401',b'143601',b'144001',b'146001',b'146201',b'146401',b'146601',b'146801',b'147001',b'147201',b'148801',b'149001',b'149201',b'149401',b'150801',b'151001',b'151201',b'151401',b'151601',b'151801',b'152001',b'152201',b'152401',b'155001',b'155201',b'155401',b'155801',b'160001',b'160201',b'160401',b'160601',b'160801']
# Single linear scan of the same anchored marker grammar; no skipped payloads.
# Exact requested marker multiplicity and order remain fail-closed.
found={k:[] for k in markers}
assert len(found)==len(markers)
for match in re.finditer(rb'^[ ]{8,9}// GUI(\d+)(?:-|'+chr(0x2013).encode()+rb')\d+.*$',b,re.M):
 k=match[1]
 if k in found:found[k].append(match.start())
assert all(len(found[k])==1 for k in markers)
cuts=[found[k][0] for k in markers]
assert cuts==sorted(set(cuts))
end=b.rindex(b"        assert.deepEqual(errors, [], label+' page exceptions');")
scaffold=b[:b.index(b'        // GUI1181 fail-fast readiness probe')]
h0=b.index(b'        async function open995Search(')
h1=b.index(b'        // GUI13780 R2:',h0)
helper=b[h0:h1]
tail=b[end:]
assert sha(scaffold)==p['commonSha'] and sha(helper)==p['helperSha'] and sha(tail)==p['tailSha']
whole=[b[:cuts[0]]]+[b[a:z] for a,z in zip(cuts,cuts[1:]+[end])]
assert b''.join(whole)+tail==b
assert len(whole)==len(p['shards'])==432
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
