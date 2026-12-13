const {
  groupPeople, pickBanner, planBanners, importRecords, parseRecordKeys, recordKey, lineColor,
  normName, cellName, addDays, planWebBanners, fitBubble, crc32, zipStore,
} = require("./lib");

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

describe("cellName", () => {
  test.each([
    ["pickaxe", 11, 0, "칸 13강 이하 곡괭이"],
    ["hoe", 13, 2, "칸 13강 이하 괭이"],
    ["sword", 14, 1, "칸 14강 대검"],
    ["stick", 15, 0, "칸 15강 낚싯대 왼"],
    ["stick", 15, 1, "칸 15강 낚싯대 오"],
  ])("%s %i강 자리 %i → %s", (item, level, slot, name) => {
    expect(cellName(item, level, slot)).toBe(name);
  });

  test("공백 차이는 무시하고 찾음", () => {
    expect(normName("칸 13강이하  곡괭이")).toBe(normName(cellName("pickaxe", 12, 0)));
  });
});

describe("addDays", () => {
  test("달·해 넘김", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
  });
});

describe("planWebBanners", () => {
  const TOOLS = ["pickaxe", "hoe", "sword", "stick"];
  const allCells = () => {
    const cells = {};
    for (const t of TOOLS) for (const [level, slot] of [[13, 0], [14, 0], [15, 0], [15, 1]]) cells[normName(cellName(t, level, slot))] = [];
    return cells;
  };
  const frames = { "틀 3명": [], "틀 15강 2명": [] };
  const at = (day) => `2026-01-${String(day).padStart(2, "0")}T00:00:00Z`;
  const opts = (more) => ({ records: {}, existingNames: [], frames, cells: allCells(), start: "2026-12-15", ...more });

  test("15강은 2명, 1~14강은 3명씩 묶고 첫 사람 순서로 섞어 하루 한 장", () => {
    const { people } = groupPeople([
      row("A", "pickaxe", 13, "a", at(1)),
      row("F1", "stick", 15, "f1", at(2)),
      row("B", "hoe", 14, "b", at(3)),
      row("F2", "sword", 15, "f2", at(4)),
      row("C", "sword", 11, "c", at(5)),
      row("D", "pickaxe", 12, "d", at(6)),
      row("F3", "hoe", 15, "f3", at(7)),
    ]);
    const plan = planWebBanners(people, opts());
    expect(plan.banners.map((b) => [b.date, b.frame, b.slots.map((s) => s.mcId)])).toEqual([
      ["2026-12-15", "틀 3명", ["A", "B", "C"]],
      ["2026-12-16", "틀 15강 2명", ["F1", "F2"]],
    ]);
    expect(plan.banners[1].slots.map((s) => [s.slot, s.cell, s.record])).toEqual([
      [0, "칸 15강 낚싯대 왼", "f1|stick|15"],
      [1, "칸 15강 대검 오", "f2|sword|15"],
    ]);
    expect(plan.waiting["틀 3명"].map((p) => p.mcId)).toEqual(["D"]);
    expect(plan.waiting["틀 15강 2명"].map((p) => p.mcId)).toEqual(["F3"]);
  });

  test("1~13강은 모두 13강 이하 칸으로 3명 배너에 들어감", () => {
    const { people } = groupPeople([
      row("Ten", "hoe", 10, "", at(1)),
      row("Seven", "pickaxe", 7, "", at(2)),
      row("One", "stick", 1, "", at(3)),
    ]);
    const plan = planWebBanners(people, opts());
    expect(plan.skipped).toEqual([]);
    expect(plan.banners.map((b) => [b.date, b.frame])).toEqual([["2026-12-15", "틀 3명"]]);
    expect(plan.banners[0].slots.map((s) => [s.mcId, s.cell, s.record])).toEqual([
      ["Ten", "칸 13강 이하 괭이", "ten|hoe|10"],
      ["Seven", "칸 13강 이하 곡괭이", "seven|pickaxe|7"],
      ["One", "칸 13강 이하 낚싯대", "one|stick|1"],
    ]);
  });

  test("순서는 그 사람의 가장 최근 신청 시각", () => {
    const { people } = groupPeople([
      row("Old", "pickaxe", 12, "x", at(1)),
      row("B", "hoe", 13, "b", at(2)),
      row("C", "hoe", 13, "c", at(3)),
      row("Old", "pickaxe", 13, "y", at(4)),
    ]);
    const plan = planWebBanners(people, opts());
    expect(plan.banners[0].slots.map((s) => s.mcId)).toEqual(["B", "C", "Old"]);
    expect(plan.banners[0].slots[2].banner).toMatchObject({ level: 13, comment: "y", comment2: "x" });
  });

  test("기록된 사람·뺀 사람·칸 없는 사람은 묶지 않음", () => {
    const cells = allCells();
    delete cells[normName("칸 14강 괭이")];
    const { people } = groupPeople([
      row("Done", "pickaxe", 13, "", at(1)),
      row("Off", "pickaxe", 13, "", at(2)),
      row("Big", "pickaxe", 16, "", at(3)),
      row("NoCell", "hoe", 14, "", at(4)),
      row("A", "hoe", 13, "", at(5)),
    ]);
    const plan = planWebBanners(people, opts({
      records: { "done|pickaxe|13": { date: "2026-12-01", name: "2026-12-02" } },
      cells,
      off: new Set(["off"]),
    }));
    expect(plan.done).toEqual([expect.objectContaining({ mcId: "Done", name: "2026-12-02", record: "done|pickaxe|13" })]);
    expect(plan.excluded.map((p) => p.mcId)).toEqual(["Off"]);
    expect(plan.skipped.map((p) => [p.mcId, p.reason])).toEqual([
      ["Big", "16강 템플릿이 없어요"],
      ["NoCell", "\"칸 14강 괭이\" 칸이 없어요"],
    ]);
    expect(plan.banners).toEqual([]);
    expect(plan.waiting["틀 3명"].map((p) => p.mcId)).toEqual(["A"]);
  });

  test("15강은 왼·오 칸이 둘 다 있어야 하고, 틀이 없거나 자리가 빠지면 건너뜀", () => {
    const cells = allCells();
    delete cells[normName("칸 15강 괭이 오")];
    const { people } = groupPeople([row("F", "hoe", 15, "", at(1)), row("A", "hoe", 13, "", at(2))]);
    const plan = planWebBanners(people, opts({ cells, frames: { "틀 3명": ["\"자리 3\""], "틀 15강 2명": [] } }));
    expect(plan.skipped.map((p) => p.reason)).toEqual(["\"칸 15강 괭이 오\" 칸이 없어요", "\"틀 3명\" 안에 \"자리 3\"이 없어요"]);
    const noFrame = planWebBanners(people, opts({ frames: {} }));
    expect(noFrame.skipped.map((p) => p.reason)).toEqual(["\"틀 15강 2명\" 틀이 없어요", "\"틀 3명\" 틀이 없어요"]);
  });

  test("파일이나 기록에 이미 있는 날짜는 건너뜀", () => {
    const { people } = groupPeople([
      row("A", "hoe", 13, "", at(1)), row("B", "hoe", 13, "", at(2)), row("C", "hoe", 13, "", at(3)),
      row("F1", "hoe", 15, "", at(4)), row("F2", "hoe", 15, "", at(5)),
    ]);
    const plan = planWebBanners(people, opts({
      existingNames: ["2026-12-15"],
      records: { "x|hoe|13": { date: "2026-12-01", name: "2026-12-17" } },
    }));
    expect(plan.banners.map((b) => b.date)).toEqual(["2026-12-16", "2026-12-18"]);
    expect(plan.skippedDates).toEqual(["2026-12-15", "2026-12-17"]);
  });
});

