param([switch]$Check, [switch]$Preview, [switch]$Smoke)
$ErrorActionPreference = 'Stop'
$arguments = @((Join-Path $PSScriptRoot 'scripts/setup.py'))
if ($Check) { $arguments += '--check' }
if ($Preview) { $arguments += '--preview' }
if ($Smoke) { $arguments += '--smoke' }
if (Get-Command python -ErrorAction SilentlyContinue) {
    & python @arguments
} elseif (Get-Command py -ErrorAction SilentlyContinue) {
    & py -3 @arguments
} else {
    throw 'Install Python 3.12–3.15 and reopen PowerShell.'
}
exit $LASTEXITCODE
