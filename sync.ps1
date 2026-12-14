<#
.SYNOPSIS
    Sincroniza reglas globales y skills de senior-skill-kit hacia Antigravity y Claude Code en Windows.
.DESCRIPTION
    - Respalda reglas o skills globales previas en conflictos antes de reemplazarlas.
    - Copia rules/CORE-SENIOR.md hacia ~/.claude/CLAUDE.md, ~/.gemini/GEMINI.md y ~/.gemini/config/GEMINI.md.
    - Crea Directory Junctions (sin requerir Administrador) para cada skill en:
        * ~/.gemini/config/skills/<skill>  (Antigravity)
        * ~/.claude/skills/<skill>         (Claude Code)
#>

$ErrorActionPreference = 'Stop'

$KitRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$RulesSource = Join-Path $KitRoot 'rules\CORE-SENIOR.md'
$SkillsSource = Join-Path $KitRoot 'skills'
$CommandsSource = Join-Path $KitRoot 'commands'

$UserHome = $env:USERPROFILE
$Timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'

$AgyRoot = Join-Path $UserHome '.gemini'
$AgyConfigDir = Join-Path $AgyRoot 'config'
$AgySkillsDir = Join-Path $AgyConfigDir 'skills'
$AgyLegacyBackupDir = Join-Path $AgyConfigDir "_backup_skills_$Timestamp"

$ClaudeDir = Join-Path $UserHome '.claude'
$ClaudeSkillsDir = Join-Path $ClaudeDir 'skills'
$ClaudeCommandsDir = Join-Path $ClaudeDir 'commands'

function Ensure-Dir([string]$Path) {
    if (-not (Test-Path $Path)) {
        New-Item -ItemType Directory -Path $Path -Force | Out-Null
    }
}

function Sync-RuleFile([string]$Source, [string]$Destination) {
    $Parent = Split-Path -Parent $Destination
    Ensure-Dir $Parent

    if (Test-Path $Destination) {
        $SourceContent = Get-Content -Path $Source -Raw -Encoding UTF8
        $DestContent = Get-Content -Path $Destination -Raw -Encoding UTF8
        if ($SourceContent -ne $DestContent) {
            $BackupPath = "$Destination.bak.$Timestamp"
            Copy-Item -Path $Destination -Destination $BackupPath -Force
            Write-Host "[Backup] $Destination -> $BackupPath" -ForegroundColor Yellow
        }
    }

    Copy-Item -Path $Source -Destination $Destination -Force
    Write-Host "[Rule] Sincronizada -> $Destination" -ForegroundColor Green
}

function Link-SkillDirectory([string]$SourceDir, [string]$TargetPath) {
    $Parent = Split-Path -Parent $TargetPath
    Ensure-Dir $Parent

    if (Test-Path $TargetPath) {
        $Item = Get-Item -Path $TargetPath -Force
        $IsReparse = ($Item.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0

        if ($IsReparse) {
            # Quitar junction previo sin borrar los archivos de origen
            cmd /c rmdir "`"$TargetPath`"" | Out-Null
        } else {
            $BackupParent = Join-Path (Split-Path -Parent $Parent) "_backup_skills_$Timestamp"
            Ensure-Dir $BackupParent
            $SkillName = Split-Path -Leaf $TargetPath
            Move-Item -Path $TargetPath -Destination (Join-Path $BackupParent $SkillName) -Force
            Write-Host "[Backup] Skill previa movida a $BackupParent\$SkillName" -ForegroundColor Yellow
        }
    }

    try {
        New-Item -ItemType Junction -Path $TargetPath -Target $SourceDir | Out-Null
        Write-Host "[Junction] $TargetPath -> $SourceDir" -ForegroundColor Cyan
    } catch {
        Write-Warning "No se pudo crear Junction en $TargetPath ($($_.Exception.Message)). Copiando carpeta..."
        Copy-Item -Path $SourceDir -Destination $TargetPath -Recurse -Force
        Write-Host "[Copy] $TargetPath" -ForegroundColor Yellow
    }
}

Write-Host "=== Sincronizando senior-skill-kit ===" -ForegroundColor White
Write-Host "Origen: $KitRoot"

if (-not (Test-Path $RulesSource)) { throw "No existe $RulesSource" }
if (-not (Test-Path $SkillsSource)) { throw "No existe $SkillsSource" }

# 1. Sincronizar reglas globales en Claude Code y Antigravity
Sync-RuleFile -Source $RulesSource -Destination (Join-Path $ClaudeDir 'CLAUDE.md')
Sync-RuleFile -Source $RulesSource -Destination (Join-Path $AgyRoot 'GEMINI.md')
Sync-RuleFile -Source $RulesSource -Destination (Join-Path $AgyConfigDir 'GEMINI.md')

# 2. Respaldar skills globales viejas reemplazadas por el kit (si existen)
Ensure-Dir $AgySkillsDir
Ensure-Dir $ClaudeSkillsDir

$SupersededGlobalSkills = @('documentation', 'reglas-y-estructura-de-modulos')
foreach ($OldSkill in $SupersededGlobalSkills) {
    $OldPath = Join-Path $AgySkillsDir $OldSkill
    if (Test-Path $OldPath) {
        Ensure-Dir $AgyLegacyBackupDir
        Move-Item -Path $OldPath -Destination (Join-Path $AgyLegacyBackupDir $OldSkill) -Force
        Write-Host "[Cleanup] Skill global reemplazada movida a $AgyLegacyBackupDir\$OldSkill" -ForegroundColor Yellow
    }
}

# 3. Enlazar todas las skills del kit en Antigravity y Claude Code
$SkillDirs = Get-ChildItem -Path $SkillsSource -Directory | Sort-Object Name
foreach ($Dir in $SkillDirs) {
    $PkgJson = Join-Path $Dir.FullName 'package.json'
    $NodeModules = Join-Path $Dir.FullName 'node_modules'
    if ((Test-Path $PkgJson) -and -not (Test-Path $NodeModules)) {
        Write-Host "[Deps] Instalando dependencias en $($Dir.Name)..." -ForegroundColor Yellow
        if (Get-Command pnpm -ErrorAction SilentlyContinue) {
            pnpm --dir $Dir.FullName install | Out-Null
        } elseif (Get-Command npm -ErrorAction SilentlyContinue) {
            npm --prefix $Dir.FullName install | Out-Null
        }
    }
    Link-SkillDirectory -SourceDir $Dir.FullName -TargetPath (Join-Path $AgySkillsDir $Dir.Name)
    Link-SkillDirectory -SourceDir $Dir.FullName -TargetPath (Join-Path $ClaudeSkillsDir $Dir.Name)
}

# 4. Sincronizar comandos slash de Claude Code (~/.claude/commands/)
if (Test-Path $CommandsSource) {
    Ensure-Dir $ClaudeCommandsDir
    $CommandFiles = Get-ChildItem -Path $CommandsSource -Filter '*.md' -File
    foreach ($Cmd in $CommandFiles) {
        $DestCmd = Join-Path $ClaudeCommandsDir $Cmd.Name
        Copy-Item -Path $Cmd.FullName -Destination $DestCmd -Force
        Write-Host "[Command] Sincronizado -> $DestCmd" -ForegroundColor Green
    }
}

Write-Host "=== Listo: $($SkillDirs.Count) skills sincronizadas en Antigravity y Claude Code ===" -ForegroundColor Green
