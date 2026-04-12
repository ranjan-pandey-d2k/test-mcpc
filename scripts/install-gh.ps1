$url = "https://github.com/cli/cli/releases/download/v2.45.0/gh_2.45.0_windows_amd64.msi"
$out = "$env:TEMP\gh_cli.msi"
Write-Host "Downloading GitHub CLI..."
Invoke-WebRequest -Uri $url -OutFile $out -UseBasicParsing
Write-Host "Installing..."
Start-Process msiexec.exe -ArgumentList "/i `"$out`" /quiet /norestart" -Wait
Write-Host "Done. Refreshing PATH..."
$env:PATH = [System.Environment]::GetEnvironmentVariable("PATH","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("PATH","User")
gh --version
