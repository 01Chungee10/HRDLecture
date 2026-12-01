# Windows PowerShell 5.1에서 안내 명령의 구문과 UTF-8 CSV 읽기를 확인한다.
# 설치·로그인·가이드 명령 실행·원본 파일 변경은 수행하지 않는다.
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$hrdRoot = Split-Path -Parent $PSScriptRoot
$hrdContentPath = Join-Path $PSScriptRoot '04_단계콘텐츠.js'
$hrdContent = Get-Content -LiteralPath $hrdContentPath -Raw -Encoding UTF8
$hrdJson = $hrdContent -replace '^\s*window\.HRD_GUIDE\s*=\s*', '' -replace ';\s*$', ''
$hrdGuide = ConvertFrom-Json -InputObject $hrdJson
$hrdParsed = 0

function Test-HrdPowerShellCode {
    param([string]$Code, [string]$Location)
    $hrdTokens = $null
    $hrdErrors = $null
    [void][System.Management.Automation.Language.Parser]::ParseInput($Code, [ref]$hrdTokens, [ref]$hrdErrors)
    if ($hrdErrors.Count -gt 0) {
        $hrdMessages = ($hrdErrors | ForEach-Object { $_.Message }) -join '; '
        throw ('PowerShell syntax: ' + $Location + ': ' + $hrdMessages)
    }
}

foreach ($hrdStep in $hrdGuide.steps) {
    foreach ($hrdAction in $hrdStep.actions) {
        foreach ($hrdCommand in $hrdAction.commands) {
            if ($hrdCommand.language -eq 'powershell') {
                Test-HrdPowerShellCode -Code $hrdCommand.code -Location ($hrdStep.id + '/' + $hrdAction.title)
                $hrdParsed += 1
            }
        }
    }
}

$hrdDocsParsed = 0
foreach ($hrdDirectory in @('00_강의안내', '01_요구분석', '02_설계', '03_개발', '04_운영', '05_평가', '07_제작관리', '09_실습가이드', '10_시나리오실습')) {
    foreach ($hrdDoc in Get-ChildItem -LiteralPath (Join-Path $hrdRoot $hrdDirectory) -Filter '*.md' -Recurse -File) {
        $hrdText = Get-Content -LiteralPath $hrdDoc.FullName -Raw -Encoding UTF8
        foreach ($hrdBlock in [regex]::Matches($hrdText, '(?s)```powershell\r?\n(.*?)```')) {
            Test-HrdPowerShellCode -Code $hrdBlock.Groups[1].Value -Location $hrdDoc.Name
            $hrdDocsParsed += 1
        }
    }
}

$hrdRows = @(Import-Csv -LiteralPath (Join-Path $hrdRoot '04_운영/01_전체리더_참석현황.csv') -Encoding UTF8)
if ($hrdRows.Count -ne 240) { throw 'Expected 240 synthetic leaders.' }
if (@($hrdRows | Where-Object { $_.attended -eq '1' }).Count -ne 90) { throw 'Expected 90 actual attendees.' }
if (@($hrdRows | Where-Object { $_.attended -eq '0' }).Count -ne 150) { throw 'Expected 150 nonattendees.' }
if (@($hrdRows | Where-Object { $_.course_id -ne 'SYN_COURSE_AI_LEADER_2026_01' }).Count -ne 0) { throw 'Unexpected course ID.' }

# CI에서는 설치된 네 가지 명령의 읽기 전용 버전 호출도 실제 실행한다.
# 회사 Windows 11 설치나 Codex 인증 검증으로 확대 해석하지 않는다.
if ($env:GITHUB_ACTIONS -eq 'true') {
    $hrdProbe = @'
import importlib.util, json, os, pathlib, sys
assert sys.platform == 'win32'
assert sys.version_info[:3] == (3, 11, 9), sys.version
root = pathlib.Path.cwd()
source = next(root.glob('09_*' + '/08_*.py'))
spec = importlib.util.spec_from_file_location('hrd_env_ci', source)
module = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = module
spec.loader.exec_module(module)
cmd = str(pathlib.Path(os.environ['SystemRoot']) / 'System32' / 'cmd.exe')
keys = {'powershell', 'node', 'npm', 'git'}
checks = [module.check_tool(tool, root, windows=True, cmd_exe=cmd) for tool in module.TOOLS if tool.key in keys]
assert len(checks) == 4
print(json.dumps({'mode': 'windows_ci_read_only_probe', 'checks': checks}, ensure_ascii=True))
assert all(check['status'] == 'pass' for check in checks)
'@
    $hrdProbe | python -B -
    if ($LASTEXITCODE -ne 0) { throw 'Windows read-only command probe failed.' }
}

[pscustomobject]@{
    result = 'PASS'
    powershell = $PSVersionTable.PSVersion.ToString()
    guide_blocks_parsed = $hrdParsed
    document_blocks_parsed = $hrdDocsParsed
    utf8_csv_rows = $hrdRows.Count
    scope = 'PowerShell parser and provided CSV read; no install, login, Codex session or browser interaction.'
} | ConvertTo-Json -Compress
