# Сборка и запуск CNC AI (production)
Set-Location $PSScriptRoot
$env:PORT = "3001"
npm run build
npm run start -- --port 3001
