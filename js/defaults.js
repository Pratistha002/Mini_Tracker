window.MiniTrackerDefaults = (() => {
  const REVISION_EPOCH = "2026-12-01";

  const weekday = [
    { time: "6:00 AM", activity: "Wake up", category: "routine" },
    { time: "6:00–6:15 AM", activity: "Plank 1 min + Brush + Get ready for gym", category: "fitness" },
    { time: "6:15–7:15 AM", activity: "Gym", category: "fitness" },
    { time: "7:15–7:20 AM", activity: "Come to PG", category: "routine" },
    { time: "7:20–7:45 AM", activity: "Bath + Pooja + Get ready", category: "routine" },
    { time: "7:45–7:50 AM", activity: "5-minute revision of yesterday's learning", category: "revision", revision: "morning" },
    { time: "7:50–8:40 AM", activity: "Maths / Reasoning (eat fruits during study)", category: "maths" },
    { time: "8:40–8:50 AM", activity: "Go for breakfast", category: "routine" },
    { time: "8:50–9:40 AM", activity: "Maths / Reasoning", category: "maths" },
    { time: "9:40–9:50 AM", activity: "Breakfast + Get ready", category: "routine" },
    { time: "9:50–10:00 AM", activity: "Go to office", category: "routine" },
    { time: "10:00–11:50 AM", activity: "IT Subject Study", category: "it" },
    { time: "11:50 AM–1:10 PM", activity: "Office Work", category: "office" },
    { time: "1:10–2:25 PM", activity: "Lunch", category: "routine" },
    { time: "2:25–2:30 PM", activity: "Prepare for study", category: "routine" },
    { time: "2:30–3:40 PM", activity: "Focused Study", category: "rotation", rotation: "study" },
    { time: "3:40–5:00 PM", activity: "Office Work", category: "office" },
    { time: "5:00–6:00 PM", activity: "Test / Practice", category: "rotation", rotation: "test" },
    { time: "6:00–7:40 PM", activity: "Office Work", category: "office" },
    { time: "7:40–7:50 PM", activity: "Return to PG", category: "routine" },
    { time: "7:50–8:40 PM", activity: "Change + Pooja + Boil Egg + Dinner", category: "routine" },
    { time: "8:40–9:35 PM", activity: "Java + DSA Study", category: "java" },
    { time: "9:35–10:25 PM", activity: "English Study", category: "english" },
    { time: "10:25–11:00 PM", activity: "IT Subject Study", category: "it" },
    { time: "11:00–11:25 PM", activity: "Revision of today's learning and mistakes", category: "revision", revision: "night" },
    { time: "11:25 PM–12:00 AM", activity: "Brush + Cut Fruits + Mobile Entertainment", category: "routine" },
    { time: "12:00 AM", activity: "Sleep", category: "routine" }
  ];

  const saturday = [
    { time: "6:00 AM", activity: "Wake up", category: "routine" },
    { time: "6:00–6:15 AM", activity: "Plank 1 min + Brush + Get ready for gym", category: "fitness" },
    { time: "6:15–7:15 AM", activity: "Gym", category: "fitness" },
    { time: "7:15–7:20 AM", activity: "Come to PG", category: "routine" },
    { time: "7:20–7:45 AM", activity: "Bath + Pooja + Get ready", category: "routine" },
    { time: "7:45–7:50 AM", activity: "5-minute revision of yesterday's learning", category: "revision", revision: "morning" },
    { time: "7:50–8:40 AM", activity: "Maths / Reasoning (eat fruits during study)", category: "maths" },
    { time: "8:40–8:50 AM", activity: "Go for breakfast", category: "routine" },
    { time: "8:50–9:40 AM", activity: "Maths / Reasoning", category: "maths" },
    { time: "9:40–10:00 AM", activity: "Breakfast + Get ready", category: "routine" },
    { time: "10:00 AM–7:00 PM", activity: "Flexible: Mock tests", category: "study" },
    { time: "10:00 AM–7:00 PM", activity: "Flexible: Mock test analysis", category: "study" },
    { time: "10:00 AM–7:00 PM", activity: "Flexible: Study and revision", category: "study" },
    { time: "10:00 AM–7:00 PM", activity: "Flexible: Optional 1-hour sleep / rest", category: "routine" },
    { time: "10:00 AM–7:00 PM", activity: "Flexible: Going out anywhere", category: "routine" },
    { time: "10:00 AM–7:00 PM", activity: "Flexible: Personal time", category: "routine" },
    { time: "7:00–7:50 PM", activity: "Return / Freshen up", category: "routine" },
    { time: "7:50–8:40 PM", activity: "Change + Pooja + Boil Egg + Dinner", category: "routine" },
    { time: "8:40–9:35 PM", activity: "Java + DSA", category: "java" },
    { time: "9:35–10:25 PM", activity: "English", category: "english" },
    { time: "10:25–11:00 PM", activity: "IT Subjects", category: "it" },
    { time: "11:00–11:25 PM", activity: "Revision of today's learning and mistakes", category: "revision", revision: "night" },
    { time: "11:25 PM–12:00 AM", activity: "Brush + Cut Fruits + Mobile Entertainment", category: "routine" },
    { time: "12:00 AM", activity: "Sleep", category: "routine" }
  ];

  const sunday = [
    { time: "7:15 AM", activity: "Wake up", category: "routine" },
    { time: "7:15–7:30 AM", activity: "Plank 1 min + Brush + Freshen up", category: "fitness" },
    { time: "7:30–7:45 AM", activity: "Bath + Pooja + Get ready", category: "routine" },
    { time: "7:45–7:50 AM", activity: "5-minute revision of yesterday's learning", category: "revision", revision: "morning" },
    { time: "7:50–8:40 AM", activity: "Maths / Reasoning (eat fruits during study)", category: "maths" },
    { time: "8:40–8:50 AM", activity: "Go for breakfast", category: "routine" },
    { time: "8:50–9:40 AM", activity: "Maths / Reasoning", category: "maths" },
    { time: "9:40–10:00 AM", activity: "Breakfast + Get ready", category: "routine" },
    { time: "10:00 AM–7:00 PM", activity: "Flexible: Mock tests", category: "study" },
    { time: "10:00 AM–7:00 PM", activity: "Flexible: Mock test analysis", category: "study" },
    { time: "10:00 AM–7:00 PM", activity: "Flexible: Study", category: "study" },
    { time: "10:00 AM–7:00 PM", activity: "Flexible: Revision", category: "revision" },
    { time: "10:00 AM–7:00 PM", activity: "Flexible: Optional 1-hour sleep / rest", category: "routine" },
    { time: "10:00 AM–7:00 PM", activity: "Flexible: Going out", category: "routine" },
    { time: "10:00 AM–7:00 PM", activity: "Flexible: Personal time", category: "routine" },
    { time: "7:00–7:50 PM", activity: "Return / Freshen up", category: "routine" },
    { time: "7:50–8:40 PM", activity: "Change + Pooja + Boil Egg + Dinner", category: "routine" },
    { time: "8:40–9:35 PM", activity: "Java + DSA", category: "java" },
    { time: "9:35–10:25 PM", activity: "English", category: "english" },
    { time: "10:25–11:00 PM", activity: "IT Subjects", category: "it" },
    { time: "11:00–11:25 PM", activity: "Revision of today's learning and mistakes", category: "revision", revision: "night" },
    { time: "11:25 PM–12:00 AM", activity: "Brush + Cut Fruits + Mobile Entertainment", category: "routine" },
    { time: "12:00 AM", activity: "Sleep", category: "routine" }
  ];

  const rotation = {
    Monday: { subject: "Maths + Reasoning", category: "maths" },
    Tuesday: { subject: "English", category: "english" },
    Wednesday: { subject: "IT Subjects (DBMS, OS, CN, etc.)", category: "it" },
    Thursday: { subject: "Java + DSA", category: "java" },
    Friday: { subject: "Mixed revision + Weak topics + Backlog", category: "revision" }
  };

  const thirdDayRevision = [
    { time: "11:00–11:05 PM", activity: "Full revision: Maths", category: "maths", revision: "third", highlight: true },
    { time: "11:05–11:10 PM", activity: "Full revision: Reasoning", category: "maths", revision: "third", highlight: true },
    { time: "11:10–11:15 PM", activity: "Full revision: English", category: "english", revision: "third", highlight: true },
    { time: "11:15–11:20 PM", activity: "Full revision: IT Subjects", category: "it", revision: "third", highlight: true },
    { time: "11:20–11:25 PM", activity: "Full revision: Java + DSA", category: "java", revision: "third", highlight: true }
  ];

  const categories = [
    { id: "maths", label: "Maths / Reasoning" },
    { id: "english", label: "English" },
    { id: "it", label: "IT Subjects" },
    { id: "java", label: "Java + DSA" },
    { id: "revision", label: "Revision" },
    { id: "study", label: "Flexible study" },
    { id: "fitness", label: "Gym / Fitness" },
    { id: "office", label: "Office" },
    { id: "routine", label: "Routine" },
    { id: "rotation", label: "Rotated study" }
  ];

  return {
    REVISION_EPOCH,
    weekday,
    saturday,
    sunday,
    rotation,
    thirdDayRevision,
    categories,
    seedMonths: [
      { year: 2026, month: 12, startDate: "2026-12-20", endDate: "2026-12-31" },
      { year: 2027, month: 1, startDate: "2027-01-01", endDate: "2027-01-31" }
    ]
  };
})();
