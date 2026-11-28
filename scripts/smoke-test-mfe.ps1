param([string]$ShellUrl='http://127.0.0.1:4200')
$ErrorActionPreference='Stop'
foreach($port in 4200,4201,4202){
    $response=Invoke-WebRequest "http://127.0.0.1:$port/" -UseBasicParsing
    if($response.StatusCode -ne 200){throw "UI on $port is not responding."}
}
$manifest=Invoke-RestMethod "$ShellUrl/assets/mf.manifest.json"
foreach($remote in 'mfe1','mfe2'){
    $entry=Invoke-WebRequest $manifest.$remote -UseBasicParsing
    if($entry.StatusCode -ne 200 -or $entry.Content -match '<!doctype html>'){throw "Invalid remote entry for $remote"}
    if(-not $entry.Headers['Access-Control-Allow-Origin']){throw "Missing remote CORS header for $remote"}
    if($entry.Content -match 'webpack-dev-server/client'){
        throw "Remote $remote embeds a live-reload client that can refresh the shell during navigation. Disable liveReload and hmr on the remote dev server."
    }
}
$dashboard=Invoke-RestMethod "$ShellUrl/api/dashboard"
if($dashboard -and -not $dashboard.id){throw 'Personal Loan API returned an invalid profile.'}
$auto=Invoke-RestMethod "$ShellUrl/api/auto-loans"
if($null -eq $auto){throw 'Auto Loan API did not return a collection.'}
Write-Host 'PASS: shell, both remote entries, CORS, and both API routes.'
