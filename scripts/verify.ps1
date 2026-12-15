<#
.SYNOPSIS
    gemini-proof v2.1 Verification Suite (Parity, Anti-Hallucination, Manifest, Hook & Gate Tests, Installer Dry-Runs)
#>
$ErrorActionPreference = "Stop"

$RepoRoot = Split-Path -Parent $PSScriptRoot
$CoreRefs = Join-Path $RepoRoot "core\references"
$PacksDir = Join-Path $RepoRoot "packs"
$TemplatesDir = Join-Path $RepoRoot "templates"
$PluginRoot = Join-Path $RepoRoot "plugins\dual-office-governance"

Write-Host "=== Running gemini-proof v2.1 Verification Suite ===" -ForegroundColor Cyan

# 1. Anti-hallucination: zero hardcoded model names or project-specific leaks
$ScanFiles = @(Get-ChildItem -Path $PluginRoot -Recurse -File) +
             @(Get-ChildItem -Path $CoreRefs -Recurse -File) +
             @(Get-ChildItem -Path $PacksDir -Recurse -File) +
             @(Get-ChildItem -Path $TemplatesDir -Recurse -File)
$BadMatches = $ScanFiles | Select-String -CaseSensitive -Pattern 'Gemini 3|Gemini 4|Claude|Neon|Carbon|Hydrogen|Opus|Sonnet|3\.1|4\.6|5\.5|Miyar|miyar'
if ($BadMatches) {
    $Details = ($BadMatches | ForEach-Object { "$($_.Path):$($_.LineNumber): $($_.Line.Trim())" }) -join "`n"
    Write-Error "Forbidden hardcoded model/project reference detected:`n$Details"
    exit 1
}
Write-Host "[PASS] 1. Zero hardcoded model version names or project-specific leaks." -ForegroundColor Green

# 2. Single-Source-of-Truth Parity across all 3 distribution folders (6 core + 1 pack)
$CanonicalFiles = Get-ChildItem -Path $CoreRefs -Filter "*.md" | Sort-Object Name
$CanonicalPacks = Get-ChildItem -Path $PacksDir -Filter "*.md" | Sort-Object Name
if ($CanonicalFiles.Count -ne 6 -or $CanonicalPacks.Count -ne 1) {
    Write-Error "Expected 6 files in core/references and 1 in packs/, found $($CanonicalFiles.Count) and $($CanonicalPacks.Count)."
    exit 1
}

$Targets = @(
    @{ Dir = (Join-Path $RepoRoot "antigravity\global\gemini-proof-references"); Prefix = "~/.gemini/gemini-proof-references/" },
    @{ Dir = (Join-Path $RepoRoot "antigravity\project\references"); Prefix = "references/" },
    @{ Dir = (Join-Path $RepoRoot "gemini\gemini-proof\references"); Prefix = "references/" }
)

