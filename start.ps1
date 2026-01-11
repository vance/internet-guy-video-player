# Start both API server and web client

Write-Host "Starting Internet Guy Video Player..." -ForegroundColor Cyan

# Start API server in background
$apiJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD\api-server
    npm run dev
}

# Start web client in background
$webJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD\web-client
    npm run dev
}

Write-Host ""
Write-Host "Services starting..." -ForegroundColor Green
Write-Host "  API Server:    http://localhost:3000" -ForegroundColor Yellow
Write-Host "  Streaming WS:  ws://localhost:3001" -ForegroundColor Yellow
Write-Host "  Streaming HTTP: http://localhost:3001" -ForegroundColor Yellow
Write-Host "  Web Client:    http://localhost:5173" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C to stop all services" -ForegroundColor Cyan

try {
    while ($true) {
        # Show output from jobs
        Receive-Job -Job $apiJob -ErrorAction SilentlyContinue
        Receive-Job -Job $webJob -ErrorAction SilentlyContinue
        Start-Sleep -Seconds 1
    }
}
finally {
    Write-Host "Stopping services..." -ForegroundColor Red
    Stop-Job -Job $apiJob, $webJob -ErrorAction SilentlyContinue
    Remove-Job -Job $apiJob, $webJob -Force -ErrorAction SilentlyContinue
}
