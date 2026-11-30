<#
.SYNOPSIS
  Despliega TECNIANOVA (frontend y/o backend) hacia el servidor Motorola Moto E7.

.EXAMPLE
  .\deploy.bat
  .\deploy.bat -Target frontend
  .\deploy.bat -Target backend
  .\deploy.bat -Target backend -InstallDeps
  .\deploy.bat -DryRun
#>
[CmdletBinding()]
param(
  [ValidateSet('all', 'frontend', 'backend')]
  [string]$Target = 'all',

  [switch]$InstallDeps,
  [switch]$SkipVerify,
  [switch]$DryRun,

  [string]$ServerHost = $(if ($env:MOTO_HOST) { $env:MOTO_HOST } else { '192.168.3.151' }),
  [string]$ServerUser = $(if ($env:MOTO_USER) { $env:MOTO_USER } else { 'u0_a164' }),
  [int]$ServerPort = $(if ($env:MOTO_PORT) { [int]$env:MOTO_PORT } else { 8022 }),
  [string]$SshKey = $(if ($env:MOTO_SSH_KEY) { $env:MOTO_SSH_KEY } else { Join-Path $env:USERPROFILE '.gemini\antigravity\scratch\moto-e7-server\moto_key' })
)

$ErrorActionPreference = 'Stop'

$RootDir = $PSScriptRoot
$FrontendDir = Join-Path $RootDir 'frontend'
$BackendDir = Join-Path $RootDir 'backend'
$RemoteTarget = "$ServerUser@$ServerHost"

function Write-Step([string]$Message) {
  Write-Host "`n==> $Message" -ForegroundColor Cyan
}

function Invoke-Checked([string]$FilePath, [string[]]$Arguments) {
  if ($DryRun) {
    Write-Host "[DryRun] $FilePath $($Arguments -join ' ')" -ForegroundColor Yellow
    return
  }

  & $FilePath @Arguments
  if ($LASTEXITCODE -ne 0) {
    throw "Comando falló (exit $LASTEXITCODE): $FilePath $($Arguments -join ' ')"
  }
}

function Invoke-Remote([string]$RemoteCommand) {
  $sshArgs = @(
    '-i', $SshKey,
    '-o', 'BatchMode=yes',
    '-o', 'ConnectTimeout=8',
    '-p', "$ServerPort",
    $RemoteTarget,
    $RemoteCommand
  )
  Invoke-Checked 'ssh' $sshArgs
}

function Copy-ToRemote([string[]]$LocalPaths, [string]$RemotePath, [switch]$Recursive) {
  $scpArgs = @('-i', $SshKey, '-P', "$ServerPort")
  if ($Recursive) { $scpArgs += '-r' }
  $scpArgs += $LocalPaths
  $scpArgs += "${RemoteTarget}:${RemotePath}"
  Invoke-Checked 'scp' $scpArgs
}

# 0. Validaciones iniciales
if (-not (Test-Path $SshKey)) {
  throw "No se encontró la llave SSH en: $SshKey (puedes definir MOTO_SSH_KEY o pasar -SshKey)."
}

Write-Host "TECNIANOVA Deploy -> $RemoteTarget`:$ServerPort (Target: $Target)" -ForegroundColor Green

# 1. Frontend
if ($Target -eq 'all' -or $Target -eq 'frontend') {
  Write-Step 'Compilando frontend (Vite producción)...'
  Invoke-Checked 'npm.cmd' @('--prefix', $FrontendDir, 'run', 'build')

  $DistDir = Join-Path $FrontendDir 'dist'
  if (-not $DryRun -and -not (Test-Path (Join-Path $DistDir 'index.html'))) {
    throw "No se encontró $DistDir\index.html tras compilar."
  }

  Write-Step 'Subiendo frontend a Nginx en el Moto E7...'
  Invoke-Remote 'rm -rf ~/server/sites/default/*'

  $distItems = if (Test-Path $DistDir) {
    (Get-ChildItem -Path $DistDir -Force | ForEach-Object { $_.FullName })
  } else {
    @("$DistDir\*")
  }
  Copy-ToRemote -LocalPaths $distItems -RemotePath '~/server/sites/default/' -Recursive
}

# 2. Backend
if ($Target -eq 'all' -or $Target -eq 'backend') {
  Write-Step 'Validando sintaxis del backend...'
  Invoke-Checked 'node' @('--check', (Join-Path $BackendDir 'src\server.js'))

  Write-Step 'Subiendo backend al Moto E7 (preservando .env remoto)...'
  Invoke-Remote 'mkdir -p ~/server/apps/tecnianova-api'
  Copy-ToRemote -LocalPaths @(
    (Join-Path $BackendDir 'package.json'),
    (Join-Path $BackendDir 'package-lock.json'),
    (Join-Path $BackendDir 'src')
  ) -RemotePath '~/server/apps/tecnianova-api/' -Recursive

  if ($InstallDeps) {
    Write-Step 'Instalando dependencias de producción en el Moto E7 (npm ci --omit=dev)...'
    Invoke-Remote 'cd ~/server/apps/tecnianova-api && npm ci --omit=dev'
  }

  Write-Step 'Reiniciando tecnianova-api en PM2...'
  Invoke-Remote 'pm2 restart tecnianova-api --update-env && pm2 save'
}

# 3. Verificación post-despliegue
if (-not $SkipVerify -and -not $DryRun) {
  Write-Step 'Verificando producción (https://tecnianova.site y API)...'
  Start-Sleep -Seconds 2

  if ($Target -eq 'all' -or $Target -eq 'frontend') {
    $web = Invoke-WebRequest -Uri 'https://tecnianova.site/' -UseBasicParsing -TimeoutSec 10
    $spa = Invoke-WebRequest -Uri 'https://tecnianova.site/services' -UseBasicParsing -TimeoutSec 10
    Write-Host "  Frontend /         -> HTTP $($web.StatusCode)" -ForegroundColor Green
    Write-Host "  Frontend /services -> HTTP $($spa.StatusCode)" -ForegroundColor Green
  }

  if ($Target -eq 'all' -or $Target -eq 'backend') {
    $api = Invoke-WebRequest -Uri 'https://api.tecnianova.site/api/v1/health' -UseBasicParsing -TimeoutSec 10
    Write-Host "  API /api/v1/health -> HTTP $($api.StatusCode) $($api.Content)" -ForegroundColor Green
  }
}

Write-Host "`nDespliegue completado con éxito." -ForegroundColor Green
