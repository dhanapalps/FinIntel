param([string]$BaseUrl = 'http://127.0.0.1:4201', [switch]$SaveDemoApplication)
$ErrorActionPreference = 'Stop'
$health = Invoke-RestMethod "$BaseUrl/actuator/health"
if ($health.status -ne 'UP') { throw 'API or MongoDB is not healthy.' }
$dashboard = Invoke-RestMethod "$BaseUrl/api/dashboard"
if ($dashboard -and -not $dashboard.id) { throw 'Unexpected dashboard response.' }
if ($SaveDemoApplication) {
$body = @{ applicantName='Portfolio Demo'; email='demo@example.com'; amount=15000; termMonths=36; purpose='Education' } | ConvertTo-Json
$loan = Invoke-RestMethod "$BaseUrl/api/loans" -Method Post -ContentType 'application/json' -Body $body
if (-not $loan.id -or $loan.status -ne 'SUBMITTED') { throw 'Application was not saved.' }
}
$body = @{ applicantName='Portfolio Demo'; email='invalid'; amount=1; termMonths=13; purpose='Education' } | ConvertTo-Json
try {
    Invoke-RestMethod "$BaseUrl/api/loans" -Method Post -ContentType 'application/json' -Body $body | Out-Null
    throw 'Invalid application was accepted.'
} catch {
    if ([int]$_.Exception.Response.StatusCode -ne 400) { throw }
}
Write-Host "PASS: UI proxy -> Spring Boot -> MongoDB. Read-only checks passed (use -SaveDemoApplication to test a write)."
