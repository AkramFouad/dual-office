<#
.SYNOPSIS
    Deterministic generic gate runner template from gemini-proof v2.1
#>
$ErrorActionPreference = "Stop"

# Configure checks as @{ Name = "..."; Command = "..." }
$Checks = @(
    @{ Name = "Status check"; Command = "git status --short" }
    # @{ Name = "Lint"; Command = "<your-lint-command>" }
    # @{ Name = "Tests"; Command = "<your-test-command>" }
    # @{ Name = "Build"; Command = "<your-build-command>" }
)

$Rows = @()
foreach ($Check in $Checks) {
    Write-Host "`n[GATE] Running $($Check.Name): $($Check.Command)" -ForegroundColor Cyan
    Invoke-Expression $Check.Command
    if ($LASTEXITCODE -ne 0) {
        $Rows += "| $($Check.Name) | ``$($Check.Command)`` | FAIL (exit $LASTEXITCODE) |"
        Write-Host "`n| Check | Command | Status |`n|---|---|---|"
        $Rows | ForEach-Object { Write-Host $_ }
        exit $LASTEXITCODE
    }
    $Rows += "| $($Check.Name) | ``$($Check.Command)`` | pass |"
}

Write-Host "`n| Check | Command | Status |`n|---|---|---|"
$Rows | ForEach-Object { Write-Host $_ }
