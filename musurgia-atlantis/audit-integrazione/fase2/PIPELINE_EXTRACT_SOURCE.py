#!/usr/bin/env python3
"""Offline extraction from the exact pinned XLSX. No publication, no network.
Run locally with the original file; keep outputs outside the public repository.
"""
import argparse, csv, hashlib, json, re, tempfile, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
NS="{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
REL="{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
HEAD=["Compositore","Genere/Forma","Opus/Numero","Anno","Brano","Parte","Dettagli","Link spiegazione"]
KEYS=["compositore","genere_forma_flaminio","numero_originale","anno","brano_originale","parte","dettagli_originali","link_spiegazione"]
PIN="10dce565f52d94518ed4ae2df4f1b1707245e1592e1bac6f4a4b6d5e5374fba0"
RECOVERED_PIN="b62dd47aaa58d9b6c11c5aeff92f30fd545e93e01ef53d4585733330a30b4ce3"
RECOVERED_LINKED_DIGEST="63af39a5167be57c42806d00d57e76bd0cd25ab519dbdc183cebe4bb2cb37aca"
META_KEYS=["id_sorgente","riga_excel","posizione_linkati","lotto","stato"]
def linked_digest(rows):
    payload=[[r["original_csv"][k] for k in KEYS+META_KEYS] for r in rows]
    return hashlib.sha256(json.dumps(payload,ensure_ascii=False,separators=(",",":")).encode("utf-8")).hexdigest()
def require(ok,msg):
    if not ok: raise ValueError(msg)
