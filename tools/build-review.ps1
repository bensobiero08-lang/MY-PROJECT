# Builds dist/ythera-website-review.html: the whole site packed into one file
# (styles, code, content, photos and videos inside) so a reviewer can open it with no folder.
# Run from anywhere:  powershell -ExecutionPolicy Bypass -File tools\build-review.ps1
param(
  [string]$Site = (Split-Path $PSScriptRoot -Parent),
  [string]$Out  = (Join-Path (Split-Path $PSScriptRoot -Parent) 'dist\ythera-website-review.html')
)
$utf8 = New-Object System.Text.UTF8Encoding($false)
function Read-Text([string]$rel) { [IO.File]::ReadAllText((Join-Path $Site $rel), $utf8) }

$html = Read-Text 'index.html'
$css  = Read-Text 'css\styles.css'
$js   = Read-Text 'js\script.js'

function Get-DataUri([string]$rel) {
  $p = Join-Path $Site $rel
  $mime = switch ([IO.Path]::GetExtension($p)) { '.jpg' {'image/jpeg'} '.png' {'image/png'} '.mp4' {'video/mp4'} }
  "data:$mime;base64," + [Convert]::ToBase64String([IO.File]::ReadAllBytes($p))
}

# Drop tags that only matter on a hosted site (and would duplicate big images)
$html = $html -replace '<meta property="og:image"[^>]*>\r?\n', ''
$html = $html -replace '<link rel="apple-touch-icon"[^>]*>\r?\n', ''
$html = $html -replace '\s*"image":"assets/img/rate-card.jpg",', ''

# Content (prices, videos, FAQ): the page reads window.SITE_DATA instead of fetching data/*.json
$data = "<script>window.SITE_DATA={services:" + (Read-Text 'data\services.json') +
        ",videos:" + (Read-Text 'data\videos.json') +
        ",faq:" + (Read-Text 'data\faq.json') + "};</script>`n"

# Inline CSS, content and JS
$html = $html.Replace('<link rel="stylesheet" href="css/styles.css">', "<style>`n$css`n</style>")
$html = $html.Replace('<script src="js/script.js"></script>', $data + "<script>`n$js`n</script>")

# Embed every photo and video reference
$html = [regex]::Replace($html, 'assets/(img|video)/[A-Za-z0-9\-]+\.(jpg|png|mp4)', { param($m) Get-DataUri $m.Value })

New-Item -ItemType Directory -Force (Split-Path $Out) | Out-Null
[IO.File]::WriteAllText($Out, $html, $utf8)
"{0} : {1:N1} MB" -f $Out, ((Get-Item $Out).Length / 1MB)
$left = [regex]::Matches($html, 'assets/(img|video)/[A-Za-z0-9\-]+\.(jpg|png|mp4)')
"Unembedded refs left: " + $left.Count
