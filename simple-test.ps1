# Simple API Test

Write-Host "Testing API..." -ForegroundColor Cyan

try {
    $payload = @{ text = "Design a login page" } | ConvertTo-Json
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/refine" -Method POST -ContentType "application/json" -Body $payload
    
    Write-Host "SUCCESS!" -ForegroundColor Green
    Write-Host "Category: $($response.data.category)"
    Write-Host "Confidence: $($response.data.confidence_score)"
    
}
catch {
    Write-Host "ERROR FOUND:" -ForegroundColor Red
    Write-Host $_.Exception.Message
    Write-Host $_.ErrorDetails.Message
}
