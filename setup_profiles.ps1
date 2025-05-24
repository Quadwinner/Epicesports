# PowerShell script to set up database profiles and fix permission issues
Write-Host "Setting up database profiles and fixing permission issues..." -ForegroundColor Cyan

# Make the API request
try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/setup/database" -Method Get
    
    if ($response.success -eq $true) {
        Write-Host "Success: $($response.message)" -ForegroundColor Green
        if ($response.setupRequired) {
            Write-Host "Created new user_profiles table." -ForegroundColor Green
        } else {
            Write-Host "Tables already exist, just updated permissions." -ForegroundColor Green
        }
    } else {
        Write-Host "Error: $($response.error)" -ForegroundColor Red
    }
} catch {
    Write-Host "Error making API request: $_" -ForegroundColor Red
    Write-Host "Make sure your Next.js application is running on port 3000" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Setup complete! The row-level security issues should now be fixed." -ForegroundColor Cyan
Write-Host "You may need to restart your application." -ForegroundColor Yellow 
 
 