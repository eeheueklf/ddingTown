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
  function doneInfo(person, inFile, records) {
    const b = person.banner;
    const record = recordKey(person.mcId, b.item, b.level);
    const fileHas = (inFile.get(person.mcId.toLowerCase()) || []).includes(b.level);
    if (!records[record] && !fileHas) return null;
    const name = (records[record] && records[record].name) || bannerName(person.mcId, b.level);
    return { ...person, name, record: records[record] ? record : null, fileHas };
  }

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
      const finished = doneInfo(person, inFile, records);
      if (finished) {
        done.push(finished);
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

  // ── 날짜별 여러 명 WEBBANNER ──
  // 틀: "틀 3명"(11~14강 3명), "틀 15강 2명"(15강 2명). 틀 안 "자리 1"…"자리 n"에 사람마다 칸을 넣는다.
  const FRAME_3 = "틀 3명";
  const FRAME_15 = "틀 15강 2명";
  const FRAME_SIZE = { [FRAME_3]: 3, [FRAME_15]: 2 };
  const CELL_TOOL = { pickaxe: "곡괭이", hoe: "괭이", sword: "대검", stick: "낚싯대" };
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const normName = (s) => s.replace(/\s+/g, "");

  // 칸 이름. 15강은 자리 1(slot 0)이 "왼", 자리 2가 "오".
  function cellName(item, level, slot) {
    const tool = CELL_TOOL[item];
    if (level === 15) return `칸 15강 ${tool} ${slot === 0 ? "왼" : "오"}`;
    if (level === 14) return `칸 14강 ${tool}`;
    return `칸 13강 이하 ${tool}`;
  }

  function addDays(date, n) {
    const d = new Date(`${date}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }

  //   frames: { 틀 이름: 빠진 "자리 n" 목록 } (없는 틀은 키 없음), cells: { normName(칸 이름): 빠진 레이어 목록 }
  function webSkipReason(b, frames, cells) {
    if (b.level <= 10) return "10강 이하는 템플릿이 없어요";
    if (b.level > 15) return `${b.level}강 템플릿이 없어요`;
    const frame = b.level === 15 ? FRAME_15 : FRAME_3;
    if (!frames[frame]) return `"${frame}" 틀이 없어요`;
    if (frames[frame].length) return `"${frame}" 안에 ${frames[frame].join(", ")}이 없어요`;
    const names = b.level === 15 ? [cellName(b.item, 15, 0), cellName(b.item, 15, 1)] : [cellName(b.item, b.level, 0)];
    for (const n of names) {
      const missing = cells[normName(n)];
      if (!missing) return `"${n}" 칸이 없어요`;
      if (missing.length) return `"${n}" 안에 ${missing.join(", ")} 레이어가 없어요`;
    }
    return null;
  }

  // 남은 사람을 가장 최근 신청 시각 순으로 줄 세워 15강은 2명씩, 11~14강은 3명씩 묶고,
  // 묶음의 첫 사람 순서대로 두 종류를 섞어 start부터 하루에 한 장씩 날짜를 붙인다.
  // 파일이나 처리 기록에 이미 있는 날짜 이름은 건너뛴다. 인원이 안 찬 나머지는 waiting.
  //   off: 미리보기에서 뺀 사람(mcId 소문자 Set)
  function planWebBanners(people, { records, existingNames, frames, cells, start, off = new Set() }) {
    const inFile = bannerLevels(existingNames);
    const done = [], skipped = [], excluded = [], ready = [];
    for (const person of people) {
      const finished = doneInfo(person, inFile, records);
      if (finished) {
        done.push(finished);
        continue;
      }
      if (off.has(person.mcId.toLowerCase())) {
        excluded.push(person);
        continue;
      }
      const reason = webSkipReason(person.banner, frames, cells);
      if (reason) {
        skipped.push({ ...person, reason });
        continue;
      }
      const b = person.banner;
      ready.push({ ...person, record: recordKey(person.mcId, b.item, b.level), lastAt: person.entries[person.entries.length - 1].createdAt });
    }
    ready.sort((a, b) => Date.parse(a.lastAt) - Date.parse(b.lastAt));

    const order = new Map(ready.map((p, i) => [p, i]));
    const groups = [];
    const waiting = {};
    for (const frame of [FRAME_15, FRAME_3]) {
      const list = ready.filter((p) => (p.banner.level === 15) === (frame === FRAME_15));
      const size = FRAME_SIZE[frame];
      const full = list.length - (list.length % size);
      for (let i = 0; i < full; i += size) groups.push({ frame, people: list.slice(i, i + size) });
      waiting[frame] = list.slice(full);
    }
    groups.sort((a, b) => order.get(a.people[0]) - order.get(b.people[0]));

    const taken = new Set([...existingNames, ...Object.values(records).map((r) => r.name)].filter((n) => DATE_RE.test(n)));
    const skippedDates = [];
    let day = start;
    const banners = groups.map((g) => {
      while (taken.has(day)) {
        skippedDates.push(day);
        day = addDays(day, 1);
      }
      const date = day;
      day = addDays(day, 1);
      return {
        date,
        frame: g.frame,
        slots: g.people.map((p, i) => ({ ...p, slot: i, cell: cellName(p.banner.item, p.banner.level, i) })),
      };
    });
    return { banners, waiting, done, skipped, excluded, skippedDates };
  }

  // 말풍선 박스를 글 높이에 맞춘다. 위·아래 여백은 템플릿 그대로, 박스 위쪽은 고정이고 아래로만 늘어난다.
  // 글이 템플릿 글 칸보다 짧으면 박스는 그대로 두고 글을 원래 글 칸 가운데에 놓는다.
  //   boxHeight: 템플릿 박스 높이, textTop: 박스 위에서 글 칸 위까지, textHeight: 템플릿 글 칸 높이
  //   → { boxHeight: 새 박스 높이, textDy: 글 칸의 원래 y에 더할 값 }
  function fitBubble({ boxHeight, textTop, textHeight }, newTextHeight) {
    const bottom = boxHeight - textTop - textHeight;
    if (newTextHeight <= textHeight) return { boxHeight, textDy: (textHeight - newTextHeight) / 2 };
    return { boxHeight: Math.max(boxHeight, textTop + newTextHeight + bottom), textDy: 0 };
  }

  // 압축 없는(stored) zip. files: [{ name, data: Uint8Array }] → Uint8Array
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(data) {
    let c = 0xffffffff;
    for (let i = 0; i < data.length; i++) c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }
  function zipStore(files) {
    const DOS_DATE = (0 << 9) | (1 << 5) | 1;
    const UTF8 = 0x0800;
    const chunks = [], central = [];
    let offset = 0;
    for (const f of files) {
      const name = new TextEncoder().encode(f.name);
      const crc = crc32(f.data);
      const size = f.data.length;
      const local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true);
      local.setUint16(4, 20, true);
      local.setUint16(6, UTF8, true);
      local.setUint16(12, DOS_DATE, true);
      local.setUint32(14, crc, true);
      local.setUint32(18, size, true);
      local.setUint32(22, size, true);
      local.setUint16(26, name.length, true);
      chunks.push(new Uint8Array(local.buffer), name, f.data);
      const cd = new DataView(new ArrayBuffer(46));
      cd.setUint32(0, 0x02014b50, true);
      cd.setUint16(4, 20, true);
      cd.setUint16(6, 20, true);
      cd.setUint16(8, UTF8, true);
      cd.setUint16(14, DOS_DATE, true);
      cd.setUint32(16, crc, true);
      cd.setUint32(20, size, true);
      cd.setUint32(24, size, true);
      cd.setUint16(28, name.length, true);
      cd.setUint32(42, offset, true);
      central.push(new Uint8Array(cd.buffer), name);
      offset += 30 + name.length + size;
    }
    const cdSize = central.reduce((s, c) => s + c.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, cdSize, true);
    end.setUint32(16, offset, true);
    const all = [...chunks, ...central, new Uint8Array(end.buffer)];
    const out = new Uint8Array(all.reduce((s, c) => s + c.length, 0));
    let p = 0;
    for (const c of all) {
      out.set(c, p);
      p += c.length;
    }
    return out;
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

  return {
    TOOL_KR, templateNames, bannerName, recordKey, pickBanner, groupPeople, importRecords, parseRecordKeys, planBanners, lineColor,
    FRAME_3, FRAME_15, FRAME_SIZE, DATE_RE, normName, cellName, addDays, planWebBanners, fitBubble, crc32, zipStore,
  };
})();

if (typeof module === "object" && module.exports) module.exports = BannerLib;
