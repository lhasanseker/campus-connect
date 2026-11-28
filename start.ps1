# CampusConnect AI — tek komutla başlatma (Windows PowerShell)
# Kullanım:  .\start.ps1            (backend + Expo, telefon için LAN)
#            .\start.ps1 -Web       (backend + Expo Web)
#            .\start.ps1 -Reset     (veritabanını silip sentetik veriyi yeniden analiz eder)
param([switch]$Web, [switch]$Reset)
$root = $PSScriptRoot
$py = "C:\Users\hasan\.venvs\campus-connect\Scripts\python.exe"
if (-not (Test-Path $py)) { $py = "python" }
$env:PYTHONIOENCODING = "utf-8"

if (-not (Test-Path "$root\backend\.env")) { Copy-Item "$root\.env.example" "$root\backend\.env" }
if ($Reset) { Push-Location "$root\backend"; & $py -m seed.seed --reset; Pop-Location }

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; `$env:PYTHONIOENCODING='utf-8'; & '$py' -m uvicorn app.main:app --host 0.0.0.0 --port 8000"
Write-Host "Backend: http://localhost:8000  (Swagger: /docs)"
Set-Location "$root\mobile"
if ($Web) { npx expo start --web } else { npx expo start }
