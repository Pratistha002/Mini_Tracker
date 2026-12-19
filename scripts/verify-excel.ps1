$ErrorActionPreference = "Stop"
$path = Join-Path (Split-Path -Parent $PSScriptRoot) "Dec_2026_Jan_2027_Daily_Study_Tracker.xlsx"
$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$excel.DisplayAlerts = $false
try {
  $wb = $excel.Workbooks.Open($path)
  $all = $wb.Worksheets.Item("All Days")
  $dash = $wb.Worksheets.Item("Dashboard")
  $daily = $wb.Worksheets.Item("Daily Summary")
  $last = $all.UsedRange.Rows.Count
  $firstDate = $all.Range("A5").Text
  $lastDate = $all.Cells.Item($last, 1).Text
  $tickValidation = $all.Range("E5").Validation.Formula1
  $dropdown = $all.Range("E5").Validation.InCellDropdown
  $tickType = $all.Range("E5").Validation.Type
  $tickLastDropdown = $all.Cells.Item($last, 5).Validation.InCellDropdown
  $sunGym = $false
  $satGym = $false
  $morningRev = 0
  $thirdRows = 0
  $dates = @{}
  for ($r = 5; $r -le $last; $r++) {
    $date = $all.Cells.Item($r, 1).Text
    $day = $all.Cells.Item($r, 2).Text
    $activity = [string]$all.Cells.Item($r, 4).Text
    $dates[$date] = $true
    if ($day -eq "Sunday" -and $activity -eq "Gym") { $sunGym = $true }
    if ($day -eq "Saturday" -and $activity -eq "Gym") { $satGym = $true }
    if ($activity -eq "5-minute revision of yesterday's learning") { $morningRev++ }
    if ($activity -like "Full revision:*") { $thirdRows++ }
  }
  $excel.Calculate()
  Write-Output ("Sheets: " + (($wb.Worksheets | ForEach-Object { $_.Name }) -join ", "))
  Write-Output "AllDaysLastRow: $last"
  Write-Output "FirstDate: $firstDate"
  Write-Output "LastDate: $lastDate"
  Write-Output "UniqueDates: $($dates.Count)"
  Write-Output "TickValidation: $tickValidation"
  Write-Output "Dropdown: $dropdown"
  Write-Output "TickType: $tickType"
  Write-Output "LastTickDropdown: $tickLastDropdown"
  Write-Output "SundayGym: $sunGym"
  Write-Output "SaturdayGym: $satGym"
  Write-Output "MorningRevisionRows: $morningRev"
  Write-Output "ThirdDayRevisionRows: $thirdRows"
  Write-Output "DashboardTotal: $($dash.Range('B8').Text)"
  Write-Output "DashboardOverall: $($dash.Range('B6').Text)"
  Write-Output "DailySummaryLast: $($daily.UsedRange.Rows.Count)"
  Write-Output "Dec20Wake: $($all.Range('D5').Text) / $($all.Range('C5').Text) / $($all.Range('B5').Text)"
  $wb.Close($false)
}
finally {
  $excel.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($excel) | Out-Null
  [GC]::Collect()
}
