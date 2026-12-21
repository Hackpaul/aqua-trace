param([switch]$Check, [switch]$Preview, [switch]$Smoke)
$ErrorActionPreference = 'Stop'
$arguments = @((Join-Path $PSScriptRoot 'scripts/setup.py'))
if ($Check) { $arguments += '--check' }
if ($Preview) { $arguments += '--preview' }
if ($Smoke) { $arguments += '--smoke' }
if (Get-Command py.exe -ErrorAction SilentlyContinue) {
    & py.exe -3 @arguments
} elseif (Get-Command python.exe -ErrorAction SilentlyContinue) {
    & python.exe @arguments
} else {
    throw 'Install Python 3.12-3.15 and reopen PowerShell.'
}
exit $LASTEXITCODE
