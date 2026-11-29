#!/usr/bin/env python3
"""Resumable source screening, metadata only. Network is OFF by default.
Requires a reviewed access policy, explicit execution flag and a preflight plan.
No retries during a run; no bypass of redirects, robots or HTTP restrictions.
"""
import argparse, hashlib, json, re, time, tempfile, unicodedata
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.error import HTTPError
from urllib.robotparser import RobotFileParser
AGENT="MusurgiaAtlantisMetadataLinkAudit/1.0"
HOST="www.flaminioonline.it"
def require(ok,msg):
    if not ok: raise ValueError(msg)
def read(p): return json.loads(p.read_text(encoding="utf-8"))
def pinned(directory,pin):
    name=pin["file"];require(Path(name).name==name,"Unsafe file path")
    b=(directory/name).read_bytes()
    require(hashlib.sha1(b"blob "+str(len(b)).encode()+b"\0"+b).hexdigest()==pin["sha"],"Pin mismatch "+name)
    return json.loads(b)
def digest(obj): return hashlib.sha256(json.dumps(obj,ensure_ascii=False,sort_keys=True,separators=(",",":")).encode()).hexdigest()
def allowed_url(url):
    u=urlsplit(url)
    return u.scheme=="https" and u.netloc==HOST and u.path.startswith("/Guide/") and not u.fragment
def plan_remaining(bindings,prior):
    urls={r["url"] for r in bindings["rows"]}
    seen={p["url"] for report in prior for p in report["pages"] if p.get("http")==200}
    require(seen<=urls,"Unknown archived URL")
    return sorted(urls-seen)
# V15: verified archival accounting and resumable, offline-only planning.
# Each successful URL is accountable for every associated source row.
def verified_coverage(bindings,prior):
    expected={}
    ids={}
    for r in bindings["rows"]:
        sid=r["source_id"];u=r["url"]
        require(sid not in ids,"Duplicate binding "+sid)
        ids[sid]=r;expected.setdefault(u,set()).add(sid)
    successful=set();covered=set();failed=set()
    valid_status={"TITLE_PRESENT_IN_GUIDE_REVIEW_SCOPE","GUIDE_CONTENT_SCOPE_REVIEW","HOLD_PRESERVED"}
    for report in prior:
        require(report["status"]=="DIRECT_GUIDE_SCREENING_NOT_IDENTITY_CERTIFICATION","Invalid report status")
        require(report["records"]==len(report["rows"]) and report["selected_urls"]==len(report["pages"]),"Report count mismatch")
        pages={p["url"]:p for p in report["pages"]}
        require(len(pages)==len(report["pages"]),"Duplicate page in report")
        require(report["successful_urls"]==sum(p.get("http")==200 for p in pages.values()),"Success count mismatch")
        rows={}
        for row in report["rows"]:
            sid=row["source_id"];u=row["url"]
            require(sid in ids and ids[sid]["url"]==u and u in pages,"Unexpected source row")
            require(row["disposition"]==ids[sid]["disposition"] and row["guide_scope"]==ids[sid]["guide_scope"],"Changed source disposition or scope")
            require(row.get("manual_identity") is False,"Screening is not identity acceptance")
            per=rows.setdefault(u,{})
            require(sid not in per,"Duplicate source row in checkpoint")
            per[sid]=row
        for u,page in pages.items():
            require(u in expected and set(rows.get(u,{}))==expected[u],"Incomplete or unknown guide coverage "+u)
            require(page["rows"]==len(expected[u]),"Page row count mismatch")
            if page.get("http")==200:
                require(page.get("final_url")==u,"Unexpected final URL")
                require(u not in successful,"Duplicate successful URL "+u)
                for sid,row in rows[u].items():
                    require(row["status"] in valid_status,"Invalid successful screening state")
                    require((row["status"]=="HOLD_PRESERVED")== (ids[sid]["disposition"]=="HOLD"),"HOLD status mismatch")
                successful.add(u);covered.update(expected[u]);failed.discard(u)
            else:
                require(u not in successful,"Failed attempt after archived success")
                require(all(row["status"]=="FETCH_FAILED_NOT_VERIFIED" for row in rows[u].values()),"Failed request claimed verified")
                failed.add(u)
    return {"total_urls":len(expected),"total_records":len(ids),"checked_urls":len(successful),"checked_records":len(covered),"pending_urls":sorted(set(expected)-successful),"pending_records":len(ids)-len(covered),"failed_pending_urls":sorted(failed),"covered_source_ids":sorted(covered)}
