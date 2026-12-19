$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$outFile = Join-Path $root "Dec_2026_Jan_2027_Daily_Study_Tracker.xlsx"

function RGB([int]$r, [int]$g, [int]$b) { return $r + ($g * 256) + ($b * 65536) }

$navy = RGB 16 19 40
$purple = RGB 124 92 255
$lavender = RGB 236 231 255
$lavender2 = RGB 246 243 255
$white = RGB 255 255 255
$ink = RGB 27 31 59
$greenBg = RGB 220 252 231
$redBg = RGB 255 228 230
$yellowBg = RGB 254 249 195
$muted = RGB 107 113 148

$weekday = @(
  @{ Time = "6:00 AM"; Activity = "Wake up"; Category = "Routine" },
  @{ Time = "6:00-6:15 AM"; Activity = "Plank 1 min + Brush + Get ready for gym"; Category = "Gym / Fitness" },
  @{ Time = "6:15-7:15 AM"; Activity = "Gym"; Category = "Gym / Fitness" },
  @{ Time = "7:15-7:20 AM"; Activity = "Come to PG"; Category = "Routine" },
  @{ Time = "7:20-7:45 AM"; Activity = "Bath + Pooja + Get ready"; Category = "Routine" },
  @{ Time = "7:45-7:50 AM"; Activity = "5-minute revision of yesterday's learning"; Category = "Revision"; Revision = "morning" },
  @{ Time = "7:50-8:40 AM"; Activity = "Maths / Reasoning (eat fruits during study)"; Category = "Maths / Reasoning" },
  @{ Time = "8:40-8:50 AM"; Activity = "Go for breakfast"; Category = "Routine" },
  @{ Time = "8:50-9:40 AM"; Activity = "Maths / Reasoning"; Category = "Maths / Reasoning" },
  @{ Time = "9:40-9:50 AM"; Activity = "Breakfast + Get ready"; Category = "Routine" },
  @{ Time = "9:50-10:00 AM"; Activity = "Go to office"; Category = "Routine" },
  @{ Time = "10:00-11:50 AM"; Activity = "IT Subject Study"; Category = "IT Subjects" },
  @{ Time = "11:50 AM-1:10 PM"; Activity = "Office Work"; Category = "Office" },
  @{ Time = "1:10-2:25 PM"; Activity = "Lunch"; Category = "Routine" },
  @{ Time = "2:25-2:30 PM"; Activity = "Prepare for study"; Category = "Routine" },
  @{ Time = "2:30-3:40 PM"; Activity = "Focused Study"; Category = "Rotated study"; Rotation = "study" },
  @{ Time = "3:40-5:00 PM"; Activity = "Office Work"; Category = "Office" },
  @{ Time = "5:00-6:00 PM"; Activity = "Test / Practice"; Category = "Rotated study"; Rotation = "test" },
  @{ Time = "6:00-7:40 PM"; Activity = "Office Work"; Category = "Office" },
  @{ Time = "7:40-7:50 PM"; Activity = "Return to PG"; Category = "Routine" },
  @{ Time = "7:50-8:40 PM"; Activity = "Change + Pooja + Boil Egg + Dinner"; Category = "Routine" },
  @{ Time = "8:40-9:35 PM"; Activity = "Java + DSA Study"; Category = "Java + DSA" },
  @{ Time = "9:35-10:25 PM"; Activity = "English Study"; Category = "English" },
  @{ Time = "10:25-11:00 PM"; Activity = "IT Subject Study"; Category = "IT Subjects" },
  @{ Time = "11:00-11:25 PM"; Activity = "Revision of today's learning and mistakes"; Category = "Revision"; Revision = "night" },
  @{ Time = "11:25 PM-12:00 AM"; Activity = "Brush + Cut Fruits + Mobile Entertainment"; Category = "Routine" },
  @{ Time = "12:00 AM"; Activity = "Sleep"; Category = "Routine" }
)

