# Detect Node.js installation directory
$nodePath = "C:\Program Files\nodejs"
$npmPath = "$env:APPDATA\npm"

# Add Node.js to PATH if missing
if (-not ($env:Path -split ";" | Where-Object { $_ -eq $nodePath })) {
    [Environment]::SetEnvironmentVariable(
        "Path",
        $env:Path + ";$nodePath",
        [EnvironmentVariableTarget]::User
    )
    Write-Host "Added Node.js to PATH: $nodePath"
}

# Add npm global bin folder to PATH if missing
if (-not ($env:Path -split ";" | Where-Object { $_ -eq $npmPath })) {
    [Environment]::SetEnvironmentVariable(
        "Path",
        $env:Path + ";$npmPath",
        [EnvironmentVariableTarget]::User
    )
    Write-Host "Added npm global bin to PATH: $npmPath"
}

Write-Host "PATH update complete. Restart PowerShell to apply changes."