# PR 하나를 별도 폴더(<저장소>-pr)에 받아 로컬 서버를 띄운다. 끌 때는 Ctrl+C.
# 사용법: .\run-pr.ps1 130
param([string]$Number)

$port = 3000

function Stop-Run([string]$Message) {
    Write-Host $Message -ForegroundColor Red
    exit 1
}

if ($Number -notmatch '^[1-9][0-9]*$') { Stop-Run 'PR 번호를 숫자로 적어 주세요. 예: .\run-pr.ps1 130' }

$gitDir = git -C $PSScriptRoot rev-parse --path-format=absolute --git-common-dir
if ($LASTEXITCODE) { Stop-Run '띵타운 저장소 폴더 안에 있는 run-pr.ps1을 실행해 주세요.' }
$main = Split-Path $gitDir
$dir = "$main-pr"

$envFiles = @('.env', '.env.local') | Where-Object { Test-Path -LiteralPath "$main\$_" }
foreach ($key in 'NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY') {
    if (-not ($envFiles | Where-Object { Select-String -LiteralPath "$main\$_" -Pattern "^$key=." -Quiet })) {
        Stop-Run "설정값 $key 이(가) 없습니다. $main 폴더의 .env.local에 넣고 다시 실행하세요."
    }
}

$used = Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue | Select-Object -First 1
if ($used) {
    $name = (Get-Process -Id $used.OwningProcess -ErrorAction SilentlyContinue).ProcessName
    Stop-Run "포트 $port 을(를) $name(PID $($used.OwningProcess))이(가) 쓰고 있습니다. 그 프로그램을 끄고 다시 실행하세요."
}

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) { Stop-Run 'GitHub CLI(gh)가 없습니다. https://cli.github.com 에서 설치하고 다시 실행하세요.' }
Push-Location $main
$json = gh pr view $Number --json isCrossRepository,headRefOid 2>$null
$failed = $LASTEXITCODE
Pop-Location
if ($failed) {
    gh auth status --hostname github.com 2>$null | Out-Null
    if ($LASTEXITCODE) { Stop-Run 'gh 로그인을 확인하지 못했습니다. 인터넷 연결을 확인하고 gh auth login 을 실행한 뒤 다시 실행하세요.' }
    Stop-Run "PR #$Number 을(를) 찾지 못했습니다. 번호를 확인하세요."
}
$pr = $json | ConvertFrom-Json
if ($pr.isCrossRepository) { Stop-Run "PR #$Number 은(는) 다른 저장소(fork)의 코드라 실행하지 않습니다. GitHub에서 코드를 먼저 확인하세요." }

$exists = Test-Path -LiteralPath $dir
if ($exists) {
    $otherGitDir = git -C $dir rev-parse --path-format=absolute --git-common-dir 2>$null
    if ($otherGitDir -ne $gitDir) { Stop-Run "$dir 폴더가 이 저장소의 워크트리가 아닙니다. 폴더 이름을 바꾸고 다시 실행하세요." }
    # AGENTS.md는 next dev가 만드는 파일이라 뺀다.
    $dirty = git -C $dir status --porcelain -- . ':!AGENTS.md'
    if ($LASTEXITCODE -or $dirty) { Stop-Run "$dir 폴더에 커밋하지 않은 변경이 있어 멈췄습니다. 새 브랜치에 커밋하거나 옮긴 뒤 다시 실행하세요." }
}

git -C $main fetch --quiet --no-tags --no-write-fetch-head origin "pull/$Number/head"
if ($LASTEXITCODE) { Stop-Run 'PR 코드를 받지 못했습니다. 인터넷 연결을 확인하고 다시 실행하세요.' }
if ($exists) { git -C $dir -c advice.detachedHead=false checkout --detach $pr.headRefOid }
else { git -C $main worktree add --detach $dir $pr.headRefOid }
if ($LASTEXITCODE) { Stop-Run "$dir 폴더를 PR 코드로 바꾸지 못했습니다. 위의 git 오류를 확인하세요." }

foreach ($file in $envFiles) {
    git -C $dir check-ignore --quiet $file
    if ($LASTEXITCODE) { Stop-Run "이 PR에서는 $file 이(가) git에 올라갈 수 있어 멈췄습니다. .gitignore를 확인하세요." }
    if (-not (Test-Path -LiteralPath "$dir\$file")) { Copy-Item -LiteralPath "$main\$file" "$dir\$file" -ErrorAction Stop }
    elseif ((Get-FileHash -LiteralPath "$main\$file").Hash -ne (Get-FileHash -LiteralPath "$dir\$file").Hash) {
        Stop-Run "$dir\$file 이(가) 원본과 다릅니다. 필요 없으면 이 파일을 지우고 다시 실행하세요."
    }
}

$lock = (Get-FileHash -LiteralPath "$dir\package-lock.json").Hash
$stamp = "$dir\node_modules\.run-pr-lock"
if (-not (Test-Path -LiteralPath $stamp) -or (Get-Content -LiteralPath $stamp) -ne $lock) {
    npm.cmd --prefix $dir ci --legacy-peer-deps
    if ($LASTEXITCODE) { Stop-Run '의존성을 설치하지 못했습니다. 위의 npm 오류를 확인하세요.' }
    Set-Content -LiteralPath $stamp $lock
}

Write-Host "PR #$Number 서버를 띄웁니다. Ready가 나오면 http://localhost:$port 을(를) 여세요. 끄기: Ctrl+C" -ForegroundColor Green
npm.cmd --prefix $dir run dev -- --port $port
