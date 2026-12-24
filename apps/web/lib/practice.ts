// The practice as patients see it, written once and read everywhere: the
// booking page's address, the prices' currency, and the time zone every date
// and time is worked out in (the server runs on UTC).
//
// PLACEHOLDERS until the practice confirms them
// (specs/epics/dental-bookings-booking/risks-and-open-questions.md, questions 3, 4 and 5).
export const PRACTICE = {
  name: "Dental bookings (placeholder practice name)",
  address: ["1 Placeholder Street", "London", "AB1 2CD"],
  timeZone: "Europe/London",
  currency: "GBP",
  locale: "en-GB",
  // How many days after today patients can open: four weeks (question 5).
  bookAheadDays: 28,
} as const;
