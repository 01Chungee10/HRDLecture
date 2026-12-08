param([switch]$OpenEditor)
$ErrorActionPreference = 'Continue'
$repo = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $repo
$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')
Write-Host 'HRD x AI - Windows environment check'
Write-Host ('Repository: ' + $repo)
Write-Host ('Architecture: ' + $env:PROCESSOR_ARCHITECTURE)
Write-Host ('PowerShell: ' + $PSVersionTable.PSVersion)
foreach ($name in @('git.exe','py.exe','node.exe','npm.cmd','code.cmd','codex.cmd')) {
    $tool = Get-Command $name -ErrorAction SilentlyContinue
    if ($tool) { Write-Host ('READY   ' + $name + '  ' + $tool.Source) }
    else { Write-Host ('MISSING ' + $name) -ForegroundColor Yellow }
}
if (Get-Command py.exe -ErrorAction SilentlyContinue) { & py.exe -0p }
if (Get-Command git.exe -ErrorAction SilentlyContinue) { & git.exe rev-parse --short HEAD }
if (Get-Command codex.cmd -ErrorAction SilentlyContinue) { & codex.cmd login status }
$chatgpt = Get-StartApps | Where-Object { $_.Name -eq 'ChatGPT' }
if ($chatgpt) { Write-Host 'READY   ChatGPT desktop app' }
else { Write-Host 'MISSING ChatGPT desktop app - https://chatgpt.com/download/' -ForegroundColor Yellow }
$office = Join-Path $env:ProgramFiles 'Microsoft Office\root\Office16'
foreach ($name in @('EXCEL.EXE','OUTLOOK.EXE','POWERPNT.EXE','WINWORD.EXE')) {
    Write-Host ($name + ': ' + (Test-Path (Join-Path $office $name)))
}
Write-Host 'Open the workshop: .\00_Start_Windows.cmd'
Write-Host 'Stop the local server with Ctrl+C after the workshop.'
if ($OpenEditor) {
    $editor = Get-Command code.cmd -ErrorAction SilentlyContinue
    if ($editor) { & $editor.Source --new-window $repo }
}
