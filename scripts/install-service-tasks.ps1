# PowerShell script to create Windows Scheduled Tasks for Dooura TimeDesk
# Run this script as Administrator to set up service control tasks

param(
    [string]$ServiceName = "DoouraTimeService",
    [string]$TaskPrefix = "DoouraTime"
)

# Check if running as Administrator
if (-NOT ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")) {
    Write-Error "This script must be run as Administrator"
    exit 1
}

Write-Host "Creating Windows Scheduled Tasks for Dooura TimeDesk..." -ForegroundColor Green

# Function to create a scheduled task
function Create-ScheduledTask {
    param(
        [string]$TaskName,
        [string]$Command,
        [string]$Arguments,
        [string]$Description
    )
    
    try {
        # Remove existing task if it exists
        Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue
        
        # Create new task action
        $Action = New-ScheduledTaskAction -Execute $Command -Argument $Arguments
        
        # Create task settings
        $Settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
        
        # Create task principal (run as SYSTEM with highest privileges)
        $Principal = New-ScheduledTaskPrincipal -UserId "SYSTEM" -LogonType ServiceAccount -RunLevel Highest
        
        # Register the task
        Register-ScheduledTask -TaskName $TaskName -Action $Action -Settings $Settings -Principal $Principal -Description $Description
        
        Write-Host "✓ Created task: $TaskName" -ForegroundColor Green
    }
    catch {
        Write-Error "Failed to create task $TaskName`: $_"
    }
}

# Create service control tasks
Create-ScheduledTask -TaskName "${TaskPrefix}Start" -Command "sc.exe" -Arguments "start `"$ServiceName`"" -Description "Start $ServiceName for Dooura TimeDesk"
Create-ScheduledTask -TaskName "${TaskPrefix}Stop" -Command "sc.exe" -Arguments "stop `"$ServiceName`"" -Description "Stop $ServiceName for Dooura TimeDesk"
Create-ScheduledTask -TaskName "${TaskPrefix}Pause" -Command "sc.exe" -Arguments "pause `"$ServiceName`"" -Description "Pause $ServiceName for Dooura TimeDesk"
Create-ScheduledTask -TaskName "${TaskPrefix}Resume" -Command "sc.exe" -Arguments "continue `"$ServiceName`"" -Description "Resume $ServiceName for Dooura TimeDesk"

Write-Host "`nScheduled Tasks created successfully!" -ForegroundColor Green
Write-Host "Tasks created:" -ForegroundColor Yellow
Write-Host "  - ${TaskPrefix}Start" -ForegroundColor White
Write-Host "  - ${TaskPrefix}Stop" -ForegroundColor White
Write-Host "  - ${TaskPrefix}Pause" -ForegroundColor White
Write-Host "  - ${TaskPrefix}Resume" -ForegroundColor White

Write-Host "`nNote: Make sure the service '$ServiceName' exists before using the application." -ForegroundColor Cyan
Write-Host "You can create a sample service using the provided sample-service.ps1 script." -ForegroundColor Cyan
