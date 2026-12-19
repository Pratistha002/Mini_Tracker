# Mini Tracker

A daily habit and study tracker that turns your timetable into a month-by-month tick sheet, dashboard, and streak system.

Mini Tracker is a static HTML, CSS, and JavaScript app. Data stays in your browser (`localStorage`), so you can deploy it on Vercel and use it every day.

## What it does

- Builds a tracker for any month from the start date you choose
- Uses weekday, Saturday, and Sunday timetables
- Lets you tick every task: blank, ✓ completed, or – skipped
- Shows completion, consistency, subject progress, and charts on the dashboard
- Keeps a streak when a day is **above 75%** complete
- Lets you restore a broken streak for **2 days**
- Highlights every third calendar day for full-subject revision
- Lets you customize the timetable, subject rotation, and learning log
- Exports a backup JSON file and an Excel workbook
- Includes a ready-made Excel file with every day and task in one sheet

Your first visit is already filled with **20 Dec 2026 – 31 Jan 2027**.

## Excel workbook

Download `Dec_2026_Jan_2027_Daily_Study_Tracker.xlsx` from the app, or open it from this folder.

- **All Days** lists every date and every task from 20 Dec 2026 to 31 Jan 2027 in one place
- Use the Tick dropdown: ✓ completed, – skipped, or leave blank
- Filter by Date to tick one day at a time
- Dashboard, Daily Summary, Subject Rotation, and Learning Log update from those ticks

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Deploy on Vercel

1. Push this repo to GitHub.
2. Import [Pratistha002/Mini_Tracker](https://github.com/Pratistha002/Mini_Tracker) in Vercel.
3. Leave the framework as **Other** and deploy. No build command is required.

## Daily use

1. Open **Today** and tick each task.
2. Add notes for what you studied or why you skipped.
3. Check **Dashboard** for completion and streak.
4. If a day falls to 75% or below, restore the streak within 2 days from the dashboard banner.
5. Use **Timetable** to edit tasks, then **Months** to generate a new month from a chosen start date.