def resume_report(manifest,bindings,ledger,prior,plan):
    coverage=verified_coverage(bindings,prior)
    require(coverage["total_urls"]==manifest["urls"] and coverage["total_records"]==manifest["records"],"Manifest totals differ")
    lm={r["source_id"]:r for r in ledger["rows"]}
    require(len(lm)==len(ledger["rows"])==manifest["records"],"Ledger size")
    require(all(lm.get(r["source_id"],{}).get("provenance",{}).get("link_spiegazione")==r["url"] and lm[r["source_id"]]["disposition"]==r["disposition"] for r in bindings["rows"]),"Ledger mismatch")
    limit=manifest["network"]["maxPerTranche"]
    require(type(limit) is int and 1<=limit<=60,"Invalid tranche limit")
    pending=coverage["pending_urls"]
    tranches=[{"number":i//limit+1,"urls":pending[i:i+limit]} for i in range(0,len(pending),limit)]
    require(plan=={"lot":manifest["lot"],"tranches":tranches},"Stale or altered preflight plan")
    return {"schema":"atlantis-source-resume-v1","lot":manifest["lot"],"manifest_digest":digest(manifest),"plan_digest":digest(plan),"archive_digests":[digest(p) for p in prior],**coverage,"tranches":[{"number":t["number"],"count":len(t["urls"]),"digest":digest(t["urls"])} for t in tranches],"network":"OFFLINE_ONLY","identity_certification":False,"next_lot_allowed":False}
def test_resume():
    u="https://"+HOST+"/Guide/Test.html";v="https://"+HOST+"/Guide/Other.html"
    b={"rows":[{"source_id":s,"url":x,"disposition":"HOLD" if s=="a" else "IDENTITY_CANDIDATE","guide_scope":"fixture"} for s,x in [("a",u),("b",u),("c",v)]]}
    def report(url,success):
        rows=[{**r,"manual_identity":False,"status":("HOLD_PRESERVED" if r["disposition"]=="HOLD" else "TITLE_PRESENT_IN_GUIDE_REVIEW_SCOPE") if success else "FETCH_FAILED_NOT_VERIFIED"} for r in b["rows"] if r["url"]==url]
        page={"url":url,"rows":len(rows),**({"http":200,"final_url":url} if success else {"error":"fixture"})}
        return {"status":"DIRECT_GUIDE_SCREENING_NOT_IDENTITY_CERTIFICATION","records":len(rows),"selected_urls":1,"successful_urls":int(success),"pages":[page],"rows":rows}
    f=report(u,False);s=report(u,True);t=report(v,True)
    require(verified_coverage(b,[f])["pending_records"]==3,"Failure must stay pending")
    require(verified_coverage(b,[f,s])["pending_urls"]==[v],"Successful retry covers shared rows")
    require(verified_coverage(b,[f,s,t])["pending_records"]==0,"Complete coverage")
    broken={**s,"rows":s["rows"][:1],"records":1}
    for reports in ([s,s],[broken],[s,f],[{**s,"rows":[{**s["rows"][0],"manual_identity":True},s["rows"][1]]}]):
        try: verified_coverage(b,reports)
        except ValueError: pass
        else: raise AssertionError("Invalid checkpoint accepted")
    print("SOURCE_RESUME_SELFTEST PASS")
class Text(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True);self.skip=0;self.title=False;self.head=[];self.body=[]
    def handle_starttag(self,t,a):
        if t in ("script","style"): self.skip+=1
        if t=="title": self.title=True
    def handle_endtag(self,t):
        if t in ("script","style"): self.skip=max(0,self.skip-1)
        if t=="title": self.title=False
    def handle_data(self,s):
        if self.skip: return
        self.body.append(s)
        if self.title: self.head.append(s)
def norm(s):
    return "".join(c.lower() for c in unicodedata.normalize("NFD",str(s or "")) if c.isalnum())
def title(s): return norm(re.sub(r"\s*\([^)]*\)\s*$","",re.sub(r"^\s*(?:n\.\s*)?\d+[.,)]?\s+","",str(s or ""),flags=re.I)))
def screen(url,items,ledger,html):
    p=Text();p.feed(html);head=" ".join(" ".join(p.head).split());body=norm(" ".join(p.body));h=norm(head);rows=[]
    for r in items:
        raw=ledger[r["source_id"]]["provenance"]
        names=[title(t) for t in [r.get("target_title"),r.get("original_title"),raw.get("parte")] if t];names=[t for t in names if len(t)>=4]
        hit=any(t in body for t in names);cat=str(r.get("catalogue") or "").strip()
        rows.append(dict(source_id=r["source_id"],url=url,disposition=r["disposition"],guide_scope=r["guide_scope"],expected_title=r.get("target_title") or r.get("original_title"),catalogue=cat,page_title=head,body_title_match=hit,heading_title_match=any(t in h for t in names),catalogue_literal_match=norm(cat) in body if cat else None,index_label_literal_match=any(norm(t) in body for t in r.get("index_labels",[]) if len(norm(t))>12),status="HOLD_PRESERVED" if r["disposition"]=="HOLD" else "TITLE_PRESENT_IN_GUIDE_REVIEW_SCOPE" if hit else "GUIDE_CONTENT_SCOPE_REVIEW",manual_identity=False))
    return head,rows
class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self,*a,**k): return None
def fetch(url,limit=2_000_000):
    req=Request(url,headers={"User-Agent":AGENT,"Accept":"text/html,text/plain"})
    with build_opener(NoRedirect()).open(req,timeout=12) as r:
        require(r.status==200,"Unexpected HTTP status")
        b=r.read(limit+1);require(len(b)<=limit,"Response exceeds limit")
        return b,r.headers.get_content_charset() or "utf-8"
def validate_policy(policy,urls):
    require(policy.get("mode")=="approved" and policy.get("reviewer") and policy.get("permission_reference") and policy.get("reviewed_terms_reference"),"Explicit reviewed source access policy required")
    require(policy.get("host")==HOST,"Host mismatch")
    require(2<=policy.get("delay_seconds",0)<=60,"Delay must be 2–60 seconds")
    require(1<=policy.get("max_urls",0)<=60 and len(urls)<=policy["max_urls"],"Tranche exceeds policy")
    require(all(allowed_url(u) for u in urls),"URL outside allowed scope")
def robots(urls):
    try: b,_=fetch("https://"+HOST+"/robots.txt",200_000)
    except HTTPError as e:
        if e.code==404: return "not_published",0
        raise
    lines=b.decode("utf-8",errors="strict").splitlines()
    # Python robotparser does not fully implement wildcard/longest-match extensions.
    # Refuse wildcard/end-anchored path directives instead of misreading them.
    require(not any(re.match(r"\s*(allow|disallow)\s*:",l,re.I) and re.search(r"[*$]",l.split("#")[0].split(":",1)[1]) for l in lines),"Robots extension requires manual review")
    rp=RobotFileParser();rp.parse(lines)
    require(all(rp.can_fetch(AGENT,u) and rp.can_fetch("*",u) for u in urls),"Robots disallow selected path")
    delays=[rp.crawl_delay(AGENT),rp.crawl_delay("*")]
    rates=[rp.request_rate(AGENT),rp.request_rate("*")]
    return "checked",max([0]+[v for v in delays if v]+[r.seconds/r.requests for r in rates if r and r.requests])
def run(directory,manifest,plan,policy,out,tranche,execute=False):
    b=pinned(directory,manifest["bindings"]);l=pinned(directory,manifest["ledger"]);prior=[pinned(directory,p) for p in manifest["prior"]]
    resume=resume_report(manifest,b,l,prior,plan)
    remaining=resume["pending_urls"];require(plan["lot"]==manifest["lot"],"Lot mismatch")
    flat=[u for t in plan["tranches"] for u in t["urls"]];require(flat==remaining,"Stale or altered plan")
    require(1<=tranche<=len(plan["tranches"]),"Invalid tranche");urls=plan["tranches"][tranche-1]["urls"]
    info=dict(lot=manifest["lot"],tranche=tranche,selected_urls=len(urls),plan_digest=digest(plan))
    if not execute:
        if out:
            out.parent.mkdir(parents=True,exist_ok=True)
            with out.open("x",encoding="utf-8") as f: json.dump(resume,f,ensure_ascii=False,indent=2);f.write("\n")
        print("SOURCE_RESUME "+json.dumps({k:v for k,v in resume.items() if k not in ("pending_urls","covered_source_ids","failed_pending_urls")}));return
    require(manifest["network"]["mode"]=="approved","Manifest network mode not approved")
    validate_policy(policy,urls)
    require(not out.exists(),"Checkpoint already exists")
    groups={u:[r for r in b["rows"] if r["url"]==u] for u in urls};lm={r["source_id"]:r for r in l["rows"]}
    status,robot_delay=robots(urls);delay=max(policy["delay_seconds"],robot_delay,manifest["network"]["minDelayMs"]/1000);require(delay<=60,"Robots delay exceeds run policy")
    pages=[];rows=[];stop=None
    def checkpoint():
        obj={**info,"status":"DIRECT_GUIDE_SCREENING_NOT_IDENTITY_CERTIFICATION","scope":"Metadata screening only; no prose retained","selected_urls":len(pages),"records":len(rows),"successful_urls":sum(p.get("http")==200 for p in pages),"counts":dict(Counter(r["status"] for r in rows)),"pages":pages,"rows":rows,"robots":status,"permission_reference":policy["permission_reference"],"stop":stop,"unattempted":len(urls)-len(pages)}
        temp=out.with_suffix(out.suffix+".tmp");temp.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+"\n",encoding="utf-8");temp.replace(out)
    for u in urls:
        time.sleep(delay)
        try:
            data,charset=fetch(u);html=data.decode(charset,errors="replace")
            head,new=screen(u,groups[u],lm,html)
            pages.append(dict(url=u,final_url=u,http=200,page_title=head,bytes=len(data),rows=len(new)));rows.extend(new)
        except Exception as e:
            pages.append(dict(url=u,error=str(e),rows=len(groups[u])));rows.extend(dict(source_id=r["source_id"],url=u,disposition=r["disposition"],guide_scope=r["guide_scope"],status="FETCH_FAILED_NOT_VERIFIED",manual_identity=False) for r in groups[u])
            stop="STOP_ON_FIRST_FAILURE";checkpoint();break
        checkpoint()
    print("SOURCE_CHECKPOINT "+json.dumps({**info,"attempted":len(pages),"success":sum(p.get("http")==200 for p in pages),"stop":stop}))
    if stop: raise RuntimeError(stop)