foreach ($Target in $Targets) {
    if (Test-Path (Join-Path $Target.Dir "blender-3d.md")) {
        Write-Error "Stale root blender-3d.md found in $($Target.Dir); should live only under packs/."
        exit 1
    }

    $DistFiles = Get-ChildItem -Path $Target.Dir -Filter "*.md" | Sort-Object Name
    if ($DistFiles.Count -ne $CanonicalFiles.Count) {
        Write-Error "Core file count mismatch in $($Target.Dir): expected $($CanonicalFiles.Count), got $($DistFiles.Count)."
        exit 1
    }
    foreach ($File in $CanonicalFiles) {
        $Expected = [System.IO.File]::ReadAllText($File.FullName, [System.Text.Encoding]::UTF8).Replace("{{REF_DIR}}", $Target.Prefix)
        $ActualPath = Join-Path $Target.Dir $File.Name
        if (-not (Test-Path $ActualPath)) {
            Write-Error "Missing synced file: $ActualPath"
            exit 1
        }
        $Actual = [System.IO.File]::ReadAllText($ActualPath, [System.Text.Encoding]::UTF8)
        if ($Actual.Contains("{{REF_DIR}}")) {
            Write-Error "Unresolved {{REF_DIR}} placeholder in $ActualPath"
            exit 1
        }
        if ($Expected -ne $Actual) {
            Write-Error "Parity drift in $ActualPath. Run scripts/sync-dist.ps1."
            exit 1
        }
    }

    $TargetPacksDir = Join-Path $Target.Dir "packs"
    $DistPacks = Get-ChildItem -Path $TargetPacksDir -Filter "*.md" | Sort-Object Name
    if ($DistPacks.Count -ne $CanonicalPacks.Count) {
        Write-Error "Pack count mismatch in $($TargetPacksDir): expected $($CanonicalPacks.Count), got $($DistPacks.Count)."
        exit 1
    }
    foreach ($Pack in $CanonicalPacks) {
        $ExpectedPack = [System.IO.File]::ReadAllText($Pack.FullName, [System.Text.Encoding]::UTF8).Replace("{{REF_DIR}}", $Target.Prefix)
        $ActualPackPath = Join-Path $TargetPacksDir $Pack.Name
        $ActualPack = [System.IO.File]::ReadAllText($ActualPackPath, [System.Text.Encoding]::UTF8)
        if ($ActualPack.Contains("{{REF_DIR}}") -or ($ExpectedPack -ne $ActualPack)) {
            Write-Error "Pack parity drift in $ActualPackPath."
            exit 1
        }
    }
}
Write-Host "[PASS] 2. Single-Source-of-Truth parity verified across all 3 distributions (7 x 3 = 21 files)." -ForegroundColor Green

# 3. Plugin Manifest, Asset & Skill Frontmatter Integrity
$ManifestPath = Join-Path $PluginRoot "plugin.json"
$Manifest = Get-Content -Path $ManifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
if ($Manifest.name -ne "dual-office-governance" -or $Manifest.version -ne "2.5.0") {
    Write-Error "Unexpected plugin manifest metadata: name=$($Manifest.name), version=$($Manifest.version)"
    exit 1
}

$RequiredAssets = @(
    (Join-Path $PluginRoot "README.md"),
    (Join-Path $PluginRoot "assets\logo.svg"),
    (Join-Path $PluginRoot "rules\AGENTS.md")
)
foreach ($Asset in $RequiredAssets) {
    if (-not (Test-Path $Asset) -or ((Get-Item $Asset).Length -eq 0)) {
        Write-Error "Missing or empty plugin file: $Asset"
        exit 1
    }
}

$ExpectedSkills = @(
    "dual-office-bootstrap",
    "dual-office-adopt-existing",
    "dual-office-phase-gate",
    "dual-office-live-ux-audit",
    "dual-office-design-contract",
    "dual-office-model-orchestration"
)
foreach ($SkillName in $ExpectedSkills) {
    $SkillPath = Join-Path $PluginRoot "skills\$SkillName\SKILL.md"
    if (-not (Test-Path $SkillPath)) {
        Write-Error "Missing skill file: $SkillPath"
        exit 1
    }
    $SkillText = Get-Content -Path $SkillPath -Raw -Encoding UTF8
    if ($SkillText -notmatch "(?ms)^---\s*\r?\n.*?name:\s*$SkillName\b.*?description:\s*.*?---") {
        Write-Error "Invalid YAML frontmatter in $SkillPath"
        exit 1
    }
}
Write-Host "[PASS] 3. Plugin manifest (v$($Manifest.version)), assets, rule, and 6 skills verified." -ForegroundColor Green

# 4. Template Syntax & Live Hook Behavior Tests
$HooksJson = Get-Content -Path (Join-Path $TemplatesDir "hooks\hooks.json") -Raw | ConvertFrom-Json
if (-not $HooksJson.hooks.PreToolUse) {
    Write-Error "Invalid templates/hooks/hooks.json"
    exit 1
}

