# Padel Court Booking

HCI coursework prototype built from the Figma file's **03 Final** page. Plain HTML, CSS and JS, no backend.

- **Task 1: Book a court.** Get started, pick a day, time of day and court, Continue, pick a time, Book now, enter a phone number, Confirm booking. A number that isn't 11 digits shows the error state. Then a loading screen, then "You're booked!".
- **Task 2: Manage my bookings.** My Bookings, Cancel booking, Yes, cancel, then Undo or Back to My bookings (empty state).

All data is kept in memory, so reloading the page starts a fresh test. To test Task 2 by itself, open the site with `?demo=task2` on the end of the address: it starts with one booking (Court 1, Sat 5 Dec, 5:00 PM).

Run locally: `python -m http.server 5173`, then open http://localhost:5173.
