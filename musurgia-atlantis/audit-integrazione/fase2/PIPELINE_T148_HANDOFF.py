"""Audit-only handoff from the local T37–T148 shadow registers.
No RAW, titles, author names, source text, or individual evidence published.
A historical check bit is NOT an editorial approval or a canonical binding.
"""
import base64, collections, hashlib, json, pathlib, struct, zlib, os, sys
N=7412
BASE_SHA="1b7c4b1c3a5c89909c879ae3393ed8ea19f41d172f5f5745cf71550e006000c0"
LEDGER_SHA="5f5fd9708dfc30499d58126edca8343b210ae3778aad0983c55153d2c6c6942b"
FACETS=("genre","organico_generale","raccolta_versione","identita_catalografica")
# One byte per position: 4 historical-check bits, HOLD bit, conflict bit.
MASK="eNrVWeuWoyAMTqFnpLrnND/c078+wr7/0y0JBIKiYnU7s58d5BIuQshtpmmawCOkF8JG+OwwSGGwOc9FSdJr2ZoaYN4+hGRIEy3REQwaMBExo2kwU3Zcpgr00wFPiRDnFhrEL/jKgJjSwwXj50NDqUEPU4DLxRbRdGnujOPn4dzDJ0VV/t5iEWDKfiV02yCYU6vuDUsbdgDfC5OZomSNGkMzL9y2AbfPwF6PiUTBMeYL16Kz8W06A51mN6pRJV/sulDdcV/DGWkzoWJxIQoOzIdm+r6Xw6OWktHzAl1mXf5RolefAbwqEQiSBU1QAQgVZfiXrvXql/wwmAqaOuLFPAgnaYl/p5+7zyTxAv/5lAqeiSMb+7RnheSbe0ZkcQ/uFAWmHfgOTFl/fRKuljeHwB/Lj+k3eoNcVee2GFarukLPSWP8U4pPi/xMrcdA851XL1oB038jNJSlUbZWTC5gFuYfbpgFdlHjjSXpML/zURQh7gmQcGcabk3S5nML4AhuswW+MVR9o1uFc5vp6OQqszkWdzgawxg4cbpNjFt8c4UvrIhlxLbv+py4cpK4gjH31J3fG1zbNnDu3RteCG6TDM+wrrC+WLl7zpP2ZM7o3ZXeeIRTXwR8nQfKMEiPjIgpLy/doTbIZrmFohFBZgCJiy7XdnVamoaasmmopp//XYF97tkREMnr0xoyCqQ+K/V0r3pTXMBorgR97sSMb74+G/jlh4m88Hv0wDHnVXY1t8jkN+1+SvOgoTxmlG3VfG36sb7S0Tl07K+wfzLe796buN9fdw+/lvHuf90ojy/Ry9d5BHK4R1AlUVBf7l71RB4PeKBXq3NVLGV0O2496WRfIPEz4FEHH3fCA3oyGGDWgnopsD4fNgloScRkzOGSII7BrDhJZ9RxtldgZrmA/WcAsKDzLZoDMv0OSPdji9agABlMfy6wchG3FW8MxIE6ry0r6pBTFWOosHA+1Gi47UZlQ6AXt6UvlhYtNNdqaUDgWhAONsK8kBjaVI2gd/b4xN69edqHToeS4SSC1ir9UIknNdl/s32v+6r7rVBpave9D3rp55GdahX43tyxQyEoJ1Y9R1NMDJfEiEnKh+msClJayUARupzFAa1QQ6DhsrXDc3g+n/bZ9g+Qa1yemeiCRn2Dq1uM5no3ckOHVLQBLLckCJgsZq6MJ8IHPc531ZU5GoKdWPesCKwylqL3g8e1aQY7m2tT/QeKlGydk2rX1N+Nv87Rc7U="
GROUPS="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"
def decode(s,digest):
    b=zlib.decompress(base64.b64decode(s,validate=True))
    assert hashlib.sha256(b).hexdigest()==digest, "handoff digest mismatch"
    return b