def parse(path,pin,expected_rows,expected_linked):
    import posixpath
    digest=hashlib.sha256(path.read_bytes()).hexdigest()
    require(digest==pin,"Source SHA256 mismatch; do not bypass provenance")
    with zipfile.ZipFile(path) as z:
        require(sum(i.file_size for i in z.infolist())<300_000_000,"Uncompressed archive limit")
        book=ET.fromstring(z.read("xl/workbook.xml"))
        sheets=book.find(NS+"sheets")
        require(len(sheets)==1 and sheets[0].get("name")=="Sheet1","Unexpected sheet")
        rid=sheets[0].get(REL+"id")
        rel=ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
        target=next(x.get("Target") for x in rel if x.get("Id")==rid)
        name=target.lstrip("/") if target.startswith("/") else posixpath.normpath(posixpath.join("xl",target))
        require(name.startswith("xl/worksheets/"),"Invalid worksheet target")
        strings=[]
        if "xl/sharedStrings.xml" in z.namelist():
            strings=["".join(x.text or "" for x in si.iter(NS+"t")) for si in ET.fromstring(z.read("xl/sharedStrings.xml"))]
        rows=[]
        with z.open(name) as stream:
            for _,row in ET.iterparse(stream,events=("end",)):
                if row.tag!=NS+"row": continue
                no=int(row.get("r")); require(no==len(rows)+1,"Noncontiguous source rows")
                cells=[""]*8
                for c in row.findall(NS+"c"):
                    ref=c.get("r",""); match=re.fullmatch(r"([A-H])(\d+)",ref)
                    require(match is not None and int(match[2])==no,"Unexpected cell "+ref)
                    require(c.find(NS+"f") is None,"Formula cell requires explicit conversion review: "+ref)
                    v=c.find(NS+"v"); value=v.text or "" if v is not None else ""
                    typ=c.get("t","n")
                    if typ=="s": value=strings[int(value)]
                    elif typ=="inlineStr": value="".join(x.text or "" for x in c.iter(NS+"t"))
                    elif typ not in ("n","str"): raise ValueError("Unsupported cell type "+typ+" "+ref)
                    cells[ord(match[1])-65]=value
                rows.append(cells);row.clear()
    require(rows[0]==HEAD,"Header mismatch")
    require(len(rows)-1==expected_rows,"Source row count mismatch")
    selected=[]
    for no,cells in enumerate(rows[1:],2):
        if not cells[7].strip(): continue
        p=len(selected)+1
        raw=dict(zip(KEYS,cells))
        raw.update(id_sorgente=f"flaminio:excel:{no}",riga_excel=str(no),posizione_linkati=str(p),lotto=str((p-1)//500+1),stato="SORGENTE_ESTRATTA_DA_VERIFICARE")
        selected.append({"source_id":raw["id_sorgente"],"position":p,"original_csv":raw,"identity_certified":False,"canonical_merge_approved":False,"status":"DOCUMENTARY_RAW_PENDING_REVIEW"})
    require(len(selected)==expected_linked,"Linked row count mismatch")
    return selected
def verify_previous(rows,files):
    covered=set()
    for path in files:
        if path.suffix==".csv":
            with path.open(encoding="utf-8-sig",newline="") as f: old=[{"original_csv":r,"position":int(r["posizione_linkati"])} for r in csv.DictReader(f)]
        else: old=json.loads(path.read_text(encoding="utf-8"))["records"]
        for r in old:
            pos=r["position"]
            require(1<=pos<=len(rows),"Archived position out of range")
            require(rows[pos-1]["original_csv"]==r["original_csv"],"Archived RAW differs at rank "+str(pos))
            covered.add(pos)
    return covered
def write_lot(rows,lot,out,source_digest):
    require(1<=lot<=(len(rows)+499)//500,"Invalid lot")
    start=(lot-1)*500;batch=rows[start:start+500]
    doc={"schema":"atlantis-source-extraction-v1","status":"RAW_ONLY_NOT_IMPORTED","source_sha256":source_digest,"lot":lot,"records":batch}
    with out.open("x",encoding="utf-8") as f: json.dump(doc,f,ensure_ascii=False,indent=2);f.write("\n")
def selftest():
    with tempfile.TemporaryDirectory() as td:
        p=Path(td)/"fixture.xlsx"
        workbook='<workbook xmlns="'+NS[1:-1]+'" xmlns:r="'+REL[1:-1]+'"><sheets><sheet name="Sheet1" r:id="r1"/></sheets></workbook>'
        rel='<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Target="worksheets/sheet1.xml"/></Relationships>'
        def row(n,vals): return '<row r="'+str(n)+'">'+''.join('<c r="'+chr(65+i)+str(n)+'" t="inlineStr"><is><t>'+v+'</t></is></c>' for i,v in enumerate(vals))+'</row>'
        sheet='<worksheet xmlns="'+NS[1:-1]+'"><sheetData>'+row(1,HEAD)+row(2,["A","G","1","","T","","","https://example.org/1"])+row(3,["A","G","2","","U","","",""])+row(4,["B","G","3","","V","","","https://example.org/2"])+'</sheetData></worksheet>'
        with zipfile.ZipFile(p,"w") as z:
            z.writestr("xl/workbook.xml",workbook);z.writestr("xl/_rels/workbook.xml.rels",rel);z.writestr("xl/worksheets/sheet1.xml",sheet)
        pin=hashlib.sha256(p.read_bytes()).hexdigest();r=parse(p,pin,3,2)
        require([x["source_id"] for x in r]==["flaminio:excel:2","flaminio:excel:4"],"Selection")
        out=Path(td)/"out.json";write_lot(r,1,out,pin);verify_previous(r,[out])
        try: parse(p,"bad",3,2)
        except ValueError: pass
        else: raise AssertionError("Pin not enforced")
        try: write_lot(r,1,out,pin)
        except FileExistsError: pass
        else: raise AssertionError("Overwrite not blocked")
    print("EXTRACTOR_SELFTEST PASS; synthetic fixture, not original source")
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("--selftest",action="store_true");p.add_argument("--source",type=Path);p.add_argument("--lot",type=int);p.add_argument("--output",type=Path);p.add_argument("--previous",type=Path,nargs="+");p.add_argument("--verify-only",action="store_true");a=p.parse_args()
    if a.selftest: selftest();return
    require(a.source and a.previous,"Source and archived comparisons are required")
    source_pin=hashlib.sha256(a.source.read_bytes()).hexdigest()
    require(source_pin in (PIN,RECOVERED_PIN),"Unknown source binary; reconcile separately")
    r=parse(a.source,source_pin,52150,7412)
    if source_pin==RECOVERED_PIN:
        require(linked_digest(r)==RECOVERED_LINKED_DIGEST,"Recovered source linked payload differs")
    covered=verify_previous(r,a.previous)
    require(set(range(1,1501))<=covered if source_pin==RECOVERED_PIN else bool(covered),"Recovered source requires all three archived lots")
    if a.verify_only:
        require(not a.lot and not a.output,"Verification cannot extract a lot")
        print(json.dumps({"status":"VERIFIED_SOURCE_NOT_IMPORTED","source_sha256":source_pin,"linked_payload_sha256":linked_digest(r),"linked_rows":len(r),"archived_positions_verified":len(covered),"new_lot_extracted":False}))
        return
    require(a.lot and a.output,"Lot and output required")
    require(set(range(1,(a.lot-1)*500+1))<=covered,"All prior RAW positions required")
    write_lot(r,a.lot,a.output,source_pin)
if __name__=="__main__": main()