$saturday = @(
  @{ Time = "6:00 AM"; Activity = "Wake up"; Category = "Routine" },
  @{ Time = "6:00-6:15 AM"; Activity = "Plank 1 min + Brush + Get ready for gym"; Category = "Gym / Fitness" },
  @{ Time = "6:15-7:15 AM"; Activity = "Gym"; Category = "Gym / Fitness" },
  @{ Time = "7:15-7:20 AM"; Activity = "Come to PG"; Category = "Routine" },
  @{ Time = "7:20-7:45 AM"; Activity = "Bath + Pooja + Get ready"; Category = "Routine" },
  @{ Time = "7:45-7:50 AM"; Activity = "5-minute revision of yesterday's learning"; Category = "Revision"; Revision = "morning" },
  @{ Time = "7:50-8:40 AM"; Activity = "Maths / Reasoning (eat fruits during study)"; Category = "Maths / Reasoning" },
  @{ Time = "8:40-8:50 AM"; Activity = "Go for breakfast"; Category = "Routine" },
  @{ Time = "8:50-9:40 AM"; Activity = "Maths / Reasoning"; Category = "Maths / Reasoning" },
  @{ Time = "9:40-10:00 AM"; Activity = "Breakfast + Get ready"; Category = "Routine" },
  @{ Time = "10:00 AM-7:00 PM"; Activity = "Flexible: Mock tests"; Category = "Flexible study" },
  @{ Time = "10:00 AM-7:00 PM"; Activity = "Flexible: Mock test analysis"; Category = "Flexible study" },
  @{ Time = "10:00 AM-7:00 PM"; Activity = "Flexible: Study and revision"; Category = "Flexible study" },
  @{ Time = "10:00 AM-7:00 PM"; Activity = "Flexible: Optional 1-hour sleep / rest"; Category = "Routine" },
  @{ Time = "10:00 AM-7:00 PM"; Activity = "Flexible: Going out anywhere"; Category = "Routine" },
  @{ Time = "10:00 AM-7:00 PM"; Activity = "Flexible: Personal time"; Category = "Routine" },
  @{ Time = "7:00-7:50 PM"; Activity = "Return / Freshen up"; Category = "Routine" },
  @{ Time = "7:50-8:40 PM"; Activity = "Change + Pooja + Boil Egg + Dinner"; Category = "Routine" },
  @{ Time = "8:40-9:35 PM"; Activity = "Java + DSA"; Category = "Java + DSA" },
  @{ Time = "9:35-10:25 PM"; Activity = "English"; Category = "English" },
  @{ Time = "10:25-11:00 PM"; Activity = "IT Subjects"; Category = "IT Subjects" },
  @{ Time = "11:00-11:25 PM"; Activity = "Revision of today's learning and mistakes"; Category = "Revision"; Revision = "night" },
  @{ Time = "11:25 PM-12:00 AM"; Activity = "Brush + Cut Fruits + Mobile Entertainment"; Category = "Routine" },
  @{ Time = "12:00 AM"; Activity = "Sleep"; Category = "Routine" }
)

$sunday = @(
  @{ Time = "7:15 AM"; Activity = "Wake up"; Category = "Routine" },
  @{ Time = "7:15-7:30 AM"; Activity = "Plank 1 min + Brush + Freshen up"; Category = "Gym / Fitness" },
  @{ Time = "7:30-7:45 AM"; Activity = "Bath + Pooja + Get ready"; Category = "Routine" },
  @{ Time = "7:45-7:50 AM"; Activity = "5-minute revision of yesterday's learning"; Category = "Revision"; Revision = "morning" },
  @{ Time = "7:50-8:40 AM"; Activity = "Maths / Reasoning (eat fruits during study)"; Category = "Maths / Reasoning" },
  @{ Time = "8:40-8:50 AM"; Activity = "Go for breakfast"; Category = "Routine" },
  @{ Time = "8:50-9:40 AM"; Activity = "Maths / Reasoning"; Category = "Maths / Reasoning" },
  @{ Time = "9:40-10:00 AM"; Activity = "Breakfast + Get ready"; Category = "Routine" },
  @{ Time = "10:00 AM-7:00 PM"; Activity = "Flexible: Mock tests"; Category = "Flexible study" },
  @{ Time = "10:00 AM-7:00 PM"; Activity = "Flexible: Mock test analysis"; Category = "Flexible study" },
  @{ Time = "10:00 AM-7:00 PM"; Activity = "Flexible: Study"; Category = "Flexible study" },
  @{ Time = "10:00 AM-7:00 PM"; Activity = "Flexible: Revision"; Category = "Revision" },
  @{ Time = "10:00 AM-7:00 PM"; Activity = "Flexible: Optional 1-hour sleep / rest"; Category = "Routine" },
  @{ Time = "10:00 AM-7:00 PM"; Activity = "Flexible: Going out"; Category = "Routine" },
  @{ Time = "10:00 AM-7:00 PM"; Activity = "Flexible: Personal time"; Category = "Routine" },
  @{ Time = "7:00-7:50 PM"; Activity = "Return / Freshen up"; Category = "Routine" },
  @{ Time = "7:50-8:40 PM"; Activity = "Change + Pooja + Boil Egg + Dinner"; Category = "Routine" },
  @{ Time = "8:40-9:35 PM"; Activity = "Java + DSA"; Category = "Java + DSA" },
  @{ Time = "9:35-10:25 PM"; Activity = "English"; Category = "English" },
  @{ Time = "10:25-11:00 PM"; Activity = "IT Subjects"; Category = "IT Subjects" },
  @{ Time = "11:00-11:25 PM"; Activity = "Revision of today's learning and mistakes"; Category = "Revision"; Revision = "night" },
  @{ Time = "11:25 PM-12:00 AM"; Activity = "Brush + Cut Fruits + Mobile Entertainment"; Category = "Routine" },
  @{ Time = "12:00 AM"; Activity = "Sleep"; Category = "Routine" }
)

