# PowerShell script to create a sample Windows Service for testing
# Run this script as Administrator

param(
    [string]$ServiceName = "DoouraTimeService",
    [string]$ServiceDisplayName = "Dooura TimeDesk Service",
    [string]$ServiceDescription = "Sample service for Dooura TimeDesk application testing"
)

# Check if running as Administrator
if (-NOT ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")) {
    Write-Error "This script must be run as Administrator"
    exit 1
}

Write-Host "Creating sample Windows Service for Dooura TimeDesk..." -ForegroundColor Green

# Create a simple service executable (just a batch file that logs to a file)
$ServicePath = "C:\Program Files\DoouraTimeDesk\service.bat"
$ServiceDir = Split-Path $ServicePath -Parent

# Create directory if it doesn't exist
if (!(Test-Path $ServiceDir)) {
    New-Item -ItemType Directory -Path $ServiceDir -Force
}

# Create a simple batch file that acts as our service
$BatchContent = @"
@echo off
echo %date% %time% - Dooura TimeDesk Service Started >> "C:\Program Files\DoouraTimeDesk\service.log"
:loop
echo %date% %time% - Service Running >> "C:\Program Files\DoouraTimeDesk\service.log"
timeout /t 60 /nobreak >nul
goto loop
"@

$BatchContent | Out-File -FilePath $ServicePath -Encoding ASCII

Write-Host "✓ Created service executable: $ServicePath" -ForegroundColor Green

# Check if service already exists
$ExistingService = Get-Service -Name $ServiceName -ErrorAction SilentlyContinue
if ($ExistingService) {
    Write-Host "Service '$ServiceName' already exists. Stopping and removing..." -ForegroundColor Yellow
    Stop-Service -Name $ServiceName -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
    Remove-Service -Name $ServiceName -ErrorAction SilentlyContinue
}

# Create the service
try {
    New-Service -Name $ServiceName -BinaryPathName $ServicePath -DisplayName $ServiceDisplayName -Description $ServiceDescription -StartupType Manual
    
    Write-Host "✓ Created service: $ServiceName" -ForegroundColor Green
    Write-Host "✓ Service is set to Manual startup (won't auto-start)" -ForegroundColor Green
    
    # Set service recovery options
    sc.exe failure $ServiceName reset= 86400 actions= restart/60000/restart/60000/restart/60000
    Write-Host "✓ Set service recovery options" -ForegroundColor Green
    
    Write-Host "`nService created successfully!" -ForegroundColor Green
    Write-Host "Service Name: $ServiceName" -ForegroundColor White
    Write-Host "Display Name: $ServiceDisplayName" -ForegroundColor White
    Write-Host "Executable: $ServicePath" -ForegroundColor White
    Write-Host "Log File: C:\Program Files\DoouraTimeDesk\service.log" -ForegroundColor White
    
    Write-Host "`nYou can now use the Dooura TimeDesk application to control this service." -ForegroundColor Cyan
    Write-Host "The service will log its activity to the log file." -ForegroundColor Cyan
}
catch {
    Write-Error "Failed to create service: $_"
    exit 1
}
