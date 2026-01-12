# Comprehensive System Test

Write-Host "`n=== COMPREHENSIVE ERROR CHECK ===`n" -ForegroundColor Cyan

$allPassed = $true

# Test 1: Server Running
Write-Host "1. Checking if server is running..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "http://localhost:3000/api/health"
    if ($health.success) {
        Write-Host "   [OK] Server is running" -ForegroundColor Green
    }
}
catch {
    Write-Host "   [X] Server is NOT running" -ForegroundColor Red
    $allPassed = $false
}

# Test 2: Product Design Classification
Write-Host "`n2. Testing Product Design Classification..." -ForegroundColor Yellow
try {
    $payload = @{ text = "Design a modern dashboard with charts and graphs for data visualization" } | ConvertTo-Json
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/refine" -Method POST -ContentType "application/json" -Body $payload
    
    if ($response.data.category -eq "product_design") {
        Write-Host "   [OK] Correctly classified as product_design" -ForegroundColor Green
        Write-Host "   Confidence: $($response.data.confidence_score)"
    }
    else {
        Write-Host "   [X] Incorrect classification: $($response.data.category)" -ForegroundColor Red
        $allPassed = $false
    }
}
catch {
    Write-Host "   [X] ERROR: $($_.Exception.Message)" -ForegroundColor Red
    $allPassed = $false
}

# Test 3: Feature Request Classification
Write-Host "`n3. Testing Feature Request Classification..." -ForegroundColor Yellow
try {
    $payload = @{ text = "Add a feature to allow users to export data to CSV format" } | ConvertTo-Json
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/refine" -Method POST -ContentType "application/json" -Body $payload
    
    if ($response.data.category -eq "feature_request") {
        Write-Host "   [OK] Correctly classified as feature_request" -ForegroundColor Green
        Write-Host "   Confidence: $($response.data.confidence_score)"
    }
    else {
        Write-Host "   [X] Incorrect classification: $($response.data.category)" -ForegroundColor Red
        $allPassed = $false
    }
}
catch {
    Write-Host "   ✗ ERROR: $($_.Exception.Message)" -ForegroundColor Red
    $allPassed = $false
}

# Test 4: Technical Specification Classification
Write-Host "`n4. Testing Technical Specification Classification..." -ForegroundColor Yellow
try {
    $payload = @{ text = "Build a REST API with Node.js and MongoDB for user authentication" } | ConvertTo-Json
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/refine" -Method POST -ContentType "application/json" -Body $payload
    
    if ($response.data.category -eq "technical_specification") {
        Write-Host "   [OK] Correctly classified as technical_specification" -ForegroundColor Green
        Write-Host "   Confidence: $($response.data.confidence_score)"
        Write-Host "   Technologies found: $($response.data.technical_constraints.technologies -join ', ')"
    }
    else {
        Write-Host "   [X] Incorrect classification: $($response.data.category)" -ForegroundColor Red
        $allPassed = $false
    }
}
catch {
    Write-Host "   ✗ ERROR: $($_.Exception.Message)" -ForegroundColor Red
    $allPassed = $false
}

# Test 5: Invalid Input Rejection
Write-Host "`n5. Testing Invalid Input Rejection..." -ForegroundColor Yellow
try {
    $payload = @{ text = "hi" } | ConvertTo-Json
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/refine" -Method POST -ContentType "application/json" -Body $payload
    Write-Host "   [X] Should have rejected invalid input" -ForegroundColor Red
    $allPassed = $false
}
catch {
    if ($_.Exception.Response.StatusCode -eq 400) {
        Write-Host "   [OK] Correctly rejected invalid input (400 error)" -ForegroundColor Green
    }
    else {
        Write-Host "   [X] Wrong error code: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
        $allPassed = $false
    }
}

# Test 6: Empty Input Rejection
Write-Host "`n6. Testing Empty Input Rejection..." -ForegroundColor Yellow
try {
    $payload = @{ text = "" } | ConvertTo-Json
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/refine" -Method POST -ContentType "application/json" -Body $payload
    Write-Host "   [X] Should have rejected empty input" -ForegroundColor Red
    $allPassed = $false
}
catch {
    if ($_.Exception.Response.StatusCode -eq 400) {
        Write-Host "   [OK] Correctly rejected empty input (400 error)" -ForegroundColor Green
    }
    else {
        Write-Host "   [X] Wrong error code: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
        $allPassed = $false
    }
}

# Test 7: JSON Output Structure
Write-Host "`n7. Testing JSON Output Structure..." -ForegroundColor Yellow
try {
    $payload = @{ text = "Create a user profile page" } | ConvertTo-Json
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/refine" -Method POST -ContentType "application/json" -Body $payload
    
    $requiredFields = @("prompt_id", "summary", "intent", "input_sources", "functional_requirements", "expected_output", "confidence_score", "category")
    $missingFields = @()
    
    foreach ($field in $requiredFields) {
        if (-not $response.data.PSObject.Properties[$field]) {
            $missingFields += $field
        }
    }
    
    if ($missingFields.Count -eq 0) {
        Write-Host "   [OK] All required fields present" -ForegroundColor Green
    }
    else {
        Write-Host "   [X] Missing fields: $($missingFields -join ', ')" -ForegroundColor Red
        $allPassed = $false
    }
}
catch {
    Write-Host "   ✗ ERROR: $($_.Exception.Message)" -ForegroundColor Red
    $allPassed = $false
}

# Final Summary
Write-Host "`n========================================" -ForegroundColor Cyan
if ($allPassed) {
    Write-Host "[OK] ALL TESTS PASSED - NO ERRORS FOUND!" -ForegroundColor Green
}
else {
    Write-Host "[X] SOME TESTS FAILED - ERRORS DETECTED" -ForegroundColor Red
}
Write-Host "========================================`n" -ForegroundColor Cyan