def selftest():
    u="https://"+HOST+"/Guide/Test.html";v="https://"+HOST+"/Guide/Other.html"
    b={"rows":[{"url":u},{"url":v}]};require(plan_remaining(b,[{"pages":[{"url":u,"http":200}]}])==[v],"Resume")
    item={"source_id":"s","disposition":"HOLD","guide_scope":"fixture","target_title":"Ave Maria","catalogue":"Op. 1"}
    head,rows=screen(u,[item],{"s":{"provenance":{}}},"<title>Ave Maria</title><p>Op. 1 Ave Maria</p>")
    require(head=="Ave Maria" and rows[0]["body_title_match"] and rows[0]["status"]=="HOLD_PRESERVED" and not rows[0]["manual_identity"],"Screen")
    try: validate_policy({},[u])
    except ValueError: pass
    else: raise AssertionError("Policy bypass")
    require(not allowed_url("https://evil.example/Guide/Test.html") and not allowed_url("https://"+HOST+"@evil.example/Guide/Test.html"),"Host restriction")
    print("SOURCE_SELFTEST PASS; no network")
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("--selftest",action="store_true");p.add_argument("--manifest",type=Path);p.add_argument("--plan",type=Path);p.add_argument("--policy",type=Path);p.add_argument("--output",type=Path);p.add_argument("--tranche",type=int,default=1);p.add_argument("--execute",action="store_true");a=p.parse_args()
    if a.selftest: selftest();test_resume();return
    require(a.manifest and a.plan,"Manifest and plan required")
    require(not a.execute or (a.policy and a.output),"Policy and output required for execution")
    run(a.manifest.parent,read(a.manifest),read(a.plan),read(a.policy) if a.policy else {},a.output,a.tranche,a.execute)
if __name__=="__main__": main()
