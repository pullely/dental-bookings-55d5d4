# Booking: implementation status

Where each task of the Booking part stands. Updated as each task's pull request
opens and ships.

| Key  | Task                  | Status      | Pull request | Notes                              |
|------|-----------------------|-------------|--------------|------------------------------------|
| BK-0 | Booking, written down | Shipped     | #3           | The design and the five contracts. |
| BK-1 | Treatments offered    | In review   | #4           | The treatments page at `/` and `/book/<treatment>`; the treatments and opening-hours tables, seeded with placeholders. See "BK-1" below. |
| BK-2 | Open times            | Not started | none         |                                    |
| BK-3 | Book a slot           | Not started | none         |                                    |
| BK-4 | Booking page          | Not started | none         |                                    |

## BK-1: Treatments offered

**What it does.** The home page is now the treatments page: every treatment
in the database, with its length in minutes and its price from. Each one
links to `/book/<treatment>`, which shows that treatment at the top. The to-do
list has left the site (its old table stays in the database, untouched).

**How the done-when items were checked**, against the built site running
locally on a database with the migrations applied:

- *The treatments page lists every treatment held for the practice*: `/`
  lists all four seeded treatments, and the page reports
  `data-treatments="4"`. A test adds a fifth row to the table and sees it
  listed, so the list comes from the database and not from the code.
- *Each treatment shows its length in minutes*: "Check-up — 30 minutes ·
  from £45", "Hygienist clean — 45 minutes · from £65", "Filling — 60 minutes
  · from £120", "Whitening — 90 minutes · from £250".
- *Choosing a treatment opens booking with that treatment chosen*: the links
  are `/book/check-up`, `/book/hygienist-clean`, `/book/filling` and
  `/book/whitening`. `/book/filling` opens with "Filling" as its heading and
  "60 minutes · from £120". An unknown treatment gives a 404.

**What changed:**

- Migration `020_booking_catalog`: the `treatments` table (short name, name,
  minutes, price from, place in the list) and the `opening_hours` table (day
  of the week, opens, closes), both seeded with the placeholders from
  [risks-and-open-questions.md](risks-and-open-questions.md), questions 1
  and 2.
- `apps/web/lib/practice.ts`: the practice's name, address, time zone
  (Europe/London) and currency (GBP), all placeholders (questions 3 and 4).
- `apps/web/lib/treatments.ts` reads the list; `app/page.tsx` is the
  treatments page; `app/book/[treatment]/page.tsx` is booking for one
  treatment.
- Tests: the treatment reads, both pages, and the migration's tables, seed
  and limits (30 tests across the site and the database, all passing).
- The deploy's smoke check now looks for the treatment count on `/`
  (`data-treatments="N"`, N at least 1) instead of the to-do count, since the
  to-do list is gone.

**Where it departs from [design.md](design.md), or adds to it:**

- *Until BK-2 ships, `/book/<treatment>` has no times.* It shows the chosen
  treatment and says that times are not open for booking online yet. The
  plan expects this: the times arrive in BK-2.
- *Details the design left open, settled here:*
  - Prices are held in pence, so they are never rounded.
  - Days of the week count from Sunday = 0, as the database's own date
    functions do.
  - The database refuses a treatment whose length is not whole 15-minute
    steps, and opening hours whose closing time is before their opening time.
  - An unknown treatment's booking address is a "not found" page.
- *The practice's name is kept apart from the site's name.* The site's
  heading still reads "Dental bookings" (`lib/site.ts`). The practice's own
  name, which the booking page (BK-4) will show, is a placeholder in
  `lib/practice.ts`.
- *Left for later:* some platform-level descriptions (the database, its
  migrations and the product's one-line summary) still call the site "a
  todo list". They sit in the database's set-up and the product's own
  declaration, which this task had no other reason to touch, so they are
  left for a clean-up task together with removing the old to-do table. The
  site's own docs and descriptions are updated here.
