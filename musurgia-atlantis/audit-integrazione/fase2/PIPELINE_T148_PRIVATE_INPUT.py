"""Optional private input gate; never publishes the bundle or its contents."""
import hashlib, json, pathlib, os, sys, zipfile, io, collections, urllib.request, urllib.parse
import PIPELINE_T148_HANDOFF as index
EXPECTED="77c18fee3afee3ac248027a3a6e04a9912ef6d695d2602e2e0bfcf038d91e426"
LIMIT=8*1024*1024
BASE="ATLANTIS_T37-T44_SHADOW.json"
LAST="ATLANTIS_T141-T148_LEDGER.json"
def digest(b):return hashlib.sha256(b).hexdigest()
def require(ok, reason):
    if not ok:raise ValueError(reason)
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):raise ValueError("redirect rejected")
def get_bundle(url):
    u=urllib.parse.urlsplit(url)
    require(u.scheme=="https" and u.hostname and not u.username and not u.password,"private HTTPS URL required")
    # The URL is explicitly configured by the repository owner. Never log it.
    with urllib.request.build_opener(NoRedirect()).open(url,timeout=60) as r:
        data=r.read(LIMIT+1)
    require(len(data)<=LIMIT,"archive too large")
    return data
def verify(data):
    require(digest(data)==EXPECTED,"archive digest mismatch")
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        names=z.namelist()
        require(len(names)==15 and len(set(names))==15,"invalid members")
        require(sum(i.file_size for i in z.infolist())<64*1024*1024,"invalid unpacked size")
        def read(name):return z.read(name)
        b=read(BASE);last=read(LAST)
        require(digest(b)==index.BASE_SHA and digest(last)==index.LEDGER_SHA,"base or last pin mismatch")
        shadow=json.loads(b); ledger=json.loads(last)
        pins=ledger["previous_ledgers_sha256"]
        require(set(names)=={BASE,LAST,*pins},"archive members differ from pin chain")
        rows=shadow["records"]; by={r["position"]:r for r in rows}
        require(len(rows)==len(by)==index.N and set(by)==set(range(1,index.N+1)),"invalid corpus")
        require(len({r["source_id"] for r in rows})==index.N,"duplicate source ID")
        checks=collections.defaultdict(dict); counts=[]
        for name,pin in [*pins.items(),(LAST,index.LEDGER_SHA)]:
            raw=read(name);require(digest(raw)==pin,"ledger digest mismatch")
            d=json.loads(raw); seen=set()
            for r in d["reviews"]:
                p=r["position"]
                require(p in by and r["source_id"]==by[p]["source_id"] and p not in seen,"source mismatch")
                seen.add(p)
                require(not(r.get("active") or r.get("canonical_approved")),"unexpected active approval")
                facets={**r.get("verified_facets",{}),**r.get("new_verified_facets",{}),**({"genre":r["genre"]} if r.get("genre") else {}),**({"organico_generale":r["scoring"]} if r.get("scoring") else {})}
                for k,v in facets.items():
                    require(k in index.FACETS and (k not in checks[p] or checks[p][k]==v),"conflicting historical facet")
                    checks[p][k]=v
            counts.append(len(seen))
        masks=bytes(sum(1<<i for i,k in enumerate(index.FACETS) if k in checks[p])+(16 if by[p]["holds"] else 0)+(32 if by[p]["conflict_flags"] else 0) for p in range(1,index.N+1))
        require(masks==index.decode(index.MASK,"fbf7a63d09c667643af35f4ac8c26dcb615480eeedb9c79d9b1ad7ec0cd7cc92"),"index differs from private evidence")
        group_ids={}
        import struct
        groups=struct.pack("<"+"H"*index.N,*(group_ids.setdefault((by[p]["author"],by[p]["heading_raw"]),len(group_ids)+1) for p in range(1,index.N+1)))
        require(groups==index.decode(index.GROUPS,"7d92dbb9e9c8b488d2a845f433ebead380eba51f5b6d647f1ac974815bf100ff"),"group index mismatch")
        # Existing CI RAW for Lot02/03: verify position, source ID and four literal fields.
        ci=pathlib.Path(__file__).parent
        n=0; differences=0
        for file in ["FLAMINIO_LOTTO02_500_RAW_2026-11-28.json","FLAMINIO_LOTTO03_500_RAW_2026-11-28.json"]:
            for r in json.loads((ci/file).read_text())["records"]:
                p=r["position"]; v=by[p]; x=r["original_csv"]
                require(r["source_id"]==v["source_id"],"remote RAW source identity differs")
                for a,b in [("compositore","author"),("genere_forma_flaminio","heading_raw"),("brano_originale","title_raw"),("link_spiegazione","guide_raw")]:
                    if x[a]!=v[b]:differences+=1
                n+=1
        require(n==1000,"unexpected remote RAW coverage")
        return {"status":"PRIVATE_EVIDENCE_RECONCILED" if not differences else "BLOCKED_LITERAL_DIFFERENCES","archive_sha256":EXPECTED,
                "ledgers":len(counts),"ledger_review_rows":sum(counts),"positions":index.N,"historical_check_pairs":sum(map(len,checks.values())),
                "remote_raw_positions":n,"literal_differences":differences,
                "canonical_approvals":0,"new_musicological_validations":0,"raw_exported":False,
                "lot03_editorial_closure":False,"next_lot_authorized":False}
def main():
    dest=pathlib.Path("audit-output/t148-handoff/private-input.json")
    dest.parent.mkdir(parents=True,exist_ok=True)
    url=os.getenv("ATLANTIS_PRIVATE_INPUT_URL","")
    if len(sys.argv)==2 or url:
        try:
            data=pathlib.Path(sys.argv[1]).read_bytes() if len(sys.argv)==2 else get_bundle(url)
            report=verify(data)
        except Exception:
            # Do not expose secrets, raw payload, or exceptions containing URL.
            report={"status":"BLOCKED_PRIVATE_INPUT_CHECK_FAILED","canonical_approvals":0}
    else:report={"status":"BLOCKED_NO_PRIVATE_INPUT_CONFIGURED","canonical_approvals":0}
    dest.write_text(json.dumps(report,indent=2)+"\n")
    msg="Private evidence gate: "+report["status"]+"; no canonical approvals."
    print(msg)
    if os.getenv("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"],"a") as f:f.write("\n"+msg+"\n")
    if report["status"] in ("BLOCKED_PRIVATE_INPUT_CHECK_FAILED","BLOCKED_LITERAL_DIFFERENCES"):sys.exit(1)
if __name__=="__main__":main()
