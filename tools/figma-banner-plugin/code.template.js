// 띵타이쿤 배너 생성 플러그인
// 강화 수치(15강은 도구까지)에 맞는 템플릿 배너를 복제해 유저별로 이름표, 말풍선, 선 색을 바꾼다.
// 캐릭터 이미지는 템플릿 그대로 둔다. 원본 템플릿은 clone()만 하고 수정하지 않는다.
//
// 템플릿 찾는 규칙 (현재 페이지에서 이름으로 찾음)
//   프레임 이름: "11강 배너" ~ "14강 배너", "15강 곡괭이|괭이|검|낚싯대 배너"
//                (15강 도구별 템플릿이 없으면 "15강 배너"를 씀)
//   프레임 안 레이어 이름: "이름표"(텍스트), "말풍선 문구"(텍스트), "이름표 박스"(선택),
//                         "말풍선 문구 2"(텍스트, 선택), "말풍선 2"(두 번째 말풍선 묶음, 선택)
//
// 목록 한 줄은 한 사람이고 배너는 한 장이다. build.py가 붙인 banner의
// comment는 첫 번째 말풍선, comment2는 두 번째 말풍선에 넣고, comment2가 없으면 두 번째 말풍선을 숨긴다.

const BUILT_ROWS = /*ROWS*/[];
const STORE_KEY = "rows";

const TOOL_KR = { pickaxe: "곡괭이", hoe: "괭이", sword: "검", stick: "낚싯대" };
const COL_GAP = 1600;
const ROW_GAP = 900;

function templateNames(b) {
  return b.level >= 15
    ? [`15강 ${TOOL_KR[b.item]} 배너`, "15강 배너"]
    : [`${b.level}강 배너`];
}
function bannerName(row) {
  return `WEBBANNER ${row.mcId} +${row.banner.level}`;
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
  text.resize(w, h);
  text.textAutoResize = "HEIGHT";
  text.textAlignHorizontal = "CENTER";
  text.characters = comment;
  let size = text.getRangeFontSize(0, 1);
  while (text.height > h * 1.35 && size > 12) {
    size -= 2;
    text.setRangeFontSize(0, text.characters.length, size);
  }
  text.x = cx - w / 2;
  text.y = cy - text.height / 2;
}

// 배너 안 손그림 선(빛 효과, 외곽선, 강화 손글씨)의 단색 선 색을 스킨에서 뽑은 색으로 바꾼다.
// 이름표 박스 안 선은 건드리지 않는다.
function recolorLines(banner, color, keep) {
  if (!color) return;
  const [r, g, b] = color;
  const inKeep = (n) => keep.some((k) => k === n || (k.findOne && k.findOne((c) => c === n)));
  const lines = banner.findAll(
    (n) =>
      n.type === "VECTOR" &&
      Array.isArray(n.strokes) &&
      n.strokes.some((p) => p.type === "SOLID") &&
      !inKeep(n)
  );
  for (const n of lines) {
    n.strokes = n.strokes.map((p) => (p.type === "SOLID" ? { ...p, color: { r, g, b } } : p));
  }
}

const findIn = (frame, name, type) =>
  frame.findOne((n) => n.name === name && (!type || n.type === type));

// 목록 페이지에서 복사한 JSON을 검사한다. 문제가 있으면 이유를 담아 throw.
function parseRows(text) {
  let rows;
  try {
    rows = JSON.parse(text);
  } catch (e) {
    throw new Error("붙여넣은 내용이 목록 형식이 아니에요. 목록 페이지의 '목록 복사' 버튼으로 다시 복사해 주세요.");
  }
  if (!Array.isArray(rows) || !rows.length) throw new Error("붙여넣은 목록이 비어 있어요.");
  const okBanner = (b) =>
    b && typeof b.comment === "string" && (b.comment2 === null || typeof b.comment2 === "string") &&
    Number.isInteger(b.level) && TOOL_KR[b.item];
  rows.forEach((r, i) => {
    const ok =
      r && typeof r.label === "string" && typeof r.mcId === "string" &&
      okBanner(r.banner);
    if (!ok) throw new Error(`${i + 1}번째 줄의 형식이 맞지 않아요. build.py로 만든 목록 페이지에서 다시 복사해 주세요.`);
  });
  return rows;
}

// 붙여넣기 창: 목록을 받아 저장하고, 고른 방식(1개/전체)으로 만든다.
function askForRows() {
  return new Promise((resolve) => {
    figma.showUI(
      `<div style="font:13px sans-serif;padding:12px;display:flex;flex-direction:column;gap:8px;height:100%;box-sizing:border-box">
        <b>목록 붙여넣기</b>
        <span>목록 페이지에서 '목록 복사'를 누른 뒤 아래에 붙여넣으세요.</span>
        <textarea id="t" style="flex:1;font:12px monospace"></textarea>
        <div id="err" style="color:#c0392b"></div>
        <div style="display:flex;gap:8px">
          <button id="one">1개만 먼저 만들기</button><button id="all">전체 만들기</button>
        </div>
        <script>
          const send = (cmd) => parent.postMessage({ pluginMessage: { cmd, text: document.getElementById("t").value } }, "*");
          document.getElementById("one").onclick = () => send("one");
          document.getElementById("all").onclick = () => send("all");
          onmessage = (e) => { document.getElementById("err").textContent = e.data.pluginMessage; };
        </script>
      </div>`,
      { width: 420, height: 420 }
    );
    figma.ui.onmessage = async (msg) => {
      try {
        const rows = parseRows(msg.text);
        await figma.clientStorage.setAsync(STORE_KEY, rows);
        resolve({ rows, command: msg.cmd });
      } catch (e) {
        figma.ui.postMessage(e.message);
      }
    };
  });
}

