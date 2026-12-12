const { groupPeople, pickBanner, planBanners, importRecords, parseRecordKeys, recordKey, lineColor } = require("./lib");

const row = (mcId, item, level, comment, created_at, nickname = "") => ({
  level,
  item_type: item,
  comment,
  created_at,
  profiles: { minecraft_id: mcId, nickname },
});

describe("pickBanner", () => {
  const e = (item, level, comment) => ({ item, level, comment });

  test("최고 강화 중 가장 최근 신청이 배너, 바로 전 신청이 말풍선 2", () => {
    expect(pickBanner([e("pickaxe", 12, "a"), e("pickaxe", 13, "b")])).toEqual({
      item: "pickaxe", level: 13, comment: "b", comment2: "a",
    });
  });

  test("신청이 하나면 말풍선 2는 없음", () => {
    expect(pickBanner([e("stick", 14, "a")]).comment2).toBeNull();
  });

  test("최고 강화에 다른 도구 신청이 있으면 그 코멘트가 말풍선 2", () => {
    const b = pickBanner([e("sword", 15, "검"), e("hoe", 14, "괭이"), e("pickaxe", 15, "곡괭이")]);
    expect(b).toEqual({ item: "pickaxe", level: 15, comment: "곡괭이", comment2: "검" });
  });

  test("최고 강화가 맨 앞이면 말풍선 2 없음", () => {
    expect(pickBanner([e("hoe", 15, "a"), e("hoe", 12, "b")]).comment2).toBeNull();
  });
});

describe("groupPeople", () => {
  test("mcId 대소문자 무시로 묶고, 같은 키는 최근 신청만 남김", () => {
    const { people } = groupPeople([
      row("Foo", "pickaxe", 13, "옛 코멘트", "2026-01-01T00:00:00Z", "푸"),
      row("foo", "pickaxe", 13, "새 코멘트", "2026-01-03T00:00:00Z", "푸푸"),
      row("FOO", "pickaxe", 12, " 12강 ", "2026-01-02T00:00:00Z"),
    ]);
    expect(people).toHaveLength(1);
    expect(people[0].mcId).toBe("foo");
    expect(people[0].label).toBe("푸푸");
    expect(people[0].entries.map((x) => [x.level, x.comment])).toEqual([[12, "12강"], [13, "새 코멘트"]]);
    expect(people[0].banner).toEqual({ item: "pickaxe", level: 13, comment: "새 코멘트", comment2: "12강" });
  });

  test("한글닉이 없으면 mcId, 빈 코멘트도 넣음, 순서는 첫 신청 순", () => {
    const { people } = groupPeople([
      row("Late", "hoe", 11, null, "2026-02-01T00:00:00Z"),
      row("Early", "stick", 14, "", "2026-01-01T00:00:00Z"),
    ]);
    expect(people.map((p) => p.label)).toEqual(["Early", "Late"]);
    expect(people[1].banner.comment).toBe("");
  });

  test("못 읽는 승인 건은 따로 보고", () => {
    const { people, unreadable } = groupPeople([
      row("", "pickaxe", 13, "x", "2026-01-01T00:00:00Z"),
      row("A", "bow", 13, "x", "2026-01-01T00:00:00Z"),
      { level: 12, item_type: "hoe", comment: "x", created_at: "2026-01-01T00:00:00Z", profiles: null },
      { ...row("B", "sword", 11, "ok", "2026-01-01T00:00:00Z"), profiles: [{ minecraft_id: "B", nickname: null }] },
    ]);
    expect(people.map((p) => p.mcId)).toEqual(["B"]);
    expect(unreadable).toHaveLength(3);
  });
});

describe("planBanners", () => {
  const templates = { "13강 배너": [], "15강 검 배너": [], "15강 배너": [], "14강 배너": ["\"말풍선 문구\""] };
  const { people } = groupPeople([
    row("New", "pickaxe", 13, "a", "2026-01-01T00:00:00Z"),
    row("Done", "pickaxe", 13, "b", "2026-01-02T00:00:00Z"),
    row("Up", "pickaxe", 13, "c", "2026-01-03T00:00:00Z"),
    row("Up", "sword", 15, "d", "2026-01-04T00:00:00Z"),
    row("Ten", "hoe", 10, "e", "2026-01-05T00:00:00Z"),
    row("Bad", "hoe", 14, "f", "2026-01-06T00:00:00Z"),
    row("Fall", "hoe", 15, "g", "2026-01-07T00:00:00Z"),
  ]);
  const plan = planBanners(people, ["WEBBANNER done +13", "WEBBANNER Up +13", "13강 배너"], templates, {});

  test("이미 만든 배너는 done, 최고 강화가 오르면 다시 만들기", () => {
    expect(plan.done.map((p) => p.mcId)).toEqual(["Done"]);
    const up = plan.todo.find((p) => p.mcId === "Up");
    expect(up).toMatchObject({ name: "WEBBANNER Up +15", template: "15강 검 배너", previous: 13 });
    expect(plan.todo.find((p) => p.mcId === "New")).toMatchObject({ template: "13강 배너", previous: null });
  });

  test("도구별 템플릿이 없으면 강화 공용 템플릿", () => {
    expect(plan.todo.find((p) => p.mcId === "Fall").template).toBe("15강 배너");
  });

  test("템플릿이 없거나 레이어가 빠지면 건너뜀", () => {
    expect(plan.skipped.map((p) => [p.mcId, p.reason])).toEqual([
      ["Ten", "\"10강 괭이 배너\" 템플릿이 없어요"],
      ["Bad", "\"14강 배너\" 안에 \"말풍선 문구\" 레이어가 없어요"],
    ]);
  });
});

