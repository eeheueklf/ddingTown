// 띵타이쿤 배너 생성 플러그인 (Figma 쪽)
// 창(ui.html)이 Supabase에서 승인 건을 읽어 만들 배너를 정하면, 여기서 템플릿을 복제해 이름표·말풍선·선 색을 바꾼다.
// 캐릭터 이미지는 템플릿 그대로 둔다. 원본 템플릿은 clone()만 하고 수정하지 않는다.
//
// 템플릿 (현재 페이지에서 이름으로 찾음)
//   프레임 이름: "<강화>강 곡괭이|괭이|검|낚싯대 배너", 없으면 "<강화>강 배너"
//   프레임 안 레이어: "이름표"(텍스트), "말풍선 문구"(텍스트), "이름표 박스"(선택),
//                    "말풍선 문구 2"(텍스트, 선택), "말풍선 2"(두 번째 말풍선 묶음, 선택)
// 처리 기록: 만든 배너를 이 Figma 파일의 플러그인 데이터(figma.root, 키 "made")에 { "mcid|도구|강화": { date, name } }로 남긴다.
// 기록에 있거나 파일 어디든 같은 이름 "WEBBANNER <mcId> +<강화>" 배너가 있으면 이미 만든 것으로 본다.
//
// 날짜별 여러 명 WEBBANNER (createWeb)
//   틀: "틀 3명"(자리 1~3), "틀 15강 2명"(자리 1~2). 칸: "칸 13강 이하 <도구>", "칸 14강 <도구>", "칸 15강 <도구> 왼|오"
//   날짜마다 틀을 복제해 이름을 "YYYY-MM-DD"로 하고, 자리마다 칸을 복제해 넣은 뒤 자리 사각형을 지운다.
//   기록은 사람마다 같은 "made" 키에 { date: 만든 날, name: 배너 날짜 }로 남긴다.

const TEMPLATE_RE = /^\d+강( \S+)? 배너$/;
const REQUIRED = [["이름표", "TEXT"], ["말풍선 문구", "TEXT"]];
const COL_GAP = 1600;
const ROW_GAP = 900;

const RECORDS = "made";

// BannerLib은 build.mjs가 main.js 앞에 붙인 lib.js
const { FRAME_SIZE: WEB_FRAMES, DATE_RE, normName, fitBubble } = BannerLib;
const BUBBLE_PAD = 24;
const WEB_GAP = 200;
const USER_COLOR_RE = /^(Highlight( |$)|유저 색$)/;

const findIn = (frame, name, type) => frame.findOne((n) => n.name === name && (!type || n.type === type));

function findTemplates(page) {
  const templates = {};
  const warnings = [];
  for (const n of page.findAll((n) => n.type === "FRAME" && TEMPLATE_RE.test(n.name))) {
    if (templates[n.name]) warnings.push(`"${n.name}" 프레임이 여러 개라 첫 번째 것을 써요.`);
    else templates[n.name] = n;
  }
  return { templates, warnings };
}

// 저장된 기록. 한 번도 저장한 적 없으면 null(창이 기존 배너 이름을 한 번 가져온다).
function readRecords() {
  const raw = figma.root.getPluginData(RECORDS);
  return raw ? JSON.parse(raw) : null;
}
function writeRecords(records) {
  figma.root.setPluginData(RECORDS, JSON.stringify(records));
}
const kstToday = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);

const within = (n, ancestor) => {
  for (let p = n.parent; p; p = p.parent) if (p === ancestor) return true;
  return false;
};
const bannerOf = (n) => {
  for (let p = n; p && p.type !== "PAGE"; p = p.parent) if (p.type === "FRAME" && DATE_RE.test(p.name)) return p;
  return null;
};

