# D4 Video Cutscene Compressor (720p H.264 CRF 28 + faststart)
# Chạy sau khi cài ffmpeg: winget install Gyan.FFmpeg
param(
	[int]$Crf = 28,
	[int]$MaxHeight = 720
)

$ffmpeg = Get-Command ffmpeg -ErrorAction SilentlyContinue
if (-not $ffmpeg) {
	Write-Host "Chưa tìm thấy ffmpeg! Cài nhanh bằng: winget install Gyan.FFmpeg" -ForegroundColor Yellow
	exit 1
}

$videoDir = Join-Path $PSScriptRoot "..\public\assets\video"
$files = Get-ChildItem $videoDir -Filter "*.mp4" | Sort-Object Name
$beforeTotal = 0
$afterTotal = 0

foreach ($f in $files) {
	$origLen = $f.Length
	$beforeTotal += $origLen
	$tmp = "$($f.FullName).tmp.mp4"
	& ffmpeg -y -i $f.FullName `
		-vf "scale=-2:'min($MaxHeight,ih)'" `
		-c:v libx264 -preset slow -crf $Crf -pix_fmt yuv420p `
		-c:a aac -b:a 96k -movflags +faststart `
		$tmp 2>$null
	if ($LASTEXITCODE -eq 0 -and (Test-Path $tmp)) {
		$newLen = (Get-Item $tmp).Length
		if ($newLen -lt $origLen) {
			Move-Item -Force $tmp $f.FullName
			$afterTotal += $newLen
			Write-Host ("OK {0}: {1:N2} MB -> {2:N2} MB" -f $f.Name, ($origLen/1MB), ($newLen/1MB))
		} else {
			Remove-Item -Force $tmp
			$afterTotal += $origLen
			Write-Host ("KEEP {0}: {1:N2} MB" -f $f.Name, ($origLen/1MB))
		}
	} else {
		if (Test-Path $tmp) { Remove-Item -Force $tmp }
		$afterTotal += $origLen
		Write-Host ("FAIL {0}" -f $f.Name) -ForegroundColor Red
	}
}

Write-Host ("TOTAL: {0:N2} MB -> {1:N2} MB (saved {2:N2} MB)" -f ($beforeTotal/1MB), ($afterTotal/1MB), (($beforeTotal - $afterTotal)/1MB))
