"""Reuse old cataloguing witnesses as advisory precedents on reconciled RAW.
Strict matching; no new external verification, no activation or approvals."""
import json, pathlib, hashlib, re, unicodedata, collections, os
from PIPELINE_T148_RAW_CROSSWALK import read_lot
from PIPELINE_T148_HANDOFF import MASK, decode, FACETS
ROOT=pathlib.Path(__file__).resolve().parent
FILES=[
("LOTTO38_BEETHOVEN_24_OPERE_2026-11-10.json","95e48ca61fc6bd0a477abdb9cb9cc3fcd421c26d"),
("LOTTO45_25_SCHEDE_CANTATE_BACH_2026-11-11.json","1d6d79a174f67460f7ef812a8cc75d7325e1a554"),
("LOTTO46_35_SCHEDE_BACH_BWV21_50_2026-11-11.json","388b3844b5320ae176fff957712e0580e81c3d9d"),
("LOTTO47_35_SCHEDE_BACH_BWV51_80_2026-11-11.json","c24d0cc961673f5e59fa29005b207a2022ef7033"),
("LOTTO48_30_CANTATE_BWV81_110_TRE_VERSIONI_BWV82_2026-11-11.json","0e1e10afa10d1747958f9ab81f9fa6797c6f48c5"),
("LOTTO49_34_SCHEDE_BACH_BWV111_140_2026-11-11.json","43c7493f40212fb2f266444b547fe6c1ebbf9040"),
("LOTTO50_31_SCHEDE_BACH_BWV141_170_2026-11-11.json","647756da3c282ed6d421794623b40f95a47f65c7")]
def norm(v):
    return " ".join(unicodedata.normalize("NFC",str(v or "")).casefold().split())
def cat(v):
    # Keep suffixes, numbers and punctuation except spaces and periods.
    return re.sub(r"[.\s]","",norm(v))
def evidence_status(e):
    return " ".join(str(e.get(k) or "") for k in ("status","classification_status","evidence_status"))
def is_hold(e):
    return bool(e.get("attribution_hold") or re.search(r"hold|spurious|doubt|attribu",evidence_status(e),re.I))
def matches(e,r,composer):
    if composer=="beethoven":
        return (str(e.get("source_excel_row"))==r["riga_excel"] and cat(e.get("opus"))==cat(r["numero_originale"]) and bool(e.get("flaminio_explanation_url")) and e["flaminio_explanation_url"]==r["link_spiegazione"])
    if not e.get("bwv") or cat(e["bwv"])!=cat(r["numero_originale"]): return False
    incipit=e.get("incipit") or e.get("source_incipit")
    guide=e.get("guide_url") or e.get("flaminio_explanation_url")
    # A guide shared across versions is never proof alone: require literal incipit
    # or exact archived worksheet row together with the catalogue number.
    return bool((incipit and norm(incipit)==norm(r["brano_originale"])) or
                (guide and guide==r["link_spiegazione"] and e.get("source_excel_row") and str(e["source_excel_row"])==r["riga_excel"]))
def main():
    dest=pathlib.Path("audit-output/t148-handoff")
    cross=json.loads((dest/"raw-crosswalk.json").read_text())
    assert cross["matching_positions"]==1500
    masks=decode(MASK,"fbf7a63d09c667643af35f4ac8c26dcb615480eeedb9c79d9b1ad7ec0cd7cc92")
    allowed={x["position"] for x in cross["advisory_queue"]}
    records=[(p,r) for n in range(1,4) for p,r in read_lot(n)]
    archive=[]
    for file,pin in FILES:
        raw=(ROOT.parent/file).read_bytes()
        assert hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\0"+raw).hexdigest()==pin,file
        d=json.loads(raw)
        for e in d["entries"]:
            archive.append((file,pin,e,"beethoven" if file.startswith("LOTTO38") else "bach"))
    work=[]; warning=[]; unmatched=0; blocked=0; groups=collections.defaultdict(list)
    for p,r in records:
        a=norm(r["compositore"])
        composer="beethoven" if a=="beethoven, ludwig van" else "bach" if a=="bach, johann sebastian" else None
        if not composer: continue
        related=[(f,pin,e) for f,pin,e,c in archive if c==composer and cat(e.get("opus") if c=="beethoven" else e.get("bwv")) and cat(e.get("opus") if c=="beethoven" else e.get("bwv"))==cat(r["numero_originale"])]
        if not related:continue
        holds=[(f,e["id"]) for f,_,e in related if is_hold(e)]
        if holds:
            warning.append({"position":p,"source_id":r["id_sorgente"],"status":"ARCHIVED_ATTRIBUTION_WARNING","witnesses":holds})
            continue
        if p not in allowed or masks[p-1]&48:
            blocked+=1;continue
        found=[(f,pin,e) for f,pin,e in related if matches(e,r,composer)]
        if len(found)!=1:
            unmatched+=1
            if len(found)>1:warning.append({"position":p,"source_id":r["id_sorgente"],"status":"MULTIPLE_ARCHIVED_WITNESSES","witnesses":[[f,e["id"]] for f,_,e in found]})
            continue
        f,pin,e=found[0]
        # Scope must remain individual: preserve the archived witness status.
        if (e.get("composer_id") or e.get("author_id"))!=("pers:bach" if composer=="bach" else "pers:beethoven"):continue
        entry={"position":p,"source_id":r["id_sorgente"],"composer":composer,"archive":f,"archive_blob":pin,"entry_id":e["id"],"original_witness_status":evidence_status(e),"matching_method":"row_catalogue_guide" if composer=="beethoven" else "catalogue_incipit_or_row_guide","missing_historical_facets":[k for i,k in enumerate(FACETS) if not masks[p-1]&(1<<i)],"decision":"PENDING_EDITORIAL_REVIEW","active":False}
        work.append(entry);groups[(composer,f)].append(p)
    assert len({r["position"] for r in work})==len(work)
    assert all(r["position"] in allowed and not r["active"] for r in work)
    report={"schema":"atlantis-t148-archived-evidence-v1","archived_witnesses_examined":len(archive),"raw_positions":len(records),"advisory_matches":len(work),"by_composer":dict(collections.Counter(r["composer"] for r in work)),"archived_attribution_warnings":sum(r["status"]=="ARCHIVED_ATTRIBUTION_WARNING" for r in warning),"warnings":warning,"blocked_historical_positions":blocked,"unresolved_number_matches":unmatched,"matches":work,"groups":[{"composer":c,"archive":f,"positions":ps} for (c,f),ps in sorted(groups.items())],"new_musicological_validations":0,"canonical_approvals":0}
    (dest/"archived-evidence.json").write_text(json.dumps(report,indent=2,ensure_ascii=False)+"\n")
    summary={k:v for k,v in report.items() if k not in ("warnings","matches","groups")}
    msg="T148_ARCHIVED_EVIDENCE "+json.dumps(summary,ensure_ascii=False)
    print(msg)
    if os.getenv("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"],"a") as f:f.write("\n"+msg+"\n")
if __name__=="__main__":main()