def main():
    masks=decode(MASK,"fbf7a63d09c667643af35f4ac8c26dcb615480eeedb9c79d9b1ad7ec0cd7cc92")
    packed=decode(GROUPS,"7d92dbb9e9c8b488d2a845f433ebead380eba51f5b6d647f1ac974815bf100ff")
    assert len(masks)==N and len(packed)==N*2 and all(m<64 for m in masks)
    ids=struct.unpack("<"+"H"*N,packed)
    assert set(ids)==set(range(1,928))
    counts={k:sum(bool(m&(1<<i)) for m in masks) for i,k in enumerate(FACETS)}
    assert list(counts.values())==[2358,3223,870,561]
    assert sum(counts.values())==7012 and sum(bool(m&15) for m in masks)==3682
    blocked=[i for i,m in enumerate(masks,1) if m&48]
    assert len(blocked)==750 and sum(bool(m&16) for m in masks)==699 and sum(bool(m&32) for m in masks)==52
    # A blocked position may have historical checks. Preserve but do not advance it.
    groups=collections.defaultdict(list)
    complete=[]
    for p,(m,g) in enumerate(zip(masks,ids),1):
        if m&48: continue
        if m&15==15: complete.append(p); continue
        groups[g].append(p)
    # Exact author/heading cohorts from the shadow snapshot (numeric IDs only).
    # Rank by missing identity, missing facets, then size. Do not split a group.
    def rank(item):
        g,ps=item
        return (-sum(not(masks[p-1]&8) for p in ps)/len(ps),
                -sum(4-(masks[p-1]&15).bit_count() for p in ps)/len(ps),-len(ps),g)
    batches=[]
    for g,ps in sorted(groups.items(),key=rank):
        assert len(ps)<=3000
        for batch in batches:
            if batch["count"]+len(ps)<=3000: break
        else:
            batch={"count":0,"groups":[]}; batches.append(batch)
        batch["groups"].append({"cohort":g,"positions":ps})
        batch["count"]+=len(ps)
    flat=[p for b in batches for g in b["groups"] for p in g["positions"]]
    assert len(set(flat))==len(flat)
    assert set(flat)|set(blocked)|set(complete)==set(range(1,N+1))
    assert not(set(flat)&set(blocked) or set(flat)&set(complete) or set(blocked)&set(complete))
    assert all(b["count"]<=3000 for b in batches)
    for i,b in enumerate(batches,1):
        b["batch"]=i
        b["status"]="BLOCKED_PENDING_PRIVATE_INPUT_AND_EVIDENCE"
        b["missing_facets"]={k:sum(not(masks[p-1]&(1<<j)) for g in b["groups"] for p in g["positions"]) for j,k in enumerate(FACETS)}
    report={"schema":"atlantis-t148-handoff-v1","scope":"historical index only; not a reviewed canonical ledger",
      "base_shadow_sha256":BASE_SHA,"last_local_ledger_sha256":LEDGER_SHA,"positions":N,
      "historical_check_pairs":sum(counts.values()),"positions_with_historical_checks":3682,
      "facet_counts":counts,"hold":699,"conflict":52,"blocked_union":len(blocked),
      "blocked_with_historical_checks":sum(bool(m&48 and m&15) for m in masks),
      "blocked_positions":blocked,"four_historical_checks_unblocked":len(complete),
      "queued_positions":len(flat),"cohorts":len(ids and set(ids)),"batches":batches,
      "new_catalogue_checks":0,"canonical_approvals":0,"activation":0,
      "private_evidence_imported":False,"canonical_crosswalk_verified":False,
      "production_gui_changed":False,"progress_policy":"historical reported 29.73%; no increment from this technical handoff"}
    dest=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else "audit-output/t148-handoff")
    dest.mkdir(parents=True,exist_ok=True)
    (dest/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
    md=["# Atlantis — raccordo T148 (audit only)","",f"- Posizioni: {N}",f"- Coppie storiche uniche: {sum(counts.values())}",f"- Posizioni con riscontri storici: 3682",f"- HOLD: 699; conflitti: 52; unione bloccata: {len(blocked)}",f"- Posizioni in coda: {len(flat)}",f"- Quattro faccette storiche, non bloccate: {len(complete)}","- Nuove validazioni canoniche: 0","- Avanzamento storico: 29,73% (invariato; non ricalibrato)","","| Macroblocco | Schede | Gruppi |","|---|---:|---:|"]
    md += [f"| {b['batch']} | {b['count']} | {len(b['groups'])} |" for b in batches]
    md += ["","**STOP:** manca import privato delle evidenze e riconciliazione con le identita del ramo CI. Nessuna certificazione musicologica o modifica GUI.",""]
    text="\n".join(md)
    (dest/"report.md").write_text(text)
    if os.getenv("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"],"a") as f:f.write(text)
    print(text)
if __name__=="__main__":main()
