param([string]$BaseUrl='http://127.0.0.1:4202', [switch]$SaveDemoApplication)
$ErrorActionPreference='Stop'
$health=Invoke-RestMethod "$BaseUrl/actuator/health"
if($health.status -ne 'UP'){throw 'Auto Loan API or MongoDB is not healthy.'}
$body=@{applicantName='Portfolio Demo';email='demo@example.com';vehicleMake='Toyota';vehicleModel='Corolla';vehicleCondition='New';vehiclePrice=30000;downPayment=5000;termMonths=60}|ConvertTo-Json
if($SaveDemoApplication){
$saved=Invoke-RestMethod "$BaseUrl/api/auto-loans" -Method Post -ContentType 'application/json' -Body $body
if(-not $saved.id -or $saved.loanAmount -ne 25000 -or $saved.status -ne 'SUBMITTED'){throw 'Unexpected saved application.'}
$read=Invoke-RestMethod "$BaseUrl/api/auto-loans/$($saved.id)"
if($read.id -ne $saved.id -or $read.vehicleMake -ne 'Toyota'){throw 'Saved application was not read back correctly.'}
$recent=Invoke-RestMethod "$BaseUrl/api/auto-loans"
if($saved.id -notin @($recent|ForEach-Object {$_.id})){throw 'Saved application is missing from recent applications.'}
}
$invalid=$body.Replace('"downPayment": 5000','"downPayment": 31000')
try{
    Invoke-RestMethod "$BaseUrl/api/auto-loans" -Method Post -ContentType 'application/json' -Body $invalid | Out-Null
    throw 'Invalid down payment was accepted.'
}catch{if([int]$_.Exception.Response.StatusCode -ne 400){throw}}
Write-Host "PASS: Auto Loan UI proxy -> Spring Boot -> MongoDB. Read-only checks passed (use -SaveDemoApplication to test a write)."
