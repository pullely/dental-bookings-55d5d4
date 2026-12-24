# Booking: implementation plan

One section per task, in the order they are built. Each task ships on its own,
through its own pull request, and leaves the site working. The done-when items
are copied word for word from each task's contract in `tasks/`.

## BK-0: Booking, written down

**Goal:** The Booking epic is written down as its design, with a contract for
each of its tasks, so every one of them builds from it.

**What changes:** Documents only. This folder, plus `tasks/BK-0` to
`tasks/BK-4.TaskContract.yaml`. No code changes.

**Done when:**
- specs/epics/dental-bookings-booking/ has README.md, design.md, implementation-plan.md, risks-and-open-questions.md and IMPLEMENTATION-STATUS.md
- tasks/ has a TaskContract.yaml for BK-0, BK-1, BK-2, BK-3, BK-4, matching the contract attached to it
- Each of the five docs is attached to the plan with orun spec push

## BK-1: Treatments offered

**Goal:** Patients see what the practice does and how long each treatment takes.

**What you'll see:** A page listing the practice's treatments, each with how
long it takes and its price from. Choosing one takes the patient to the times
that fit it.

**What changes:**
- A new database migration that creates the treatments and opening-hours tables
  and fills them with the practice's list (placeholders until you confirm them).
- The practice settings file (name, address, time zone, currency).
- The home page becomes the treatments page. The to-do list leaves the site.
- `/book/<treatment>` exists and shows the chosen treatment at the top. Its
  times arrive in BK-2.
- Tests for reading the treatment list and for the page.

**Done when:**
- The treatments page lists every treatment held for the practice
- Each treatment shows its length in minutes
- Choosing a treatment opens booking with that treatment chosen

## BK-2: Open times

**Goal:** Patients see which times are free and which are already taken.

**What you'll see:** A day of times from the practice's opening hours, each
marked free or taken. Today is shown first and other days can be opened. Only
times long enough for the chosen treatment are shown.

**What changes:**
- A migration that creates the bookings and booked-slots tables (empty).
- The time working-out from the design: opening hours, 15-minute steps, only
  starts where the treatment finishes by closing, taken if any piece is already
  booked, passed times today left out.
- `/book/<treatment>` shows today's times. A day picker opens other days, up to
  four weeks ahead. A closed day says so and points to the next open day.
- Tests for the working-out (opening, closing, treatment length, overlaps, a
  closed day, today's passed times) and for a booked time showing as taken.

**Done when:**
- A day shows its times, each marked free or taken
- A time already booked shows as taken
- Opening another day shows that day's times

## BK-3: Book a slot

**Goal:** A patient takes a time, types a few details, and it is theirs.

**What you'll see:** A short form for name, phone and email beside the chosen
time and treatment. Booking saves it, so the time shows as taken to everyone
else. A time taken in between is refused with a note and the day reloaded.

**What changes:**
- Free times become links to `/book/<treatment>/<date>/<time>`, which shows the
  form.
- Saving writes the booking and its booked slots together, in one step. The
  database refuses a second claim on any 15-minute piece.
- If the time was taken in between, the patient sees a note and the day's times
  reload.
- If it succeeds, a confirmation shows on screen (BK-4 turns this into its own
  page). The reference is made here, so BK-4 only has to show it.
- Tests: a booking saves and the time then shows as taken; two bookings for the
  same or overlapping times, made at once, end with exactly one saved; the form
  turns away missing or malformed details.

**Done when:**
- Booking a free time saves it and the patient sees a confirmation
- The booked time shows as taken on that day for anyone else
- Two people cannot end up holding the same time

## BK-4: Booking page

**Goal:** The patient leaves knowing exactly what they booked and when.

**What you'll see:** A page shown after booking naming the treatment, the date
and time, and the practice's address. It shows a short reference to quote at
the desk.

**What changes:**
- `/booking/<reference>`: the treatment, the date written out, the time, the
  practice's address and the reference. No phone or email on the page.
- A successful booking sends the patient straight there.
- An unknown reference shows a plain "We can't find that booking" page.
- Tests for the page's contents and for the move from the form to the page.

**Done when:**
- After booking, the patient lands on a page naming their treatment, date and time
- The page shows a short reference for the booking
