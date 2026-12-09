# rows.json -> code.js (플러그인 기본 목록) + list.html (비공개 목록 페이지)
# 사용법: python build.py   (rows.json을 고친 뒤 다시 실행)
import datetime, json, pathlib

here = pathlib.Path(__file__).parent
rows = json.loads((here / "rows.json").read_text(encoding="utf-8"))
rows_js = json.dumps(rows, ensure_ascii=False, indent=1).replace("</", "<\/")

tpl = (here / "code.template.js").read_text(encoding="utf-8")
(here / "code.js").write_text(tpl.replace("/*ROWS*/[]", rows_js), encoding="utf-8")

page = (here / "list.template.html").read_text(encoding="utf-8")
page = page.replace("/*ROWS*/[]", rows_js).replace("/*UPDATED*/", datetime.date.today().isoformat())
(here / "list.html").write_text(page, encoding="utf-8")
print(f"code.js, list.html 생성: {len(rows)}명")
