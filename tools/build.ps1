# Packs the game folder and Electron into one file: TheBlackOath.exe
# Needs the tools once: run "npm install" and then "node node_modules/electron/install.js" in this folder
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$dist = "$PSScriptRoot\node_modules\electron\dist"
$work = Join-Path ([IO.Path]::GetTempPath()) ('blackoath-build-' + [guid]::NewGuid().ToString('N'))
$app = "$work\app"
Add-Type -AssemblyName System.IO.Compression.FileSystem
try {
  New-Item -ItemType Directory $app | Out-Null
  robocopy $dist $app /E /MT:8 /NFL /NDL /NJH /NJS /NP /XF default_app.asar | Out-Null
  if ($LASTEXITCODE -ge 8) { throw "copy failed: $LASTEXITCODE" }
  Get-ChildItem "$app\locales" -Filter *.pak | Where-Object Name -ne 'en-US.pak' | Remove-Item
  Rename-Item "$app\electron.exe" 'TheBlackOath.exe'
  Copy-Item "$root\game" "$app\resources\app" -Recurse
  [IO.Compression.ZipFile]::CreateFromDirectory($app, "$work\game.zip", 'Optimal', $false)
  [IO.File]::WriteAllText("$work\build.txt", (Get-FileHash "$work\game.zip").Hash.Substring(0, 12))
  & "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /codepage:65001 /target:winexe /optimize /platform:x64 `
    "/out:$work\TheBlackOath.exe" "/win32icon:$root\game\icon.ico" "/resource:$work\game.zip,game.zip" "/resource:$work\build.txt,build.txt" `
    /reference:System.Windows.Forms.dll /reference:System.Drawing.dll /reference:System.IO.Compression.dll /reference:System.IO.Compression.FileSystem.dll "$PSScriptRoot\Setup.cs"
  if ($LASTEXITCODE) { throw "csc failed: $LASTEXITCODE" }
  Move-Item "$work\TheBlackOath.exe" "$root\TheBlackOath.exe" -Force
  'Done: {0:N0} MB' -f ((Get-Item "$root\TheBlackOath.exe").Length / 1MB)
} finally { if (Test-Path $work) { Remove-Item $work -Recurse -Force } }
