// config.local.json + lib.js + ui.template.html → ui.html (Figma 플러그인 창), lib.js + code.js → main.js (Figma 쪽)
// 사용법: node build.mjs
import { readFileSync, writeFileSync } from "node:fs";

const read = (name) => readFileSync(new URL(name, import.meta.url), "utf8");

let config;
try {
  config = JSON.parse(read("config.local.json"));
} catch (e) {
  console.error("config.local.json을 읽지 못했어요. config.example.json을 복사해 값을 채워 주세요.\n" + e.message);
  process.exit(1);
}
const supabaseUrl = String(config.supabaseUrl || "").replace(/\/+$/, "");
const supabaseAnonKey = String(config.supabaseAnonKey || "").trim();

if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(supabaseUrl)) {
  console.error("supabaseUrl은 https://<프로젝트>.supabase.co 형식이어야 해요 (manifest의 허용 도메인).");
  process.exit(1);
}
// 창 코드는 누구나 볼 수 있으니 공개 키(anon / publishable)만 넣는다.
function keyRole(key) {
  if (key.startsWith("sb_publishable_")) return "anon";
  if (key.startsWith("sb_secret_")) return "secret";
  try {
    return JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role;
  } catch {
    return null;
  }
}
if (keyRole(supabaseAnonKey) !== "anon") {
  console.error("supabaseAnonKey에는 공개 anon 키(또는 sb_publishable_ 키)만 넣어 주세요. 서비스 키는 쓰지 않아요.");
  process.exit(1);
}

const json = JSON.stringify({ supabaseUrl, supabaseAnonKey }).replace(/</g, "\u003c");
const html = read("ui.template.html")
  .replace("/*LIB*/", () => read("lib.js"))
  .replace("/*CONFIG*/null", () => json);
writeFileSync(new URL("ui.html", import.meta.url), html);
writeFileSync(new URL("main.js", import.meta.url), `${read("lib.js")}\n${read("code.js")}`);
console.log("ui.html, main.js 생성");
