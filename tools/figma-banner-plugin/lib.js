// 배너 플러그인의 순수 함수. ui.html에 그대로 들어가고, Node(jest)에서는 require로 테스트한다.
const BannerLib = (() => {
  const TOOL_KR = { pickaxe: "곡괭이", hoe: "괭이", sword: "검", stick: "낚싯대" };

  const templateNames = (b) => [`${b.level}강 ${TOOL_KR[b.item]} 배너`, `${b.level}강 배너`];
  const bannerName = (mcId, level) => `WEBBANNER ${mcId} +${level}`;

  // 사람마다 신청을 모아 배너 한 장을 정한다. entries는 오래된 순.
  //   item·level·comment: 최고 강화 신청 중 가장 최근 것
  //   comment2: 최고 강화에 다른 도구 신청이 있으면 그중 가장 최근 것, 없으면 바로 전 신청, 없으면 null
  function pickBanner(entries) {
    const top = Math.max(...entries.map((e) => e.level));
    const tops = entries.map((e, i) => i).filter((i) => entries[i].level === top);
    const main = tops[tops.length - 1];
    const others = tops.filter((i) => entries[i].item !== entries[main].item);
    const second = others.length ? others[others.length - 1] : main - 1;
    return {
      item: entries[main].item,
      level: top,
      comment: entries[main].comment,
      comment2: second >= 0 ? entries[second].comment : null,
    };
  }

  // Supabase item_verifications(승인 건) → 사람별 목록.
  // 키 (mcId 대소문자 무시, 도구, 강화)가 겹치면 최근 신청을 남긴다. 이름표는 가장 최근 신청의 한글닉, 없으면 mcId.
  function groupPeople(rows) {
    const unreadable = [];
    const byKey = new Map();
    const sorted = [...rows].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
    for (const v of sorted) {
      const p = (Array.isArray(v.profiles) ? v.profiles[0] : v.profiles) || {};
      const mcId = (p.minecraft_id || "").trim();
      if (!mcId || !TOOL_KR[v.item_type] || !Number.isInteger(v.level)) {
        unreadable.push(`${(v.created_at || "").slice(0, 10)} ${mcId || "(mc 아이디 없음)"} ${v.item_type} ${v.level}`);
        continue;
      }
      const key = `${mcId.toLowerCase()}\u0000${v.item_type}\u0000${v.level}`;
      byKey.delete(key);
      byKey.set(key, {
        mcId,
        nickname: (p.nickname || "").trim(),
        item: v.item_type,
        level: v.level,
        comment: (v.comment || "").trim(),
        createdAt: v.created_at,
      });
    }
    const people = new Map();
    for (const e of byKey.values()) {
      const k = e.mcId.toLowerCase();
      if (!people.has(k)) people.set(k, []);
      people.get(k).push(e);
    }
    const result = [...people.values()].map((entries) => {
      entries.sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
      const last = entries[entries.length - 1];
      return {
        mcId: last.mcId,
        label: last.nickname || last.mcId,
        entries: entries.map(({ item, level, comment, createdAt }) => ({ item, level, comment, createdAt })),
        banner: pickBanner(entries),
      };
    });
    result.sort((a, b) => Date.parse(a.entries[0].createdAt) - Date.parse(b.entries[0].createdAt));
    return { people: result, unreadable };
  }

  // 처리 기록: Figma 파일에 저장하는 { [recordKey]: { date, name } }
  const recordKey = (mcId, item, level) => `${mcId.toLowerCase()}|${item}|${level}`;

  // 파일 안 "WEBBANNER <mcId> +<강화>" 이름 → Map(mcId 소문자 → 강화 목록)
  function bannerLevels(names) {
    const made = new Map();
    for (const n of names) {
      const m = /^WEBBANNER (\S+) \+(\d+)$/.exec(n);
      if (!m) continue;
      const k = m[1].toLowerCase();
      made.set(k, [...(made.get(k) || []), Number(m[2])]);
    }
    return made;
  }

  // 처음 쓸 때 한 번: 파일에 이미 있는 배너 이름을 기록으로 옮긴다.
  // 이름에는 도구가 없어서 그 사람의 그 강화 신청 중 배너 도구 → 가장 최근 신청 순으로 도구를 정한다.
  function importRecords(people, names, date) {
    const byMc = new Map(people.map((p) => [p.mcId.toLowerCase(), p]));
    const records = {};
    for (const [k, levels] of bannerLevels(names)) {
      const person = byMc.get(k);
      if (!person) continue;
      for (const level of levels) {
        const atLevel = person.entries.filter((e) => e.level === level);
        if (!atLevel.length) continue;
        const item = person.banner.level === level ? person.banner.item : atLevel[atLevel.length - 1].item;
        records[recordKey(person.mcId, item, level)] = { date, name: bannerName(person.mcId, level) };
      }
    }
    return records;
  }

  // 붙여넣은 기록 키 목록(JSON 배열 ["mcid소문자|도구|강화", ...]) → 기록. 형식이 틀리면 이유를 담아 throw.
  const KEY_RE = /^[a-z0-9_]{1,16}\|(pickaxe|hoe|sword|stick)\|\d+$/;
  function parseRecordKeys(text, date) {
    let keys;
    try {
      keys = JSON.parse(text);
    } catch (e) {
      throw new Error("JSON 배열이 아니에요. [\"mcid|도구|강화\", ...] 형식으로 붙여넣어 주세요.");
    }
    if (!Array.isArray(keys) || !keys.length) throw new Error("비어 있지 않은 JSON 배열이어야 해요.");
    const bad = keys
      .map((k, i) => [k, i])
      .filter(([k]) => typeof k !== "string" || !KEY_RE.test(k))
      .map(([k, i]) => `${i + 1}번째 ${JSON.stringify(k)}`);
    if (bad.length) {
      throw new Error(`형식이 틀린 키 ${bad.length}개: ${bad.slice(0, 5).join(", ")}${bad.length > 5 ? " …" : ""}. ` +
        "키는 \"mcid소문자|pickaxe·hoe·sword·stick|강화숫자\"예요.");
    }
    const records = {};
    for (const k of keys) {
      const [mc, , level] = k.split("|");
      records[k] = { date, name: bannerName(mc, Number(level)) };
    }
    return records;
  }

  // 사람마다 Figma 상태를 붙인다. 기록에 있거나 파일에 같은 이름 배너가 있으면 이미 만든 것이다.
  //   existingNames: 파일 전체의 레이어 이름, templates: { 이름: 빠진 레이어 목록([]면 사용 가능) }, records: 처리 기록
  function planBanners(people, existingNames, templates, records) {
    const inFile = bannerLevels(existingNames);
    const recorded = new Map();
    for (const k of Object.keys(records)) {
      const [mc, , level] = k.split("|");
      recorded.set(mc, [...(recorded.get(mc) || []), Number(level)]);
    }
    const todo = [], done = [], skipped = [];
    for (const person of people) {
      const b = person.banner;
      const k = person.mcId.toLowerCase();
      const levels = [...(inFile.get(k) || []), ...(recorded.get(k) || [])];
      const name = bannerName(person.mcId, b.level);
      const record = recordKey(person.mcId, b.item, b.level);
      const fileHas = (inFile.get(k) || []).includes(b.level);
      if (records[record] || fileHas) {
        done.push({ ...person, name, record: records[record] ? record : null, fileHas });
        continue;
      }
      const names = templateNames(b);
      const template = names.find((n) => templates[n]);
      if (!template) {
        skipped.push({ ...person, name, reason: `"${names[0]}" 템플릿이 없어요` });
        continue;
      }
      if (templates[template].length) {
        skipped.push({ ...person, name, reason: `"${template}" 안에 ${templates[template].join(", ")} 레이어가 없어요` });
        continue;
      }
      const previous = levels.length ? Math.max(...levels) : null;
      todo.push({ ...person, name, template, record, previous });
    }
    return { todo, done, skipped };
  }

  // colorsys(파이썬)와 같은 계산
  function rgbToHsv(r, g, b) {
    const maxc = Math.max(r, g, b), minc = Math.min(r, g, b);
    if (minc === maxc) return [0, 0, maxc];
    const d = maxc - minc;
    const rc = (maxc - r) / d, gc = (maxc - g) / d, bc = (maxc - b) / d;
    const h = r === maxc ? bc - gc : g === maxc ? 2 + rc - bc : 4 + gc - rc;
    return [(((h / 6) % 1) + 1) % 1, d / maxc, maxc];
  }
  function hsvToRgb(h, s, v) {
    if (s === 0) return [v, v, v];
    let i = Math.floor(h * 6);
    const f = h * 6 - i;
    const p = v * (1 - s), q = v * (1 - s * f), t = v * (1 - s * (1 - f));
    i %= 6;
    return [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i];
  }

  // 스킨 렌더(RGBA 바이트, width×height)에서 선 색 하나를 뽑는다. 예전 linecolor.py의 line_color와 같다.
  // 150×360으로 최근접 축소 → 채도 있는 픽셀을 색상 24구간으로 묶어 가장 무거운 구간의 대표색 → 채도·명도 보정.
  function lineColor(data, width, height) {
    const W = 150, H = 360;
    const bins = new Map();
    for (let y = 0; y < H; y++) {
      const sy = Math.floor(((y + 0.5) * height) / H);
      for (let x = 0; x < W; x++) {
        const sx = Math.floor(((x + 0.5) * width) / W);
        const o = (sy * width + sx) * 4;
        if (data[o + 3] < 200) continue;
        const [h, s, v] = rgbToHsv(data[o] / 255, data[o + 1] / 255, data[o + 2] / 255);
        if (s < 0.25 || v < 0.2) continue;
        const k = Math.floor(h * 24) % 24;
        const t = bins.get(k) || [0, 0, 0, 0];
        bins.set(k, [t[0] + s * v * v, t[1] + h * s * v * v, t[2] + s * s * v * v, t[3] + v * s * v * v]);
      }
    }
    if (!bins.size) return null;
    let best = null;
    for (const t of bins.values()) if (!best || t[0] > best[0]) best = t;
    const [w, hs, ss, vs] = best;
    const s = Math.min(Math.max(ss / w, 0.45), 0.85);
    const v = Math.min(Math.max(vs / w, 0.6), 0.9);
    return hsvToRgb(hs / w, s, v).map((c) => Math.round(c * 1000) / 1000);
  }

  return { TOOL_KR, templateNames, bannerName, recordKey, pickBanner, groupPeople, importRecords, parseRecordKeys, planBanners, lineColor };
})();

if (typeof module === "object" && module.exports) module.exports = BannerLib;
