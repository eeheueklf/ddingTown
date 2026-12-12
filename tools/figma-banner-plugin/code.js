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

const TEMPLATE_RE = /^\d+강( \S+)? 배너$/;
const REQUIRED = [["이름표", "TEXT"], ["말풍선 문구", "TEXT"]];
const COL_GAP = 1600;
const ROW_GAP = 900;

const RECORDS = "made";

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
  figma.ui.postMessage({
    type: "figma",
    page: page.name,
    templates: missing,
    existing: await fileNames(),
    records: readRecords(),
    warnings,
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
async function setBubble(text, comment) {
  await loadFonts(text);
  const w = text.width, h = text.height;
  const cx = text.x + w / 2, cy = text.y + h / 2;
  let size = text.getRangeFontSize(0, 1);
  text.resize(w, h);
  text.textAutoResize = "HEIGHT";
  text.textAlignHorizontal = "CENTER";
  text.characters = comment;
  while (text.height > h * 1.35 && size > 12) {
    size -= 2;
    text.setRangeFontSize(0, text.characters.length, size);
  }
  text.x = cx - w / 2;
  text.y = cy - text.height / 2;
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
function recolorHighlights(banner, color) {
  const [r, g, b] = color;
  const paint = (p) =>
    p.type === "SOLID" ? { ...p, color: { r, g, b } }
    : p.type && p.type.startsWith("GRADIENT_") ? { ...p, gradientStops: p.gradientStops.map((s) => ({ ...s, color: { r, g, b, a: s.color.a } })) }
    : p;
  for (const root of banner.findAll((n) => /^Highlight( |$)/.test(n.name))) {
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

const fail = (e) => figma.notify(`오류: ${e && e.message ? e.message : e}`, { error: true });

figma.showUI(__html__, { width: 720, height: 760 });
figma.ui.onmessage = (msg) => {
  if (msg.type === "ready") sendState().catch(fail);
  if (msg.type === "create") create(msg.jobs).catch(fail);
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