async function loadRows() {
  if (figma.command === "paste") return askForRows();
  const saved = await figma.clientStorage.getAsync(STORE_KEY);
  return { rows: Array.isArray(saved) && saved.length ? saved : BUILT_ROWS, command: figma.command };
}

async function main() {
  const { rows: ROWS, command } = await loadRows();
  const page = figma.currentPage;
  const report = { created: [], skipped: [], failed: [], warnings: [] };

  // 템플릿 찾기
  const templates = {};
  for (const n of page.findAll((n) => n.type === "FRAME" && /^1[0-5]강( \S+)? 배너$/.test(n.name))) {
    {
      if (templates[n.name]) report.warnings.push(`"${n.name}" 프레임이 여러 개라 첫 번째 것을 썼어요.`);
      else templates[n.name] = n;
    }
  }
  const tplList = Object.values(templates);
  if (!tplList.length) {
    figma.closePlugin('"11강 배너"처럼 이름 붙은 템플릿 프레임을 이 페이지에서 찾지 못했어요.');
    return;
  }
  // 템플릿마다 필요한 레이어가 있는지 미리 확인
  const badTpl = new Set();
  for (const t of tplList) {
    const missing = [["이름표", "TEXT"], ["말풍선 문구", "TEXT"]]
      .filter(([name, type]) => !findIn(t, name, type))
      .map(([name]) => `"${name}"`);
    if (missing.length) {
      badTpl.add(t.name);
      report.warnings.push(`"${t.name}" 안에 ${missing.join(", ")} 텍스트 레이어가 없어요. 레이어 이름을 붙여 주세요.`);
    }
  }

  // 배치 시작점: 페이지 맨 아래보다 600 아래, 가장 왼쪽 템플릿과 같은 x
  const bottom = Math.max(...page.children.map((n) => n.y + n.height));
  const x0 = Math.min(...tplList.map((t) => t.x));
  const y0 = bottom + 600;
  const existing = new Set(page.children.map((n) => n.name));
  const made = [];
  let slot = 0;

  // 메뉴 "1개만 먼저 만들기"는 아직 없는 첫 배너 하나만 만든다.
  const limit = command === "one" ? 1 : Infinity;

  for (const row of ROWS) {
    if (made.length >= limit) break;
    const b = row.banner;
    const name = bannerName(row);
    const label = `${row.no}. ${row.mcId} +${b.level}`;
    if (existing.has(name)) {
      report.skipped.push(`${label}: 이미 같은 이름의 배너가 있어요`);
      continue;
    }
    const names = templateNames(b);
    const tpl = names.map((n) => templates[n]).find(Boolean);
    if (!tpl) {
      report.skipped.push(`${label}: "${names[0]}" 템플릿이 없어요`);
      continue;
    }
    if (badTpl.has(tpl.name)) {
      report.skipped.push(`${label}: "${tpl.name}" 템플릿 레이어 이름을 고쳐야 해요(아래 참고)`);
      continue;
    }
    const banner = tpl.clone();
    try {
      banner.name = name;
      page.appendChild(banner);
      banner.x = x0 + (slot % 2) * COL_GAP;
      banner.y = y0 + Math.floor(slot / 2) * ROW_GAP;
      const nameText = findIn(banner, "이름표", "TEXT");
      const nameBox = findIn(banner, "이름표 박스");
      const bubble = findIn(banner, "말풍선 문구", "TEXT");
      await setName(nameText, nameBox, row.label);
      await setBubble(bubble, b.comment);
      const bubble2 = findIn(banner, "말풍선 문구 2", "TEXT");
      const bubble2Group = findIn(banner, "말풍선 2");
      if (b.comment2 && bubble2) {
        await setBubble(bubble2, b.comment2);
      } else {
        if (bubble2Group) bubble2Group.visible = false;
        if (bubble2) bubble2.visible = false;
        if (b.comment2) report.warnings.push(`${label}: "${tpl.name}"에 "말풍선 문구 2" 레이어가 없어 두 번째 말풍선 문구를 넣지 못했어요`);
      }
      recolorLines(banner, row.lineColor, nameBox ? [nameBox] : []);
      made.push(banner);
      slot++;
      report.created.push(`${label} (${tpl.name})`);
    } catch (e) {
      banner.remove();
      report.failed.push(`${label}: ${e && e.message ? e.message : e}`);
    }
  }

  if (made.length) {
    page.selection = made;
    figma.viewport.scrollAndZoomIntoView(made);
  }

  const section = (title, items) =>
    items.length ? `<h3>${title} (${items.length})</h3><ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>` : "";
  figma.showUI(
    `<div style="font:13px sans-serif;padding:12px">
      <h2 style="margin-top:0">배너 생성 결과</h2>
      ${section("만든 배너", report.created)}
      ${section("건너뜀", report.skipped)}
      ${section("실패", report.failed)}
      ${section("참고", report.warnings)}
    </div>`,
    { width: 420, height: 560 }
  );
}

main().catch((e) => figma.closePlugin(`오류: ${e && e.message ? e.message : e}`));
