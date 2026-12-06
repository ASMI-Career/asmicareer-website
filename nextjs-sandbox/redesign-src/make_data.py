#!/usr/bin/env python3
"""Builds the compact 2026 medical dataset used by the preview tool.
Closing rank = highest AIR across all rounds in the cutoff files (same rule as the engineering tool)."""
import json, os, glob
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "data", "cutoffs")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "redesign", "assets", "data", "medical-2026.json")
def close(c):
    v = [r.get("AIR") for r in c["rounds"].values() if (r or {}).get("AIR")]
    return max(v) if v else None
mcc = []
for inst in ["AIIMS_MBBS","JIPMER_MBBS","GOVT_MBBS","CENTRAL_MBBS","DEEMED_MBBS","GOVT_BDS","DEEMED_BDS","CENTRAL_BDS"]:
    for cat in ["OPEN","OBC","EWS","SC","ST"]:
        f = os.path.join(D,"MCC","2026",inst,cat+".json")
        if not os.path.exists(f): continue
        for c in json.load(open(f,encoding="utf-8"))["colleges"]:
            cl = close(c)
            if cl: mcc.append({"code":c["code"],"name":c["name"],"state":c.get("state"),"type":c.get("type"),"fees":c.get("fees"),"inst":inst,"cat":cat,"close":cl})
mh = []
for q in ["GOVT_MBBS","PRIVATE_MBBS","GOVT_BDS","PRIVATE_BDS"]:
    for cdir in sorted(glob.glob(os.path.join(D,"MH","2026",q,"*"))):
        cat = os.path.basename(cdir)
        f = os.path.join(cdir,"GENERAL.json")   # general sub-type only (not female / PwD / home-area)
        if not os.path.exists(f): continue
        for c in json.load(open(f,encoding="utf-8"))["colleges"]:
            cl = close(c)
            if cl: mh.append({"code":c["code"],"name":c["name"],"fees":c.get("fees"),"quota":q,"cat":cat,"close":cl})
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump({"mcc":mcc,"mh":mh}, open(OUT,"w",encoding="utf-8"), separators=(",",":"))
print(len(mcc), len(mh), os.path.getsize(OUT)//1024, "KB")
