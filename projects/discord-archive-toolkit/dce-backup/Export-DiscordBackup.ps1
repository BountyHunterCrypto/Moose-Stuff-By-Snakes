#Requires -Version 5.1
<#
.SYNOPSIS
    One-command, config-driven backup wrapper for Tyrrrz/DiscordChatExporter CLI.

.DESCRIPTION
    Reads a JSON config of export targets (guilds, channels, DMs, or everything)
    and runs DiscordChatExporter.Cli for each one. Adds:
      * named targets and organized output folders
      * incremental "delta" exports using --after + a per-target state file
      * optional media download, thread inclusion, partitioning, filters
      * an index.md summary in the output folder
      * a -DryRun mode that prints commands with the token redacted

.PARAMETER ConfigPath
    Path to config.json (default: config.json next to this script).

.PARAMETER DcePath
    Path to DiscordChatExporter.Cli.exe. Optional: auto-detected from config,
    PATH, or a DiscordChatExporter.Cli* folder near this script.

.PARAMETER Token
    Discord token. Optional: falls back to the DISCORD_TOKEN environment variable.
    Prefer a bot token for server channels; user tokens are against Discord ToS
    for automation and can get the account banned.

.PARAMETER OutputRoot
    Overrides outputRoot from the config. Relative paths resolve from the config folder.

.PARAMETER Incremental
    Export only messages newer than the last successful run for each target.
    Delta files are written with a timestamp suffix (or into a delta_* folder for
    guild/dm/all exports) so they never overwrite the full export.

.PARAMETER ResetState
    Delete state.json before running (next run behaves like a first full export).

.PARAMETER DryRun
    Print the commands that would run (token redacted) without executing anything.

.EXAMPLE
    $env:DISCORD_TOKEN = 'bot-token-here'
    .\Export-DiscordBackup.ps1

.EXAMPLE
    .\Export-DiscordBackup.ps1 -Incremental -DryRun
#>
[CmdletBinding()]
param(
    [string]$ConfigPath = (Join-Path $PSScriptRoot 'config.json'),
    [string]$DcePath,
    [string]$Token,
    [string]$OutputRoot,
    [switch]$Incremental,
    [switch]$ResetState,
    [switch]$DryRun
)

$ErrorActionPreference = 'Stop'

function Get-Prop {
    param($Object, [string]$Name, $Default = $null)
    if ($null -eq $Object) { return $Default }
    $prop = $Object.PSObject.Properties[$Name]
    if ($null -eq $prop -or $null -eq $prop.Value) { return $Default }
    return $prop.Value
}

function Write-Step { param([string]$Message) Write-Host "==> $Message" -ForegroundColor Cyan }
function Write-Info { param([string]$Message) Write-Host "    $Message" -ForegroundColor DarkGray }

function Get-Extension {
    param([string]$Format)
    switch ($Format.ToLowerInvariant()) {
        'htmldark'  { return '.html' }
        'htmllight' { return '.html' }
        'plaintext' { return '.txt' }
        'txt'       { return '.txt' }
        'csv'       { return '.csv' }
        'json'      { return '.json' }
        default     { return '.html' }
    }
}

function Find-DceCli {
    param([string]$Explicit, [string]$FromConfig, [string]$ConfigDir)
    $candidates = @()
    if ($Explicit)    { $candidates += $Explicit }
    if ($FromConfig)  { $candidates += $FromConfig }
    $cmd = Get-Command 'DiscordChatExporter.Cli.exe' -ErrorAction SilentlyContinue
    if ($cmd) { $candidates += $cmd.Source }
    foreach ($candidate in $candidates) {
        if (-not $candidate) { continue }
        if (-not [System.IO.Path]::IsPathRooted($candidate)) {
            $candidate = Join-Path $ConfigDir $candidate
        }
        if (Test-Path -LiteralPath $candidate -PathType Leaf) {
            return (Resolve-Path -LiteralPath $candidate).Path
        }
    }
    foreach ($base in @($ConfigDir, $PSScriptRoot, (Get-Location).Path)) {
        if (-not $base -or -not (Test-Path -LiteralPath $base)) { continue }
        $found = Get-ChildItem -LiteralPath $base -Recurse -Depth 3 -Filter 'DiscordChatExporter.Cli.exe' -ErrorAction SilentlyContinue |
            Select-Object -First 1
        if ($found) { return $found.FullName }
    }
    return $null
}

# --------------------------------------------------------------------------- #
# Load config
# --------------------------------------------------------------------------- #
if (-not (Test-Path -LiteralPath $ConfigPath)) {
    throw "Config not found: $ConfigPath. Copy config.example.json to config.json and edit it."
}
$ConfigPath = (Resolve-Path -LiteralPath $ConfigPath).Path
$configDir = Split-Path -Parent $ConfigPath
$config = Get-Content -LiteralPath $ConfigPath -Raw | ConvertFrom-Json

