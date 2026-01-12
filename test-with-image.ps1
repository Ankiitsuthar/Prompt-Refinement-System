# Test Multi-Modal Input with Image File
# This script demonstrates OCR text extraction from images

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Testing Multi-Modal Input (Image OCR)" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Path to the test image (you can replace this with your own image)
$imagePath = "C:\Users\Admin\Desktop\Internship Project\prompt-refinement-system\uploads\Screenshot 2025-12-24 132939.png"

# Check if file exists
if (Test-Path $imagePath) {
    Write-Host "Found test image: $imagePath" -ForegroundColor Green
    Write-Host "File size: $((Get-Item $imagePath).Length / 1KB) KB`n" -ForegroundColor White
    
    Write-Host "Sending image to server for OCR processing..." -ForegroundColor Yellow
    Write-Host "This may take 10-30 seconds (OCR is processing)...`n" -ForegroundColor Yellow
    
    try {
        # Read the image file
        $fileBytes = [System.IO.File]::ReadAllBytes($imagePath)
        $fileName = [System.IO.Path]::GetFileName($imagePath)
        
        # Create multipart/form-data boundary
        $boundary = [System.Guid]::NewGuid().ToString()
        $LF = "`r`n"
        
        # Build the multipart body
        $bodyLines = @(
            "--$boundary",
            "Content-Disposition: form-data; name=`"text`"$LF",
            "Implement this login page design",
            "--$boundary",
            "Content-Disposition: form-data; name=`"files`"; filename=`"$fileName`"",
            "Content-Type: image/png$LF",
            [System.Text.Encoding]::GetEncoding("iso-8859-1").GetString($fileBytes),
            "--$boundary--$LF"
        )
        
        $body = $bodyLines -join $LF
        
        # Send request
        $response = Invoke-RestMethod -Uri http://localhost:3000/api/refine -Method POST -ContentType "multipart/form-data; boundary=$boundary" -Body $body
        
        Write-Host "========================================" -ForegroundColor Green
        Write-Host "  SUCCESS! OCR Completed" -ForegroundColor Green
        Write-Host "========================================`n" -ForegroundColor Green
        
        Write-Host "Input Sources: $($response.data.input_sources -join ', ')" -ForegroundColor Cyan
        Write-Host "Category: $($response.data.category)" -ForegroundColor Cyan
        Write-Host "`nSummary:" -ForegroundColor Cyan
        Write-Host "$($response.data.summary)" -ForegroundColor White
        Write-Host "`nIntent:" -ForegroundColor Cyan
        Write-Host "$($response.data.intent)" -ForegroundColor White
        Write-Host "`nFunctional Requirements:" -ForegroundColor Cyan
        foreach ($req in $response.data.functional_requirements) {
            Write-Host "  • $req" -ForegroundColor White
        }
        Write-Host "`nConfidence Score: $($response.data.confidence_score)" -ForegroundColor Cyan
        
        Write-Host "`n========================================" -ForegroundColor Green
        Write-Host "  Full JSON Response" -ForegroundColor Green
        Write-Host "========================================`n" -ForegroundColor Green
        $response | ConvertTo-Json -Depth 10
        
    }
    catch {
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host "`nNote: OCR processing can take time. Make sure the server is running." -ForegroundColor Yellow
    }
    
}
else {
    Write-Host "Test image not found at: $imagePath" -ForegroundColor Red
    Write-Host "`nTo test with your own image:" -ForegroundColor Yellow
    Write-Host "1. Find any screenshot or image with text" -ForegroundColor White
    Write-Host "2. Update the `$imagePath variable in this script" -ForegroundColor White
    Write-Host "3. Run the script again`n" -ForegroundColor White
    
    Write-Host "Example with your own file:" -ForegroundColor Yellow
    Write-Host @"
`$imagePath = "C:\path\to\your\screenshot.png"
`$form = @{
    text = "Analyze this design"
    files = Get-Item `$imagePath
}
Invoke-RestMethod -Uri http://localhost:3000/api/refine -Method POST -Form `$form
"@ -ForegroundColor White
}

Write-Host "`n========================================`n" -ForegroundColor Cyan