// 날짜 배너 안에 복제된 칸은 템플릿으로 보지 않는다.
function findWebTemplates(page) {
  const frames = {}, cells = {}, warnings = [];
  const nodes = page.findAll((n) => ["FRAME", "COMPONENT", "GROUP"].includes(n.type) && (WEB_FRAMES[n.name] || /^칸/.test(n.name)));
  for (const n of nodes) {
    if (n.parent && bannerOf(n.parent)) continue;
    if (WEB_FRAMES[n.name]) {
      if (n.type !== "FRAME") warnings.push(`"${n.name}" 틀이 프레임이 아니라(${n.type}) 쓰지 않아요. 프레임으로 바꿔 주세요.`);
      else if (frames[n.name]) warnings.push(`"${n.name}" 틀이 여러 개라 첫 번째 것을 써요.`);
      else frames[n.name] = n;
      continue;
    }
    const k = normName(n.name);
    if (cells[k]) warnings.push(`"${n.name}" 칸이 여러 개라 첫 번째 것을 써요.`);
    else cells[k] = n;
  }
  return { frames, cells, warnings };
}

const selectedBanners = () => {
  const out = new Map();
  for (const n of figma.currentPage.selection) {
    const b = bannerOf(n);
    if (b) out.set(b.id, b);
  }
  return [...out.values()].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
};
const sendSelection = () => figma.ui.postMessage({ type: "selection", banners: selectedBanners().map((b) => b.name) });

async function fileNames() {
  await figma.loadAllPagesAsync();
  return figma.root.children.flatMap((p) => p.children.map((n) => n.name));
}

async function sendState() {
  const page = figma.currentPage;
  const { templates, warnings } = findTemplates(page);
  const missing = {};
  for (const [name, t] of Object.entries(templates)) {
    missing[name] = REQUIRED.filter(([n, type]) => !findIn(t, n, type)).map(([n]) => `"${n}"`);
  }
  const web = findWebTemplates(page);
  const webFrames = {}, webCells = {};
  for (const [name, f] of Object.entries(web.frames)) {
    webFrames[name] = Array.from({ length: WEB_FRAMES[name] }, (_, i) => `자리 ${i + 1}`).filter((n) => !findIn(f, n)).map((n) => `"${n}"`);
  }
  for (const [k, c] of Object.entries(web.cells)) {
    webCells[k] = REQUIRED.filter(([n, type]) => !findIn(c, n, type)).map(([n]) => `"${n}"`);
  }
  figma.ui.postMessage({
    type: "figma",
    page: page.name,
    templates: missing,
    webFrames,
    webCells,
    existing: await fileNames(),
    records: readRecords(),
    warnings: [...warnings, ...web.warnings],
    selection: selectedBanners().map((b) => b.name),
  });
}

async function loadFonts(text) {
  const fonts = text.getRangeAllFontNames(0, Math.max(1, text.characters.length));
  await Promise.all(fonts.map((f) => figma.loadFontAsync(f)));
}

// 이름이 길면 이름표 박스를 가로로 늘리고 가운데 정렬을 유지한다.
async function setName(text, box, label) {
  await loadFonts(text);
  const ref = box || text;
  const bx = ref.x, by = ref.y, bw = ref.width, bh = ref.height;
  const cx = bx + bw / 2;
  text.characters = label;
  text.textAutoResize = "WIDTH_AND_HEIGHT";
  if (box) {
    const w = Math.max(bw, text.width + 24);
    if (w > bw) {
      box.resize(w, bh);
      box.x = cx - w / 2;
      box.y = by;
    }
  }
  text.x = cx - text.width / 2;
  text.y = by + (bh - text.height) / 2;
}

// 말풍선 폭은 유지하고, 길면 글자 크기를 줄여 원래 높이 근처에 맞춘다.
async function setBubble(text, comment, shrink = true) {
  await loadFonts(text);
  const w = text.width, h = text.height;
  const cx = text.x + w / 2, cy = text.y + h / 2;
  let size = text.getRangeFontSize(0, 1);
  text.resize(w, h);
  text.textAutoResize = "HEIGHT";
  text.textAlignHorizontal = "CENTER";
  text.characters = comment;
  while (shrink && text.height > h * 1.35 && size > 12) {
    size -= 2;
    text.setRangeFontSize(0, text.characters.length, size);
  }
  text.x = cx - w / 2;
  text.y = cy - text.height / 2;
}

