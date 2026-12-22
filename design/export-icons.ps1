# Renders design/icon.html with headless Edge and writes the PNG sizes into /icons.
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$page = ([Uri](Join-Path $PSScriptRoot 'icon.html')).AbsoluteUri
$tmp = Join-Path $env:TEMP ("sunline-icon-" + [Guid]::NewGuid())
New-Item -ItemType Directory $tmp | Out-Null

function Save-Resized($src, $size, $out) {
  $img = [Drawing.Image]::FromFile($src)
  $bmp = New-Object Drawing.Bitmap $size, $size
  $g = [Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; $g.CompositingQuality = 'HighQuality'
  $attr = New-Object Drawing.Imaging.ImageAttributes; $attr.SetWrapMode('TileFlipXY')
  $g.DrawImage($img, (New-Object Drawing.Rectangle 0, 0, $size, $size), 0, 0, $img.Width, $img.Height, 'Pixel', $attr)
  $bmp.Save((Join-Path $root "icons\$out"), [Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose(); $img.Dispose()
}
foreach ($v in 'full', 'round') {
  $png = Join-Path $tmp "$v.png"
  Start-Process $edge -Wait -ArgumentList '--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--no-first-run',
    "--user-data-dir=`"$tmp\profile`"", '--default-background-color=00000000', '--force-device-scale-factor=1', '--window-size=1024,1024',
    '--virtual-time-budget=8000', "--screenshot=`"$png`"", "`"$page`?v=$v`""
}
Save-Resized "$tmp\round.png" 512 'icon-512.png'
Save-Resized "$tmp\round.png" 192 'icon-192.png'
Save-Resized "$tmp\round.png" 48 'favicon-48.png'
Save-Resized "$tmp\full.png" 512 'maskable-512.png'
Save-Resized "$tmp\full.png" 192 'maskable-192.png'
Save-Resized "$tmp\full.png" 180 'apple-touch-icon.png'
Get-ChildItem (Join-Path $root 'icons') | Select-Object Name, Length
