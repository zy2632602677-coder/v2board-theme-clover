# =============================================================================
# Clover 本地构建并推送产物到 GitHub dist-prod 分支
# 用法（在项目根目录执行）：
#   powershell -ExecutionPolicy Bypass -File scripts/pack-and-push.ps1
# 可选参数：
#   -SkipBuild    跳过 npm run build，直接推送已有 dist/
#   -PushMain     同时推送当前 main 分支源码到 origin/main
# =============================================================================
param(
    [switch]$SkipBuild,
    [switch]$PushMain
)

$ErrorActionPreference = 'Stop'
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$DistDir = Join-Path $RepoRoot 'dist'
$ProdBranch = 'dist-prod'

Set-Location $RepoRoot

if ($PushMain) {
    Write-Host "[1/4] 推送源码分支 main..." -ForegroundColor Cyan
    git push origin main
    if ($LASTEXITCODE -ne 0) { throw "git push origin main 失败" }
}

if (-not $SkipBuild) {
    Write-Host "[2/4] 执行 npm run build..." -ForegroundColor Cyan
    npm run build
    if ($LASTEXITCODE -ne 0) { throw "npm run build 失败" }
}

if (-not (Test-Path (Join-Path $DistDir 'index.html'))) {
    throw "未找到 $DistDir\index.html，请先构建"
}

$OriginUrl = (git remote get-url origin).Trim()
$SrcCommit = (git rev-parse --short HEAD).Trim()
$BuildTime = Get-Date -Format 'yyyy-MM-dd HH:mm:ss'

$StageDir = Join-Path $env:TEMP ("clover-dist-stage-" + [Guid]::NewGuid().ToString('N').Substring(0, 8))
New-Item -ItemType Directory -Path $StageDir -Force | Out-Null

try {
    Write-Host "[3/4] 整理产物到临时目录并提交到 $ProdBranch 分支..." -ForegroundColor Cyan
    Copy-Item -Path (Join-Path $DistDir '*') -Destination $StageDir -Recurse -Force

    # 一并带上 prod-deploy.sh，方便线上自动同步部署脚本
    $StageScripts = Join-Path $StageDir 'scripts'
    New-Item -ItemType Directory -Path $StageScripts -Force | Out-Null
    Copy-Item -Path (Join-Path $PSScriptRoot 'prod-deploy.sh') -Destination (Join-Path $StageScripts 'prod-deploy.sh') -Force

    # 若本地存在 config.local.json，优先将其作为发布用的 config.json（线上 prod-deploy.sh 会自动替换 DEFAULT_API_URL）
    $LocalCfg = Join-Path $RepoRoot 'config.local.json'
    if (Test-Path $LocalCfg) {
        Copy-Item -Path $LocalCfg -Destination (Join-Path $StageDir 'config.json') -Force
    }

    # 移除不需要提交的大文件或多余副本
    Remove-Item -Path (Join-Path $StageDir 'node_modules') -Recurse -Force -ErrorAction SilentlyContinue
    Remove-Item -Path (Join-Path $StageDir 'config.local.json') -Force -ErrorAction SilentlyContinue

    Set-Location $StageDir
    git init -q
    git config core.autocrlf false
    git checkout -q -b $ProdBranch
    git remote add origin $OriginUrl
    git add -A
    git commit -q -m "deploy(dist-prod): from $SrcCommit at $BuildTime"

    Write-Host "[4/4] 推送到 $OriginUrl ($ProdBranch)..." -ForegroundColor Cyan
    git push -f origin $ProdBranch
    if ($LASTEXITCODE -ne 0) { throw "git push -f origin $ProdBranch 失败" }

    Write-Host "`n推送成功！源提交: $SrcCommit -> 分支: $ProdBranch" -ForegroundColor Green
    Write-Host "现在可以在前置机执行一键发布：" -ForegroundColor Yellow
    Write-Host "  bash /var/www/clover/prod-deploy.sh" -ForegroundColor White
}
finally {
    Set-Location $RepoRoot
    Remove-Item -Path $StageDir -Recurse -Force -ErrorAction SilentlyContinue
}
