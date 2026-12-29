# Active HTTPS sur ce PC (Personne 2). A lancer une seule fois, depuis la racine du projet :
#   powershell -ExecutionPolicy Bypass -File scripts\activer-https.ps1
#
# 1. cree un certificat pour localhost (keytool, fourni avec Java)
# 2. ajoute les lignes HTTPS dans application-local.properties
# 3. ajoute les lignes HTTPS dans frontend/.env.local
# Ces fichiers sont ignores par Git : chaque membre a son propre certificat.
$ErrorActionPreference = 'Stop'

$racine     = Split-Path $PSScriptRoot -Parent
$ressources = Join-Path $racine 'backend\src\main\resources'
$p12        = Join-Path $ressources 'edoctorat.p12'
$crt        = Join-Path $ressources 'edoctorat.crt'
$local      = Join-Path $ressources 'application-local.properties'
$envLocal   = Join-Path $racine 'frontend\.env.local'
$utf8       = New-Object System.Text.UTF8Encoding($false)

function Read-Texte($chemin) {
    if (Test-Path $chemin) { return [IO.File]::ReadAllText($chemin, $utf8) }
    return ''
}

function Add-Lignes($chemin, $lignes) {
    $texte = Read-Texte $chemin
    if ($texte -and -not $texte.EndsWith("`n")) { $texte += "`r`n" }
    [IO.File]::WriteAllText($chemin, $texte + ($lignes -join "`r`n") + "`r`n", $utf8)
}

if ((Test-Path $p12) -or (Read-Texte $local) -match '(?m)^app\.https' -or (Read-Texte $envLocal) -match '(?m)^HTTPS_PFX') {
    Write-Host 'HTTPS est deja configure (au moins en partie) sur ce PC : rien n a ete change.'
    Write-Host 'Pour recommencer : supprimer edoctorat.p12, edoctorat.crt et les lignes HTTPS des deux fichiers.'
    exit 1
}

# keytool : dans le PATH, sinon dans JAVA_HOME
$keytool = (Get-Command keytool -ErrorAction SilentlyContinue).Source
if (-not $keytool -and $env:JAVA_HOME) { $keytool = Join-Path $env:JAVA_HOME 'bin\keytool.exe' }
if (-not $keytool -or -not (Test-Path $keytool)) { throw 'keytool introuvable : installer un JDK 21 ou plus.' }

# Mot de passe du certificat : au hasard, different sur chaque PC
$env:EDOC_CERT_PASS = [guid]::NewGuid().ToString('N')
$ErrorActionPreference = 'Continue'   # keytool ecrit ses messages normaux sur stderr
& $keytool -genkeypair -alias edoctorat -keyalg RSA -keysize 2048 -validity 365 `
    -storetype PKCS12 -keystore $p12 -storepass:env EDOC_CERT_PASS `
    -dname 'CN=localhost, O=eDoctorat (developpement)' `
    -ext 'SAN=dns:localhost,ip:127.0.0.1' -ext 'EKU=serverAuth'
if ($LASTEXITCODE -ne 0) { throw 'La creation du certificat a echoue.' }
& $keytool -exportcert -rfc -alias edoctorat -keystore $p12 -storepass:env EDOC_CERT_PASS -file $crt
if ($LASTEXITCODE -ne 0) { throw 'L export du certificat a echoue.' }
$ErrorActionPreference = 'Stop'

Add-Lignes $local @(
    '',
    '# HTTPS (scripts/activer-https.ps1) ; mettre app.https=false pour revenir a HTTP',
    'app.https=true',
    "app.https.password=$env:EDOC_CERT_PASS",
    'app.frontend-url=https://localhost:5173'
)
Add-Lignes $envLocal @(
    '# HTTPS (scripts/activer-https.ps1)',
    'VITE_API_URL=https://localhost:8443',
    'HTTPS_PFX=../backend/src/main/resources/edoctorat.p12',
    "HTTPS_PASSPHRASE=$env:EDOC_CERT_PASS"
)
Remove-Item Env:EDOC_CERT_PASS

Write-Host 'HTTPS est active. Relancer le backend et le frontend, puis ouvrir https://localhost:5173'
