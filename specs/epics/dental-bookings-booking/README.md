# Booking

Part of **Dental bookings**. This is the first part of the plan: the site lists
the practice's treatments and open times, and a patient can book a time that is
kept and shows as taken to everyone else.

## What a patient can do when this part is finished

1. Open the site and see every treatment the practice offers, with how long it
   takes and its starting price.
2. Choose a treatment and see a day of times, each marked free or taken. Today
   comes first; other days can be opened.
3. Pick a free time, type their name, phone and email, and book it. Nobody else
   can then take that time.
4. Land on a page that names the treatment, the date and time and the
   practice's address, with a short reference to quote at the desk.

## The tasks, in order

| Key  | Task                  | What it gives the patient                                          |
|------|-----------------------|--------------------------------------------------------------------|
| BK-0 | Booking, written down | Nothing on screen: this design and a contract for every task.      |
| BK-1 | Treatments offered    | A page listing the treatments, how long each takes, price from.    |
| BK-2 | Open times            | A day of times, each free or taken; other days can be opened.      |
| BK-3 | Book a slot           | A short form that books the chosen time and keeps it theirs.       |
| BK-4 | Booking page          | A page after booking with what, when, where and a reference.       |

Each task builds on the one before it and ships on its own.

## Decisions already made (from the approved plan)

- **Built on the existing site.** It's the Next.js site already running on
  Cloudflare, with its own database ready for the diary.
- **Bookings are kept in that database.** Treatments, opening hours and booked
  times all live there.
- **Treatments and opening hours are set up for you, with no editor.** Nobody
  looks after the diary yet, so the list is fixed in the site and changed on
  request.
- **No email yet.** A later part connects an email service. Until then the
  confirmation shows on screen.
- **No patient accounts.** A patient types name, phone and email when booking.
- **No staff sign-in or diary admin this round.** The site only takes bookings.

## The documents

- [design.md](design.md): how it works, in plain terms.
- [implementation-plan.md](implementation-plan.md): one section per task, with
  what counts as done.
- [risks-and-open-questions.md](risks-and-open-questions.md): what could go
  wrong, and what we still need from you.
- [IMPLEMENTATION-STATUS.md](IMPLEMENTATION-STATUS.md): where each task stands.
- Task contracts: `tasks/BK-0.TaskContract.yaml` to `tasks/BK-4.TaskContract.yaml`.
