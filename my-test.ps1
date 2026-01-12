# Simple Test Script - Run Your Own Input!
# Make sure the server is running first (npm start)

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Custom Input Test" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# YOUR INPUT HERE - Change this text to whatever you want!
# $yourText = "I want to build a user profile page with an avatar upload feature, bio section, and social media links. The page should be responsive and work on mobile devices."
# $yourText = "Create a contact form with name, email, phone, and message fields. Include validation and a submit button."
# $yourText = "Build a dashboard showing sales charts, user statistics, and recent orders table."
$yourText = "Build a REST API for user authentication with JWT tokens and MongoDB database."

Write-Host "YOUR INPUT:" -ForegroundColor Yellow
Write-Host "$yourText`n" -ForegroundColor White

# Send the request
$payload = @{
    text = $yourText
} | ConvertTo-Json

try {
    $response = Invoke-WebRequest -Uri http://localhost:3000/api/refine -Method POST -ContentType "application/json" -Body $payload
    $data = $response.Content | ConvertFrom-Json
    
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "  SYSTEM OUTPUT" -ForegroundColor Green
    Write-Host "========================================`n" -ForegroundColor Green
    
    Write-Host "✅ Success!" -ForegroundColor Green
    Write-Host "`nPrompt ID: $($data.data.prompt_id)" -ForegroundColor Cyan
    Write-Host "`nCategory: $($data.data.category)" -ForegroundColor Cyan
    Write-Host "`nSummary:" -ForegroundColor Cyan
    Write-Host "$($data.data.summary)" -ForegroundColor White
    Write-Host "`nIntent:" -ForegroundColor Cyan
    Write-Host "$($data.data.intent)" -ForegroundColor White
    Write-Host "`nFunctional Requirements:" -ForegroundColor Cyan
    foreach ($req in $data.data.functional_requirements) {
        Write-Host "  • $req" -ForegroundColor White
    }
    Write-Host "`nConfidence Score: $($data.data.confidence_score)" -ForegroundColor Cyan
    
    Write-Host "`n========================================" -ForegroundColor Green
    Write-Host "  Full JSON Response" -ForegroundColor Green
    Write-Host "========================================`n" -ForegroundColor Green
    $data | ConvertTo-Json -Depth 10
    
}
catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "`nMake sure the server is running!" -ForegroundColor Yellow
    Write-Host "Run: npm start" -ForegroundColor Yellow
}

Write-Host "`n========================================`n" -ForegroundColor Cyan
