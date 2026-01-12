# Test Multi-Modal Input with PDF File
# This script demonstrates PDF text extraction

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Testing Multi-Modal Input (PDF)" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Path to the test PDF (you can replace this with your own PDF)
$pdfPath = "C:\Users\Admin\Desktop\Internship Project\prompt-refinement-system\uploads\Appointment Letter_Sardhara Sanket Ketanbhai_6th Jan 26.pdf"

# Check if file exists
if (Test-Path $pdfPath) {
    Write-Host "Found test PDF: $pdfPath" -ForegroundColor Green
    Write-Host "File size: $((Get-Item $pdfPath).Length / 1KB) KB`n" -ForegroundColor White
    
    Write-Host "Sending PDF to server for text extraction..." -ForegroundColor Yellow
    Write-Host "This is much faster than OCR (1-3 seconds)...`n" -ForegroundColor Yellow
    
    try {
        # Read the PDF file
        $fileBytes = [System.IO.File]::ReadAllBytes($pdfPath)
        $fileName = [System.IO.Path]::GetFileName($pdfPath)
        
        # Create multipart/form-data boundary
        $boundary = [System.Guid]::NewGuid().ToString()
        $LF = "`r`n"
        
        # Build the multipart body
        $bodyLines = @(
            "--$boundary",
            "Content-Disposition: form-data; name=`"text`"$LF",
            "Implement the features described in this document",
            "--$boundary",
            "Content-Disposition: form-data; name=`"files`"; filename=`"$fileName`"",
            "Content-Type: application/pdf$LF",
            [System.Text.Encoding]::GetEncoding("iso-8859-1").GetString($fileBytes),
            "--$boundary--$LF"
        )
        
        $body = $bodyLines -join $LF
        
        # Send request
        $response = Invoke-RestMethod -Uri http://localhost:3000/api/refine -Method POST -ContentType "multipart/form-data; boundary=$boundary" -Body $body
        
        Write-Host "========================================" -ForegroundColor Green
        Write-Host "  SUCCESS! PDF Processed" -ForegroundColor Green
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
        Write-Host "`nMake sure the server is running." -ForegroundColor Yellow
    }
    
}
else {
    Write-Host "Test PDF not found at: $pdfPath" -ForegroundColor Red
    Write-Host "`nTo test with your own PDF:" -ForegroundColor Yellow
    Write-Host "1. Find any PDF document" -ForegroundColor White
    Write-Host "2. Update the `$pdfPath variable in this script" -ForegroundColor White
    Write-Host "3. Run the script again`n" -ForegroundColor White
    
    Write-Host "Example with your own file:" -ForegroundColor Yellow
    Write-Host @"
`$pdfPath = "C:\path\to\your\document.pdf"
`$fileBytes = [System.IO.File]::ReadAllBytes(`$pdfPath)
`$fileName = [System.IO.Path]::GetFileName(`$pdfPath)
`$boundary = [System.Guid]::NewGuid().ToString()
`$LF = "`r`n"
`$bodyLines = @(
    "--`$boundary",
    "Content-Disposition: form-data; name=`"text`"`$LF",
    "Process this document",
    "--`$boundary",
    "Content-Disposition: form-data; name=`"files`"; filename=`"`$fileName`"",
    "Content-Type: application/pdf`$LF",
    [System.Text.Encoding]::GetEncoding("iso-8859-1").GetString(`$fileBytes),
    "--`$boundary--`$LF"
)
`$body = `$bodyLines -join `$LF
Invoke-RestMethod -Uri http://localhost:3000/api/refine -Method POST -ContentType "multipart/form-data; boundary=`$boundary" -Body `$body
"@ -ForegroundColor White
}

Write-Host "`n========================================`n" -ForegroundColor Cyan
