param([switch]$SaveDemoApplications)
$ErrorActionPreference = 'Stop'

function Invoke-GraphQL($Url, $Query, $Variables = @{}) {
    $body = @{ query = $Query; variables = $Variables } | ConvertTo-Json -Depth 10
    Invoke-RestMethod -Uri $Url -Method Post -ContentType 'application/json' -Body $body
}
function Assert-Success($Response) {
    if ($Response.errors -or $null -eq $Response.data) { throw ($Response | ConvertTo-Json -Depth 10) }
}

foreach ($port in @(8080,4200,4201)) {
    $response = Invoke-GraphQL "http://127.0.0.1:$port/api/personal-loans/graphql" '{ dashboard { name balance transactions { merchant amount } } recentPersonalLoans { id amount status } }'
    Assert-Success $response
    if ($response.data.recentPersonalLoans.Count -gt 10) { throw 'Personal widget exceeded 10 records.' }
    Write-Host "Personal GraphQL queries passed on port $port."
}
foreach ($port in @(8081,4200,4202)) {
    $response = Invoke-GraphQL "http://127.0.0.1:$port/api/auto-loans/graphql" '{ autoLoans { id loanAmount } recentAutoLoans { id loanAmount status } }'
    Assert-Success $response
    if ($response.data.recentAutoLoans.Count -gt 10) { throw 'Auto widget exceeded 10 records.' }
    Write-Host "Auto GraphQL queries passed on port $port."
}

$personalMutation = 'mutation Apply($input:PersonalLoanInput!) { applyPersonalLoan(input:$input) { id amount status } }'
$autoMutation = 'mutation Apply($input:AutoLoanInput!) { applyAutoLoan(input:$input) { id loanAmount status } }'
$personalInput = @{applicantName='GraphQL Demo';email='graphql@example.com';amount=15000.25;termMonths=36;purpose='Education'}
$autoInput = @{applicantName='GraphQL Demo';email='graphql@example.com';vehicleMake='Toyota';vehicleModel='Corolla';vehicleCondition='New';vehiclePrice=30000.25;downPayment=5000;termMonths=60}
$invalidPersonal = $personalInput.Clone(); $invalidPersonal.email = 'invalid'
$response = Invoke-GraphQL 'http://127.0.0.1:4200/api/personal-loans/graphql' $personalMutation @{input=$invalidPersonal}
if (!$response.errors -or $response.errors[0].extensions.classification -ne 'BAD_REQUEST') { throw 'Invalid personal input was not rejected.' }
$invalidAuto = $autoInput.Clone(); $invalidAuto.downPayment = 30000
$response = Invoke-GraphQL 'http://127.0.0.1:4200/api/auto-loans/graphql' $autoMutation @{input=$invalidAuto}
if (!$response.errors -or $response.errors[0].extensions.classification -ne 'BAD_REQUEST') { throw 'Invalid auto financing was not rejected.' }
Write-Host 'GraphQL validation passed through the shell proxy.'

# Optional: creates one fictional application in each existing MongoDB database.
if ($SaveDemoApplications) {
    $personal = Invoke-GraphQL 'http://127.0.0.1:4200/api/personal-loans/graphql' $personalMutation @{input=$personalInput}
    Assert-Success $personal
    if ($personal.data.applyPersonalLoan.amount -ne 15000.25) { throw 'Personal amount mismatch.' }
    $auto = Invoke-GraphQL 'http://127.0.0.1:4200/api/auto-loans/graphql' $autoMutation @{input=$autoInput}
    Assert-Success $auto
    if ($auto.data.applyAutoLoan.loanAmount -ne 25000.25) { throw 'Auto financing calculation mismatch.' }
    $savedPersonal = Invoke-RestMethod 'http://127.0.0.1:8080/api/loans/recent'
    if ($personal.data.applyPersonalLoan.id -notin $savedPersonal.id) { throw 'Personal application was not persisted.' }
    $savedAuto = Invoke-RestMethod "http://127.0.0.1:8081/api/auto-loans/$($auto.data.applyAutoLoan.id)"
    if ($savedAuto.loanAmount -ne 25000.25) { throw 'Auto application was not persisted.' }
    Write-Host "Saved personal demo: $($personal.data.applyPersonalLoan.id)"
    Write-Host "Saved auto demo: $($auto.data.applyAutoLoan.id)"
}
Write-Host 'GraphQL smoke checks passed.'
