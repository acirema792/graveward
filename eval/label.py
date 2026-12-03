import json, sys, urllib.request, urllib.parse, datetime, concurrent.futures as cf
def get(u, data=None):
    try:
        req = urllib.request.Request(u, data=json.dumps(data).encode() if data else None, headers={"content-type":"application/json","user-agent":"graveward-labeling"})
        with urllib.request.urlopen(req, timeout=20) as r: return r.status, json.load(r)
    except urllib.error.HTTPError as e: return e.code, None
    except Exception as e: return -1, str(e)
def facts(spec):
    name, _, ver = spec.rpartition("@") if spec.count("@")>(1 if spec.startswith("@") else 0) else (spec, "", "")
    enc = name.replace("/", "%2F")
    st, p = get(f"https://registry.npmjs.org/{enc}")
    if st != 200: return dict(spec=spec, npm=st)
    latest = p.get("dist-tags",{}).get("latest"); v = ver or latest
    vi = p.get("versions",{}).get(v,{})
    lv = p.get("versions",{}).get(latest,{})
    _, osv = get("https://api.osv.dev/v1/query", {"package":{"name":name,"ecosystem":"npm"},"version":v})
    ids = [x["id"]+("|"+",".join(a for a in x.get("aliases",[]) if a.startswith("MAL")) if any(a.startswith("MAL") for a in x.get("aliases",[])) else "")+("|CWE506" if "CWE-506" in (x.get("database_specific") or {}).get("cwe_ids",[]) else "") for x in (osv or {}).get("vulns",[])] if isinstance(osv,dict) else osv
    repo = (lv.get("repository") or p.get("repository") or {}); repo = repo.get("url") if isinstance(repo,dict) else repo
    maint=None
    if repo and "github.com" in repo:
        path = repo.split("github.com")[1].strip(":/").removesuffix(".git").split("#")[0]
        path="/".join(path.split("/")[:2])
        _, pj = get("https://api.deps.dev/v3/projects/"+urllib.parse.quote("github.com/"+path, safe=""))
        if isinstance(pj,dict):
            m=[c for c in pj.get("scorecard",{}).get("checks",[]) if c["name"]=="Maintained"]
            maint = (m[0]["score"], m[0]["reason"][:60]) if m else "no-scorecard"
        else: maint="no-project"
    return dict(spec=spec, v=v, latest=latest, latest_time=p.get("time",{}).get(latest,"")[:10], created=p.get("time",{}).get("created","")[:10],
        dep_v=(vi.get("deprecated") or "")[:70], dep_latest=(lv.get("deprecated") or "")[:70], osv=ids[:6], maint=maint)
specs = sys.argv[1:]
with cf.ThreadPoolExecutor(8) as ex:
    for f in ex.map(facts, specs): print(json.dumps(f))
