# Booking: risks and open questions

## Questions for you

These don't block the work. Each one has a stand-in that the site uses until
you answer, and changing it later is small.

1. **The treatment list.** Which treatments, how long each takes in minutes,
   and the price from for each? *Until then:* a short placeholder list
   (check-up 30 min, hygienist clean 45 min, filling 60 min, whitening 90 min),
   clearly marked as such. Lengths need to be multiples of 15 minutes.
2. **Opening hours.** Which days, and from when to when? Is there a lunch
   break? *Until then:* Monday to Friday, 09:00 to 17:00, no break. A lunch
   break would be a small addition: two opening spans on one day.
3. **The practice's address and name as patients should see them** on the
   booking page. *Until then:* a placeholder address, marked as such.
4. **Time zone and currency.** *Until then:* Europe/London and pounds. Tell us
   if the practice is elsewhere.
5. **How far ahead can patients book?** *Until then:* four weeks.
6. **Is one patient at a time right?** The design assumes one diary: one
   booking at any moment. If the practice runs several chairs or dentists in
   parallel, say so. That changes how "taken" is worked out.

## Risks

- **Double booking.** This is the risk that matters most. Treatments of
  different lengths can overlap without starting at the same time, and two
  patients can press "Book" at the same moment. *How we handle it:* each
  booking claims every 15-minute piece it covers, the database refuses a
  second claim on any piece, and the booking and its claims are saved together
  or not at all (design.md, "Two people, one time"). BK-3 tests two bookings
  made at once.
- **Wrong day or time from time zones.** The server runs on UTC. If dates were
  worked out in server time, late-evening and clock-change days could show the
  wrong "today" or shift times by an hour. *How we handle it:* every date and
  time is worked out in the practice's time zone, with tests around the clock
  changes.
- **Booking page privacy.** Anyone with a booking's address can open it.
  *How we handle it:* the page shows only treatment, date, time and address,
  never phone or email, and references are hard to guess.
- **Unwanted or junk bookings.** With no sign-in and nobody watching the diary,
  someone could fill the diary with fake bookings. *How we handle it this
  round:* the form checks details for a sensible shape. Rate limiting or a
  challenge on the form would be its own task if it becomes a problem.
- **Nobody sees the bookings yet.** There's no staff view this round, so
  bookings sit in the database and the practice only learns of them when the
  patient arrives, or from a later part (email, staff view). Please know this
  before the site is shared with real patients.
- **Changing the treatment list means a code change.** That was decided on
  purpose (no editor this round), but it means you ask us to change it.
- **The old to-do table stays in the database.** It's harmless and unused once
  BK-1 ships. Removing it can be a later clean-up.