$NodeScripts = @(
    (Join-Path $TemplatesDir "hooks\guard-command.mjs"),
    (Join-Path $TemplatesDir "gates\gate-node.mjs"),
    (Join-Path $TemplatesDir "audit\ux-smoke.mjs")
)
foreach ($Script in $NodeScripts) {
    & node --check $Script
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Syntax check failed for $Script"
        exit 1
    }
}

$GuardScript = Join-Path $TemplatesDir "hooks\guard-command.mjs"
$SafeRaw = ('{"tool_input":{"CommandLine":"git status"}}' | node $GuardScript)
$SafeOut = $SafeRaw | ConvertFrom-Json
if ($SafeOut.decision -ne "allow") {
    Write-Error "guard-command.mjs failed allow check. Output: $SafeRaw"
    exit 1
}
$DangerRaw = ('{"tool_input":{"CommandLine":"DROP DATABASE prod;"}}' | node $GuardScript)
$DangerOut = $DangerRaw | ConvertFrom-Json
if ($DangerOut.decision -ne "deny") {
    Write-Error "guard-command.mjs failed deny check on DROP DATABASE. Output: $DangerRaw"
    exit 1
}

# UTF-8 BOM regression test (PowerShell with UTF-8 OutputEncoding prepends EF BB BF)
$PrevOutputEncoding = [Console]::OutputEncoding
$PrevPipeEncoding = $OutputEncoding
try {
    $OutputEncoding = [System.Text.Encoding]::UTF8
    $BomDangerRaw = ('{"tool_input":{"CommandLine":"DROP DATABASE prod;"}}' | node $GuardScript)
    $BomDangerOut = $BomDangerRaw | ConvertFrom-Json
    if ($BomDangerOut.decision -ne "deny") {
        Write-Error "guard-command.mjs failed UTF-8 BOM deny check. Output: $BomDangerRaw"
        exit 1
    }
}
finally {
    [Console]::OutputEncoding = $PrevOutputEncoding
    $OutputEncoding = $PrevPipeEncoding
}

$PrevReadonly = $env:GEMINI_PROOF_READONLY_DIR
try {
    $env:GEMINI_PROOF_READONLY_DIR = "C:\tmp\exec-ro"
    $RoOut = ('{"tool_input":{"CommandLine":"rm -rf C:/tmp/exec-ro/src"}}' | node $GuardScript | ConvertFrom-Json)
    if ($RoOut.decision -ne "deny") {
        Write-Error "guard-command.mjs failed read-only directory protection check."
        exit 1
    }
}
finally {
    if ($null -eq $PrevReadonly) {
        Remove-Item Env:GEMINI_PROOF_READONLY_DIR -ErrorAction SilentlyContinue
    } else {
        $env:GEMINI_PROOF_READONLY_DIR = $PrevReadonly
    }
}

$PyExe = Get-Command python -ErrorAction SilentlyContinue
if (-not $PyExe) { $PyExe = Get-Command python3 -ErrorAction SilentlyContinue }
if ($PyExe) {
    & $PyExe.Source -B -m py_compile (Join-Path $TemplatesDir "gates\gate-python.py")
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Python syntax check failed for gate-python.py"
        exit 1
    }
}
Write-Host "[PASS] 4. Hard guardrail templates, syntax checks & live PreToolUse allow/deny tests passed." -ForegroundColor Green

# 5. End-to-End Dry-Run Installer Tests (Full, Re-install Backup, CoreOnly, PluginOnly)
$TempRoot = Join-Path ([System.IO.Path]::GetTempPath()) ("gemini-proof-verify-" + [System.Guid]::NewGuid().ToString("N"))
$Installer = Join-Path $RepoRoot "install.ps1"

