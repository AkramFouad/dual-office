<#
.SYNOPSIS
    Syncs core/references/*.md into all 3 distribution folders with resolved cross-reference paths.
#>
$ErrorActionPreference = "Stop"

$RepoRoot = Split-Path -Parent $PSScriptRoot
$SourceRefs = Join-Path $RepoRoot "core\references"

if (-not (Test-Path $SourceRefs)) {
    Write-Error "Missing canonical references directory: $SourceRefs"
    exit 1
}

$Targets = @(
    @{ Dir = (Join-Path $RepoRoot "antigravity\global\gemini-proof-references"); Prefix = "~/.gemini/gemini-proof-references/" },
    @{ Dir = (Join-Path $RepoRoot "antigravity\project\references"); Prefix = "references/" },
    @{ Dir = (Join-Path $RepoRoot "gemini\gemini-proof\references"); Prefix = "references/" }
)

$SourceFiles = Get-ChildItem -Path $SourceRefs -Filter "*.md" | Sort-Object Name

foreach ($Target in $Targets) {
    if (-not (Test-Path $Target.Dir)) {
        New-Item -ItemType Directory -Path $Target.Dir -Force | Out-Null
    }

    # Remove stale markdown files no longer in core/references
    $ExpectedNames = $SourceFiles.Name
    Get-ChildItem -Path $Target.Dir -Filter "*.md" | Where-Object { $ExpectedNames -notcontains $_.Name } | Remove-Item -Force

    foreach ($File in $SourceFiles) {
        $Raw = [System.IO.File]::ReadAllText($File.FullName, [System.Text.Encoding]::UTF8)
        $Rendered = $Raw.Replace("{{REF_DIR}}", $Target.Prefix)
        $DestPath = Join-Path $Target.Dir $File.Name
        [System.IO.File]::WriteAllText($DestPath, $Rendered, (New-Object System.Text.UTF8Encoding($false)))
    }
}

Write-Host "[OK] Synced $($SourceFiles.Count) canonical references into 3 distribution targets." -ForegroundColor Green
