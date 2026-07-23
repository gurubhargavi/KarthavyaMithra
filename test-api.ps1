# Test login/register API
$uri = "http://localhost:5000/api"

Write-Host "=== Testing Register ==="
$registerBody = '{"name":"TestUser","email":"testuser@test.com","password":"test123456"}'

try {
    $registerResult = Invoke-RestMethod -Uri "$uri/auth/register" -Method Post -ContentType "application/json" -Body $registerBody
    Write-Host "Register Success: $($registerResult | ConvertTo-Json -Depth 3)"
} catch {
    Write-Host "Register Error: $_"
}

Write-Host "`n=== Testing Login ==="
$loginBody = '{"email":"testuser@test.com","password":"test123456"}'

try {
    $loginResult = Invoke-RestMethod -Uri "$uri/auth/login" -Method Post -ContentType "application/json" -Body $loginBody
    Write-Host "Login Success: $($loginResult | ConvertTo-Json -Depth 3)"
} catch {
    Write-Host "Login Error: $_"
}

Write-Host "`n=== Testing Login with seeded user (password = 'password') ==="
$loginBody2 = '{"email":"volunteer@gmail.com","password":"password"}'

try {
    $loginResult2 = Invoke-RestMethod -Uri "$uri/auth/login" -Method Post -ContentType "application/json" -Body $loginBody2
    Write-Host "Login2 Success: $($loginResult2 | ConvertTo-Json -Depth 3)"
} catch {
    Write-Host "Login2 Error: $_"
}

Write-Host "`n=== Testing Login with seeded user (password = 'password123') ==="
$loginBody3 = '{"email":"volunteer@gmail.com","password":"password123"}'

try {
    $loginResult3 = Invoke-RestMethod -Uri "$uri/auth/login" -Method Post -ContentType "application/json" -Body $loginBody3
    Write-Host "Login3 Success: $($loginResult3 | ConvertTo-Json -Depth 3)"
} catch {
    Write-Host "Login3 Error: $_"
}

Write-Host "`n=== Testing Communities ==="
try {
    $commResult = Invoke-RestMethod -Uri "$uri/communities" -Method Get
    Write-Host "Communities Count: $($commResult.Count)"
} catch {
    Write-Host "Communities Error: $_"
}

Write-Host "`n=== All API tests complete ==="

