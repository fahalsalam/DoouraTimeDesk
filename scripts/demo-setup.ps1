# Demo setup script for Dooura TimeDesk
# This script sets up a complete demo environment

param(
    [switch]$SkipService,
    [switch]$SkipTasks,
    [switch]$StartTestServer
)

Write-Host "🚀 Setting up Dooura TimeDesk Demo Environment" -ForegroundColor Green
Write-Host "===============================================" -ForegroundColor Green

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")

if (-NOT $isAdmin -and (-NOT $SkipService -or -NOT $SkipTasks)) {
    Write-Warning "⚠️  Some operations require Administrator privileges."
    Write-Warning "Run this script as Administrator for full setup, or use -SkipService -SkipTasks for limited setup."
    Write-Host ""
}

# Step 1: Create sample service (if not skipped)
if (-NOT $SkipService) {
    if ($isAdmin) {
        Write-Host "📦 Creating sample Windows Service..." -ForegroundColor Yellow
        try {
            & "$PSScriptRoot\sample-service.ps1"
            Write-Host "✅ Sample service created successfully" -ForegroundColor Green
        }
        catch {
            Write-Error "❌ Failed to create sample service: $_"
        }
    }
    else {
        Write-Warning "⏭️  Skipping service creation (requires Administrator)"
    }
}

# Step 2: Create scheduled tasks (if not skipped)
if (-NOT $SkipTasks) {
    if ($isAdmin) {
        Write-Host "⏰ Creating scheduled tasks..." -ForegroundColor Yellow
        try {
            & "$PSScriptRoot\install-service-tasks.ps1"
            Write-Host "✅ Scheduled tasks created successfully" -ForegroundColor Green
        }
        catch {
            Write-Error "❌ Failed to create scheduled tasks: $_"
        }
    }
    else {
        Write-Warning "⏭️  Skipping scheduled tasks creation (requires Administrator)")
    }
}

# Step 3: Install test server dependencies
Write-Host "📦 Installing test server dependencies..." -ForegroundColor Yellow
try {
    Set-Location "$PSScriptRoot"
    npm install
    Write-Host "✅ Test server dependencies installed" -ForegroundColor Green
}
catch {
    Write-Error "❌ Failed to install test server dependencies: $_"
}

# Step 4: Start test server (if requested)
if ($StartTestServer) {
    Write-Host "🌐 Starting test upload server..." -ForegroundColor Yellow
    try {
        Start-Process -FilePath "node" -ArgumentList "test-upload-server.js" -WorkingDirectory "$PSScriptRoot" -WindowStyle Normal
        Write-Host "✅ Test server started on http://localhost:3001" -ForegroundColor Green
        Write-Host "📸 Upload endpoint: http://localhost:3001/upload" -ForegroundColor Cyan
        Write-Host "📋 View uploads: http://localhost:3001/uploads" -ForegroundColor Cyan
    }
    catch {
        Write-Error "❌ Failed to start test server: $_"
    }
}

# Step 5: Build the application
Write-Host "🔨 Building Dooura TimeDesk..." -ForegroundColor Yellow
try {
    Set-Location "$PSScriptRoot\.."
    npm run build
    Write-Host "✅ Application built successfully" -ForegroundColor Green
}
catch {
    Write-Error "❌ Failed to build application: $_"
}

# Summary
Write-Host ""
Write-Host "🎉 Demo setup complete!" -ForegroundColor Green
Write-Host "========================" -ForegroundColor Green

Write-Host ""
Write-Host "📋 Next steps:" -ForegroundColor Yellow
Write-Host "1. Start the application:" -ForegroundColor White
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Configure settings in the application:" -ForegroundColor White
Write-Host "   - Set Employee ID" -ForegroundColor Gray
Write-Host "   - Enable screenshot monitoring" -ForegroundColor Gray
Write-Host "   - Set upload URL to: http://localhost:3001/upload" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Test time tracking:" -ForegroundColor White
Write-Host "   - Check in/out" -ForegroundColor Gray
Write-Host "   - Take breaks" -ForegroundColor Gray
Write-Host "   - View history" -ForegroundColor Gray

if ($StartTestServer) {
    Write-Host ""
    Write-Host "🌐 Test server is running at:" -ForegroundColor Yellow
    Write-Host "   http://localhost:3001" -ForegroundColor Cyan
    Write-Host "   Press Ctrl+C to stop the server" -ForegroundColor Gray
}
else {
    Write-Host ""
    Write-Host "🌐 To start the test server later:" -ForegroundColor Yellow
    Write-Host "   cd scripts && node test-upload-server.js" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "📚 For more information, see:" -ForegroundColor Yellow
Write-Host "   - README.md" -ForegroundColor Cyan
Write-Host "   - INSTALL.md" -ForegroundColor Cyan

# Reset working directory
Set-Location "$PSScriptRoot\.."
