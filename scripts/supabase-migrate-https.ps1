. (Join-Path $PSScriptRoot 'supabase-env.ps1')
$values = Get-AtlassEnvironment
Assert-AtlassSecret $values 'SUPABASE_ACCESS_TOKEN'
$projectRef = ([uri]$values['VITE_SUPABASE_URL']).Host.Split('.')[0]
$endpoint = "https://api.supabase.com/v1/projects/$projectRef/database/query"
$headers = @{ Authorization = ('Bearer ' + $values['SUPABASE_ACCESS_TOKEN']); 'Content-Type' = 'application/json' }

function Invoke-DatabaseQuery([string]$Query, [bool]$ReadOnly) {
  $body = @{ query = $Query; read_only = $ReadOnly } | ConvertTo-Json -Compress
  return Invoke-RestMethod -Uri $endpoint -Method Post -Headers $headers -Body $body -TimeoutSec 120
}

$applied = @()
try {
  $rows = Invoke-DatabaseQuery "select version from supabase_migrations.schema_migrations order by version" $true
  $applied = @($rows | ForEach-Object { $_.version })
} catch {
  $applied = @()
}

Get-ChildItem -LiteralPath (Join-Path $PSScriptRoot '..\backend\supabase\migrations') -Filter '*.sql' | Sort-Object Name | ForEach-Object {
  if ($_.BaseName -notmatch '^(\d+)_(.+)$') { throw "Nombre de migración inválido: $($_.Name)" }
  $version = $matches[1]
  $name = $matches[2]
  if ($applied -contains $version) {
    Write-Host "Skipping applied migration $($_.Name)"
    return
  }
  $migration = Get-Content -LiteralPath $_.FullName -Raw
  $migration = $migration -replace '(?is)^\s*begin;\s*', '' -replace '(?is)\s*commit;\s*$', ''
  $query = "begin; create schema if not exists supabase_migrations; create table if not exists supabase_migrations.schema_migrations (version text primary key, statements text[] not null default array[]::text[], name text); $migration insert into supabase_migrations.schema_migrations(version,name,statements) values ('$version','$name',array[]::text[]); commit;"
  Invoke-DatabaseQuery $query $false | Out-Null
  Write-Host "Applied migration $($_.Name)"
}
