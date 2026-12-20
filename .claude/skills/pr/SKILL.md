---
name: pr
description: 현재 작업을 새 브랜치에 커밋하고 push한 뒤 draft PR을 연다. `정리`를 주면 머지된 PR의 로컬·원격 브랜치를 지운다.
argument-hint: "<브랜치 이름> | 정리"
disable-model-invocation: true
---

인자: $ARGUMENTS

인자가 `정리`이면 아래 "정리" 절차만 수행한다. 그 밖에는 "PR 열기" 절차를 수행한다.

## PR 열기

1. **대상 파일 고르기.** `git status --short`과 `git diff --stat`으로 바뀐 파일을 본다. 이번 작업으로 바뀐 파일만 대상으로 삼는다. 아래 파일은 대상에서 빼고, 왜 뺐는지 목록으로 알린다.
   - `.claude/settings.local.json`, `.env*` 등 개인 설정과 비밀값
   - 이번 대화에서 바꾸지 않은 파일
2. **크기 확인.** 대상 파일이 10개를 넘거나, 추가와 삭제를 합쳐 400줄을 넘으면 멈춘다. 그리고 어떻게 나눌지(PR별 파일 묶음)를 제안한다. 사용자가 그대로 진행하라고 하면 계속한다.
3. **검사.** `npm run typecheck`, `npm run lint`를 돌린다. `lib/`가 바뀌었으면 `npm test`도 돌린다. 실패하면 출력을 보여 주고 멈춘다. 도구가 없어 실행하지 못했으면 그렇다고 적고 계속한다.
4. **확인받기.** 브랜치 이름, 커밋할 파일 목록, 커밋 메시지를 보여 주고 멈춘다. 사용자가 승인하기 전에는 아무것도 커밋하지 않는다.
   - 브랜치 이름: 인자로 받은 이름을 쓴다. 인자가 없으면 변경 내용에 맞는 `<type>/<kebab-요약>` 이름을 제안한다.
   - 커밋 메시지: 저장소 관례(`refactor:`, `fix:`, `chore:`, `feat:` + 한국어 요약)를 따른다.
5. **브랜치와 커밋.** 승인을 받으면 `main`에서 브랜치를 만든다(`git switch -c <브랜치> main`). 대상 파일만 경로를 지정해 `git add`한다. `git add -A`나 `git add .`은 쓰지 않는다. 커밋한 뒤 `git show --stat HEAD`로 대상 파일만 들어갔는지 확인한다.
6. **push.** `git push -u origin <브랜치>`. `main`에는 절대 push하지 않는다. 현재 브랜치가 `main`이면 멈춘다.
7. **draft PR 열기.** `gh pr create --draft --base main`으로 연다. 본문 형식:

   ```
   ## 무엇을 바꿨나
   <변경 사항 bullet. 파일 경로 포함>

   ## 왜
   <!-- 직접 작성 -->

   ## 확인
   <3단계에서 실행한 명령과 결과. 실행하지 못한 것은 이유와 함께>
   ```

   "왜" 칸은 비워 둔다. 설계 이유는 사용자가 직접 쓴다.
8. **보고.** PR URL을 알리고, "왜" 칸을 채운 뒤 Ready for review로 바꾸라고 안내한다. 머지된 뒤 `/pr 정리`로 브랜치를 지울 수 있다고 덧붙인다.

PR을 연 직후에는 브랜치를 지우지 않는다. head 브랜치를 지우면 PR이 닫힌다.

## 정리

1. 현재 브랜치의 PR 상태를 확인한다: `gh pr view --json number,state,headRefName,url`.
   - 현재 브랜치가 `main`이면 사용자에게 어떤 브랜치를 정리할지 묻는다.
   - `state`가 `MERGED`가 아니면 멈추고 상태를 알린다. 머지되지 않은 브랜치는 지우지 않는다.
2. 커밋하지 않은 변경이 있으면 목록을 보여 주고 멈춘다. 변경을 버리지 않는다.
3. `git switch main` → `git pull --ff-only`.
4. 로컬 브랜치 삭제: `git branch -d <브랜치>`. 스쿼시 머지 때문에 `-d`가 거부되면, PR이 `MERGED`인 것을 확인했으므로 `git branch -D <브랜치>`를 쓴다.
5. 원격 브랜치 삭제: `git ls-remote --heads origin <브랜치>`로 남아 있는지 확인하고, 남아 있으면 `git push origin --delete <브랜치>`. 저장소는 머지 시 원격 브랜치를 자동 삭제하므로 보통은 이미 없다.
6. `git fetch --prune` 후 지운 브랜치 이름을 보고한다.
