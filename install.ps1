<#
.SYNOPSIS
    gemini-proof v2.1 (Enterprise Edition) - Global Installer for Antigravity & Gemini CLI (Windows)
    Authored & Maintained by AKRAM-FOUAD
#>
param(
    [string]$TargetDir = (Join-Path $env:USERPROFILE ".gemini"),
    [switch]$CoreOnly,
    [switch]$PluginOnly
)

$ErrorActionPreference = "Stop"

if ($CoreOnly -and $PluginOnly) {
    Write-Error "Cannot specify both -CoreOnly and -PluginOnly."
    exit 1
}

Write-Host ""
Write-Host "==============================================================" -ForegroundColor Cyan
Write-Host "   gemini-proof v2.1 (Enterprise Edition) | By AKRAM-FOUAD" -ForegroundColor White
Write-Host "   Evidence-First Execution + Dual-Office Governance Plugin" -ForegroundColor DarkCyan
Write-Host "==============================================================" -ForegroundColor Cyan
Write-Host ""

if (-not (Test-Path $TargetDir)) {
    New-Item -ItemType Directory -Path $TargetDir -Force | Out-Null
}

$Stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$InstallCore = -not $PluginOnly
$InstallPlugin = -not $CoreOnly

if ($InstallCore) {
    $SourceDir = Join-Path $PSScriptRoot "antigravity\global"
    $SourceRefs = Join-Path $SourceDir "gemini-proof-references"
    $TargetGemini = Join-Path $TargetDir "GEMINI.md"
    $TargetRefs = Join-Path $TargetDir "gemini-proof-references"

    if (-not (Test-Path $SourceDir) -or -not (Test-Path $SourceRefs)) {
        Write-Error "Missing source folder: $SourceDir. Extract the full repository before running install.ps1."
        exit 1
    }

    # 1. Backup existing GEMINI.md if present
    if (Test-Path $TargetGemini) {
        $BackupPath = Join-Path $TargetDir "GEMINI.md.backup-$Stamp"
        Copy-Item -Path $TargetGemini -Destination $BackupPath -Force
        Write-Host "[BACKUP] Saved previous GEMINI.md -> $BackupPath" -ForegroundColor Yellow
    }

    # 2. Copy reference directory (6 core refs + optional packs/)
    if (Test-Path $TargetRefs) {
        Remove-Item -Path $TargetRefs -Recurse -Force
    }
    Copy-Item -Path $SourceRefs -Destination $TargetRefs -Recurse -Force

    # 3. Copy GEMINI.md and resolve exact absolute Windows paths recursively
    $AbsRefPrefix = "$TargetRefs\"
    $AbsGeminiPath = $TargetGemini

    $GeminiContent = Get-Content -Path (Join-Path $SourceDir "GEMINI.md") -Raw -Encoding UTF8
    $GeminiContent = $GeminiContent.Replace("~/.gemini/gemini-proof-references/", $AbsRefPrefix)
    $GeminiContent = $GeminiContent.Replace("~/.gemini/GEMINI.md", $AbsGeminiPath)
    [System.IO.File]::WriteAllText($TargetGemini, $GeminiContent, (New-Object System.Text.UTF8Encoding($false)))

    Get-ChildItem -Path $TargetRefs -Recurse -Filter "*.md" | ForEach-Object {
        $RefContent = Get-Content -Path $_.FullName -Raw -Encoding UTF8
        if ($RefContent.Contains("~/.gemini/gemini-proof-references/")) {
            $RefContent = $RefContent.Replace("~/.gemini/gemini-proof-references/", $AbsRefPrefix)
            [System.IO.File]::WriteAllText($_.FullName, $RefContent, (New-Object System.Text.UTF8Encoding($false)))
        }
    }

    # 4. Verify all 8 installed core + pack files
    $ExpectedCoreFiles = @(
        $TargetGemini,
        (Join-Path $TargetRefs "playbooks-engineering.md"),
        (Join-Path $TargetRefs "playbooks-analysis.md"),
        (Join-Path $TargetRefs "craft-standards.md"),
        (Join-Path $TargetRefs "toolbox-and-github.md"),
        (Join-Path $TargetRefs "failure-catalog.md"),
        (Join-Path $TargetRefs "dual-office-guide.md"),
        (Join-Path $TargetRefs "packs\blender-3d.md")
    )

    $MissingCore = @()
    foreach ($File in $ExpectedCoreFiles) {
        if (-not (Test-Path $File) -or ((Get-Item $File).Length -eq 0)) {
            $MissingCore += $File
        }
    }

    if ($MissingCore.Count -gt 0) {
        Write-Error "Core verification failed! Missing or empty files:`n$($MissingCore -join "`n")"
        exit 1
    }

    Write-Host "[OK] Installed gemini-proof v2.1 Core (8 files verified)" -ForegroundColor Green
    Write-Host "     Core:       $TargetGemini"
    Write-Host "     References: $TargetRefs (6 core + packs/)"
}

if ($InstallPlugin) {
    $PluginName = "dual-office-governance"
    $SourcePlugin = Join-Path $PSScriptRoot "plugins\$PluginName"
    $PluginsRoot = Join-Path $TargetDir "config\plugins"
    $TargetPlugin = Join-Path $PluginsRoot $PluginName

    if (-not (Test-Path $SourcePlugin)) {
        Write-Error "Missing plugin source folder: $SourcePlugin"
        exit 1
    }

    if (-not (Test-Path $PluginsRoot)) {
        New-Item -ItemType Directory -Path $PluginsRoot -Force | Out-Null
    }

    # Backup outside config/plugins/ so Antigravity never loads a backup folder as a plugin
    if (Test-Path $TargetPlugin) {
        $BackupRoot = Join-Path $TargetDir ".gemini-proof-backups"
        if (-not (Test-Path $BackupRoot)) {
            New-Item -ItemType Directory -Path $BackupRoot -Force | Out-Null
        }
        $PluginBackup = Join-Path $BackupRoot "$PluginName-$Stamp"
        Copy-Item -Path $TargetPlugin -Destination $PluginBackup -Recurse -Force
        Remove-Item -Path $TargetPlugin -Recurse -Force
        Write-Host "[BACKUP] Saved previous plugin -> $PluginBackup" -ForegroundColor Yellow
    }

    Copy-Item -Path $SourcePlugin -Destination $TargetPlugin -Recurse -Force

    $ManifestPath = Join-Path $TargetPlugin "plugin.json"
    if (-not (Test-Path $ManifestPath)) {
        Write-Error "Plugin verification failed! Missing $ManifestPath"
        exit 1
    }
    $Manifest = Get-Content -Path $ManifestPath -Raw -Encoding UTF8 | ConvertFrom-Json

    $ExpectedPluginFiles = @(
        $ManifestPath,
        (Join-Path $TargetPlugin "README.md"),
        (Join-Path $TargetPlugin "assets\logo.svg"),
        (Join-Path $TargetPlugin "rules\AGENTS.md"),
        (Join-Path $TargetPlugin "skills\dual-office-bootstrap\SKILL.md"),
        (Join-Path $TargetPlugin "skills\dual-office-adopt-existing\SKILL.md"),
        (Join-Path $TargetPlugin "skills\dual-office-phase-gate\SKILL.md"),
        (Join-Path $TargetPlugin "skills\dual-office-live-ux-audit\SKILL.md"),
        (Join-Path $TargetPlugin "skills\dual-office-design-contract\SKILL.md"),
        (Join-Path $TargetPlugin "skills\dual-office-model-orchestration\SKILL.md")
    )

    $MissingPlugin = @()
    foreach ($File in $ExpectedPluginFiles) {
        if (-not (Test-Path $File) -or ((Get-Item $File).Length -eq 0)) {
            $MissingPlugin += $File
        }
    }

    if ($MissingPlugin.Count -gt 0) {
        Write-Error "Plugin verification failed! Missing or empty files:`n$($MissingPlugin -join "`n")"
        exit 1
    }

    Write-Host "[OK] Installed plugin $($Manifest.name) v$($Manifest.version) (10 files verified)" -ForegroundColor Green
    Write-Host "     Plugin:     $TargetPlugin"
}

Write-Host ""
Write-Host "Next step: Open a new conversation (+ New Conversation) in Antigravity or Gemini CLI." -ForegroundColor Cyan
Write-Host ""