// 박스 채우기가 단색이면 글자 크기는 두고 박스를 아래로 늘린다(fitBubble).
// 그림(IMAGE) 박스(14강 말풍선 그림)는 박스도 글자 크기도 그대로 두고, 박스가 없으면 예전처럼 글자 크기를 줄인다.
async function setBubbleBox(text, box, comment) {
  const fills = box && Array.isArray(box.fills) ? box.fills : [];
  if (fills.some((p) => p.type === "IMAGE")) return setBubble(text, comment, false);
  if (!fills.some((p) => p.type === "SOLID")) return setBubble(text, comment);
  await loadFonts(text);
  const textTop = text.absoluteBoundingBox.y - box.absoluteBoundingBox.y;
  const before = { boxHeight: box.height, textTop, textHeight: text.height };
  const y = text.y;
  const w = Math.max(text.width, box.width - 2 * BUBBLE_PAD);
  const boxCx = box.absoluteBoundingBox.x + box.absoluteBoundingBox.width / 2;
  text.resize(w, text.height);
  text.x += boxCx - w / 2 - text.absoluteBoundingBox.x;
  text.textAlignHorizontal = "CENTER";
  text.textAutoResize = "HEIGHT";
  text.characters = comment;
  const fit = fitBubble(before, text.height);
  if (fit.boxHeight !== box.height) box.resize(box.width, fit.boxHeight);
  text.y = y + fit.textDy;
}

// 배너 안 손그림 선(빛 효과, 외곽선, 강화 손글씨)의 단색 선 색을 스킨에서 뽑은 색으로 바꾼다.
// 이름표 박스 안 선과 검은 테두리(예: '축' 도장의 #1E1E1E)는 건드리지 않는다.
const isDark = (p) => Math.max(p.color.r, p.color.g, p.color.b) < 0.2;
function recolorLines(banner, color, keep) {
  const [r, g, b] = color;
  const inKeep = (n) => keep.some((k) => k === n || (k.findOne && k.findOne((c) => c === n)));
  const lines = banner.findAll(
    (n) =>
      n.type === "VECTOR" &&
      Array.isArray(n.strokes) &&
      n.strokes.some((p) => p.type === "SOLID" && !isDark(p)) &&
      !inKeep(n)
  );
  for (const n of lines) {
    n.strokes = n.strokes.map((p) => (p.type === "SOLID" && !isDark(p) ? { ...p, color: { r, g, b } } : p));
  }
}

// 이름이 "Highlight"로 시작하는 레이어(와 그 안 레이어)는 채우기·선 색을 통째로 유저 색으로 바꾼다.
// 단색은 색만, 그라데이션은 각 지점의 투명도는 두고 색만 바꾼다.
function recolorHighlights(banner, color, re = /^Highlight( |$)/) {
  const [r, g, b] = color;
  const paint = (p) =>
    p.type === "SOLID" ? { ...p, color: { r, g, b } }
    : p.type && p.type.startsWith("GRADIENT_") ? { ...p, gradientStops: p.gradientStops.map((s) => ({ ...s, color: { r, g, b, a: s.color.a } })) }
    : p;
  for (const root of banner.findAll((n) => re.test(n.name))) {
    for (const n of [root, ...(root.findAll ? root.findAll(() => true) : [])]) {
      if (Array.isArray(n.fills)) n.fills = n.fills.map(paint);
      if (Array.isArray(n.strokes)) n.strokes = n.strokes.map(paint);
    }
  }
}

