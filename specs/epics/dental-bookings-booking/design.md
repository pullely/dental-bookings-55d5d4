# Booking: design

How booking works, written so anyone can follow it. Where a detail is still
waiting on an answer from you, it says so and points to
[risks-and-open-questions.md](risks-and-open-questions.md).

## Where we start

The site is live today (stage and production) as a single page backed by its
own database. That page is still the starter's to-do list. Booking replaces it:
the to-do list leaves the site in BK-1. Its old table stays in the database
untouched, because changes already applied to the database are never rewritten.

## The pages

| Address                          | What it shows                                                    | Task |
|----------------------------------|------------------------------------------------------------------|------|
| `/` (the treatments page)        | Every treatment: name, length in minutes, price from.            | BK-1 |
| `/book/<treatment>`              | Booking for that treatment: today's times, free or taken.        | BK-1 opens it, BK-2 fills it |
| `/book/<treatment>?day=<date>`   | The same, for another day.                                       | BK-2 |
| `/book/<treatment>/<date>/<time>`| The chosen time and treatment, with the form for name, phone, email. | BK-3 |
| `/booking/<reference>`           | What was booked, when, where, and the reference.                 | BK-4 |

Every page reads the database each time it is opened, so a time someone has
just booked shows as taken to the next person who looks.

## What the database holds

Three new tables, added the same way the site already changes its database
(a numbered migration, applied before each deploy):

**Treatments**: one row per treatment.
- a short name used in addresses (for example `check-up`), the name shown to
  patients, its length in minutes, its price from, and its place in the list.
- Filled in by the migration itself (seeded), not by an editor. Changing the
  list later means a new migration.

**Opening hours**: one row per day of the week the practice is open.
- the day, the time it opens and the time it closes. A day with no row is
  closed. Seeded the same way.

**Bookings**: one row per booking.
- the treatment, the date, the start and end time, the patient's name, phone
  and email, the reference, and when it was made.

And one helper table that stops double bookings (see "Two people, one time"):

**Booked slots**: one row for every 15-minute piece of the day a booking
covers, with the date and the start of that piece. The database refuses two
rows with the same date and start.

## How the times for a day are worked out (BK-2)

1. Take the opening hours for that day of the week. If the practice is closed,
   the page says so and offers the next open day.
2. Cut the day into 15-minute steps from opening time.
3. A step is offered as a start time only if the chosen treatment, starting
   there, finishes by closing time. That keeps out times too short for the
   treatment.
4. A start time is **taken** if any 15-minute piece the treatment would need is
   already in the booked slots. Otherwise it is **free**.
5. Today is shown first. Times that have already passed today are left out.
   Patients can open other days up to four weeks ahead (see open questions).

All times are the practice's local time, not the server's. The server runs on
UTC, so the practice's time zone is set once in the site and used everywhere
(see open questions).

This working-out is kept as small, separate pieces of code that don't touch the
database, so it can be tested directly: opening hours plus treatment length plus
booked slots gives the list of times.

## Booking a time (BK-3)

1. The patient picks a free time. The form shows the treatment and the time
   beside fields for name, phone and email. All three are required, and phone
   and email are checked for a sensible shape.
2. On "Book", the site writes the booking row and its booked-slot rows **in one
   step**: either all of them are saved or none are.
3. If another patient took any part of that time in the meantime, the database
   refuses the step. The patient sees a short note ("Sorry, that time has just
   been taken") and the day reloads with fresh times.
4. If it succeeds, the time shows as taken to everyone from then on. In BK-3
   the patient sees a confirmation on the same screen. BK-4 replaces that with
   the booking page.

### Two people, one time

Treatments have different lengths, so two bookings can clash without starting
at the same moment: a 60-minute treatment at 10:00 clashes with a 30-minute one
at 10:30. Checking first and then saving leaves a gap in which both could get
through. Instead, every booking claims each 15-minute piece it covers, and the
database will not let two bookings claim the same piece. Because the booking
and its claims are saved together or not at all, two people cannot end up
holding the same time, however close together they press "Book".

## The booking page (BK-4)

After a successful booking the patient is sent to `/booking/<reference>`. It
names the treatment, the date (written out, for example "Tuesday 5 January"),
the start time, and the practice's address, and shows the reference large
enough to read out at the desk.

**The reference** is six characters from letters and digits that are hard to
mix up (no O/0, I/1/L), for example `K7Q-4MD`, shown with a dash for reading.
It is unique: if a newly made one already exists, another is made.

The page shows only what was booked, when and where. It never shows the
patient's phone or email, because anyone who has the address can open it.

## Practice details kept in the site

The practice's name, address, time zone and currency sit in one small settings
file beside the site's name. Until you give us the real ones they are clearly
marked placeholders (see open questions).

## What this part leaves out

- Email confirmations (a later part, once an email service is connected).
- Changing or cancelling a booking.
- Any staff view of the diary, or editing treatments and hours.
- Holidays and one-off closures.
- Several dentists or chairs running at once: there is one diary, so one
  patient at a time.

## How it is checked

- Each task adds tests next to the existing ones: the time working-out, the
  reference maker, and saving a booking (including two at once for the same
  time) against a local copy of the database.
- The quality checks the site already runs (type checks, lint, tests, build)
  stay green on every task.
- Each task's done-when items are shown working on the stage site before it
  ships.
