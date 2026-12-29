import sys,json,hashlib
from pathlib import Path
assert len(sys.argv)==5
plan,proof,device,batch=sys.argv[1:]
assert device in ('desktop','Android emulated') and batch.isdigit()
q=json.loads(Path(plan).read_bytes()); raw=Path(proof).read_bytes();p=json.loads(raw)
assert q['schema']=='atlantis-batch-plan-v1' and q['partitionSha256']==hashlib.sha256(raw).hexdigest()
assert q['sourceSha']==p['sourceSha']==p['reconstructedSha']
b=q['batches']; sh=p['shards']; assert q['allShards']==len(sh)>0
assert [x['id'] for x in b]==list(range(len(b))) and [x['id'] for x in sh]==list(range(len(sh)))
assert [j for x in b for j in x['shards']]==list(range(len(sh)))
for x in b:
 assert x['shards'] and x['expectedPass']==sum(sh[j]['expectedPass'] for j in x['shards']) and x['expectedCheck']==sum(sh[j]['expectedCheck'] for j in x['shards'])
assert q['totalPassPerDevice']==sum(x['expectedPass'] for x in b) and q['totalCheckPerDevice']==sum(x['expectedCheck'] for x in b)
i=int(batch);assert 0<=i<len(b)
print(' '.join(str(j) for j in b[i]['shards']))
