# Test Script for Multi-Modal Prompt Refinement System

Write-Host "`n=== Testing Multi-Modal Prompt Refinement System ===`n" -ForegroundColor Cyan

# Test 1: Health Check
Write-Host "Test 1: Health Check" -ForegroundColor Yellow
$health = Invoke-WebRequest -Uri http://localhost:3000/api/health -Method GET
Write-Host "Status: $($health.StatusCode)" -ForegroundColor Green
Write-Host "Response: $($health.Content)`n"

# Test 2: Product Design Request
Write-Host "Test 2: Product Design Request" -ForegroundColor Yellow
$payload1 = @{
    text = "I need to design a modern e-commerce checkout page. The interface should be clean and user-friendly. Users must be able to review their cart items, apply discount codes, and select shipping options. The design should include a progress indicator showing checkout steps. Support for multiple payment methods including credit cards and digital wallets is required. The visual style should be minimalist with a focus on conversion optimization."
} | ConvertTo-Json

$response1 = Invoke-WebRequest -Uri http://localhost:3000/api/refine -Method POST -ContentType "application/json" -Body $payload1
$data1 = $response1.Content | ConvertFrom-Json
Write-Host "Status: $($response1.StatusCode)" -ForegroundColor Green
Write-Host "Category: $($data1.data.category)"
Write-Host "Intent: $($data1.data.intent)"
Write-Host "Confidence: $($data1.data.confidence_score)"
Write-Host "Requirements Count: $($data1.data.functional_requirements.Count)`n"

# Test 3: Feature Request
Write-Host "Test 3: Feature Request" -ForegroundColor Yellow
$payload2 = @{
    text = "We need to add a real-time notification system to our application. Users should be able to receive instant notifications when someone comments on their posts or sends them a message. The feature must support push notifications on mobile devices and browser notifications on desktop."
} | ConvertTo-Json

$response2 = Invoke-WebRequest -Uri http://localhost:3000/api/refine -Method POST -ContentType "application/json" -Body $payload2
$data2 = $response2.Content | ConvertFrom-Json
Write-Host "Status: $($response2.StatusCode)" -ForegroundColor Green
Write-Host "Category: $($data2.data.category)"
Write-Host "Intent: $($data2.data.intent)"
Write-Host "Confidence: $($data2.data.confidence_score)`n"

# Test 4: Technical Specification
Write-Host "Test 4: Technical Specification" -ForegroundColor Yellow
$payload3 = @{
    text = "Build a RESTful API for user authentication using Node.js and Express. The API must implement JWT-based authentication with refresh token support. Use bcrypt for password hashing. Implement rate limiting to prevent brute force attacks. The database should be MongoDB."
} | ConvertTo-Json

$response3 = Invoke-WebRequest -Uri http://localhost:3000/api/refine -Method POST -ContentType "application/json" -Body $payload3
$data3 = $response3.Content | ConvertFrom-Json
Write-Host "Status: $($response3.StatusCode)" -ForegroundColor Green
Write-Host "Category: $($data3.data.category)"
Write-Host "Intent: $($data3.data.intent)"
Write-Host "Technical Constraints: $($data3.data.technical_constraints | ConvertTo-Json -Compress)"
Write-Host "Confidence: $($data3.data.confidence_score)`n"

# Test 5: Invalid Input
Write-Host "Test 5: Invalid Input (Expected to fail)" -ForegroundColor Yellow
$payload4 = @{
    text = "Hello"
} | ConvertTo-Json

try {
    Invoke-WebRequest -Uri http://localhost:3000/api/refine -Method POST -ContentType "application/json" -Body $payload4 | Out-Null
    Write-Host "Unexpected success!" -ForegroundColor Red
}
catch {
    Write-Host "Status: 400 (Expected)" -ForegroundColor Green
    Write-Host "Error correctly rejected invalid input`n"
}
# try {
#     $response4 = Invoke-WebRequest -Uri http://localhost:3000/api/refine -Method POST -ContentType "application/json" -Body $payload4
#     Write-Host "Unexpected success!" -ForegroundColor Red
# } catch {
#     Write-Host "Status: 400 (Expected)" -ForegroundColor Green
#     Write-Host "Error correctly rejected invalid input`n"
# }

# Test 6: Empty Input
Write-Host "Test 6: Empty Input (Expected to fail)" -ForegroundColor Yellow
$payload5 = @{
    text = ""
} | ConvertTo-Json

try {
    Invoke-WebRequest -Uri http://localhost:3000/api/refine -Method POST -ContentType "application/json" -Body $payload5 | Out-Null
    Write-Host "Unexpected success!" -ForegroundColor Red
}
catch {
    Write-Host "Status: 400 (Expected)" -ForegroundColor Green
    Write-Host "Error correctly rejected empty input`n"
}
# try {
#     $response5 = Invoke-WebRequest -Uri http://localhost:3000/api/refine -Method POST -ContentType "application/json" -Body $payload5
#     Write-Host "Unexpected success!" -ForegroundColor Red
# } catch {
#     Write-Host "Status: 400 (Expected)" -ForegroundColor Green
#     Write-Host "Error correctly rejected empty input`n"
# }

Write-Host "`n=== All Tests Completed ===`n" -ForegroundColor Cyan
