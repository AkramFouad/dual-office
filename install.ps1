# Dual-Office v4.0.0. Undo reverts the last install in this target.
param(
    [string]$TargetDir = (Join-Path $env:USERPROFILE ".gemini"),
    [switch]$CoreOnly,
    [switch]$PluginOnly,
    [switch]$Undo
)
$ErrorActionPreference = "Stop"
$Options = @("--target", $TargetDir)
if ($CoreOnly) { $Options += "--core-only" }
if ($PluginOnly) { $Options += "--plugin-only" }
if ($Undo) { $Options += "--undo" }
& node (Join-Path $PSScriptRoot "scripts/install.mjs") @Options
if ($LASTEXITCODE -ne 0) { throw "Dual-Office installation failed ($LASTEXITCODE)." }
