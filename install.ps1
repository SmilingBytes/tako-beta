# Installs the Tako beta on Windows, for people who were given a token. In PowerShell:
#   $env:TAKO_TOKEN = "your-token"; irm https://raw.githubusercontent.com/smilingbytes/tako-beta/HEAD/install.ps1 | iex
# It needs no administrator. It leaves the token where Tako finds it, and Tako updates itself from
# then on.
& {
    $ErrorActionPreference = "Stop"
    $ProgressPreference = "SilentlyContinue" # the bar makes downloads slow
    Set-StrictMode -Version 2

    $token = "$env:TAKO_TOKEN" -replace "\s", ""
    # Tako gives its agents a variable of the same name: with this one set, Tako would take
    # itself for an agent.
    Remove-Item Env:TAKO_TOKEN, Env:TAKO_SESSION_ID -ErrorAction SilentlyContinue
    if (-not $token) { throw 'Put the token you were given first: $env:TAKO_TOKEN = "your-token"' }

    $utf8 = New-Object Text.UTF8Encoding $false
    $sha = [Security.Cryptography.SHA256]::Create()
    function Hex([byte[]]$bytes) { ([BitConverter]::ToString($bytes) -replace "-", "").ToLowerInvariant() }
    function Bytes([string]$hex) {
        $bytes = New-Object byte[] ($hex.Length / 2)
        for ($i = 0; $i -lt $bytes.Length; $i++) { $bytes[$i] = [Convert]::ToByte($hex.Substring(2 * $i, 2), 16) }
        , $bytes
    }
    function Derive([string]$label) { Hex $sha.ComputeHash($utf8.GetBytes("tako-beta $label`n$salt`n$token")) }
    function Get-File([string]$url, [string]$to) {
        try { Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $to }
        catch { throw "Can't download $url. Check your connection and try again." }
    }

    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $from = if ($env:TAKO_BETA_URL) { $env:TAKO_BETA_URL } else { "https://github.com/smilingbytes/tako-beta/releases" }
    $tmp = Join-Path ([IO.Path]::GetTempPath()) ("tako-beta-" + [Guid]::NewGuid().ToString("N"))
    New-Item -ItemType Directory $tmp | Out-Null
    try {
        Get-File "$from/latest/download/manifest.txt" "$tmp\manifest.txt"
        $lines = [IO.File]::ReadAllLines("$tmp\manifest.txt")
        if ($lines[0] -ne "tako-beta 1") { throw "This install script is too old for the newest beta. Copy the command from the beta's page again." }
        $version = @($lines -match "^version ")[0].Substring(8)
        $line = @($lines -match "^file windows-x86_64 ")
        $fields = if ($line.Count -eq 1) { @($line[0] -split " ") } else { @() }
        if ($fields.Count -ne 8 -or "$version$($fields[2])" -notmatch "^[0-9A-Za-z._-]+$") { throw "The beta's list of files is damaged. Please report it." }
        $name, $salt, $iv, $sum, $mac, $check = $fields[2..7]
        if ((Derive "check") -ne $check) { throw "This token doesn't open Tako $version. Check that you copied all of it, or ask for the current one." }

        Write-Host "Downloading Tako $version"
        Get-File "$from/download/v$version/$name.enc" "$tmp\$name.enc"
        $locked = [IO.File]::ReadAllBytes("$tmp\$name.enc")
        if ((Hex $sha.ComputeHash($locked)) -ne $sum) { throw "The download is damaged. Please try again." }
        $head = $utf8.GetBytes("tako-beta 1`n$name`n$salt`n$iv`n")
        $signed = New-Object byte[] ($head.Length + $locked.Length)
        [Array]::Copy($head, $signed, $head.Length)
        [Array]::Copy($locked, 0, $signed, $head.Length, $locked.Length)
        $hmac = New-Object Security.Cryptography.HMACSHA256 (, $utf8.GetBytes((Derive "authenticate")))
        if ((Hex $hmac.ComputeHash($signed)) -ne $mac) { throw "The file isn't the one that was published. Nothing was installed. Please report it." }

        $aes = [Security.Cryptography.Aes]::Create() # CBC and PKCS7 unless told otherwise
        $aes.Key = Bytes (Derive "encrypt")
        $aes.IV = Bytes $iv
        $setup = "$tmp\$name"
        [IO.File]::WriteAllBytes($setup, $aes.CreateDecryptor().TransformFinalBlock($locked, 0, $locked.Length))

        # In Tako's own folder, which only this user can read, to open later updates with.
        $data = if ($env:TAKO_HOME) { $env:TAKO_HOME } else { Join-Path $env:LOCALAPPDATA "Tako" }
        New-Item -ItemType Directory -Force $data | Out-Null
        [IO.File]::WriteAllText((Join-Path $data "invite.token"), $token)

        $run = Start-Process $setup -ArgumentList "/VERYSILENT", "/SUPPRESSMSGBOXES", "/NORESTART" -Wait -PassThru
        if ($run.ExitCode -ne 0) { throw "The installer ended with $($run.ExitCode)." }
        Write-Host "Tako $version is installed. Open it from the Start menu."
    }
    finally {
        # Its own new folder, made above.
        if (Test-Path -LiteralPath $tmp) { Remove-Item -Recurse -Force -LiteralPath $tmp -ErrorAction SilentlyContinue }
    }
}
