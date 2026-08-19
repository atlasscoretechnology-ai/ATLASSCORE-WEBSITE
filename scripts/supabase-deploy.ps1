. (Join-Path $PSScriptRoot 'supabase-env.ps1')
$values = Get-AtlassEnvironment
Assert-AtlassSecret $values 'SUPABASE_ACCESS_TOKEN'
$env:SUPABASE_ACCESS_TOKEN = $values['SUPABASE_ACCESS_TOKEN']
try {
  foreach ($secretName in @('EMAILJS_SERVICE_ID', 'EMAILJS_PUBLIC_KEY', 'EMAILJS_PRIVATE_KEY', 'EMAILJS_APPOINTMENT_ADMIN_TEMPLATE_ID', 'EMAILJS_CONFIRMATION_TEMPLATE_ID', 'ADMIN_NOTIFICATION_EMAIL', 'APP_TIMEZONE', 'APP_URL')) {
    Assert-AtlassSecret $values $secretName
    & npx.cmd supabase secrets set "$secretName=$($values[$secretName])" --workdir backend
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  }
  & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'supabase-migrate-https.ps1')
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  foreach ($functionName in @('get-availability', 'create-appointment')) {
    & npx.cmd supabase functions deploy $functionName --workdir backend
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  }
} finally {
  Remove-Item Env:SUPABASE_ACCESS_TOKEN -ErrorAction SilentlyContinue
}
