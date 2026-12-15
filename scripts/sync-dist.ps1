<#
.SYNOPSIS
    Syncs core/references/*.md and optional packs/*.md into all 3 distribution folders with resolved cross-reference paths.
#>
$ErrorActionPreference = "Stop"

$RepoRoot = Split-Path -Parent $PSScriptRoot
$SourceRefs = Join-Path $RepoRoot "core\references"
$SourcePacks = Join-Path $RepoRoot "packs"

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
$PackFiles = if (Test-Path $SourcePacks) { Get-ChildItem -Path $SourcePacks -Filter "*.md" | Sort-Object Name } else { @() }

foreach ($Target in $Targets) {
    if (-not (Test-Path $Target.Dir)) {
        New-Item -ItemType Directory -Path $Target.Dir -Force | Out-Null
    }

    # Sync core/references/*.md into target root
    $ExpectedNames = $SourceFiles.Name
    Get-ChildItem -Path $Target.Dir -Filter "*.md" | Where-Object { $ExpectedNames -notcontains $_.Name } | Remove-Item -Force

    foreach ($File in $SourceFiles) {
        $Raw = [System.IO.File]::ReadAllText($File.FullName, [System.Text.Encoding]::UTF8)
        $Rendered = $Raw.Replace("{{REF_DIR}}", $Target.Prefix)
        $DestPath = Join-Path $Target.Dir $File.Name
        [System.IO.File]::WriteAllText($DestPath, $Rendered, (New-Object System.Text.UTF8Encoding($false)))
    }

    # Sync packs/*.md into target/packs/
    $TargetPacksDir = Join-Path $Target.Dir "packs"
    if (-not (Test-Path $TargetPacksDir)) {
        New-Item -ItemType Directory -Path $TargetPacksDir -Force | Out-Null
    }
    $ExpectedPackNames = $PackFiles.Name
    Get-ChildItem -Path $TargetPacksDir -Filter "*.md" | Where-Object { $ExpectedPackNames -notcontains $_.Name } | Remove-Item -Force

    foreach ($Pack in $PackFiles) {
        $Raw = [System.IO.File]::ReadAllText($Pack.FullName, [System.Text.Encoding]::UTF8)
        $Rendered = $Raw.Replace("{{REF_DIR}}", $Target.Prefix)
        $DestPath = Join-Path $TargetPacksDir $Pack.Name
        [System.IO.File]::WriteAllText($DestPath, $Rendered, (New-Object System.Text.UTF8Encoding($false)))
    }
}

Write-Host "[OK] Synced $($SourceFiles.Count) core references + $($PackFiles.Count) optional pack(s) into 3 distribution targets." -ForegroundColor Green