describe("fitBubble", () => {
  const tpl = { boxHeight: 100, textTop: 20, textHeight: 50 };

  test("길면 위·아래 여백을 지키며 아래로 늘림", () => {
    expect(fitBubble(tpl, 90)).toEqual({ boxHeight: 140, textDy: 0 });
  });

  test("짧으면 박스는 그대로, 글은 원래 글 칸 가운데", () => {
    expect(fitBubble(tpl, 30)).toEqual({ boxHeight: 100, textDy: 10 });
    expect(fitBubble(tpl, 50)).toEqual({ boxHeight: 100, textDy: 0 });
  });
});

describe("zipStore", () => {
  test("crc32 표준값", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
  });

  test("파일마다 로컬 헤더, 끝에 목록과 끝 레코드", () => {
    const a = new Uint8Array([1, 2, 3]);
    const b = new Uint8Array([9]);
    const zip = zipStore([{ name: "2026-12-15.png", data: a }, { name: "2026-12-16.png", data: b }]);
    const view = new DataView(zip.buffer);
    const name = (off, len) => new TextDecoder().decode(zip.subarray(off, off + len));
    expect(view.getUint32(0, true)).toBe(0x04034b50);
    expect(name(30, 14)).toBe("2026-12-15.png");
    expect([...zip.subarray(44, 47)]).toEqual([1, 2, 3]);
    const second = 30 + 14 + 3;
    expect(view.getUint32(second, true)).toBe(0x04034b50);
    const end = zip.length - 22;
    expect(view.getUint32(end, true)).toBe(0x06054b50);
    expect(view.getUint16(end + 10, true)).toBe(2);
    const cdOffset = view.getUint32(end + 16, true);
    expect(cdOffset).toBe(second + 30 + 14 + 1);
    expect(view.getUint32(cdOffset, true)).toBe(0x02014b50);
    expect(view.getUint32(cdOffset + 16, true)).toBe(crc32(a));
    expect(view.getUint32(cdOffset + 46 + 14 + 42, true)).toBe(second);
  });
});
