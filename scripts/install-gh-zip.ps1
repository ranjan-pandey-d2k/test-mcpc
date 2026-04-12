$url  = "https://github.com/cli/cli/releases/download/v2.45.0/gh_2.45.0_windows_amd64.zip"
$zip  = "$env:TEMP\gh_cli.zip"
$dest = "C:\tools\gh"

Write-Host "Downloading GitHub CLI (ZIP)..."
Invoke-WebRequest -Uri $url -OutFile $zip -UseBasicParsing

Write-Host "Extracting to $dest ..."
if (!(Test-Path $dest)) { New-Item -ItemType Directory -Path $dest | Out-Null }
Expand-Archive -Path $zip -DestinationPath $dest -Force

$ghExe = Get-ChildItem -Path $dest -Recurse -Filter "gh.exe" | Select-Object -First 1 -ExpandProperty FullName
Write-Host "gh.exe found at: $ghExe"

# Add to user PATH permanently
$userPath = [System.Environment]::GetEnvironmentVariable("PATH","User")
$binDir   = Split-Path $ghExe
if ($userPath -notlike "*$binDir*") {
    [System.Environment]::SetEnvironmentVariable("PATH", "$userPath;$binDir", "User")
    Write-Host "Added $binDir to user PATH"
}

# Run in current session
& $ghExe --version
Write-Host "gh_exe_path=$ghExe"
