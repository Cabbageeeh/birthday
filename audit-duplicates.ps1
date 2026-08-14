# CSS Duplicate Selector Audit dengan deteksi konflik background terang/gelap

$cssPath = "d:\project\website\ultah-laili\style.css"
$css = Get-Content $cssPath -Raw

# Parse semua CSS blocks
$blocks = [regex]::Matches($css, '(?ms)^([.\#\w\-:,\s\[\]="''()>+~*]+)\s*\{([^}]*)\}')

$selectorMap = @{}
foreach ($match in $blocks) {
    $selector = $match.Groups[1].Value.Trim()
    $body = $match.Groups[2].Value
    if (-not $selectorMap.ContainsKey($selector)) {
        $selectorMap[$selector] = @()
    }
    $selectorMap[$selector] += $body
}

# Analisis duplikat
$report = @()
foreach ($selector in $selectorMap.Keys) {
    if ($selectorMap[$selector].Count -le 1) { continue }
    
    $definitions = $selectorMap[$selector]
    $backgrounds = @()
    $colors = @()
    
    foreach ($def in $definitions) {
        $bg = if ($def -match 'background[^:]*:\s*([^;]+)') { $matches[1].Trim() } else { '' }
        $col = if ($def -match '(?<!-)color[^:]*:\s*([^;]+)') { $matches[1].Trim() } else { '' }
        $backgrounds += $bg
        $colors += $col
    }
    
    # Deteksi konflik terang/gelap
    $hasLight = $backgrounds | Where-Object { 
        $_ -match 'white|#fff|#f[a-f0-9]{3,5}|cream|var\(--color-(white|cream)\)' 
    }
    $hasDark = $backgrounds | Where-Object { 
        $_ -match 'panel|bg-dark|navy|#0[0-9a-f]{2}|#1[0-9a-f]{2}|var\(--color-(panel|bg-dark|navy)' 
    }
    
    $hasConflict = [bool]($hasLight -and $hasDark)
    
    $report += [PSCustomObject]@{
        Selector = $selector
        DefinitionCount = $definitions.Count
        Backgrounds = ($backgrounds | Where-Object { $_ }) -join ' || '
        Colors = ($colors | Where-Object { $_ }) -join ' || '
        HasLightDarkConflict = $hasConflict
    }
}

# Sort: konflik dulu, lalu by count
$sorted = $report | Sort-Object -Property @{Expression={$_.HasLightDarkConflict}; Descending=$true}, 
                                          @{Expression={$_.DefinitionCount}; Descending=$true}

Write-Host "=" * 80 -ForegroundColor Cyan
Write-Host "AUDIT REPORT: CSS SELECTOR DUPLIKAT" -ForegroundColor Yellow
Write-Host "=" * 80 -ForegroundColor Cyan
Write-Host ""
Write-Host "Total selector terduplikasi: $($report.Count)" -ForegroundColor White
$conflictCount = ($sorted | Where-Object HasLightDarkConflict).Count
Write-Host "🔴 Konflik TERANG/GELAP (prioritas tinggi): $conflictCount" -ForegroundColor Red
Write-Host ""

# Tampilkan konflik terang/gelap dulu
$conflicts = $sorted | Where-Object HasLightDarkConflict
if ($conflicts) {
    Write-Host "=" * 80 -ForegroundColor Red
    Write-Host "🔴 SELECTOR DENGAN KONFLIK BACKGROUND TERANG/GELAP" -ForegroundColor Red
    Write-Host "=" * 80 -ForegroundColor Red
    Write-Host ""
    
    foreach ($item in $conflicts) {
        Write-Host "Selector: $($item.Selector)" -ForegroundColor Yellow
        Write-Host "  Jumlah definisi: $($item.DefinitionCount)" -ForegroundColor White
        Write-Host "  Backgrounds:" -ForegroundColor Cyan
        $item.Backgrounds -split '\|\|' | ForEach-Object {
            Write-Host "    - $($_.Trim())" -ForegroundColor Gray
        }
        if ($item.Colors) {
            Write-Host "  Colors:" -ForegroundColor Cyan
            $colorParts = $item.Colors -split '\|\|'
            foreach ($c in $colorParts) {
                if ($c.Trim()) {
                    Write-Host "    - $($c.Trim())" -ForegroundColor Gray
                }
            }
        }
        Write-Host ""
    }
}

# Tampilkan non-konflik (hanya summary)
$nonConflicts = $sorted | Where-Object { -not $_.HasLightDarkConflict }
if ($nonConflicts) {
    Write-Host "=" * 80 -ForegroundColor Gray
    Write-Host "SELECTOR DUPLIKAT LAINNYA (tanpa konflik terang/gelap)" -ForegroundColor Gray
    Write-Host "=" * 80 -ForegroundColor Gray
    Write-Host ""
    Write-Host "Total: $($nonConflicts.Count) selector" -ForegroundColor Gray
    Write-Host "(Tidak ditampilkan detail karena bukan prioritas tinggi)" -ForegroundColor DarkGray
    Write-Host ""
    Write-Host "Top 10 berdasarkan jumlah duplikat:" -ForegroundColor Gray
    $top10 = $nonConflicts | Select-Object -First 10
    foreach ($item in $top10) {
        Write-Host "  - $($item.Selector) ($($item.DefinitionCount)x)" -ForegroundColor DarkGray
    }
}

Write-Host ""
Write-Host "=" * 80 -ForegroundColor Cyan
Write-Host "LAPORAN SELESAI" -ForegroundColor Green
Write-Host "=" * 80 -ForegroundColor Cyan
