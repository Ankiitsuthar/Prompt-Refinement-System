# Test Multi-Modal Input (Images & PDFs)
# This demonstrates how to send files along with text

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Multi-Modal Input Test" -ForegroundColor Cyan
Write-Host "  (Text + Images + PDFs)" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# IMPORTANT: To test with actual files, you need to use multipart/form-data
# This example shows how to do it with PowerShell

Write-Host "Supported File Types:" -ForegroundColor Yellow
Write-Host "  - Images: PNG, JPG, JPEG (OCR extraction)" -ForegroundColor White
Write-Host "  - Documents: PDF, DOCX (text extraction)" -ForegroundColor White
Write-Host "  - Max file size: 10MB per file" -ForegroundColor White
Write-Host "  - Max files: 5 per request`n" -ForegroundColor White

# Example 1: Text only (what you've been doing)
Write-Host "Example 1: Text Only" -ForegroundColor Green
Write-Host "--------------------" -ForegroundColor Green
$textPayload = @{ text = "Create a login page with email and password" } | ConvertTo-Json
$response1 = Invoke-RestMethod -Uri http://localhost:3000/api/refine -Method POST -ContentType "application/json" -Body $textPayload
Write-Host "Category: $($response1.data.category)" -ForegroundColor Cyan
Write-Host "Input Sources: $($response1.data.input_sources -join ', ')`n" -ForegroundColor Cyan

# Example 2: How to send files (requires actual files)
Write-Host "Example 2: Sending Files (Requires actual image/PDF files)" -ForegroundColor Green
Write-Host "--------------------" -ForegroundColor Green
Write-Host "To test with files, you would use this format:`n" -ForegroundColor White

Write-Host @"
# Create form data
`$form = @{
    text = "Design a dashboard based on this mockup"
    files = Get-Item "C:\path\to\your\screenshot.png"
}

# Send request
`$response = Invoke-RestMethod -Uri http://localhost:3000/api/refine ``
    -Method POST ``
    -Form `$form

# The system will:
# 1. Extract text from the image using OCR
# 2. Combine it with your text input
# 3. Process everything together
"@ -ForegroundColor Yellow

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "How Multi-Modal Processing Works:" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "1. You send: Text + Image/PDF" -ForegroundColor White
Write-Host "2. System extracts text from files (OCR for images, parsing for PDFs)" -ForegroundColor White
Write-Host "3. Combines all text together" -ForegroundColor White
Write-Host "4. Processes the combined text" -ForegroundColor White
Write-Host "5. Returns structured output`n" -ForegroundColor White

Write-Host "Example Scenario:" -ForegroundColor Yellow
Write-Host "  Input: 'Create this design' + screenshot.png" -ForegroundColor White
Write-Host "  OCR extracts: 'Login Form, Email, Password, Submit'" -ForegroundColor White
Write-Host "  Combined: 'Create this design Login Form, Email, Password, Submit'" -ForegroundColor White
Write-Host "  Output: Structured requirements with all details`n" -ForegroundColor White

Write-Host "========================================`n" -ForegroundColor Cyan
