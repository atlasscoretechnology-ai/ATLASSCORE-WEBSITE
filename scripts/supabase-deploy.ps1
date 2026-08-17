. (Join-Path $PSScriptRoot 'supabase-env.ps1')
$values = Get-AtlassEnvironment
Assert-AtlassSecret $values 'SUPABASE_ACCESS_TOKEN'
$env:SUPABASE_ACCESS_TOKEN = $values['SUPABASE_ACCESS_TOKEN']
try {
  & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'supabase-migrate-https.ps1')
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  foreach ($functionName in @('get-availability', 'create-appointment')) {
    & npx.cmd supabase functions deploy $functionName --workdir backend
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  }
} finally {
  Remove-Item Env:SUPABASE_ACCESS_TOKEN -ErrorAction SilentlyContinue
}