describe("처리 기록", () => {
  const templates = { "13강 배너": [], "15강 배너": [] };
  const { people } = groupPeople([
    row("Gone", "pickaxe", 13, "a", "2026-01-01T00:00:00Z"),
    row("Swap", "pickaxe", 15, "b", "2026-01-02T00:00:00Z"),
    row("Swap", "sword", 15, "c", "2026-01-03T00:00:00Z"),
    row("Old", "hoe", 13, "d", "2026-01-04T00:00:00Z"),
    row("Old", "hoe", 15, "e", "2026-01-05T00:00:00Z"),
  ]);

  test("기록에 있으면 배너를 지웠어도 다시 만들지 않음", () => {
    const records = { [recordKey("GONE", "pickaxe", 13)]: { date: "2026-01-02" } };
    const plan = planBanners(people, [], templates, records);
    expect(plan.done.find((p) => p.mcId === "Gone")).toMatchObject({ record: "gone|pickaxe|13", fileHas: false });
  });

  test("같은 강화라도 도구가 바뀌면 다시 만들기", () => {
    const records = { "swap|pickaxe|15": { date: "2026-01-02" } };
    const plan = planBanners(people, [], templates, records);
    expect(plan.todo.find((p) => p.mcId === "Swap")).toMatchObject({ record: "swap|sword|15", previous: 15 });
  });

  test("기존 배너 이름 가져오기: 도구는 배너 도구, 아니면 그 강화의 최근 신청", () => {
    const names = ["WEBBANNER swap +15", "WEBBANNER Old +13", "WEBBANNER Nobody +14", "WEBBANNER Old +12", "13강 배너"];
    expect(importRecords(people, names, "2026-12-12")).toEqual({
      "swap|sword|15": { date: "2026-12-12", name: "WEBBANNER Swap +15" },
      "old|hoe|13": { date: "2026-12-12", name: "WEBBANNER Old +13" },
    });
  });
});

describe("parseRecordKeys", () => {
  test("키 목록을 기록으로, recordKey와 같은 형식", () => {
    const records = parseRecordKeys('["steve|pickaxe|13", "a_b1|stick|15", "steve|pickaxe|13"]', "2026-12-12");
    expect(records).toEqual({
      "steve|pickaxe|13": { date: "2026-12-12", name: "WEBBANNER steve +13" },
      "a_b1|stick|15": { date: "2026-12-12", name: "WEBBANNER a_b1 +15" },
    });
    expect(Object.keys(records)[0]).toBe(recordKey("Steve", "pickaxe", 13));
  });

  test("붙여넣은 기록이 있으면 이미 만든 것", () => {
    const { people } = groupPeople([row("Steve", "pickaxe", 13, "a", "2026-01-01T00:00:00Z")]);
    const plan = planBanners(people, [], { "13강 배너": [] }, parseRecordKeys('["steve|pickaxe|13"]', "d"));
    expect(plan.done.map((p) => p.mcId)).toEqual(["Steve"]);
  });

  test.each([
    ["JSON이 아님", "steve|pickaxe|13", /JSON 배열이 아니에요/],
    ["빈 배열", "[]", /비어 있지 않은/],
    ["배열이 아님", '{"a":1}', /비어 있지 않은/],
    ["대문자", '["Steve|pickaxe|13"]', /1번째 "Steve\|pickaxe\|13"/],
    ["모르는 도구", '["ok|pickaxe|13", "steve|bow|13"]', /틀린 키 1개: 2번째/],
    ["강화가 숫자 아님", '["steve|hoe|+13"]', /틀린 키 1개/],
    ["문자열 아님", "[13]", /1번째 13/],
  ])("%s → 이유를 알려 줌", (_, text, message) => {
    expect(() => parseRecordKeys(text, "d")).toThrow(message);
  });
});

describe("lineColor", () => {
  // 300×720 투명 이미지에 [x, y, w, h, r, g, b, a] 사각형을 칠한다 (mc-heads body/300 크기).
  const image = (rects) => {
    const W = 300, H = 720, data = new Uint8ClampedArray(W * H * 4);
    for (const [x0, y0, w, h, ...c] of rects)
      for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) data.set(c, (y * W + x) * 4);
    return [data, W, H];
  };

  // 기대값은 예전 linecolor.py(Pillow)로 같은 이미지를 계산한 결과
  test.each([
    ["주황 몸 + 회색 배경", [[0, 0, 300, 720, 128, 128, 128, 255], [60, 200, 180, 300, 230, 140, 30, 255]], [0.9, 0.556, 0.135]],
    ["보라 + 작은 청록", [[60, 0, 180, 720, 120, 60, 200, 255], [100, 100, 40, 40, 40, 220, 230, 255]], [0.471, 0.235, 0.784]],
    ["반투명 빨강은 무시", [[0, 0, 300, 720, 200, 30, 30, 120], [90, 300, 120, 200, 30, 90, 200, 255]], [0.118, 0.353, 0.784]],
    ["무채색뿐이면 null", [[0, 0, 300, 720, 90, 90, 90, 255], [0, 360, 300, 360, 200, 200, 200, 255]], null],
    ["어두운 색은 명도 보정", [[0, 0, 300, 720, 60, 10, 10, 255]], [0.6, 0.1, 0.1]],
  ])("%s", (_, rects, expected) => {
    expect(lineColor(...image(rects))).toEqual(expected);
  });
});
