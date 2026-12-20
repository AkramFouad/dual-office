<#
.SYNOPSIS
    dual-office v4.0.0 Verification Suite (Parity, Pattern Scan, Manifest, Hook & Gate Tests, Isolated Install Tests)
#>
$ErrorActionPreference = "Stop"

$RepoRoot = Split-Path -Parent $PSScriptRoot
$CoreRefs = Join-Path $RepoRoot "core\references"
$PacksDir = Join-Path $RepoRoot "packs"
$TemplatesDir = Join-Path $RepoRoot "templates"
$PluginRoot = Join-Path $RepoRoot "plugins\dual-office-governance"

Write-Host "=== Running dual-office v4.0.0 Verification Suite ===" -ForegroundColor Cyan

# 1. Project-specific pattern: selected hardcoded model and project names
$ScanFiles = @(Get-ChildItem -Path $PluginRoot -Recurse -File) +
             @(Get-ChildItem -Path $CoreRefs -Recurse -File) +
             @(Get-ChildItem -Path $PacksDir -Recurse -File) +
             @(Get-ChildItem -Path $TemplatesDir -Recurse -File)
$BadMatches = $ScanFiles | Select-String -CaseSensitive -Pattern 'Gemini 3|Gemini 4|Claude [0-9]|Neon|Carbon|Hydrogen|Opus|Sonnet|GPT-[0-9]|Miyar|miyar'
if ($BadMatches) {
    $Details = ($BadMatches | ForEach-Object { "$($_.Path):$($_.LineNumber): $($_.Line.Trim())" }) -join "`n"
    Write-Error "Forbidden hardcoded model/project reference detected:`n$Details"
    exit 1
}
Write-Host "[PASS] 1. No matches for the configured model and project patterns." -ForegroundColor Green

# 2. Single-Source-of-Truth Parity across all 3 distribution folders (6 core + 1 pack)
$CanonicalFiles = Get-ChildItem -Path $CoreRefs -Filter "*.md" | Sort-Object Name
$CanonicalPacks = Get-ChildItem -Path $PacksDir -Filter "*.md" | Sort-Object Name
if ($CanonicalFiles.Count -ne 6 -or $CanonicalPacks.Count -ne 1) {
    Write-Error "Expected 6 files in core/references and 1 in packs/, found $($CanonicalFiles.Count) and $($CanonicalPacks.Count)."
    exit 1
}

$Targets = @(
    @{ Dir = (Join-Path $RepoRoot "antigravity\global\dual-office-references"); Prefix = "~/.gemini/dual-office-references/" },
    @{ Dir = (Join-Path $RepoRoot "project\references"); Prefix = "references/" },
    @{ Dir = (Join-Path $RepoRoot "gemini\dual-office\references"); Prefix = "references/" }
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
if ($Manifest.name -ne "dual-office-governance" -or $Manifest.version -ne "4.0.0") {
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

$PrevReadonly = $env:DUAL_OFFICE_READONLY_DIR
try {
    $env:DUAL_OFFICE_READONLY_DIR = "C:\tmp\exec-ro"
    $RoOut = ('{"tool_input":{"CommandLine":"rm -rf C:/tmp/exec-ro/src"}}' | node $GuardScript | ConvertFrom-Json)
    if ($RoOut.decision -ne "deny") {
        Write-Error "guard-command.mjs failed read-only directory protection check."
        exit 1
    }
}
finally {
    if ($null -eq $PrevReadonly) {
        Remove-Item Env:DUAL_OFFICE_READONLY_DIR -ErrorAction SilentlyContinue
    } else {
        $env:DUAL_OFFICE_READONLY_DIR = $PrevReadonly
    }
}

$PyExe = Get-Command python -ErrorAction SilentlyContinue
if (-not $PyExe) { $PyExe = Get-Command python3 -ErrorAction SilentlyContinue }
if ($PyExe) {
    & $PyExe.Source -B -c "import ast,sys,pathlib; ast.parse(pathlib.Path(sys.argv[1]).read_bytes())" (Join-Path $TemplatesDir "gates\gate-python.py")
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Python syntax check failed for gate-python.py"
        exit 1
    }
}
Write-Host "[PASS] 4. Shell filter templates, syntax checks & fixture-based shell allow/deny tests passed." -ForegroundColor Green

# 5. Exercise actual gate processes, installer upgrades, recovery and the HTTP demo.
Push-Location $RepoRoot
try {
    & node --test tests/contracts.test.mjs tests/install.test.mjs tests/review.test.mjs tests/platforms.test.mjs tests/evidence.test.mjs tests/route.test.mjs tests/adaptive.test.mjs
    if ($LASTEXITCODE -ne 0) { throw "Behavioral tests failed." }
} finally {
    Pop-Location
}
Write-Host "[PASS] 5. Behavioral tests and isolated installations passed." -ForegroundColor Green