$rotation = @{
  Monday = @{ Subject = "Maths + Reasoning"; Category = "Maths / Reasoning" }
  Tuesday = @{ Subject = "English"; Category = "English" }
  Wednesday = @{ Subject = "IT Subjects (DBMS, OS, CN, etc.)"; Category = "IT Subjects" }
  Thursday = @{ Subject = "Java + DSA"; Category = "Java + DSA" }
  Friday = @{ Subject = "Mixed revision + Weak topics + Backlog"; Category = "Revision" }
}

$thirdRevision = @(
  @{ Time = "11:00-11:05 PM"; Activity = "Full revision: Maths"; Category = "Maths / Reasoning" },
  @{ Time = "11:05-11:10 PM"; Activity = "Full revision: Reasoning"; Category = "Maths / Reasoning" },
  @{ Time = "11:10-11:15 PM"; Activity = "Full revision: English"; Category = "English" },
  @{ Time = "11:15-11:20 PM"; Activity = "Full revision: IT Subjects"; Category = "IT Subjects" },
  @{ Time = "11:20-11:25 PM"; Activity = "Full revision: Java + DSA"; Category = "Java + DSA" }
)

$epoch = Get-Date "2026-12-01"
$start = Get-Date "2026-12-20"
$end = Get-Date "2027-01-31"
$rows = New-Object System.Collections.Generic.List[object]
$dayIndex = 0

for ($d = $start; $d -le $end; $d = $d.AddDays(1)) {
  $dayIndex++
  $dayName = $d.DayOfWeek.ToString()
  $calDay = [int](($d.Date - $epoch.Date).TotalDays) + 1
  $isThird = ($calDay -gt 0) -and ($calDay % 3 -eq 0)
  if ($d.DayOfWeek -eq "Sunday") { $template = $sunday; $kind = "Sunday rest" }
  elseif ($d.DayOfWeek -eq "Saturday") { $template = $saturday; $kind = "Saturday" }
  else { $template = $weekday; $kind = "Weekday" }

  foreach ($task in $template) {
    if ($task.Revision -eq "night" -and $isThird) {
      foreach ($rev in $thirdRevision) {
        $rows.Add([pscustomobject]@{
          Date = $d
          Day = $dayName
          Kind = $kind
          Time = $rev.Time
          Activity = $rev.Activity
          Category = $rev.Category
          ThirdDay = "Yes"
          DayIndex = $dayIndex
        })
      }
    } else {
      $activity = $task.Activity
      $category = $task.Category
      if ($task.Rotation -and $rotation.ContainsKey($dayName)) {
        $prefix = if ($task.Rotation -eq "test") { "Test / Practice" } else { "Focused Study" }
        $activity = "$prefix`: $($rotation[$dayName].Subject)"
        $category = $rotation[$dayName].Category
      }
      $rows.Add([pscustomobject]@{
        Date = $d
        Day = $dayName
        Kind = $kind
        Time = $task.Time
        Activity = $activity
        Category = $category
        ThirdDay = $(if ($isThird) { "Yes" } else { "No" })
        DayIndex = $dayIndex
      })
    }
  }
}

