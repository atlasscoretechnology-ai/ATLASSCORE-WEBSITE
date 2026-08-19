function Get-AtlassEnvironment {
  $values = @{}
  Get-Content -LiteralPath (Join-Path $PSScriptRoot '..\.env') | ForEach-Object {
    if ($_ -match '^([^#][^=]*)=(.*)$') {
      $values[$matches[1].Trim()] = $matches[2].Trim().Trim('"').Trim("'")
    }
  }
  return $values
}

function Assert-AtlassSecret([hashtable]$Values, [string]$Name) {
  if ([string]::IsNullOrWhiteSpace($Values[$Name])) {
    throw "Falta $Name en .env"
  }
}
