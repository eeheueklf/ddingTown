# /verify '승인 건 내보내기' JSON -> rows.json 병합
# 사용법: python merge.py <approved-YYYY-MM-DD.json>   (그다음 python build.py)
# 처리했는지는 rows.json에 같은 키 (mcId 대소문자 무시, item, level)가 있는지로만 판단한다.
# 같은 키가 이미 있으면 건너뛰고, 내보낸 쪽이 같은 날이나 그 뒤의 다른 코멘트면 뒤 신청으로 바꾼다.
import datetime, json, pathlib, sys, tempfile, urllib.request

here = pathlib.Path(__file__).parent
KST = datetime.timezone(datetime.timedelta(hours=9))


def kst_date(created_at):
    return datetime.datetime.fromisoformat(created_at).astimezone(KST).date().isoformat()


def profile_of(v):
    p = v.get("profiles")
    if isinstance(p, list):
        p = p[0] if p else None
    return p or {}


def fetch_line_color(mc_id):
    try:
        from linecolor import line_color
        req = urllib.request.Request(f"https://mc-heads.net/body/{mc_id}/300", headers={"User-Agent": "banner-plugin"})
        with urllib.request.urlopen(req, timeout=15) as res, tempfile.TemporaryDirectory() as tmp:
            path = pathlib.Path(tmp) / "skin.png"
            path.write_bytes(res.read())
            return line_color(path)
    except Exception:
        return None


def top_level(entries):
    return max((e["level"] for e in entries), default=0)


if len(sys.argv) != 2:
    sys.exit("사용법: python merge.py <내보낸 JSON 경로>")

exported = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
rows_path = here / "rows.json"
rows = json.loads(rows_path.read_text(encoding="utf-8")) if rows_path.exists() else []
today = datetime.date.today().isoformat()

unreadable = []
latest = {}
for v in sorted(exported, key=lambda v: v["created_at"]):
    p = profile_of(v)
    mc_id = (p.get("minecraft_id") or "").strip()
    date = kst_date(v["created_at"])
    if not mc_id or v.get("item_type") not in ("pickaxe", "hoe", "sword", "stick") or not isinstance(v.get("level"), int):
        unreadable.append(f"{date} {mc_id or '(mc_id 없음)'} {v.get('item_type')} {v.get('level')}")
        continue
    comment = (v.get("comment") or "").strip()
    key = (mc_id.lower(), v["item_type"], v["level"])
    latest[key] = {
        "mcId": mc_id,
        "nickname": (p.get("nickname") or "").strip(),
        "entry": {"item": v["item_type"], "level": v["level"], "comment": comment, "date": date},
    }

by_mc = {r["mcId"].lower(): r for r in rows}
before_top = {k: top_level(r["entries"]) for k, r in by_mc.items()}
new_people, added_entries, replaced = [], {}, []
touched_label = {}

for (mc_lower, item, level), s in latest.items():
    entry = s["entry"]
    row = by_mc.get(mc_lower)
    if row is None:
        row = {"no": None, "label": None, "mcId": s["mcId"], "entries": [], "lineColor": None, "added": today}
        by_mc[mc_lower] = row
        new_people.append(row)
    same = next((e for e in row["entries"] if e["item"] == item and e["level"] == level), None)
    if same is None:
        row["entries"].append(entry)
        added_entries.setdefault(mc_lower, []).append(entry)
    elif same["comment"] != entry["comment"] and entry["date"] >= same["date"]:
        replaced.append(f"{row['mcId']} {item} +{level}: {same['date']} -> {entry['date']}")
        same.update(entry)
    else:
        continue
    prev = touched_label.get(mc_lower)
    if prev is None or entry["date"] >= prev[0]:
        touched_label[mc_lower] = (entry["date"], s["nickname"] or row["mcId"])

next_no = max((r["no"] for r in rows), default=0) + 1
for row in sorted(new_people, key=lambda r: min(e["date"] for e in r["entries"])):
    row["no"] = next_no
    next_no += 1
    row["lineColor"] = fetch_line_color(row["mcId"])
    rows.append(row)

for mc_lower, (_, label) in touched_label.items():
    by_mc[mc_lower]["label"] = label

raised = []
for mc_lower, old in before_top.items():
    row = by_mc[mc_lower]
    new = top_level(row["entries"])
    if new > old:
        row["added"] = today
        raised.append(f"#{row['no']} {row['mcId']} +{old} -> +{new}")

for row in rows:
    row["entries"].sort(key=lambda e: e["date"])

changed = bool(new_people or added_entries or replaced)
if changed:
    rows_path.write_text(json.dumps(rows, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

existing_labels = {r["label"]: r["mcId"] for r in rows if r not in new_people}
check = []
for row in rows:
    if row["lineColor"] is None:
        check.append(f"#{row['no']} {row['mcId']}: 선 색 없음")
    top = top_level(row["entries"])
    if len({e["item"] for e in row["entries"] if e["level"] == top}) > 1:
        check.append(f"#{row['no']} {row['mcId']}: 최고 강화 +{top}에 다른 도구 신청 (양식 추후 결정)")
for row in new_people:
    other = existing_labels.get(row["label"])
    if other and other.lower() != row["mcId"].lower():
        check.append(f"#{row['no']} {row['mcId']}: 한글닉 '{row['label']}'이 기존 {other}와 같음 (다른 사람으로 처리)")
check += [f"형식을 못 읽음: {u}" for u in unreadable]


def section(title, items):
    print(f"\n[{title}] {len(items)}")
    for i in items:
        print(f"  {i}")


section("새 사람", [f"#{r['no']} {r['label']} ({r['mcId']}) " + ", ".join(f"{e['item']} +{e['level']}" for e in r["entries"]) for r in new_people])
section("최고 강화가 오른 사람", raised)
section("신청만 늘어난 사람", [
    f"#{by_mc[k]['no']} {by_mc[k]['mcId']} " + ", ".join(f"{e['item']} +{e['level']}" for e in es)
    for k, es in added_entries.items()
    if by_mc[k] not in new_people and top_level(by_mc[k]["entries"]) == before_top[k]
])
section("중복으로 바꾼 것", replaced)
section("확인 필요", check)
print(f"\nrows.json {'갱신' if changed else '변경 없음'}: {len(rows)}명")
