# CSS Duplicate Selector Audit
$cssPath = "d:\project\website\ultah-laili\style.css"
$css = Get-Content $cssPath -Raw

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
    
    $hasLight = $backgrounds | Where-Object { 
        $_ -match 'white|#fff|#f[a-f0-9]{3,5}|cream|var\(--color-(white|cream)\)' 
    }
    $hasDark = $backgrounds | Where-Object { 
        $_ -match 'panel|bg-dark|navy|#0[0-9a-f]{2}|#1[0-9a-f]{2}|var\(--color-(panel|bg-dark|navy)' 
    }
    
    $hasConflict = [bool]($hasLight -and $hasDark)
    
    $report += [PSCustomObject]@{
        Selector = $selector
        Count = $definitions.Count
        Backgrounds = ($backgrounds | Where-Object { $_ }) -join ' || '
        Colors = ($colors | Where-Object { $_ }) -join ' || '
        Conflict = $hasConflict
    }
}

$sorted = $report | Sort-Object -Property @{Expression={$_.Conflict}; Descending=$true}, @{Expression={$_.Count}; Descending=$true}

Write-Host "=" * 80 -ForegroundColor Cyan
Write-Host "AUDIT REPORT: CSS SELECTOR DUPLIKAT" -ForegroundColor Yellow
Write-Host "=" * 80 -ForegroundColor Cyan
Write-Host ""
Write-Host "Total selector terduplikasi: $($report.Count)" -ForegroundColor White
$conflictCount = ($sorted | Where-Object Conflict).Count
Write-Host "Konflik TERANG/GELAP: $conflictCount" -ForegroundColor Red
Write-Host ""

$conflicts = $sorted | Where-Object Conflict
if ($conflicts) {
    Write-Host "=" * 80 -ForegroundColor Red
    Write-Host "SELECTOR DENGAN KONFLIK BACKGROUND TERANG/GELAP" -ForegroundColor Red
    Write-Host "=" * 80 -ForegroundColor Red
    Write-Host ""
    
    foreach ($item in $conflicts) {
        Write-Host "Selector: $($item.Selector)" -ForegroundColor Yellow
        Write-Host "  Jumlah definisi: $($item.Count)" -ForegroundColor White
        Write-Host "  Backgrounds:" -ForegroundColor Cyan
        $bgParts = $item.Backgrounds -split '\|\|'
        foreach ($bg in $bgParts) {
            if ($bg.Trim()) {
                Write-Host "    - $($bg.Trim())" -ForegroundColor Gray
            }
        }
        if ($item.Colors) {
            Write-Host "  Colors:" -ForegroundColor Cyan
            $colParts = $item.Colors -split '\|\|'
            foreach ($col in $colParts) {
                if ($col.Trim()) {
                    Write-Host "    - $($col.Trim())" -ForegroundColor Gray
                }
            }
        }
        Write-Host ""
    }
}

$nonConflicts = $sorted | Where-Object { -not $_.Conflict }
if ($nonConflicts) {
    Write-Host "=" * 80 -ForegroundColor Gray
    Write-Host "SELECTOR DUPLIKAT LAINNYA (tanpa konflik)" -ForegroundColor Gray
    Write-Host "=" * 80 -ForegroundColor Gray
    Write-Host ""
    Write-Host "Total: $($nonConflicts.Count) selector" -ForegroundColor Gray
    Write-Host "Top 10:" -ForegroundColor Gray
    $top10 = $nonConflicts | Select-Object -First 10
    foreach ($item in $top10) {
        Write-Host "  - $($item.Selector) ($($item.Count)x)" -ForegroundColor DarkGray
    }
}

Write-Host ""
Write-Host "LAPORAN SELESAI" -ForegroundColor Green
