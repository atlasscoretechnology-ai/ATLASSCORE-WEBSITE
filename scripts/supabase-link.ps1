. (Join-Path $PSScriptRoot 'supabase-env.ps1')
$values = Get-AtlassEnvironment
Assert-AtlassSecret $values 'SUPABASE_ACCESS_TOKEN'
Assert-AtlassSecret $values 'SUPABASE_DB_PASSWORD'
$projectRef = ([uri]$values['VITE_SUPABASE_URL']).Host.Split('.')[0]
$env:SUPABASE_ACCESS_TOKEN = $values['SUPABASE_ACCESS_TOKEN']
try {
  & npx.cmd supabase link --workdir backend --project-ref $projectRef --password $values['SUPABASE_DB_PASSWORD']
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
} finally {
  Remove-Item Env:SUPABASE_ACCESS_TOKEN -ErrorAction SilentlyContinue
}
