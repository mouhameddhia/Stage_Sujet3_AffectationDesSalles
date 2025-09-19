# Test script for single PATCH endpoint
Write-Host "🧪 Testing single PATCH endpoint..." -ForegroundColor Cyan

try {
    # Test single PATCH endpoint
    $uri = "http://localhost:8085/api/affectations/1/salle"
    $body = '{"salleId": 1}'
    $headers = @{
        "Content-Type" = "application/json"
    }
    
    Write-Host "📤 Request: PATCH $uri" -ForegroundColor Yellow
    Write-Host "📤 Body: $body" -ForegroundColor Yellow
    
    $response = Invoke-WebRequest -Uri $uri -Method PATCH -Body $body -Headers $headers
    
    Write-Host "✅ Response status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "📥 Response content: $($response.Content)" -ForegroundColor Green
    
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "📥 Error response: $responseBody" -ForegroundColor Red
    }
}
