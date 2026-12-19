<#
.SYNOPSIS
    Deterministic generic gate runner template from Dual-Office v3.1.1
#>
$ErrorActionPreference = "Stop"

# Configure checks as @{ Name = "..."; Command = "..." }
$Checks = @(
    # @{ Name = "Lint"; Command = "<your-lint-command>" }
    # @{ Name = "Tests"; Command = "<your-test-command>" }
    # @{ Name = "Build"; Command = "<your-build-command>" }
)

if ($Checks.Count -eq 0) {
    Write-Host "NOT VERIFIED: configure required checks first"
    exit 2
}
$Rows = @()
foreach ($Check in $Checks) {
    Write-Host "`n[GATE] Running $($Check.Name): $($Check.Command)" -ForegroundColor Cyan
    if ([string]::IsNullOrWhiteSpace($Check.Command)) {
        Write-Host "NOT VERIFIED: empty check"
        exit 2
    }
    $global:LASTEXITCODE = 0
    Invoke-Expression $Check.Command
    if ($LASTEXITCODE -ne 0) {
        $Rows += "| $($Check.Name) | ``$($Check.Command)`` | FAIL (exit $LASTEXITCODE) |"
        Write-Host "`n| Check | Command | Status |`n|---|---|---|"
        $Rows | ForEach-Object { Write-Host $_ }
        exit 1
    }
    $Rows += "| $($Check.Name) | ``$($Check.Command)`` | PASS |"
}

Write-Host "`n| Check | Command | Status |`n|---|---|---|"
$Rows | ForEach-Object { Write-Host $_ }
