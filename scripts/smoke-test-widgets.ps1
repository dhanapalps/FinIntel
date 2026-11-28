param([string]$BaseUrl='http://127.0.0.1:4200')
$ErrorActionPreference='Stop'
foreach($path in '/api/loans/recent','/api/auto-loans/recent'){
    $response=Invoke-RestMethod "$BaseUrl$path"
    $records=@($response)
    if($records.Count -gt 10){throw "$path exceeded the widget's 10-record limit."}
    $previous=$null
    foreach($record in $records){
        if(-not $record.id -or -not $record.applicantName){throw "$path returned an invalid summary."}
        if($record.PSObject.Properties.Name -contains 'email'){throw "$path returned an unnecessary email field."}
        $created=[DateTimeOffset]::Parse($record.createdAt)
        if($null -ne $previous -and $created -gt $previous){throw "$path is not newest first."}
        $previous=$created
    }
    Write-Host "PASS: $path returned $($records.Count) recent summaries, at most 10 and newest first."
}
