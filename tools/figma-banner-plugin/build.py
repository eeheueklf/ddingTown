# rows.json -> code.js (플러그인 기본 목록) + list.html (비공개 목록 페이지)
# 사용법: python build.py   (rows.json을 고친 뒤 다시 실행)
# 사람마다 entries에서 배너 한 장(banner)을 정해 붙인다:
#   최고 강화 신청 중 가장 뒤(최근) 신청으로 템플릿·첫 번째 말풍선(comment)을 정한다.
#   comment2(두 번째 말풍선)는 최고 강화에 다른 도구 신청이 있으면 그 신청(도구마다 최근 것 중 가장 뒤)의 코멘트,
#   없으면 그 신청 바로 전 신청의 코멘트, 그것도 없으면 null이다.
#   동점·다른 도구일 때의 양식은 추후 결정이고, 지금은 말풍선 두 개에 나눠 넣는다.
import datetime, json, pathlib

here = pathlib.Path(__file__).parent


def banner(entries):
    top = max(e["level"] for e in entries)
    tops = [i for i, e in enumerate(entries) if e["level"] == top]
    main = tops[-1]
    others = [i for i in tops if entries[i]["item"] != entries[main]["item"]]
    second = others[-1] if others else main - 1
    return {
        "item": entries[main]["item"],
        "level": top,
        "comment": entries[main]["comment"],
        "comment2": entries[second]["comment"] if second >= 0 else None,
    }


rows = json.loads((here / "rows.json").read_text(encoding="utf-8"))
for row in rows:
    row["entries"].sort(key=lambda e: e["date"])
    row["banner"] = banner(row["entries"])
rows_js = json.dumps(rows, ensure_ascii=False, indent=1).replace("</", "<\\/")

tpl = (here / "code.template.js").read_text(encoding="utf-8")
(here / "code.js").write_text(tpl.replace("/*ROWS*/[]", rows_js), encoding="utf-8")

page = (here / "list.template.html").read_text(encoding="utf-8")
page = page.replace("/*ROWS*/[]", rows_js).replace("/*UPDATED*/", datetime.date.today().isoformat())
(here / "list.html").write_text(page, encoding="utf-8")
print(f"code.js, list.html 생성: {len(rows)}명")
