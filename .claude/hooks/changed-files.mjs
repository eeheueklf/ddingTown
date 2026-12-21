import { execFileSync } from "node:child_process";

let status;
try {
  status = execFileSync("git", ["status", "--short"], {
    cwd: process.env.CLAUDE_PROJECT_DIR || process.cwd(),
    encoding: "utf8",
  }).trimEnd();
} catch {
  process.exit(0);
}

if (status) {
  console.log(JSON.stringify({ systemMessage: `변경된 파일:\n${status}` }));
}