try {
    $TempFull = Join-Path $TempRoot "full"
    $TempCore = Join-Path $TempRoot "core"
    $TempPlugin = Join-Path $TempRoot "plugin"

    & $Installer -TargetDir $TempFull | Out-Null
    $InstalledGemini = Join-Path $TempFull "GEMINI.md"
    $InstalledRefs = Join-Path $TempFull "gemini-proof-references"
    $InstalledPlugin = Join-Path $TempFull "config\plugins\dual-office-governance"

    $CoreFiles = Get-ChildItem -Path $InstalledRefs -Filter "*.md"
    $InstalledPack = Join-Path $InstalledRefs "packs\blender-3d.md"
    if (-not (Test-Path $InstalledGemini) -or $CoreFiles.Count -ne 6 -or -not (Test-Path $InstalledPack)) {
        Write-Error "Full install failed: expected GEMINI.md + 6 core refs + packs/blender-3d.md."
        exit 1
    }
    $LeftoverHome = @($InstalledGemini, $InstalledPack) + $CoreFiles.FullName | Select-String -SimpleMatch "~/.gemini/"
    if ($LeftoverHome) {
        Write-Error "Full install left unresolved ~/.gemini/ paths in installed files."
        exit 1
    }
    $PluginDirs = Get-ChildItem -Path (Join-Path $TempFull "config\plugins") -Directory
    if ($PluginDirs.Count -ne 1 -or $PluginDirs[0].Name -ne "dual-office-governance") {
        Write-Error "Expected exactly 1 plugin directory in config/plugins, found $($PluginDirs.Count)."
        exit 1
    }
    $InstalledManifest = Get-Content (Join-Path $InstalledPlugin "plugin.json") -Raw | ConvertFrom-Json
    if ($InstalledManifest.version -ne "2.5.0") {
        Write-Error "Installed plugin version mismatch: $($InstalledManifest.version)"
        exit 1
    }

    Start-Sleep -Milliseconds 1100
    & $Installer -TargetDir $TempFull | Out-Null
    $GeminiBackups = Get-ChildItem -Path $TempFull -Filter "GEMINI.md.backup-*"
    $PluginBackups = Get-ChildItem -Path (Join-Path $TempFull ".gemini-proof-backups") -Directory -Filter "dual-office-governance-*"
    $PluginDirsAfter = Get-ChildItem -Path (Join-Path $TempFull "config\plugins") -Directory
    if ($GeminiBackups.Count -lt 1 -or $PluginBackups.Count -lt 1) {
        Write-Error "Re-install did not create expected backups."
        exit 1
    }
    if ($PluginDirsAfter.Count -ne 1 -or $PluginDirsAfter[0].Name -ne "dual-office-governance") {
        Write-Error "Re-install polluted config/plugins/ with extra directories!"
        exit 1
    }

    & $Installer -TargetDir $TempCore -CoreOnly | Out-Null
    if (-not (Test-Path (Join-Path $TempCore "GEMINI.md")) -or (Get-ChildItem (Join-Path $TempCore "gemini-proof-references") -Filter "*.md").Count -ne 6 -or -not (Test-Path (Join-Path $TempCore "gemini-proof-references\packs\blender-3d.md")) -or (Test-Path (Join-Path $TempCore "config\plugins"))) {
        Write-Error "CoreOnly test failed."
        exit 1
    }

    & $Installer -TargetDir $TempPlugin -PluginOnly | Out-Null
    if ((Test-Path (Join-Path $TempPlugin "GEMINI.md")) -or -not (Test-Path (Join-Path $TempPlugin "config\plugins\dual-office-governance\plugin.json"))) {
        Write-Error "PluginOnly test failed."
        exit 1
    }

    Write-Host "[PASS] 5. End-to-end installer dry-runs (Full, Re-install Backup, CoreOnly, PluginOnly) passed." -ForegroundColor Green
}
finally {
    if (Test-Path $TempRoot) {
        Remove-Item -Path $TempRoot -Recurse -Force -ErrorAction SilentlyContinue
    }
}

Write-Host "=== ALL VERIFICATION CHECKS PASSED ===" -ForegroundColor Cyan