if (Test-Path $outFile) { Remove-Item $outFile -Force }

$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$excel.DisplayAlerts = $false
$excel.ScreenUpdating = $false

try {
  $wb = $excel.Workbooks.Add()
  while ($wb.Worksheets.Count -lt 6) { [void]$wb.Worksheets.Add() }

  $dash = $wb.Worksheets.Item(1); $dash.Name = "Dashboard"
  $all = $wb.Worksheets.Item(2); $all.Name = "All Days"
  $daily = $wb.Worksheets.Item(3); $daily.Name = "Daily Summary"
  $rot = $wb.Worksheets.Item(4); $rot.Name = "Subject Rotation"
  $log = $wb.Worksheets.Item(5); $log.Name = "Learning Log"
  $lists = $wb.Worksheets.Item(6); $lists.Name = "Lists"
  $lists.Range("A1").Value2 = [string][char]0x2713
  $lists.Range("A2").Value2 = [string][char]0x2013
  $lists.Visible = 0

  foreach ($ws in @($dash, $all, $daily, $rot, $log)) {
    $ws.Cells.Font.Name = "Calibri"
    $ws.Cells.Font.Size = 11
    $ws.Cells.Font.Color = $ink
    $ws.Tab.Color = $purple
  }

  # ----- All Days -----
  $all.Range("A1:H1").Merge() | Out-Null
  $all.Range("A1").Value2 = "Mini Tracker  |  All days and tasks in one sheet"
  $all.Range("A1").Font.Size = 20
  $all.Range("A1").Font.Bold = $true
  $all.Range("A1").Font.Color = $white
  $all.Range("A1:H1").Interior.Color = $navy
  $all.Range("A1").RowHeight = 32

  $all.Range("A2:H2").Merge() | Out-Null
  $all.Range("A2").Value2 = "20 Dec 2026 to 31 Jan 2027. Tick each task: choose checkmark for completed, dash for skipped, or leave blank. Yellow rows are every-third-day full revision."
  $all.Range("A2").Font.Color = $ink
  $all.Range("A2:H2").Interior.Color = $lavender
  $all.Range("A2").RowHeight = 22

  $headers = @("Date", "Day", "Time", "Activity", "Tick", "Notes", "Category", "Day type")
  for ($c = 1; $c -le 8; $c++) {
    $all.Cells.Item(4, $c).Value2 = $headers[$c - 1]
  }
  $all.Range("A4:H4").Interior.Color = $navy
  $all.Range("A4:H4").Font.Color = $white
  $all.Range("A4:H4").Font.Bold = $true
  $all.Range("A4:H4").HorizontalAlignment = -4108

  $firstData = 5
  $lastData = 4 + $rows.Count
  $r = $firstData
  foreach ($row in $rows) {
    $all.Cells.Item($r, 1).NumberFormat = "DD-MMM-YYYY"
    $all.Cells.Item($r, 1).Formula = "=" + $row.Date.ToOADate().ToString([cultureinfo]::InvariantCulture)
    $all.Cells.Item($r, 2).Value2 = $row.Day
    $all.Cells.Item($r, 3).Value2 = $row.Time
    $all.Cells.Item($r, 4).Value2 = $row.Activity
    $all.Cells.Item($r, 5).Value2 = ""
    $all.Cells.Item($r, 6).Value2 = ""
    $all.Cells.Item($r, 7).Value2 = $row.Category
    $all.Cells.Item($r, 8).Value2 = $row.Kind
    $fill = if ($row.ThirdDay -eq "Yes" -and $row.Activity -like "Full revision:*") { $yellowBg }
            elseif ($row.DayIndex % 2 -eq 0) { $lavender2 }
            else { $white }
    $all.Range("A${r}:H${r}").Interior.Color = $fill
    $r++
  }

  $tickRange = $all.Range("E${firstData}:E${lastData}")
  $tickFormula = '=Lists!$A$1:$A$2'
  try { $tickRange.Validation.Delete() } catch {}
  $tickRange.Validation.Add(3, 1, 1, $tickFormula) | Out-Null
  $tickRange.Validation.IgnoreBlank = $true
  $tickRange.Validation.InCellDropdown = $true
  $tickRange.Validation.ShowError = $true
  $tickRange.HorizontalAlignment = -4108
  $tickRange.Font.Size = 14
  $tickRange.Font.Bold = $true
  if ($all.Range("E5").Validation.Type -ne 3 -or -not $all.Range("E5").Validation.InCellDropdown) {
    throw "Tick dropdown was not applied to All Days."
  }

  $doneCf = $all.Range("A${firstData}:H${lastData}").FormatConditions.Add(2, [Type]::Missing, "=`$E${firstData}=`"$([char]0x2713)`"")
  $doneCf.Interior.Color = $greenBg
  $skipCf = $all.Range("A${firstData}:H${lastData}").FormatConditions.Add(2, [Type]::Missing, "=`$E${firstData}=`"$([char]0x2013)`"")
  $skipCf.Interior.Color = $redBg

  $all.Range("A4:H$lastData").AutoFilter() | Out-Null
  $all.Activate() | Out-Null
  $excel.ActiveWindow.SplitRow = 4
  $excel.ActiveWindow.FreezePanes = $true
  $all.Columns.Item(1).ColumnWidth = 16
  $all.Columns.Item(2).ColumnWidth = 14
  $all.Columns.Item(3).ColumnWidth = 20
  $all.Columns.Item(4).ColumnWidth = 52
  $all.Columns.Item(5).ColumnWidth = 10
  $all.Columns.Item(6).ColumnWidth = 36
  $all.Columns.Item(7).ColumnWidth = 20
  $all.Columns.Item(8).ColumnWidth = 14
  $all.Range("A4:H$lastData").Borders.LineStyle = 1
  $all.Range("A4:H$lastData").Borders.Color = $lavender
  $all.PageSetup.Orientation = 2
  $all.PageSetup.FitToPagesWide = 1
  $all.PageSetup.FitToPagesTall = $false
  $all.PageSetup.PrintTitleRows = "`$4:`$4"

  # ----- Daily Summary -----
  $daily.Range("A1:H1").Merge() | Out-Null
  $daily.Range("A1").Value2 = "Daily Summary  |  completion updates from All Days ticks"
  $daily.Range("A1").Font.Size = 18
  $daily.Range("A1").Font.Bold = $true
  $daily.Range("A1").Font.Color = $white
  $daily.Range("A1:H1").Interior.Color = $navy
  $daily.Range("A1").RowHeight = 30

  $sumHeaders = @("Date", "Day", "Total tasks", "Completed", "Skipped", "Pending", "Completion %", "Streak day")
  for ($c = 1; $c -le 8; $c++) { $daily.Cells.Item(3, $c).Value2 = $sumHeaders[$c - 1] }
  $daily.Range("A3:H3").Interior.Color = $navy
  $daily.Range("A3:H3").Font.Color = $white
  $daily.Range("A3:H3").Font.Bold = $true

  $uniqueDates = $rows | Select-Object -ExpandProperty Date -Unique
  $sr = 4
  foreach ($date in $uniqueDates) {
    $daily.Cells.Item($sr, 1).NumberFormat = "DD-MMM-YYYY"
    $daily.Cells.Item($sr, 1).Formula = "=" + $date.ToOADate().ToString([cultureinfo]::InvariantCulture)
    $daily.Cells.Item($sr, 2).Formula = "=TEXT(A$sr,`"DDDD`")"
    $daily.Cells.Item($sr, 3).Formula = "=COUNTIF('All Days'!`$A`$5:`$A`$$lastData,A$sr)"
    $daily.Cells.Item($sr, 4).Formula = "=COUNTIFS('All Days'!`$A`$5:`$A`$$lastData,A$sr,'All Days'!`$E`$5:`$E`$$lastData,""$([char]0x2713)"")"
    $daily.Cells.Item($sr, 5).Formula = "=COUNTIFS('All Days'!`$A`$5:`$A`$$lastData,A$sr,'All Days'!`$E`$5:`$E`$$lastData,""$([char]0x2013)"")"
    $daily.Cells.Item($sr, 6).Formula = "=C$sr-D$sr-E$sr"
    $daily.Cells.Item($sr, 7).Formula = "=IF(C$sr=0,0,D$sr/C$sr)"
    $daily.Cells.Item($sr, 7).NumberFormat = "0.0%"
    $daily.Cells.Item($sr, 8).Formula = "=IF(G$sr>0.75,""Yes"",""No"")"
    if ($sr % 2 -eq 0) { $daily.Range("A${sr}:H${sr}").Interior.Color = $lavender2 }
    $sr++
  }
  $lastSummary = $sr - 1
  $daily.Range("A3:H$lastSummary").Borders.LineStyle = 1
  $daily.Range("A3:H$lastSummary").AutoFilter() | Out-Null
  $daily.Activate() | Out-Null
  $excel.ActiveWindow.SplitRow = 3
  $excel.ActiveWindow.FreezePanes = $true
  1..8 | ForEach-Object { $daily.Columns.Item($_).ColumnWidth = 16 }
  $daily.Columns.Item(2).ColumnWidth = 14

  $streakCf = $daily.Range("H4:H$lastSummary").FormatConditions.Add(1, 3, "Yes")
  $streakCf.Interior.Color = $greenBg
  $missCf = $daily.Range("G4:G$lastSummary").FormatConditions.Add(1, 6, "0.75")
  $missCf.Interior.Color = $redBg

  # ----- Dashboard -----
  $dash.Range("A1:G1").Merge() | Out-Null
  $dash.Range("A1").Value2 = "Mini Tracker Dashboard"
  $dash.Range("A1").Font.Size = 24
  $dash.Range("A1").Font.Bold = $true
  $dash.Range("A1").Font.Color = $white
  $dash.Range("A1:G1").Interior.Color = $navy
  $dash.Range("A1").RowHeight = 36

  $dash.Range("A2:G2").Merge() | Out-Null
  $dash.Range("A2").Value2 = "Tick tasks on the All Days sheet. Every number and chart here updates automatically."
  $dash.Range("A2:G2").Interior.Color = $lavender
  $dash.Range("A2").RowHeight = 20

  $dash.Range("A4").Value2 = "December completion"
  $dash.Range("B4").Formula = "=IFERROR(COUNTIFS('All Days'!`$A`$5:`$A`$$lastData,"">=""&DATE(2026,12,20),'All Days'!`$A`$5:`$A`$$lastData,""<=""&DATE(2026,12,31),'All Days'!`$E`$5:`$E`$$lastData,""$([char]0x2713)"")/COUNTIFS('All Days'!`$A`$5:`$A`$$lastData,"">=""&DATE(2026,12,20),'All Days'!`$A`$5:`$A`$$lastData,""<=""&DATE(2026,12,31)),0)"
  $dash.Range("A5").Value2 = "January completion"
  $dash.Range("B5").Formula = "=IFERROR(COUNTIFS('All Days'!`$A`$5:`$A`$$lastData,"">=""&DATE(2027,1,1),'All Days'!`$A`$5:`$A`$$lastData,""<=""&DATE(2027,1,31),'All Days'!`$E`$5:`$E`$$lastData,""$([char]0x2713)"")/COUNTIFS('All Days'!`$A`$5:`$A`$$lastData,"">=""&DATE(2027,1,1),'All Days'!`$A`$5:`$A`$$lastData,""<=""&DATE(2027,1,31)),0)"
  $dash.Range("A6").Value2 = "Overall completion"
  $dash.Range("B6").Formula = "=IFERROR(COUNTIF('All Days'!`$E`$5:`$E`$$lastData,""$([char]0x2713)"")/COUNTA('All Days'!`$D`$5:`$D`$$lastData),0)"
  $dash.Range("B4:B6").NumberFormat = "0.0%"

  $dash.Range("A8").Value2 = "Total tasks"
  $dash.Range("B8").Formula = "=COUNTA('All Days'!`$D`$5:`$D`$$lastData)"
  $dash.Range("A9").Value2 = "Completed"
  $dash.Range("B9").Formula = "=COUNTIF('All Days'!`$E`$5:`$E`$$lastData,""$([char]0x2713)"")"
  $dash.Range("A10").Value2 = "Skipped"
  $dash.Range("B10").Formula = "=COUNTIF('All Days'!`$E`$5:`$E`$$lastData,""$([char]0x2013)"")"
  $dash.Range("A11").Value2 = "Pending"
  $dash.Range("B11").Formula = "=B8-B9-B10"
  $dash.Range("A12").Value2 = "Daily consistency"
  $dash.Range("B12").Formula = "=IFERROR(COUNTIF('Daily Summary'!`$H`$4:`$H`$$lastSummary,""Yes"")/COUNTA('Daily Summary'!`$A`$4:`$A`$$lastSummary),0)"
  $dash.Range("B12").NumberFormat = "0.0%"
  $dash.Range("A13").Value2 = "Streak rule"
  $dash.Range("B13").Value2 = "A day counts when completion is above 75%. Restore a missed streak within 2 days."

  $dash.Range("A4:A13").Font.Bold = $true
  $dash.Range("A4:B6").Interior.Color = $lavender
  $dash.Range("A8:B12").Interior.Color = $lavender2
  $dash.Range("B4:B12").Font.Size = 16
  $dash.Range("B4:B12").Font.Bold = $true
  $dash.Range("B4:B12").Font.Color = $purple

  $dash.Range("D4").Value2 = "Subject"
  $dash.Range("E4").Value2 = "Completed"
  $dash.Range("F4").Value2 = "Total"
  $dash.Range("G4").Value2 = "Progress"
  $dash.Range("D4:G4").Interior.Color = $navy
  $dash.Range("D4:G4").Font.Color = $white
  $dash.Range("D4:G4").Font.Bold = $true

  $subjects = @("Maths / Reasoning", "English", "IT Subjects", "Java + DSA", "Revision", "Flexible study", "Gym / Fitness")
  for ($i = 0; $i -lt $subjects.Count; $i++) {
    $rowN = 5 + $i
    $dash.Cells.Item($rowN, 4).Value2 = $subjects[$i]
    $dash.Cells.Item($rowN, 5).Formula = "=COUNTIFS('All Days'!`$G`$5:`$G`$$lastData,D$rowN,'All Days'!`$E`$5:`$E`$$lastData,""$([char]0x2713)"")"
    $dash.Cells.Item($rowN, 6).Formula = "=COUNTIF('All Days'!`$G`$5:`$G`$$lastData,D$rowN)"
    $dash.Cells.Item($rowN, 7).Formula = "=IF(F$rowN=0,0,E$rowN/F$rowN)"
    $dash.Cells.Item($rowN, 7).NumberFormat = "0.0%"
  }

  $dash.Range("A15").Value2 = "How to tick"
  $dash.Range("A15").Font.Bold = $true
  $dash.Range("A16").Value2 = "1. Open All Days."
  $dash.Range("A17").Value2 = "2. Filter by Date to see one day, or keep every day in one list."
  $dash.Range("A18").Value2 = "3. In Tick, choose the checkmark if done or the dash if skipped."
  $dash.Range("A19").Value2 = "4. Write what you studied, or why you missed it, in Notes."
  $dash.Range("A21").Value2 = "Revision rule"
  $dash.Range("A21").Font.Bold = $true
  $dash.Range("A22:G23").Merge() | Out-Null
  $dash.Range("A22").Value2 = "Every morning 7:45-7:50 AM is a 5-minute revision of yesterday. Every third calendar day from 1 Dec 2026, the 11:00-11:25 PM block becomes full revision of Maths, Reasoning, English, IT Subjects, and Java + DSA. Those rows are yellow, and the cycle continues into January."
  $dash.Range("A22").WrapText = $true
  $dash.Range("A22").RowHeight = 48

  $chart = $dash.ChartObjects().Add(40, 360, 720, 260)
  $chart.Chart.ChartType = 51
  $chart.Chart.SetSourceData($daily.Range("A3:A$lastSummary,G3:G$lastSummary"))
  $chart.Chart.HasTitle = $true
  $chart.Chart.ChartTitle.Text = "Daily completion %"
  $chart.Chart.HasLegend = $false

  $dash.Columns.Item(1).ColumnWidth = 24
  $dash.Columns.Item(2).ColumnWidth = 42
  $dash.Columns.Item(3).ColumnWidth = 4
  $dash.Columns.Item(4).ColumnWidth = 22
  $dash.Columns.Item(5).ColumnWidth = 14
  $dash.Columns.Item(6).ColumnWidth = 12
  $dash.Columns.Item(7).ColumnWidth = 12
  $dash.Activate() | Out-Null
  $excel.ActiveWindow.FreezePanes = $false

  # ----- Subject Rotation -----
  $rot.Range("A1:C1").Merge() | Out-Null
  $rot.Range("A1").Value2 = "Subject Rotation  |  weekday 2:30-3:40 PM and 5:00-6:00 PM"
  $rot.Range("A1").Font.Size = 16
  $rot.Range("A1").Font.Bold = $true
  $rot.Range("A1").Font.Color = $white
  $rot.Range("A1:C1").Interior.Color = $navy
  $rot.Range("A3").Value2 = "Day"
  $rot.Range("B3").Value2 = "Subject"
  $rot.Range("C3").Value2 = "Used for"
  $rot.Range("A3:C3").Interior.Color = $navy
  $rot.Range("A3:C3").Font.Color = $white
  $rot.Range("A3:C3").Font.Bold = $true
  $rotRows = @(
    @("Monday", "Maths + Reasoning"),
    @("Tuesday", "English"),
    @("Wednesday", "IT Subjects (DBMS, OS, CN, etc.)"),
    @("Thursday", "Java + DSA"),
    @("Friday", "Mixed revision + Weak topics + Backlog")
  )
  for ($i = 0; $i -lt $rotRows.Count; $i++) {
    $rot.Cells.Item(4 + $i, 1).Value2 = $rotRows[$i][0]
    $rot.Cells.Item(4 + $i, 2).Value2 = $rotRows[$i][1]
    $rot.Cells.Item(4 + $i, 3).Value2 = "Focused Study + Test / Practice"
    if ($i % 2 -eq 1) { $rot.Range("A$(4+$i):C$(4+$i)").Interior.Color = $lavender2 }
  }
  $rot.Columns.Item(1).ColumnWidth = 16
  $rot.Columns.Item(2).ColumnWidth = 42
  $rot.Columns.Item(3).ColumnWidth = 36

  # ----- Learning Log -----
  $log.Range("A1:E1").Merge() | Out-Null
  $log.Range("A1").Value2 = "Learning & Revision Log"
  $log.Range("A1").Font.Size = 16
  $log.Range("A1").Font.Bold = $true
  $log.Range("A1").Font.Color = $white
  $log.Range("A1:E1").Interior.Color = $navy
  $logHeaders = @("Date", "Subject", "Type", "Topic", "Notes / mistakes")
  for ($c = 1; $c -le 5; $c++) { $log.Cells.Item(3, $c).Value2 = $logHeaders[$c - 1] }
  $log.Range("A3:E3").Interior.Color = $navy
  $log.Range("A3:E3").Font.Color = $white
  $log.Range("A3:E3").Font.Bold = $true
  $log.Range("C4:C200").Validation.Add(3, 1, 1, "Learned,Mistake,Revision") | Out-Null
  $log.Range("B4:B200").Validation.Add(3, 1, 1, "Maths,Reasoning,English,IT Subjects,Java + DSA,Revision") | Out-Null
  $log.Columns.Item(1).ColumnWidth = 16
  $log.Columns.Item(2).ColumnWidth = 18
  $log.Columns.Item(3).ColumnWidth = 14
  $log.Columns.Item(4).ColumnWidth = 28
  $log.Columns.Item(5).ColumnWidth = 50
  $log.Activate() | Out-Null
  $excel.ActiveWindow.SplitRow = 3
  $excel.ActiveWindow.FreezePanes = $true

  $dash.Activate() | Out-Null
  $wb.SaveAs($outFile, 51)
  $wb.Close($false)
}
finally {
  $excel.ScreenUpdating = $true
  $excel.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($excel) | Out-Null
  [GC]::Collect()
  [GC]::WaitForPendingFinalizers()
}

Write-Output "Created $outFile"
Write-Output "Task rows: $($rows.Count)"
Write-Output "Days: $dayIndex"