// jobs: [{ mcId, name, record, template, label, comment, comment2, lineColor }] (창이 정한 순서대로)
async function create(jobs) {
  const page = figma.currentPage;
  const { templates } = findTemplates(page);
  const report = { created: [], skipped: [], failed: [], warnings: [] };
  const existing = new Set((await fileNames()).map((n) => n.toLowerCase()));
  const records = readRecords() || {};
  const tplList = Object.values(templates);
  const bottom = Math.max(...page.children.map((n) => n.y + n.height));
  const x0 = tplList.length ? Math.min(...tplList.map((t) => t.x)) : 0;
  const y0 = bottom + 600;
  const made = [];

  for (const job of jobs) {
    const tag = `${job.label} (${job.mcId})`;
    if (existing.has(job.name.toLowerCase()) || records[job.record]) {
      report.skipped.push(`${tag}: 이미 만든 배너예요 ("${job.name}")`);
      continue;
    }
    const tpl = templates[job.template];
    if (!tpl) {
      report.skipped.push(`${tag}: "${job.template}" 템플릿이 없어요`);
      continue;
    }
    const banner = tpl.clone();
    try {
      banner.name = job.name;
      page.appendChild(banner);
      banner.x = x0 + (made.length % 2) * COL_GAP;
      banner.y = y0 + Math.floor(made.length / 2) * ROW_GAP;
      const nameBox = findIn(banner, "이름표 박스");
      await setName(findIn(banner, "이름표", "TEXT"), nameBox, job.label);
      await setBubble(findIn(banner, "말풍선 문구", "TEXT"), job.comment);
      const bubble2 = findIn(banner, "말풍선 문구 2", "TEXT");
      const bubble2Group = findIn(banner, "말풍선 2");
      if (job.comment2 && bubble2) {
        await setBubble(bubble2, job.comment2);
      } else {
        if (bubble2Group) bubble2Group.visible = false;
        if (bubble2) bubble2.visible = false;
        if (job.comment2) report.warnings.push(`${tag}: "${tpl.name}"에 "말풍선 문구 2" 레이어가 없어 두 번째 말풍선을 넣지 못했어요`);
      }
      if (job.lineColor) {
        recolorLines(banner, job.lineColor, nameBox ? [nameBox] : []);
        recolorHighlights(banner, job.lineColor);
      } else {
        report.warnings.push(`${tag}: 선 색을 못 구해 템플릿 색 그대로예요`);
      }
      made.push(banner);
      existing.add(job.name.toLowerCase());
      records[job.record] = { date: kstToday(), name: job.name };
      writeRecords(records);
      report.created.push(`${tag} → ${job.name} (${tpl.name})`);
    } catch (e) {
      banner.remove();
      report.failed.push(`${tag}: ${e && e.message ? e.message : e}`);
    }
  }

  if (made.length) {
    page.selection = made;
    figma.viewport.scrollAndZoomIntoView(made);
  }
  figma.ui.postMessage({ type: "result", report });
  await sendState();
}

// 칸 하나 채우기. 선 색은 "유저 색" 레이어와 "Highlight…" 레이어에만 칠한다.
async function fillCell(cell, slot, warnings) {
  const tag = `${slot.label} (${slot.mcId})`;
  const nameBox = findIn(cell, "이름표 박스");
  await setName(findIn(cell, "이름표", "TEXT"), nameBox, slot.label);
  const group2 = findIn(cell, "말풍선 2");
  const box1 = cell.findOne((n) => n.name === "말풍선 박스" && !(group2 && within(n, group2)));
  await setBubbleBox(findIn(cell, "말풍선 문구", "TEXT"), box1, slot.comment);
  const text2 = findIn(cell, "말풍선 문구 2", "TEXT");
  if (slot.comment2 && text2) {
    const box2 = (group2 && findIn(group2, "말풍선 박스")) || findIn(cell, "말풍선 박스 2");
    await setBubbleBox(text2, box2, slot.comment2);
  } else {
    if (group2) group2.visible = false;
    if (text2) text2.visible = false;
    if (slot.comment2) warnings.push(`${tag}: "${cell.name}"에 "말풍선 문구 2" 레이어가 없어 두 번째 말풍선을 넣지 못했어요`);
  }
  const level = findIn(cell, "강화 표시", "TEXT");
  if (level) {
    await loadFonts(level);
    level.characters = `+${slot.level}`;
  }
  if (slot.lineColor) recolorHighlights(cell, slot.lineColor, USER_COLOR_RE);
  else warnings.push(`${tag}: 선 색을 못 구해 템플릿 색 그대로예요`);
}

