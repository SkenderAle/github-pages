"""Cross-check public archived RAW against private-shadow fingerprints.
No publication of private rows, no identity merge, no independent musicological approval.
"""
import csv, json, hashlib, pathlib, os, sys
from PIPELINE_T148_HANDOFF import decode, MASK, FACETS
ROOT=pathlib.Path(__file__).resolve().parent
KEYS=("source_id","author","heading_raw","title_raw","guide_raw","catalogue_raw")
RAW_KEYS=("id_sorgente","compositore","genere_forma_flaminio","brano_originale","link_spiegazione","numero_originale")
PINS=[
("02e38b51a3828b4abab6a1b794a863ce0e93f12804f5c32cfe635f08bc5bf522","9f864395045a19cb5ce0419b6495e9acf57e9b904b4b84977a194ef222876d2c","ca4809c4d3e2075da73e93bd3cd6c5fe7c40d8459c9821509c736cfe4e263f60","5451130cdc3fadc65ae2408527967976480363ddc704aa4f45278c441f9f4e8f","3ec6c565cf5b988b5f104fd78bc51732387b093e477f0d1a6777a2237cad38a8","27b72a9d58672ecc49fd938c066d58ec194eeb5383e90ecdd7cdebfad0df9594"),
("ce65fd9934b62db6e5293dd5b454c4fa6ab41132e43614cef05df2db4b62e730","b46381ea1224c46cde22a3f01976e331c53ade6dafdfa4e10e39dc5ffa8a8158","45bcb22249ea0682651eb671ffcc2b6accf67fb799cd36acbdb9691e0fa8ad89","e0788c4334b45eb7511e1369b403105a7ee0e4f8512f3e722638b6bdaf87d67e","bd1fbba592f46233706df2e1419c1e041fbacf104a015045c9e4ca7469ec4743","88e5be22fe061f75869a4b01c5c824f338492e4a4e02557b1ddd68bb001fb23c"),
("fc331db08f6627affce1c9cc1c1a4aec702574cf3c81f95d273e0c463f4f4c38","46abb50e2a23ee2f5c97071b83da7fffa58fafe23ba9257df462f724d4f20c6e","228b2dff32e1772f938e73d2c78f2dca77bbbc7071f51a59675ffcde704e4894","a3c3640a9cf160356aa2ba5db0e82f7e2012a6185666feb3ec0e129d8370e164","713358327a17026a9ddd6ce04c7a58d2b861002d73c7ce7df118486caba47501","4afd045e66bd91092feded0a15471c82e3e69eea26173048d09c6d1bf6c9f15f")]
def fingerprint(values):
    return hashlib.sha256(json.dumps(values,ensure_ascii=False,separators=(",",":")).encode("utf-8")).hexdigest()
def read_lot(n):
    if n==1:
        with (ROOT.parent/"FLAMINIO_LINKATI_LOTTO01_500_RECORD_RAW_2026-11-12.csv").open(encoding="utf-8-sig",newline="") as f:
            return sorted([(int(r["posizione_linkati"]),r) for r in csv.DictReader(f)])
    doc=json.loads((ROOT/f"FLAMINIO_LOTTO0{n}_500_RAW_2026-11-28.json").read_text(encoding="utf-8"))
    out=[]
    for r in doc["records"]:
        x=r["original_csv"]
        if r["source_id"]!=x["id_sorgente"] or r["position"]!=int(x["posizione_linkati"]):raise ValueError("wrapper identity mismatch")
        out.append((r["position"],x))
    return sorted(out)
def main():
    masks=decode(MASK,"fbf7a63d09c667643af35f4ac8c26dcb615480eeedb9c79d9b1ad7ec0cd7cc92")
    lots=[]; seen=set(); queue=[]; blocked=0; full=0
    for n in range(1,4):
        rows=read_lot(n)
        assert [p for p,r in rows]==list(range((n-1)*500+1,n*500+1))
        ids={r["id_sorgente"] for p,r in rows}
        assert len(ids)==500 and not ids&seen
        seen|=ids
        results={k:fingerprint([r[rk] for p,r in rows])==pin for k,rk,pin in zip(KEYS,RAW_KEYS,PINS[n-1])}
        matched=all(results.values())
        for p,r in rows:
            m=masks[p-1]
            if m&48:blocked+=1
            elif m&15==15:full+=1
            elif matched:
                queue.append({"position":p,"source_id":r["id_sorgente"],"lot":n,"missing_historical_facets":[k for i,k in enumerate(FACETS) if not m&(1<<i)],"status":"ADVISORY_ONLY_PENDING_EDITORIAL_AND_EVIDENCE"})
        lots.append({"lot":n,"positions":len(rows),"fields":results,"literal_match_all_six_fields":matched})
    report={"schema":"atlantis-t148-raw-crosswalk-v1","archive_sha256":"77c18fee3afee3ac248027a3a6e04a9912ef6d695d2602e2e0bfcf038d91e426","positions_checked":len(seen),"lot_checks":lots,"matching_positions":sum(l["positions"] for l in lots if l["literal_match_all_six_fields"]),"unavailable_raw_positions":7412-len(seen),"blocked_positions_in_raw":blocked,"four_checks_in_raw_unblocked":full,"advisory_queue":queue,"canonical_approvals":0,"new_musicological_validations":0,"private_archive_imported":False}
    dest=pathlib.Path("audit-output/t148-handoff");dest.mkdir(parents=True,exist_ok=True)
    (dest/"raw-crosswalk.json").write_text(json.dumps(report,indent=2)+"\n")
    lines=["# T148 RAW crosswalk",f"Positions checked: {len(seen)}; exact matches (six fields): {report['matching_positions']}; advisory queue: {len(queue)}; blocked: {blocked}; four historical checks: {full}."]
    for l in lots:lines.append("Lot %d: %s"%(l["lot"],", ".join(k+("=PASS" if v else "=MISMATCH") for k,v in l["fields"].items())))
    lines.append("Canonical approvals: 0. Remaining 5912 RAW not available in repository.")
    msg="\n".join(lines)+"\n";print(msg)
    if os.getenv("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"],"a") as f:f.write("\n"+msg)
    if report["matching_positions"]!=1500:sys.exit(1)
if __name__=="__main__":main()