# --------------------------------------------------------------------------- #
# Token
# --------------------------------------------------------------------------- #
if (-not $Token) { $Token = $env:DISCORD_TOKEN }
if (-not $Token) {
    throw "No Discord token. Set `$env:DISCORD_TOKEN or pass -Token. See HOW-IT-WORKS.md for token safety."
}

# --------------------------------------------------------------------------- #
# Output root
# --------------------------------------------------------------------------- #
if (-not $OutputRoot) { $OutputRoot = [string](Get-Prop $config 'outputRoot' './exports') }
if (-not [System.IO.Path]::IsPathRooted($OutputRoot)) { $OutputRoot = Join-Path $configDir $OutputRoot }
New-Item -ItemType Directory -Force -Path $OutputRoot | Out-Null
$OutputRoot = (Resolve-Path -LiteralPath $OutputRoot).Path

# --------------------------------------------------------------------------- #
# Locate DiscordChatExporter CLI
# --------------------------------------------------------------------------- #
$dce = Find-DceCli -Explicit $DcePath -FromConfig ([string](Get-Prop $config 'dcePath' '')) -ConfigDir $configDir
if (-not $dce) {
    if ($DryRun) {
        $dce = 'DiscordChatExporter.Cli.exe'
        Write-Warning 'DiscordChatExporter.Cli.exe not found; using a placeholder name for -DryRun.'
    } else {
        throw "DiscordChatExporter.Cli.exe not found. Download the CLI zip from https://github.com/Tyrrrz/DiscordChatExporter/releases (file named DiscordChatExporter.Cli.*.zip), extract it, and set `"dcePath`" in config.json (or pass -DcePath)."
    }
}

# --------------------------------------------------------------------------- #
# State (last successful run per target)
# --------------------------------------------------------------------------- #
$statePath = Join-Path $OutputRoot 'state.json'
if ($ResetState -and (Test-Path -LiteralPath $statePath)) {
    Remove-Item -LiteralPath $statePath -Force
    Write-Step 'State reset'
}
$state = @{}
if (Test-Path -LiteralPath $statePath) {
    $rawState = Get-Content -LiteralPath $statePath -Raw
    if ($rawState -and $rawState.Trim()) {
        $loaded = $rawState | ConvertFrom-Json
        foreach ($p in $loaded.PSObject.Properties) {
            # ConvertFrom-Json (PowerShell 7+) may turn ISO strings into [datetime];
            # normalize back to UTC ISO 8601 so DCE always gets an unambiguous timestamp.
            $last = Get-Prop $p.Value 'lastRun' ''
            if ($last -is [datetime]) {
                $last = $last.ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
            } elseif ($last) {
                try {
                    $last = ([datetimeoffset]::Parse([string]$last)).UtcDateTime.ToString('yyyy-MM-ddTHH:mm:ssZ')
                } catch {
                    $last = [string]$last
                }
            } else {
                $last = ''
            }
            $state[$p.Name] = @{ lastRun = [string]$last }
        }
    }
}

# --------------------------------------------------------------------------- #
# Run targets
# --------------------------------------------------------------------------- #
$defaultFormat = [string](Get-Prop $config 'defaultFormat' 'HtmlDark')
$targets = @(Get-Prop $config 'targets' @())
if ($targets.Count -eq 0) { throw "No targets configured in $ConfigPath." }

$rows = New-Object System.Collections.Generic.List[string]
$failures = 0
$ran = 0

foreach ($target in $targets) {
    if ($null -eq $target) { continue }
    if (-not [bool](Get-Prop $target 'enabled' $true)) {
        Write-Info ("skip (disabled): " + [string](Get-Prop $target 'name' 'unnamed'))
        continue
    }

    $type = ([string](Get-Prop $target 'type' 'channel')).ToLowerInvariant()
    $name = [string](Get-Prop $target 'name' '')
    $id   = [string](Get-Prop $target 'id' '')
    if (-not $name) { $name = if ($id) { "$type-$id" } else { "$type-default" } }
    $safeName = ($name -replace '[^A-Za-z0-9._ -]', '_').Trim()
    if (-not $safeName) { $safeName = 'target' }

    $format = [string](Get-Prop $target 'format' $defaultFormat)
    $ext = Get-Extension $format
    $key = "$type/$safeName"
    $targetDir = Join-Path $OutputRoot $safeName
    New-Item -ItemType Directory -Force -Path $targetDir | Out-Null

    $runStart = [DateTime]::UtcNow
    $stamp = $runStart.ToString('yyyyMMdd-HHmmss')
    $dceArgs = New-Object System.Collections.Generic.List[string]

    # Incremental / date range
    $after = $null
    $isDelta = $false
    if ($Incremental -and $state.ContainsKey($key) -and $state[$key].lastRun) {
        $after = $state[$key].lastRun
        $isDelta = $true
    }
    $explicitAfter = [string](Get-Prop $target 'after' '')
    if ($explicitAfter) { $after = $explicitAfter }
    $before = [string](Get-Prop $target 'before' '')

    $outputArg = $null
    switch ($type) {
        'guild' {
            if (-not $id) { throw "Target '$name' (guild) needs an 'id'." }
            $dceArgs.AddRange([string[]]@('exportguild', '-t', $Token, '-g', $id))
            if ($isDelta) {
                $outputArg = Join-Path $targetDir ("delta_" + $stamp)
            } else {
                $outputArg = $targetDir
            }
        }
        'channel' {
            if (-not $id) { throw "Target '$name' (channel) needs an 'id'." }
            $dceArgs.AddRange([string[]]@('export', '-t', $Token, '-c', $id))
            if ($isDelta) {
                $outputArg = Join-Path $targetDir ("{0}_delta_{1}{2}" -f $safeName, $stamp, $ext)
            } else {
                $outputArg = Join-Path $targetDir ("{0}{1}" -f $safeName, $ext)
            }
        }
        'dm' {
            $dceArgs.AddRange([string[]]@('exportdm', '-t', $Token))
            if ($isDelta) { $outputArg = Join-Path $targetDir ("delta_" + $stamp) } else { $outputArg = $targetDir }
        }
        'all' {
            $dceArgs.AddRange([string[]]@('exportall', '-t', $Token))
            if ($isDelta) { $outputArg = Join-Path $targetDir ("delta_" + $stamp) } else { $outputArg = $targetDir }
        }
        default {
            throw "Target '$name' has unknown type '$type' (use guild, channel, dm, or all)."
        }
    }

    $dceArgs.AddRange([string[]]@('-o', $outputArg, '-f', $format))

    if ($after)  { $dceArgs.AddRange([string[]]@('--after', $after)) }
    if ($before) { $dceArgs.AddRange([string[]]@('--before', $before)) }

    $includeThreads = [string](Get-Prop $target 'includeThreads' '')
    if ($includeThreads) { $dceArgs.AddRange([string[]]@('--include-threads', $includeThreads)) }

    $includeVc = Get-Prop $target 'includeVc' $null
    if ($null -ne $includeVc -and -not [bool]$includeVc) {
        $dceArgs.AddRange([string[]]@('--include-vc', 'false'))
    }

    $media = [bool](Get-Prop $target 'media' $false)
    if ($media) {
        $dceArgs.Add('--media')
        if ([bool](Get-Prop $target 'reuseMedia' $false)) { $dceArgs.Add('--reuse-media') }
    }

    $partition = [string](Get-Prop $target 'partition' '')
    if ($partition) { $dceArgs.AddRange([string[]]@('-p', $partition)) }

    $filter = [string](Get-Prop $target 'filter' '')
    if ($filter) { $dceArgs.AddRange([string[]]@('--filter', $filter)) }

    $locale = [string](Get-Prop $target 'locale' '')
    if ($locale) { $dceArgs.AddRange([string[]]@('--locale', $locale)) }

    $mode = if ($isDelta) { 'delta' } else { 'full' }
    Write-Step ("{0} [{1}, {2}] -> {3}" -f $safeName, $type, $mode, $outputArg)

    if ($DryRun) {
        $redacted = foreach ($a in $dceArgs) { if ($a -eq $Token) { '<TOKEN>' } else { $a } }
        Write-Host ("    [dry-run] `"{0}`" {1}" -f $dce, ($redacted -join ' ')) -ForegroundColor Yellow
        $rows.Add("| $safeName | $type | $format | $mode | (dry run) |")
        continue
    }

    & $dce @dceArgs
    $exitCode = $LASTEXITCODE
    if ($exitCode -ne 0) {
        Write-Warning ("DiscordChatExporter exited with code {0} for target '{1}'" -f $exitCode, $safeName)
        $failures++
        $rows.Add("| $safeName | $type | $format | $mode | FAILED (exit $exitCode) |")
        continue
    }

    $ran++
    $state[$key] = @{ lastRun = $runStart.ToString('yyyy-MM-ddTHH:mm:ssZ') }
    $rows.Add("| $safeName | $type | $format | $mode | $($runStart.ToString('yyyy-MM-dd HH:mm')) UTC |")
}

if (-not $DryRun) {
    # Save state
    $state | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $statePath -Encoding UTF8

    # Write index.md
    $indexPath = Join-Path $OutputRoot 'index.md'
    $lines = New-Object System.Collections.Generic.List[string]
    $lines.Add('# Discord Export Index')
    $lines.Add('')
    $lines.Add(("Generated: {0}" -f ([DateTime]::UtcNow.ToString('yyyy-MM-dd HH:mm:ss') + ' UTC')))
    $lines.Add('')
    $lines.Add('| Target | Type | Format | Mode | Last run |')
    $lines.Add('| --- | --- | --- | --- | --- |')
    foreach ($row in $rows) { $lines.Add($row) }
    $lines.Add('')
    $lines | Set-Content -LiteralPath $indexPath -Encoding UTF8
    Write-Step ("Done: {0} target(s) exported, {1} failed. Index: {2}" -f $ran, $failures, $indexPath)
} else {
    Write-Step 'Dry run complete: nothing was exported.'
}

if ($failures -gt 0) { exit 1 }
exit 0