// jobs: [{ date, frame, slots: [{ cell, mcId, label, record, level, comment, comment2, lineColor }] }] (날짜 순)
async function createWeb(jobs) {
  const page = figma.currentPage;
  const { frames, cells } = findWebTemplates(page);
  const report = { created: [], skipped: [], failed: [], warnings: [] };
  const existing = new Set(await fileNames());
  const records = readRecords() || {};
  const tpls = Object.values(frames);
  const x0 = tpls.length ? Math.min(...tpls.map((t) => t.x)) : 0;
  let y = Math.max(0, ...page.children.map((n) => n.y + n.height)) + 600;
  const made = [];

  for (const job of jobs) {
    const who = job.slots.map((s) => `${s.label} (${s.mcId})`).join(", ");
    if (existing.has(job.date)) {
      report.skipped.push(`${job.date}: 이 날짜 배너가 이미 있어요`);
      continue;
    }
    const recorded = job.slots.filter((s) => records[s.record]);
    if (recorded.length) {
      report.skipped.push(`${job.date}: 이미 기록된 사람이 있어요 (${recorded.map((s) => s.mcId).join(", ")})`);
      continue;
    }
    const tpl = frames[job.frame];
    if (!tpl) {
      report.skipped.push(`${job.date}: "${job.frame}" 틀이 없어요`);
      continue;
    }
    const banner = tpl.clone();
    try {
      banner.name = job.date;
      page.appendChild(banner);
      banner.x = x0;
      banner.y = y;
      const warnings = [];
      for (const [i, slot] of job.slots.entries()) {
        const spot = findIn(banner, `자리 ${i + 1}`);
        const cellTpl = cells[normName(slot.cell)];
        if (!spot) throw new Error(`"${job.frame}"에 "자리 ${i + 1}"이 없어요`);
        if (!cellTpl) throw new Error(`"${slot.cell}" 칸이 없어요`);
        const cell = cellTpl.clone();
        const parent = spot.parent;
        parent.insertChild(parent.children.indexOf(spot), cell);
        cell.x = spot.x;
        cell.y = spot.y;
        spot.remove();
        await fillCell(cell, slot, warnings);
      }
      report.warnings.push(...warnings);
      y += banner.height + WEB_GAP;
      made.push(banner);
      existing.add(job.date);
      for (const slot of job.slots) records[slot.record] = { date: kstToday(), name: job.date };
      writeRecords(records);
      report.created.push(`${job.date} (${job.frame}): ${who}`);
    } catch (e) {
      banner.remove();
      report.failed.push(`${job.date}: ${e && e.message ? e.message : e}`);
    }
  }

  if (made.length) {
    page.selection = made;
    figma.viewport.scrollAndZoomIntoView(made);
  }
  figma.ui.postMessage({ type: "result", report, web: true });
  await sendState();
}

// 선택한 날짜 배너(배너 안 레이어를 골라도 됨)를 프레임 크기 그대로(1x) PNG로 만든다.
async function exportSelected() {
  const files = [], duplicates = [];
  for (const b of selectedBanners()) {
    if (files.some((f) => f.name === `${b.name}.png`)) {
      duplicates.push(b.name);
      continue;
    }
    files.push({ name: `${b.name}.png`, data: await b.exportAsync({ format: "PNG", constraint: { type: "SCALE", value: 1 } }) });
  }
  figma.ui.postMessage({ type: "exported", files, duplicates });
}

const fail = (e) => figma.notify(`오류: ${e && e.message ? e.message : e}`, { error: true });

figma.showUI(__html__, { width: 720, height: 760 });
figma.ui.onmessage = (msg) => {
  if (msg.type === "ready") sendState().catch(fail);
  if (msg.type === "create") create(msg.jobs).catch(fail);
  if (msg.type === "createWeb") createWeb(msg.jobs).catch(fail);
  if (msg.type === "export") exportSelected().catch((e) => {
    figma.ui.postMessage({ type: "exported", files: [], duplicates: [], error: e && e.message ? e.message : String(e) });
  });
  // 처음 쓸 때 기존 배너 이름에서 만든 기록. 이미 저장된 기록이 있으면 덮어쓰지 않는다.
  if (msg.type === "import") {
    if (!readRecords()) writeRecords(msg.records);
    sendState().catch(fail);
  }
  // 붙여넣어 가져온 기록. 이미 있는 키는 날짜를 그대로 둔다.
  if (msg.type === "addRecords") {
    writeRecords({ ...msg.records, ...(readRecords() || {}) });
    sendState().catch(fail);
  }
  if (msg.type === "forget") {
    const records = readRecords() || {};
    delete records[msg.record];
    writeRecords(records);
    sendState().catch(fail);
  }
};
figma.on("currentpagechange", () => sendState().catch(fail));
figma.on("selectionchange", sendSelection);
